import { GlassView } from 'expo-glass-effect';
import type { FC } from 'react';
import { StyleSheet, View } from 'react-native';

import { GLASS_AVAILABLE } from '@/constants/components/glass.const';
import { registerComponent } from '@/utils/register-component.util';

import type { IGlass } from './interface';

const GlassBase: FC<IGlass> = ({
  style,
  interactive,
  children,
}: IGlass & React.ComponentProps<typeof GlassBase>) => {
  if (!GLASS_AVAILABLE) return <View style={[styles.pane, style]}>{children}</View>;
  return (
    <GlassView style={style} colorScheme="dark" isInteractive={interactive}>
      {children}
    </GlassView>
  );
};

const styles = StyleSheet.create({
  pane: { backgroundColor: 'rgba(44,44,46,0.86)' },
});

const Glass = registerComponent('Glass', GlassBase);

export { Glass };
