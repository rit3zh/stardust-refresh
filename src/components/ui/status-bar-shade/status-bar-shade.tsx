import type { FC } from 'react';
import { StyleSheet, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  STATUS_BAR_SHADE_AFTER,
  STATUS_BAR_SHADE_DISTANCE,
  STATUS_BAR_SHADE_OVERHANG,
} from '@/constants/components/status-bar-shade.const';
import { PALETTE } from '@/constants/palette.const';
import { clamp01 } from '@/utils/easing.util';
import { registerComponent } from '@/utils/register-component.util';

import type { IStatusBarShade } from './interface';

const StatusBarShadeBase: FC<IStatusBarShade> = ({
  scrollY,
  after = STATUS_BAR_SHADE_AFTER,
}: IStatusBarShade & React.ComponentProps<typeof StatusBarShadeBase>) => {
  const height: number = useSafeAreaInsets().top + STATUS_BAR_SHADE_OVERHANG;
  const fadeStyle = useAnimatedStyle<ViewStyle>(() => ({
    opacity: clamp01((scrollY.get() - after) / STATUS_BAR_SHADE_DISTANCE),
  }));

  return <Animated.View style={[styles.shade, { height }, fadeStyle]} pointerEvents="none" />;
};

const styles = StyleSheet.create({
  shade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundImage: `linear-gradient(to bottom, ${PALETTE.background} 40%, ${PALETTE.background}00 100%)`,
  },
});

const StatusBarShade = registerComponent('StatusBarShade', StatusBarShadeBase);

export { StatusBarShade };
