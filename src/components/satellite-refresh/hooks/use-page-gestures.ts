import {
  type NativeGesture,
  type PanGesture,
  type PanGestureActiveEvent,
  useNativeGesture,
  usePanGesture,
} from 'react-native-gesture-handler';
import {
  type ScrollEvent,
  type ScrollHandlerProcessed,
  useAnimatedScrollHandler,
} from 'react-native-reanimated';

import {
  REFRESH_GIVE,
  REFRESH_MAX_PULL,
  REFRESH_PHASE_HELD,
  REFRESH_PHASE_IDLE,
  REFRESH_PHASE_RETURNING,
} from '@/constants/components/satellite-refresh.const';

import type { IPageGesturesOptions, TPageGestures } from '../interface';

const usePageGestures = ({
  motion,
  phase,
  armed,
  startY,
  fingerY,
  letGo,
}: IPageGesturesOptions): TPageGestures => {
  const { pull, scrollY } = motion;

  const pan: PanGesture = usePanGesture({
    activeOffsetY: [-8, 8],
    failOffsetX: [-12, 12],
    onUpdate: (event: PanGestureActiveEvent) => {
      fingerY.set(event.absoluteY);
      const free: boolean =
        phase.get() === REFRESH_PHASE_IDLE || phase.get() === REFRESH_PHASE_RETURNING;
      if (free && scrollY.get() <= 0 && event.velocityY > 0) {
        const from: number = Math.max(pull.get(), 0);
        startY.set(
          event.absoluteY - (REFRESH_MAX_PULL * from) / (REFRESH_MAX_PULL - from) / REFRESH_GIVE
        );
        armed.set(false);
        phase.set(REFRESH_PHASE_HELD);
      }
    },
    onDeactivate: (event: PanGestureActiveEvent) => letGo(event.velocityY),
  });
  const scroll: NativeGesture = useNativeGesture({ simultaneousWith: pan });

  const onScroll: ScrollHandlerProcessed = useAnimatedScrollHandler((event: ScrollEvent) => {
    scrollY.set(event.contentOffset.y);
  });

  return { pan, scroll, onScroll };
};

export { usePageGestures };
