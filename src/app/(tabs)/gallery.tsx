import type { FC } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  type ScrollEvent,
  type ScrollHandlerProcessed,
  type SharedValue,
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';

import { GalleryTile } from '@/components/gallery';
import { StatusBarShade } from '@/components/ui/status-bar-shade';
import { GALLERY_COLUMNS, GALLERY_SEAM } from '@/constants/components/gallery.const';
import type { IStory } from '@/constants/interface';
import { NEWS_IMAGES } from '@/constants/news.const';
import { PALETTE } from '@/constants/palette.const';

const GalleryScreen: FC = () => {
  const width: number =
    (useWindowDimensions().width - GALLERY_SEAM * (GALLERY_COLUMNS - 1)) / GALLERY_COLUMNS;
  const scrollY: SharedValue<number> = useSharedValue<number>(0);
  const onScroll: ScrollHandlerProcessed = useAnimatedScrollHandler((event: ScrollEvent) => {
    scrollY.set(event.contentOffset.y + event.contentInset.top);
  });

  return (
    <View style={styles.screen}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.content}>
        {NEWS_IMAGES.map((story: IStory) => (
          <GalleryTile key={story.id} story={story} width={width} />
        ))}
      </Animated.ScrollView>
      <StatusBarShade scrollY={scrollY} />
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PALETTE.background },
  content: { flexDirection: 'row', flexWrap: 'wrap', gap: GALLERY_SEAM, paddingBottom: 24 },
});

export default GalleryScreen;
