import type { RNCanvasContext } from 'react-native-webgpu';

import {
  SATELLITE_BODY,
  SATELLITE_CAMERA,
  SATELLITE_PART_ANCHORS,
  SATELLITE_TILES,
  SATELLITE_TILE_FLOATS,
  SATELLITE_VERTEX_FLOATS,
} from '@/constants/components/satellite-refresh.const';
import {
  SATELLITE_SHADER_CORE,
  SATELLITE_SHADER_DROP,
  SATELLITE_SHADER_PARTS,
  SATELLITE_SHADER_TILE,
} from '@/constants/components/satellite-refresh-shaders.const';
import { createGpuSurface } from '@/utils/create-gpu-surface.util';
import type { IGpuSurface } from '@/utils/interface';

import type {
  IIsland,
  ISatelliteEngine,
  ISatelliteFrame,
  ISatelliteScene,
  IVertexBuffer,
  TVector3,
  TVertexData,
} from '../interface';
import { createCore, createParts, createTile } from './geometry.util';
import { writeTiles } from './tiles.util';

const createEngine = async (
  context: RNCanvasContext,
  width: number,
  height: number,
  pixelRatio: number,
  island: IIsland
): Promise<ISatelliteEngine> => {
  const { device, format, size }: IGpuSurface = await createGpuSurface(
    context,
    width,
    height,
    pixelRatio
  );

  const vertices = (data: TVertexData, floats: number): IVertexBuffer => {
    const buffer: GPUBuffer = device.createBuffer({
      size: data.byteLength,
      usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
    });
    device.queue.writeBuffer(buffer, 0, data);
    return { buffer, count: data.length / floats };
  };
  const core: IVertexBuffer = vertices(createCore(), 3);
  const parts: IVertexBuffer = vertices(createParts(), SATELLITE_VERTEX_FLOATS);
  const tile: IVertexBuffer = vertices(createTile(), 4);

  const uniforms: GPUBuffer = device.createBuffer({
    size: 208,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  const tiles: GPUBuffer = device.createBuffer({
    size: SATELLITE_TILES * SATELLITE_TILE_FLOATS * 4,
    usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
  });

  const over: GPUBlendState = {
    color: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' },
    alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' },
  };
  const pipeline = (code: string, attributes: GPUVertexFormat[], solid: boolean) => {
    const module: GPUShaderModule = device.createShaderModule({ code });
    let stride: number = 0;
    const layout: GPUVertexAttribute[] = attributes.map(
      (attribute: GPUVertexFormat, shaderLocation: number) => {
        const offset: number = stride;
        stride += Number(attribute.slice(-1)) * 4;
        return { format: attribute, shaderLocation, offset };
      }
    );
    return device.createRenderPipeline({
      layout: 'auto',
      vertex: {
        module,
        entryPoint: 'vertex',
        buffers: layout.length ? [{ arrayStride: stride, attributes: layout }] : [],
      },
      fragment: { module, entryPoint: 'fragment', targets: [{ format, blend: over }] },
      primitive: { topology: 'triangle-list' },
      multisample: { count: 4 },
      depthStencil: {
        format: 'depth24plus',
        depthWriteEnabled: solid,
        depthCompare: solid ? 'less' : 'always',
      },
    });
  };
  const bind = (target: GPURenderPipeline, buffers: GPUBuffer[]) =>
    device.createBindGroup({
      layout: target.getBindGroupLayout(0),
      entries: buffers.map((buffer: GPUBuffer, binding: number) => ({
        binding,
        resource: { buffer },
      })),
    });
  const dropPipeline: GPURenderPipeline = pipeline(SATELLITE_SHADER_DROP, [], false);
  const corePipeline: GPURenderPipeline = pipeline(SATELLITE_SHADER_CORE, ['float32x3'], true);
  const partsPipeline: GPURenderPipeline = pipeline(
    SATELLITE_SHADER_PARTS,
    ['float32x3', 'float32x3', 'float32x2'],
    true
  );
  const tilePipeline: GPURenderPipeline = pipeline(SATELLITE_SHADER_TILE, ['float32x4'], true);

  const layer = (layerFormat: GPUTextureFormat) =>
    device
      .createTexture({
        size,
        format: layerFormat,
        sampleCount: 4,
        usage: GPUTextureUsage.RENDER_ATTACHMENT,
      })
      .createView();

  return {
    device,
    frame: {
      device,
      context,
      width,
      height,
      pixelRatio,
      island,
      uniforms,
      tiles,
      color: layer(format),
      depth: layer('depth24plus'),
      dropPipeline,
      dropGroup: bind(dropPipeline, [uniforms]),
      models: [
        { pipeline: corePipeline, group: bind(corePipeline, [uniforms]), ...core, copies: 1 },
        { pipeline: partsPipeline, group: bind(partsPipeline, [uniforms]), ...parts, copies: 1 },
        {
          pipeline: tilePipeline,
          group: bind(tilePipeline, [uniforms, tiles]),
          ...tile,
          copies: SATELLITE_TILES,
        },
      ],
    },
  };
};

const draw = (frame: ISatelliteFrame, scene: ISatelliteScene | null) => {
  'worklet';
  const { device, context, island } = frame;
  if (scene) {
    const s: ISatelliteScene = scene;
    const cy: number = Math.cos(s.yaw / 2);
    const sy: number = Math.sin(s.yaw / 2);
    const cp: number = Math.cos(s.pitch / 2);
    const sp: number = Math.sin(s.pitch / 2);
    const data: Float32Array<ArrayBuffer> = new Float32Array(52);
    data.set([
      frame.width, frame.height, SATELLITE_CAMERA, frame.pixelRatio,
      frame.width / 2 + s.x, s.y, s.radius, s.coat,
      sp * cy, cp * sy, -sp * sy, cp * cy,
      SATELLITE_BODY[0], SATELLITE_BODY[1], SATELLITE_BODY[2], s.box,
      s.reveal, s.neck, s.gulp, s.signal,
      frame.width / 2, island.y, island.halfWidth, island.halfHeight,
      s.time, s.ring, s.tilt, s.roll,
      s.pageTop, s.glow, 0, 0,
    ]);
    for (let i: number = 0; i < SATELLITE_PART_ANCHORS.length; i++) {
      const anchor: Readonly<TVector3> = SATELLITE_PART_ANCHORS[i];
      data.set([anchor[0], anchor[1], anchor[2], s.parts[i]], 32 + i * 4);
    }
    const tiles: Float32Array<ArrayBuffer> = new Float32Array(SATELLITE_TILES * SATELLITE_TILE_FLOATS);
    writeTiles(tiles, s);
    device.queue.writeBuffer(frame.uniforms, 0, data);
    device.queue.writeBuffer(frame.tiles, 0, tiles);
  }
  const encoder: GPUCommandEncoder = device.createCommandEncoder();
  const pass: GPURenderPassEncoder = encoder.beginRenderPass({
    colorAttachments: [
      {
        view: frame.color,
        resolveTarget: context.getCurrentTexture().createView(),
        clearValue: [0, 0, 0, 0],
        loadOp: 'clear',
        storeOp: 'discard',
      },
    ],
    depthStencilAttachment: {
      view: frame.depth,
      depthClearValue: 1,
      depthLoadOp: 'clear',
      depthStoreOp: 'discard',
    },
  });
  if (scene) {
    pass.setPipeline(frame.dropPipeline);
    pass.setBindGroup(0, frame.dropGroup);
    pass.draw(3);
    if (scene.radius > 0) {
      for (const model of frame.models) {
        pass.setPipeline(model.pipeline);
        pass.setBindGroup(0, model.group);
        pass.setVertexBuffer(0, model.buffer);
        pass.draw(model.count, model.copies);
      }
    }
  }
  pass.end();
  device.queue.submit([encoder.finish()]);
  context.present();
};

export { createEngine, draw };
