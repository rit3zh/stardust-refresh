import {
  STARDUST_CARD_STRIDE,
  STARDUST_LIGHT_FORMAT,
  STARDUST_MAX_CARDS,
  STARDUST_TILE_SIZE,
} from '@/constants/components/stardust.const';
import {
  STARDUST_SHADER_BRIGHT,
  STARDUST_SHADER_DUST,
  STARDUST_SHADER_FINISH,
  STARDUST_SHADER_HAZE,
} from '@/constants/components/stardust-shaders.const';
import { createGpuSurface } from '@/utils/create-gpu-surface.util';
import type { IGpuContext, IGpuSurface } from '@/utils/interface';

import type {
  IDustEngine,
  IDustFrame,
  IDustScene,
  IFlight,
  IGalaxy,
  IPhoto,
  IPlace,
  IPoint,
} from '../interface';
import { createBlurShader } from './create-blur-shader.util';
import { landing } from './stage.util';

const cover = (photo: IPhoto, place: IPlace): number[] => {
  const scale: number = Math.max(place.width / photo.width, place.height / photo.height);
  const x: number = place.width / (photo.width * scale);
  const y: number = place.height / (photo.height * scale);
  return [(1 - x) / 2, (1 - y) / 2, x, y];
};

const createDust = async (
  context: IGpuContext,
  width: number,
  height: number,
  pixelRatio: number,
  galaxy: IGalaxy,
  dish: IPoint
): Promise<IDustEngine> => {
  const { device, format, size }: IGpuSurface = await createGpuSurface(
    context,
    width,
    height,
    pixelRatio
  );

  const uniforms: GPUBuffer = device.createBuffer({
    size: 64 + STARDUST_MAX_CARDS * 64,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  const linear: GPUSampler = device.createSampler({ magFilter: 'linear', minFilter: 'linear' });
  const over: GPUBlendComponent = { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' };
  const pipeline = (code: string, target: GPUTextureFormat, blend: boolean = false) => {
    const module: GPUShaderModule = device.createShaderModule({ code });
    return device.createRenderPipeline({
      layout: 'auto',
      vertex: { module, entryPoint: 'vertex' },
      fragment: {
        module,
        entryPoint: 'fragment',
        targets: [{ format: target, blend: blend ? { color: over, alpha: over } : undefined }],
      },
      primitive: { topology: code === STARDUST_SHADER_DUST ? 'triangle-strip' : 'triangle-list' },
    });
  };
  const layer = (shrink: number) =>
    device
      .createTexture({
        size: size.map((side: number) => Math.ceil(side / shrink)),
        format: STARDUST_LIGHT_FORMAT,
        usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
      })
      .createView();
  const bind = (target: GPURenderPipeline, resources: GPUBindingResource[], group: number = 0) =>
    device.createBindGroup({
      layout: target.getBindGroupLayout(group),
      entries: resources.map((resource: GPUBindingResource, binding: number) => ({
        binding,
        resource,
      })),
    });

  const light: GPUTextureView = layer(1);
  const small: GPUTextureView[] = [layer(4), layer(4)];
  const dust: GPURenderPipeline = pipeline(STARDUST_SHADER_DUST, STARDUST_LIGHT_FORMAT, true);
  const haze: GPURenderPipeline = pipeline(STARDUST_SHADER_HAZE, STARDUST_LIGHT_FORMAT);
  const bright: GPURenderPipeline = pipeline(STARDUST_SHADER_BRIGHT, STARDUST_LIGHT_FORMAT);
  const blurX: GPURenderPipeline = pipeline(createBlurShader('x'), STARDUST_LIGHT_FORMAT);
  const blurY: GPURenderPipeline = pipeline(createBlurShader('y'), STARDUST_LIGHT_FORMAT);
  const finish: GPURenderPipeline = pipeline(STARDUST_SHADER_FINISH, format);

  return {
    device,
    addPhoto: (bitmap: ImageBitmap): IPhoto => {
      const { width: w, height: h } = bitmap;
      const texture: GPUTexture = device.createTexture({
        size: [w, h],
        format: 'rgba8unorm',
        usage:
          GPUTextureUsage.TEXTURE_BINDING |
          GPUTextureUsage.COPY_DST |
          GPUTextureUsage.RENDER_ATTACHMENT,
      });
      device.queue.copyExternalImageToTexture({ source: bitmap }, { texture }, [w, h]);
      return { texture, width: w, height: h };
    },
    prepare: (place: IPlace, before: IPhoto, after: IPhoto, order: number): IFlight => {
      const columns: number = Math.round(place.width / STARDUST_TILE_SIZE);
      const rows: number = Math.round(place.height / STARDUST_TILE_SIZE);
      return {
        numbers: [
          place.x, place.y, place.width, place.height,
          ...cover(before, place),
          ...cover(after, place),
          columns, rows, place.radius, order,
        ],
        group: bind(dust, [before.texture.createView(), after.texture.createView()], 1),
        count: columns * rows,
        lands: landing(order),
      };
    },
    frame: {
      device, context, uniforms, light, small,
      still: [width, height, pixelRatio, galaxy.x, galaxy.y, galaxy.radius, dish.x, dish.y],
      dust,
      dustGroup: bind(dust, [{ buffer: uniforms }, linear]),
      haze,
      hazeGroup: bind(haze, [{ buffer: uniforms }]),
      after: [
        { pipeline: bright, group: bind(bright, [linear, light]), to: small[0] },
        { pipeline: blurX, group: bind(blurX, [linear, small[0]]), to: small[1] },
        { pipeline: blurY, group: bind(blurY, [linear, small[1]]), to: small[0] },
      ],
      finish,
      finishGroup: bind(finish, [linear, light, small[0]]),
    },
  };
};

const drawDust = (frame: IDustFrame, flights: IFlight[], scene: IDustScene | null) => {
  'worklet';
  const { device, context } = frame;
  const encoder: GPUCommandEncoder = device.createCommandEncoder();
  const begin = (view: GPUTextureView) =>
    encoder.beginRenderPass({
      colorAttachments: [{ view, clearValue: [0, 0, 0, 0], loadOp: 'clear', storeOp: 'store' }],
    });
  if (scene) {
    const [width, height, pixelRatio, x, y, radius, dishX, dishY] = frame.still;
    const data: Float32Array<ArrayBuffer> = new Float32Array(16 + flights.length * 16);
    data.set([
      width, height, pixelRatio, scene.time,
      scene.apart, scene.arrived, scene.page, 0,
      x, y, radius, 0,
      dishX, dishY, 0, 0,
    ]);
    flights.forEach((flight: IFlight, i: number) => data.set(flight.numbers, 16 + i * 16));
    device.queue.writeBuffer(frame.uniforms, 0, data);

    const sky: GPURenderPassEncoder = begin(frame.light);
    sky.setPipeline(frame.haze);
    sky.setBindGroup(0, frame.hazeGroup);
    sky.draw(3);
    sky.setPipeline(frame.dust);
    sky.setBindGroup(0, frame.dustGroup);
    flights.forEach((flight: IFlight, i: number) => {
      if (scene.arrived > flight.lands + 0.06) return;
      sky.setBindGroup(1, flight.group);
      sky.draw(4, flight.count, 0, i * STARDUST_CARD_STRIDE);
    });
    sky.end();
    for (const step of frame.after) {
      const pass: GPURenderPassEncoder = begin(step.to);
      pass.setPipeline(step.pipeline);
      pass.setBindGroup(0, step.group);
      pass.draw(3);
      pass.end();
    }
  }
  const last: GPURenderPassEncoder = begin(context.getCurrentTexture().createView());
  if (scene) {
    last.setPipeline(frame.finish);
    last.setBindGroup(0, frame.finishGroup);
    last.draw(3);
  }
  last.end();
  device.queue.submit([encoder.finish()]);
  context.present?.();
};

export { createDust, drawDust };
