import type { StyleProp, ViewStyle } from 'react-native';

import type { TIconName } from '../icon';

interface IRoundButton {
  icon: TIconName;
  label: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

export { type IRoundButton };
