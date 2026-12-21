import type { ReactNode, Ref } from 'react';
import type { HostInstance, StyleProp, ViewStyle } from 'react-native';
import type { useAnimatedStyle } from 'react-native-reanimated';

import type { TStage } from '@/components/stardust';
import type { IStory } from '@/constants/interface';

type TPhotoStyle = ReturnType<typeof useAnimatedStyle<ViewStyle>>;

interface IArrival {
  stage: TStage;
  lands: number;
}

interface IStoryLink extends IArrival {
  story: IStory;
  style?: ViewStyle;
  children: ReactNode;
}

interface IStoryPhoto extends IArrival {
  ref?: Ref<HostInstance>;
  story: IStory;
  width: number;
  height: number;
  radius: number;
  photoStyle?: TPhotoStyle;
  shade?: string;
  children?: ReactNode;
}

interface IStoryText extends IArrival {
  line?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

export {
  type IArrival,
  type IStoryLink,
  type IStoryPhoto,
  type IStoryText,
  type TPhotoStyle,
};
