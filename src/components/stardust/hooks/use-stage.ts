import { STARDUST_IDLE } from "@/constants/components/stardust.const";
import { type SharedValue, useSharedValue } from "react-native-reanimated";
import type { TStage } from "../interface";

const useStage = (): TStage => {
  const apart: SharedValue<number> = useSharedValue<number>(STARDUST_IDLE);
  const arrived: SharedValue<number> = useSharedValue<number>(STARDUST_IDLE);
  return { apart, arrived };
};

export { useStage };
