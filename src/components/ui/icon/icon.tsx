import { SymbolView } from 'expo-symbols';
import type { FC } from 'react';

import { PALETTE } from '@/constants/palette.const';
import { registerComponent } from '@/utils/register-component.util';

import type { IIcon } from './interface';

const IconBase: FC<IIcon> = ({
  name,
  size = 20,
  color = PALETTE.text,
}: IIcon & React.ComponentProps<typeof IconBase>) => (
  <SymbolView name={name} size={size} tintColor={color} weight="medium" />
);

const Icon = registerComponent('Icon', IconBase);

export { Icon };
