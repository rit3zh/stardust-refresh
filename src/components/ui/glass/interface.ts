import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

interface IGlass {
  style?: StyleProp<ViewStyle>;
  interactive?: boolean;
  children?: ReactNode;
}

export { type IGlass };
