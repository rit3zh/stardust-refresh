import { Host, Text } from '@expo/ui/swift-ui';
import {
  Animation,
  animation,
  contentTransition,
  font,
  foregroundStyle,
  frame,
  kerning,
  lineLimit,
  textCase,
} from '@expo/ui/swift-ui/modifiers';
import type { FC } from 'react';
import { StyleSheet } from 'react-native';

import {
  STATUS_LABEL_ROLL_SECONDS,
  STATUS_LABEL_WEIGHTS,
} from '@/constants/components/satellite-refresh.const';
import { registerComponent } from '@/utils/register-component.util';

import type { IStatusLabel } from './interface';

const StatusLabelBase: FC<IStatusLabel> = ({
  children,
  step,
  style,
}: IStatusLabel & React.ComponentProps<typeof StatusLabelBase>) => {
  const { color, fontFamily, fontSize, fontWeight, letterSpacing, textTransform } =
    StyleSheet.flatten(style) ?? {};

  return (
    <Host style={styles.host} ignoreSafeArea="all" colorScheme="dark">
      <Text
        modifiers={[
          font({
            family: fontFamily,
            size: fontSize,
            weight: STATUS_LABEL_WEIGHTS[`${fontWeight}`],
          }),
          kerning(letterSpacing),
          lineLimit(1),
          ...(typeof color === 'string' ? [foregroundStyle(color)] : []),
          ...(textTransform === 'uppercase' ? [textCase('uppercase')] : []),
          contentTransition('numericText'),
          frame({ maxWidth: Infinity, maxHeight: Infinity, alignment: 'center' }),
          animation(Animation.snappy({ duration: STATUS_LABEL_ROLL_SECONDS }), step),
        ]}>
        {children}
      </Text>
    </Host>
  );
};

const styles = StyleSheet.create({
  host: { alignSelf: 'stretch', height: 32, marginVertical: -10 },
});

const StatusLabel = registerComponent('StatusLabel', StatusLabelBase);

export { StatusLabel };
