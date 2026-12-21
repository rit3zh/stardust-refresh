import type { FC } from 'react';

import { registerComponent } from '@/utils/register-component.util';

import type { IStardust } from './interface';

const StardustBase: FC<IStardust> = () => null;

const Stardust = registerComponent('Stardust', StardustBase);

export { Stardust };
