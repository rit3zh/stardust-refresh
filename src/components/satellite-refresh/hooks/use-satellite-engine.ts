import { type RefObject, useEffect } from 'react';
import { PixelRatio } from 'react-native';
import { type SharedValue, useSharedValue } from 'react-native-reanimated';
import { type CanvasRef, type RNCanvasContext, useCanvasRef } from 'react-native-webgpu';
import { scheduleOnUI } from 'react-native-worklets';

import { SATELLITE_CANVAS_HEIGHT } from '@/constants/components/satellite-refresh.const';

import type { IIsland, ISatelliteEngine, ISatelliteFrame, TSatelliteEngine } from '../interface';
import { createEngine, draw } from '../utils/engine.util';

const useSatelliteEngine = (
  width: number,
  { y, halfWidth, halfHeight }: IIsland
): TSatelliteEngine => {
  const canvasRef: RefObject<CanvasRef | null> = useCanvasRef();
  const frame: SharedValue<ISatelliteFrame | null> = useSharedValue<ISatelliteFrame | null>(null);

  useEffect(() => {
    let mounted: boolean = true;
    let engine: ISatelliteEngine | null = null;
    const context: RNCanvasContext | null | undefined = canvasRef.current?.getContext('webgpu');
    if (!context) return;
    createEngine(context, width, SATELLITE_CANVAS_HEIGHT, PixelRatio.get(), {
      y,
      halfWidth,
      halfHeight,
    })
      .then((created: ISatelliteEngine) => {
        if (!mounted) return;
        engine = created;
        const next: ISatelliteFrame = created.frame;
        scheduleOnUI(() => {
          'worklet';
          draw(next, null);
          frame.set(next);
        });
      })
      .catch((error: unknown) => console.warn('Satellite: could not start the GPU', error));
    return () => {
      mounted = false;
      frame.set(null);
      engine?.device.destroy();
    };
  }, [canvasRef, frame, width, y, halfWidth, halfHeight]);

  return { canvasRef, frame };
};

export { useSatelliteEngine };
