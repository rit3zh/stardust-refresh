import type { SharedValue } from 'react-native-reanimated';

interface IStatusBarShade {
  scrollY: SharedValue<number>;
  after?: number;
}

export { type IStatusBarShade };
