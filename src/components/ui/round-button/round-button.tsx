import type { FC } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import {
  ROUND_BUTTON_ICON_SIZE,
  ROUND_BUTTON_SIZE,
} from '@/constants/components/round-button.const';
import { registerComponent } from '@/utils/register-component.util';

import { Glass } from '../glass';
import { Icon } from '../icon';
import type { IRoundButton } from './interface';

const RoundButtonBase: FC<IRoundButton> = ({
  icon,
  label,
  onPress,
  style,
}: IRoundButton & React.ComponentProps<typeof RoundButtonBase>) => (
  <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={style}>
    <Glass style={styles.round} interactive>
      <Icon name={icon} size={ROUND_BUTTON_ICON_SIZE} />
    </Glass>
  </Pressable>
);

const styles = StyleSheet.create({
  round: {
    width: ROUND_BUTTON_SIZE,
    height: ROUND_BUTTON_SIZE,
    borderRadius: ROUND_BUTTON_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const RoundButton = registerComponent('RoundButton', RoundButtonBase);

export { RoundButton };
