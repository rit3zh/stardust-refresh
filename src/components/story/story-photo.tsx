import { Image } from 'expo-image';
import { Link } from 'expo-router';
import type { FC } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { photoOpacity, shadeOpacity } from '@/components/stardust';
import { STORY_PHOTO_TRANSITION_MS } from '@/constants/components/story.const';
import type { TZoomRect } from '@/hooks/interface';
import { useZoomRect } from '@/hooks/use-zoom-rect';
import { registerComponent } from '@/utils/register-component.util';

import type { IStoryPhoto } from './interface';

const StoryPhotoBase: FC<IStoryPhoto> = ({
  ref,
  story,
  width,
  height,
  radius,
  photoStyle: moveStyle,
  shade,
  stage,
  lands,
  children,
}: IStoryPhoto & React.ComponentProps<typeof StoryPhotoBase>) => {
  const photoStyle = useAnimatedStyle<ViewStyle>(() => ({ opacity: photoOpacity(stage, lands) }));
  const shadeStyle = useAnimatedStyle<ViewStyle>(() => ({ opacity: shadeOpacity(stage) }));
  const zoomRect: TZoomRect = useZoomRect(story.photo, width, height);

  return (
    <Link.AppleZoom alignmentRect={zoomRect}>
      <View
        ref={ref}
        collapsable={false}
        style={{ ...styles.photo, width, height, borderRadius: radius }}>
        <Animated.View style={[StyleSheet.absoluteFill, photoStyle]}>
          <Animated.View style={[StyleSheet.absoluteFill, moveStyle]}>
            <Image
              source={story.photo}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              transition={STORY_PHOTO_TRANSITION_MS}
            />
          </Animated.View>
          {shade && (
            <Animated.View
              style={[StyleSheet.absoluteFill, { backgroundImage: shade }, shadeStyle]}
            />
          )}
          <View style={[StyleSheet.absoluteFill, styles.edge, { borderRadius: radius }]} />
        </Animated.View>
        {children}
      </View>
    </Link.AppleZoom>
  );
};

const styles = StyleSheet.create({
  photo: { overflow: 'hidden', borderCurve: 'continuous' },
  edge: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.16)',
    borderCurve: 'continuous',
  },
});

const StoryPhoto = registerComponent('StoryPhoto', StoryPhotoBase);

export { StoryPhoto };
