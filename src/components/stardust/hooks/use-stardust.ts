import {
  STARDUST_BREAK_AFTER_SECONDS,
  STARDUST_FADE_SECONDS,
  STARDUST_IDLE,
  STARDUST_SIGNAL_SECONDS,
} from "@/constants/components/stardust.const";
import { useImperativeHandle } from "react";
import {
  type SharedValue,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
} from "react-native-reanimated";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";
import type {
  IDustEngine,
  IDustFrame,
  IFlight,
  IStardust,
  IStardustHandle,
  ITraveller,
  TPhotoCache,
  TStardust,
} from "../interface";
import { drawDust } from "../utils/engine.util";
import { loadPhoto, releasePhotos } from "../utils/photo.util";
import { useDustEngine } from "./use-dust-engine";

const useStardust = ({
  ref,
  motion,
  stage,
  photos,
  galaxy,
  dish,
}: IStardust): TStardust => {
  const reducedMotion: boolean = useReducedMotion();
  const { canvasRef, engineRef, cacheRef, frame, flights } = useDustEngine(
    photos,
    galaxy,
    dish,
  );
  const time: SharedValue<number> = useSharedValue<number>(0);

  const scatter = async (travellers: ITraveller[]) => {
    const engine: IDustEngine | null = engineRef.current;
    const cache: TPhotoCache = cacheRef.current;
    if (!engine || reducedMotion) return;
    try {
      const next = await Promise.all(
        travellers.map(
          async ({ place, before, after }: ITraveller, order: number) =>
            engine.prepare(
              place,
              await loadPhoto(engineRef, cache, before),
              await loadPhoto(engineRef, cache, after),
              order,
            ),
        ),
      );
      if (engineRef.current !== engine) return;
      scheduleOnUI(() => {
        "worklet";
        flights.set(next);
      });
    } catch (error) {
      console.warn("Stardust: could not load the photos", error);
    }
  };

  useImperativeHandle<IStardustHandle, IStardustHandle>(ref, () => ({
    scatter,
  }));

  const tidy = () => releasePhotos(cacheRef.current, photos);

  useFrameCallback(({ timeSincePreviousFrame }) => {
    const target: IDustFrame | null = frame.get();
    const out: IFlight[] = flights.get();
    if (!target || out.length === 0) return;
    const seconds: number = Math.min(timeSincePreviousFrame ?? 16, 34) / 1000;
    time.set(time.get() + seconds);

    if (stage.apart.get() === STARDUST_IDLE) {
      if (
        motion.working.get() <
        STARDUST_BREAK_AFTER_SECONDS - STARDUST_FADE_SECONDS
      )
        return;
      stage.apart.set(-STARDUST_FADE_SECONDS);
    } else {
      stage.apart.set(stage.apart.get() + seconds);
    }
    if (stage.arrived.get() !== STARDUST_IDLE)
      stage.arrived.set(stage.arrived.get() + seconds);
    else if (motion.arrived.get() >= 0)
      stage.arrived.set(-STARDUST_SIGNAL_SECONDS);

    if (stage.apart.get() < 0) return;
    const last: number = out.reduce((latest: number, flight: IFlight) => {
      "worklet";
      return Math.max(latest, flight.lands);
    }, 0);
    if (stage.arrived.get() > last + 0.5) {
      drawDust(target, [], null);
      flights.set([]);
      stage.apart.set(STARDUST_IDLE);
      stage.arrived.set(STARDUST_IDLE);
      scheduleOnRN(tidy);
      return;
    }
    drawDust(target, out, {
      apart: stage.apart.get(),
      arrived: stage.arrived.get(),
      page: motion.pull.get() - motion.scrollY.get(),
      time: time.get(),
    });
  });

  return { canvasRef };
};

export { useStardust };
