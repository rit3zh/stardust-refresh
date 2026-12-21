interface IGpuContext {
  canvas: unknown;
  configure: <T extends GPUCanvasConfiguration>(options: T) => void;
  getCurrentTexture: () => GPUTexture;
  present?: () => void;
}

interface IGpuSurface {
  device: GPUDevice;
  format: GPUTextureFormat;
  size: [number, number];
}

export { type IGpuContext, type IGpuSurface };
