import { Glass } from "@/components/ui/glass";
import { RoundButton } from "@/components/ui/round-button";
import {
  STORY_BLUR_DISTANCE,
  STORY_BLUR_RADIUS,
  STORY_PEEK,
} from "@/constants/components/story.const";
import type { IStory } from "@/constants/interface";
import { LAYOUT_MARGIN } from "@/constants/layout.const";
import { NEWS_STORIES_BY_ID } from "@/constants/news.const";
import { PALETTE } from "@/constants/palette.const";
import { TYPOGRAPHY_HEADLINE } from "@/constants/typography.const";
import { clamp01 } from "@/utils/easing.util";
import { formatLongDate } from "@/utils/format-date.util";
import { Image } from "expo-image";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import type { FC } from "react";
import {
  Pressable,
  Share,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ViewStyle,
} from "react-native";
import Animated, {
  type ScrollEvent,
  type ScrollHandlerProcessed,
  type SharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import {
  type EdgeInsets,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

const StoryScreen: FC = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets: EdgeInsets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const scrollY: SharedValue<number> = useSharedValue<number>(0);
  const onScroll: ScrollHandlerProcessed = useAnimatedScrollHandler(
    (event: ScrollEvent) => {
      scrollY.set(event.contentOffset.y);
    },
  );
  const softStyle = useAnimatedStyle<ViewStyle>(() => ({
    opacity: clamp01(scrollY.get() / STORY_BLUR_DISTANCE),
  }));

  const story: IStory | undefined = NEWS_STORIES_BY_ID.get(id);
  if (!story) return <Redirect href="/" />;

  const [lead, ...paragraphs] = story.body;
  const firstPage: number =
    height - (paragraphs.length > 0 ? STORY_PEEK : insets.bottom + 12);

  return (
    <View style={styles.screen}>
      <Image
        source={story.photo}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
      />
      <View style={[StyleSheet.absoluteFill, styles.shade]} />
      <Animated.View style={[StyleSheet.absoluteFill, softStyle]}>
        <Image
          source={story.photo}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          blurRadius={STORY_BLUR_RADIUS}
        />
        <View style={[StyleSheet.absoluteFill, styles.dim]} />
      </Animated.View>

      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={1}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={[
          styles.text,
          { paddingBottom: insets.bottom + 24 },
        ]}
      >
        <View style={[styles.first, { minHeight: firstPage }]}>
          <Text style={styles.topic}>
            {story.topic} · {formatLongDate(story.date)}
          </Text>
          <Text style={styles.title} accessibilityRole="header">
            {story.headline}
          </Text>
          <Text style={styles.paragraph}>{lead}</Text>
        </View>
        {paragraphs.map((paragraph: string, index: number) => (
          <Text key={index} style={styles.paragraph}>
            {paragraph}
          </Text>
        ))}
        <View style={styles.notes}>
          {story.kind === "article" && (
            <Text style={styles.note}>“{story.title}”</Text>
          )}
          {story.author && (
            <Text style={styles.note}>Written by {story.author}</Text>
          )}
          {story.caption && <Text style={styles.note}>{story.caption}</Text>}
          <Text style={styles.note}>Image credit: {story.credit}</Text>
        </View>
        <Pressable
          onPress={() => WebBrowser.openBrowserAsync(story.url)}
          accessibilityRole="link"
        >
          <Glass style={styles.source} interactive>
            <Text style={TYPOGRAPHY_HEADLINE}>Read Full Story</Text>
          </Glass>
        </Pressable>
      </Animated.ScrollView>

      <RoundButton
        icon={{ ios: "xmark", android: "close", web: "close" }}
        label="Close"
        onPress={() =>
          router.canGoBack() ? router.back() : router.replace("/")
        }
        style={[styles.button, { top: insets.top + 4, left: LAYOUT_MARGIN }]}
      />
      <RoundButton
        icon={{ ios: "square.and.arrow.up", android: "share", web: "share" }}
        label="Share"
        onPress={() =>
          Share.share(
            process.env.EXPO_OS === "ios"
              ? { url: story.url }
              : { title: story.title, message: story.url },
          )
        }
        style={[styles.button, { top: insets.top + 4, right: LAYOUT_MARGIN }]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PALETTE.background },
  shade: {
    backgroundImage:
      "linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,0) 42%, rgba(0,0,0,0.6) 66%, rgba(0,0,0,0.9) 100%)",
  },
  dim: { backgroundColor: "rgba(0,0,0,0.66)" },
  text: { paddingHorizontal: 24 },
  first: { justifyContent: "flex-end" },
  topic: {
    color: PALETTE.body,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "600",
  },
  title: {
    color: PALETTE.text,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "700",
    marginTop: 4,
    marginBottom: 12,
  },
  paragraph: {
    color: PALETTE.body,
    fontSize: 17,
    lineHeight: 25,
    marginBottom: 18,
  },
  notes: { gap: 8, marginTop: 8 },
  note: { color: PALETTE.secondary, fontSize: 13, lineHeight: 18 },
  source: {
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 24,
  },
  button: { position: "absolute" },
});

export default StoryScreen;
