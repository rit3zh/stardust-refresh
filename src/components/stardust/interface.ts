import type { Ref, RefObject } from 'react';
import type { SharedValue } from 'react-native-reanimated';
import type { CanvasRef } from 'react-native-webgpu';

import type { TRefreshMotion } from '@/components/satellite-refresh';
import type { IGpuContext } from '@/utils/interface';

type TBlurDirection = 'x' | 'y';

type TStage = {
  apart: SharedValue<number>;
  arrived: SharedValue<number>;
};

interface IPoint {
  x: number;
  y: number;
}

interface IGalaxy extends IPoint {
  radius: number;
}

interface IPlace extends IPoint {
  width: number;
  height: number;
  radius: number;
}

interface ITraveller {
  place: IPlace;
  before: number;
  after: number;
}

interface IStardustHandle {
  scatter: (travellers: ITraveller[]) => Promise<void>;
}

interface IStardust {
  ref?: Ref<IStardustHandle>;
  motion: TRefreshMotion;
  stage: TStage;
  photos: number[];
  galaxy: IGalaxy;
  dish: IPoint;
}

interface IPhoto {
  texture: GPUTexture;
  width: number;
  height: number;
}

interface IFlight {
  numbers: number[];
  group: GPUBindGroup;
  count: number;
  lands: number;
}

interface IDustScene {
  apart: number;
  arrived: number;
  page: number;
  time: number;
}

interface IDustPass {
  pipeline: GPURenderPipeline;
  group: GPUBindGroup;
  to: GPUTextureView;
}

interface IDustFrame {
  device: GPUDevice;
  context: IGpuContext;
  uniforms: GPUBuffer;
  light: GPUTextureView;
  small: GPUTextureView[];
  still: number[];
  dust: GPURenderPipeline;
  dustGroup: GPUBindGroup;
  haze: GPURenderPipeline;
  hazeGroup: GPUBindGroup;
  after: IDustPass[];
  finish: GPURenderPipeline;
  finishGroup: GPUBindGroup;
}

interface IDustEngine {
  device: GPUDevice;
  addPhoto: (bitmap: ImageBitmap) => IPhoto;
  prepare: (place: IPlace, before: IPhoto, after: IPhoto, order: number) => IFlight;
  frame: IDustFrame;
}

type TPhotoCache = Map<number, Promise<IPhoto>>;

type TDustEngine = {
  canvasRef: RefObject<CanvasRef | null>;
  engineRef: RefObject<IDustEngine | null>;
  cacheRef: RefObject<TPhotoCache>;
  frame: SharedValue<IDustFrame | null>;
  flights: SharedValue<IFlight[]>;
};

type TStardust = Pick<TDustEngine, 'canvasRef'>;

export {
  type IDustEngine,
  type IDustFrame,
  type IDustPass,
  type IDustScene,
  type IFlight,
  type IGalaxy,
  type IPhoto,
  type IPlace,
  type IPoint,
  type IStardust,
  type IStardustHandle,
  type ITraveller,
  type TBlurDirection,
  type TDustEngine,
  type TPhotoCache,
  type TStage,
  type TStardust,
};
