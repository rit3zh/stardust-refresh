import type { ReactNode, Ref, RefObject } from 'react';
import type { StyleProp, TextStyle } from 'react-native';
import type { NativeGesture, PanGesture } from 'react-native-gesture-handler';
import type { ScrollHandlerProcessed, SharedValue } from 'react-native-reanimated';
import type { CanvasRef, RNCanvasContext } from 'react-native-webgpu';

type TRefreshStatus = 'pull' | 'ready' | 'working';
type TStatusLabelWeight = 'regular' | 'medium' | 'semibold' | 'bold';
type TVector3 = [number, number, number];
type TProfile = [number, number][];
type TVertexData = Float32Array<ArrayBuffer>;

type TRefreshMotion = {
  pull: SharedValue<number>;
  scrollY: SharedValue<number>;
  working: SharedValue<number>;
  arrived: SharedValue<number>;
};

interface ISatelliteRefreshHandle {
  launch: () => void;
}

interface ISatelliteRefresh {
  ref?: Ref<ISatelliteRefreshHandle>;
  motion: TRefreshMotion;
  onRefresh: () => Promise<unknown>;
  children: ReactNode;
  overlay?: ReactNode;
  backgroundColor: string;
  labelStyle?: StyleProp<TextStyle>;
}

interface IStatusLabel {
  children: string;
  step: number;
  style?: StyleProp<TextStyle>;
}

interface IIsland {
  y: number;
  halfWidth: number;
  halfHeight: number;
}

interface ISatelliteMaterials {
  white: number;
  silver: number;
  dark: number;
  glass: number;
  beacon: number;
  gold: number;
}

interface ISatelliteScene {
  x: number;
  y: number;
  radius: number;
  ring: number;
  spin: number;
  tilt: number;
  roll: number;
  coat: number;
  pageTop: number;
  glow: number;
  build: number;
  box: number;
  reveal: number;
  yaw: number;
  pitch: number;
  parts: number[];
  fold: number;
  neck: number;
  gulp: number;
  signal: number;
  time: number;
}

interface IVertexBuffer {
  buffer: GPUBuffer;
  count: number;
}

interface ISatelliteModel extends IVertexBuffer {
  pipeline: GPURenderPipeline;
  group: GPUBindGroup;
  copies: number;
}

interface ISatelliteFrame {
  device: GPUDevice;
  context: RNCanvasContext;
  width: number;
  height: number;
  pixelRatio: number;
  island: IIsland;
  uniforms: GPUBuffer;
  tiles: GPUBuffer;
  color: GPUTextureView;
  depth: GPUTextureView;
  dropPipeline: GPURenderPipeline;
  dropGroup: GPUBindGroup;
  models: ISatelliteModel[];
}

interface ISatelliteEngine {
  device: GPUDevice;
  frame: ISatelliteFrame;
}

type TSatelliteEngine = {
  canvasRef: RefObject<CanvasRef | null>;
  frame: SharedValue<ISatelliteFrame | null>;
};

interface IRefreshLoopOptions {
  ref?: Ref<ISatelliteRefreshHandle>;
  motion: TRefreshMotion;
  frame: SharedValue<ISatelliteFrame | null>;
  islandY: number;
  top: number;
  onRefresh: () => Promise<unknown>;
}

type TRefreshLoop = {
  status: TRefreshStatus;
  phase: SharedValue<number>;
  armed: SharedValue<boolean>;
  startY: SharedValue<number>;
  fingerY: SharedValue<number>;
  letGo: (velocity: number) => void;
};

interface IPageGesturesOptions extends Omit<TRefreshLoop, 'status'> {
  motion: TRefreshMotion;
}

type TPageGestures = {
  pan: PanGesture;
  scroll: NativeGesture;
  onScroll: ScrollHandlerProcessed;
};

export {
  type IIsland,
  type IPageGesturesOptions,
  type IRefreshLoopOptions,
  type ISatelliteEngine,
  type ISatelliteFrame,
  type ISatelliteMaterials,
  type ISatelliteModel,
  type ISatelliteRefresh,
  type ISatelliteRefreshHandle,
  type ISatelliteScene,
  type IStatusLabel,
  type IVertexBuffer,
  type TPageGestures,
  type TProfile,
  type TRefreshLoop,
  type TRefreshMotion,
  type TRefreshStatus,
  type TSatelliteEngine,
  type TStatusLabelWeight,
  type TVector3,
  type TVertexData,
};
