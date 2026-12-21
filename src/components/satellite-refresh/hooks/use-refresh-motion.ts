import { type SharedValue, useSharedValue } from 'react-native-reanimated';

import type { TRefreshMotion } from '../interface';

const useRefreshMotion = (): TRefreshMotion => {
  const pull: SharedValue<number> = useSharedValue<number>(0);
  const scrollY: SharedValue<number> = useSharedValue<number>(0);
  const working: SharedValue<number> = useSharedValue<number>(-1);
  const arrived: SharedValue<number> = useSharedValue<number>(-1);
  return { pull, scrollY, working, arrived };
};

export { useRefreshMotion };
