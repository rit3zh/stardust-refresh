import { StoryLink, StoryPhoto, StoryText } from "@/components/story";
import {
  HOME_LEAD_RADIUS,
  HOME_LEAD_SHADE,
} from "@/constants/components/home.const";
import { PALETTE } from "@/constants/palette.const";
import { registerComponent } from "@/utils/register-component.util";
import type { FC } from "react";
import { Image, StyleSheet, Text, type ViewStyle } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
} from "react-native-reanimated";
import type { IHomeLead } from "./interface";

const HomeLeadBase: FC<IHomeLead> = ({
  story,
  width,
  height,
  shown,
  stage,
  lands,
}: IHomeLead & React.ComponentProps<typeof HomeLeadBase>) => {
  const { width: photoWidth = 1, height: photoHeight = 1 } =
    Image.resolveAssetSource(story.photo) ?? {};
  const fit: number = Math.max(width / photoWidth, height / photoHeight);

  // The photo always covers the part that shows, as the dust expects.
  const photoStyle = useAnimatedStyle<ViewStyle>(() => ({
    left: (width - photoWidth * fit) / 2,
    top: (height - photoHeight * fit) / 2,
    width: photoWidth * fit,
    height: photoHeight * fit,
    transform: [
      {
        scale:
          Math.max(shown.get() / photoWidth, height / photoHeight) / fit,
      },
    ],
  }));
  const textStyle = useAnimatedStyle<ViewStyle>(() => ({
    opacity: interpolate(
      shown.get(),
      [width * 0.75, width],
      [0, 1],
      Extrapolation.CLAMP,
    ),
    transform: [{ translateX: (width - shown.get()) / 2 }],
  }));

  return (
    <StoryLink story={story} style={{ width }} stage={stage} lands={lands}>
      <StoryPhoto
        story={story}
        width={width}
        height={height}
        radius={HOME_LEAD_RADIUS}
        photoStyle={photoStyle}
        shade={HOME_LEAD_SHADE}
        stage={stage}
        lands={lands}
      >
        <Animated.View style={[styles.text, textStyle]}>
          <StoryText stage={stage} lands={lands}>
            <Text style={styles.headline} numberOfLines={2}>
              {story.headline}
            </Text>
          </StoryText>
          <StoryText stage={stage} lands={lands} line={1}>
            <Text style={styles.topic} numberOfLines={1}>
              {story.topic}
            </Text>
          </StoryText>
        </Animated.View>
      </StoryPhoto>
    </StoryLink>
  );
};

const styles = StyleSheet.create({
  text: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    gap: 2,
    padding: 16,
  },
  headline: {
    color: PALETTE.text,
    fontSize: 15,
    lineHeight: 19,
    fontWeight: "600",
  },
  topic: { color: PALETTE.body, fontSize: 12, lineHeight: 16 },
});

const HomeLead = registerComponent("HomeLead", HomeLeadBase);

export { HomeLead };
