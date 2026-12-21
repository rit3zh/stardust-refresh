import type { FC } from 'react';
import { StyleSheet } from 'react-native';
import { Canvas } from 'react-native-webgpu';

import { registerComponent } from '@/utils/register-component.util';

import { useStardust } from './hooks/use-stardust';
import type { IStardust } from './interface';

const StardustBase: FC<IStardust> = ({
  ref,
  motion,
  stage,
  photos,
  galaxy,
  dish,
}: IStardust & React.ComponentProps<typeof StardustBase>) => {
  const { canvasRef } = useStardust({ ref, motion, stage, photos, galaxy, dish });

  return <Canvas ref={canvasRef} style={StyleSheet.absoluteFill} pointerEvents="none" />;
};

const Stardust = registerComponent('Stardust', StardustBase);

export { Stardust };
