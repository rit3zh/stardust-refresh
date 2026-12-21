import { Easing, type Keyframe } from 'react-native-reanimated';

const SPLASH_DURATION_MS: number = 600;
const SPLASH_KEYFRAMES: ConstructorParameters<typeof Keyframe>[0] = {
  0: {
    transform: [{ scale: 1 }],
    opacity: 1,
  },
  20: {
    opacity: 1,
  },
  70: {
    opacity: 0,
    easing: Easing.elastic(0.7),
  },
  100: {
    opacity: 0,
    transform: [{ scale: 1 }],
    easing: Easing.elastic(0.7),
  },
};

export { SPLASH_DURATION_MS, SPLASH_KEYFRAMES };
