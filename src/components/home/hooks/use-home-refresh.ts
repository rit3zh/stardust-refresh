import {
  type ISatelliteRefreshHandle,
  useRefreshMotion,
} from "@/components/satellite-refresh";
import { type IStardustHandle, useStage } from "@/components/stardust";
import type { IEdition } from "@/constants/interface";
import { HOME_FIRST_FLYING } from "@/constants/components/home.const";
import { NEWS_EDITIONS } from "@/constants/news.const";
import { useRef, useState } from "react";
import { type HostInstance, useWindowDimensions } from "react-native";
import type { THomeRefresh, TPhotoView } from "../interface";
import {
  downloadEdition,
  findVisibleSlots,
  measureTravellers,
} from "../utils/edition.util";

const useHomeRefresh = (): THomeRefresh => {
  const { width, height } = useWindowDimensions();
  const [current, setCurrent] = useState<number>(0);
  const [flying, setFlying] = useState<readonly number[]>(HOME_FIRST_FLYING);
  const edition: IEdition = NEWS_EDITIONS[current];

  const motion = useRefreshMotion();
  const stage = useStage();
  const satelliteRef = useRef<ISatelliteRefreshHandle>(null);
  const stardustRef = useRef<IStardustHandle>(null);
  const pageRef = useRef<HostInstance>(null);
  const photosRef = useRef<TPhotoView[]>([]);

  const refresh = async () => {
    const next = (current + 1) % NEWS_EDITIONS.length;
    const visible = findVisibleSlots(photosRef.current, width, height);
    setFlying(visible);
    const travellers = measureTravellers(
      edition,
      NEWS_EDITIONS[next],
      pageRef.current,
      photosRef.current,
      visible,
    );
    await Promise.all([
      downloadEdition(),
      stardustRef.current?.scatter(travellers),
    ]);
    setCurrent(next);
  };

  return {
    edition,
    flying,
    motion,
    stage,
    satelliteRef,
    stardustRef,
    pageRef,
    photosRef,
    refresh,
  };
};

export { useHomeRefresh };
