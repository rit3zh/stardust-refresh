import type { FC } from 'react';
import { Text } from 'react-native';

import { registerComponent } from '@/utils/register-component.util';

import type { IStatusLabel } from './interface';

const StatusLabelBase: FC<IStatusLabel> = ({
  children,
  style,
}: IStatusLabel & React.ComponentProps<typeof StatusLabelBase>) => (
  <Text style={style} accessibilityLiveRegion="polite">
    {children}
  </Text>
);

const StatusLabel = registerComponent('StatusLabel', StatusLabelBase);

export { StatusLabel };
