import type { IGpuContext, IGpuSurface } from './interface';

const createGpuSurface = async (
  context: IGpuContext,
  width: number,
  height: number,
  pixelRatio: number
): Promise<IGpuSurface> => {
  const adapter: GPUAdapter | null = await navigator.gpu.requestAdapter();
  if (!adapter) throw new Error('No GPU available');
  const device: GPUDevice = await adapter.requestDevice();
  if (__DEV__) {
    device.addEventListener('uncapturederror', (event: GPUUncapturedErrorEvent) =>
      console.error(event.error.message)
    );
  }
  const size: [number, number] = [Math.round(width * pixelRatio), Math.round(height * pixelRatio)];
  const canvas = context.canvas as { width: number; height: number };
  canvas.width = size[0];
  canvas.height = size[1];
  const format: GPUTextureFormat = navigator.gpu.getPreferredCanvasFormat();
  context.configure({ device, format, alphaMode: 'premultiplied' });
  return { device, format, size };
};

export { createGpuSurface };
