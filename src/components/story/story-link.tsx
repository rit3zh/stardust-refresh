import { Link } from 'expo-router';
import { type FC, useState } from 'react';
import { Pressable } from 'react-native';
import { useAnimatedReaction } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { textOpacity } from '@/components/stardust';
import { registerComponent } from '@/utils/register-component.util';

import type { IStoryLink } from './interface';

const StoryLinkBase: FC<IStoryLink> = ({
  story,
  stage,
  lands,
  style,
  children,
}: IStoryLink & React.ComponentProps<typeof StoryLinkBase>) => {
  const [whole, setWhole] = useState<boolean>(true);

  useAnimatedReaction<boolean>(
    () => textOpacity(stage, lands) === 1 || stage.arrived.get() >= lands,
    (now: boolean, before: boolean | null) => {
      if (before !== null && now !== before) scheduleOnRN(setWhole, now);
    }
  );

  return (
    <Link href={{ pathname: '/photo/[id]', params: { id: story.id } }} asChild>
      <Pressable disabled={!whole} accessibilityLabel={story.headline} style={style}>
        {children}
      </Pressable>
    </Link>
  );
};

const StoryLink = registerComponent('StoryLink', StoryLinkBase);

export { StoryLink };
