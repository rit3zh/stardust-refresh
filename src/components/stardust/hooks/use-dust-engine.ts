import { type RefObject, useEffect, useEffectEvent, useRef } from "react";
import { PixelRatio, useWindowDimensions } from "react-native";
import { type SharedValue, useSharedValue } from "react-native-reanimated";
import {
  type CanvasRef,
  type RNCanvasContext,
  useCanvasRef,
} from "react-native-webgpu";
import { scheduleOnUI } from "react-native-worklets";
import type {
  IDustEngine,
  IDustFrame,
  IFlight,
  IGalaxy,
  IPhoto,
  IPoint,
  TDustEngine,
  TPhotoCache,
} from "../interface";
import { createDust, drawDust } from "../utils/engine.util";
import { loadPhoto } from "../utils/photo.util";

const useDustEngine = (
  photos: number[],
  galaxy: IGalaxy,
  dish: IPoint,
): TDustEngine => {
  const { width, height } = useWindowDimensions();
  const { x: galaxyX, y: galaxyY, radius: galaxyRadius } = galaxy;
  const { x: dishX, y: dishY } = dish;
  const canvasRef: RefObject<CanvasRef | null> = useCanvasRef();
  const engineRef = useRef<IDustEngine | null>(null);
  const cacheRef = useRef<TPhotoCache>(new Map<number, Promise<IPhoto>>());
  const frame: SharedValue<IDustFrame | null> =
    useSharedValue<IDustFrame | null>(null);
  const flights: SharedValue<IFlight[]> = useSharedValue<IFlight[]>([]);

  const loadShownPhotos = useEffectEvent(() => {
    for (const photo of photos)
      loadPhoto(engineRef, cacheRef.current, photo).catch(() => {});
  });

  useEffect(() => {
    let mounted: boolean = true;
    const cache: TPhotoCache = cacheRef.current;
    const context: RNCanvasContext | null | undefined =
      canvasRef.current?.getContext("webgpu");
    if (!context) return;
    createDust(
      context,
      width,
      height,
      PixelRatio.get(),
      { x: galaxyX, y: galaxyY, radius: galaxyRadius },
      { x: dishX, y: dishY },
    )
      .then((created) => {
        if (!mounted) return;
        engineRef.current = created;
        const next = created.frame;
        scheduleOnUI(() => {
          "worklet";
          drawDust(next, [], null);
          frame.set(next);
        });
        loadShownPhotos();
      })
      .catch((error: unknown) =>
        console.warn("Stardust: could not start the GPU", error),
      );
    return () => {
      mounted = false;
      frame.set(null);
      flights.set([]);
      cache.clear();
      engineRef.current?.device.destroy();
      engineRef.current = null;
    };
  }, [
    canvasRef,
    frame,
    flights,
    width,
    height,
    galaxyX,
    galaxyY,
    galaxyRadius,
    dishX,
    dishY,
  ]);

  return { canvasRef, engineRef, cacheRef, frame, flights };
};

export { useDustEngine };
