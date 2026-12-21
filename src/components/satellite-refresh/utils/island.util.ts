import {
  SATELLITE_ISLAND_HALF_HEIGHT,
  SATELLITE_ISLAND_HALF_WIDTH,
  SATELLITE_ISLAND_MIN_INSET,
  SATELLITE_ISLAND_OFFSCREEN_Y,
} from '@/constants/components/satellite-refresh.const';

import type { IIsland } from '../interface';

const getIsland = (topInset: number): IIsland => {
  const hasIsland: boolean =
    process.env.EXPO_OS === 'ios' && topInset >= SATELLITE_ISLAND_MIN_INSET;
  return {
    y: hasIsland ? topInset * 0.52 : SATELLITE_ISLAND_OFFSCREEN_Y,
    halfWidth: hasIsland ? SATELLITE_ISLAND_HALF_WIDTH : 0,
    halfHeight: hasIsland ? SATELLITE_ISLAND_HALF_HEIGHT : 0,
  };
};

export { getIsland };
