import type { FC } from 'react';
import { ScrollView } from 'react-native';

import { registerComponent } from '@/utils/register-component.util';

import type { ISatelliteRefresh } from './interface';

const SatelliteRefreshBase: FC<ISatelliteRefresh> = ({
  children,
  backgroundColor,
}: ISatelliteRefresh & React.ComponentProps<typeof SatelliteRefreshBase>) => (
  <ScrollView style={{ flex: 1, backgroundColor }}>{children}</ScrollView>
);

const SatelliteRefresh = registerComponent('SatelliteRefresh', SatelliteRefreshBase);

export { SatelliteRefresh };
