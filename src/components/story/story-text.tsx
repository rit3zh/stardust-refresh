import type { FC } from 'react';
import type { ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { textDrop, textOpacity } from '@/components/stardust';
import { STORY_TEXT_RISE } from '@/constants/components/story.const';
import { registerComponent } from '@/utils/register-component.util';

import type { IStoryText } from './interface';

const StoryTextBase: FC<IStoryText> = ({
  stage,
  lands,
  line = 0,
  style,
  children,
}: IStoryText & React.ComponentProps<typeof StoryTextBase>) => {
  const fadeStyle = useAnimatedStyle<ViewStyle>(() => ({
    opacity: textOpacity(stage, lands, line),
    transform: [{ translateY: textDrop(stage, lands, line) * STORY_TEXT_RISE }],
  }));

  return <Animated.View style={[style, fadeStyle]}>{children}</Animated.View>;
};

const StoryText = registerComponent('StoryText', StoryTextBase);

export { StoryText };
