import { StoryLink, StoryPhoto, StoryText } from "@/components/story";
import { HOME_CARD_RADIUS, HOME_IMAGE_SHADE } from "@/constants/components/home.const";
import { PALETTE } from "@/constants/palette.const";
import { TYPOGRAPHY_DETAIL, TYPOGRAPHY_LABEL } from "@/constants/typography.const";
import { registerComponent } from "@/utils/register-component.util";
import type { FC } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { IHomeCard } from "./interface";

const HomeCardBase: FC<IHomeCard> = ({
  ref,
  story,
  width,
  height,
  stage,
  lands,
}: IHomeCard & React.ComponentProps<typeof HomeCardBase>) => (
  <StoryLink story={story} style={{ width }} stage={stage} lands={lands}>
    <StoryPhoto
      ref={ref}
      story={story}
      width={width}
      height={height}
      radius={HOME_CARD_RADIUS}
      shade={HOME_IMAGE_SHADE}
      stage={stage}
      lands={lands}
    >
      <View style={styles.text}>
        <StoryText stage={stage} lands={lands}>
          <Text style={TYPOGRAPHY_LABEL} numberOfLines={2}>
            {story.headline}
          </Text>
        </StoryText>
        <StoryText stage={stage} lands={lands} line={1}>
          <Text style={styles.detail} numberOfLines={1}>
            {story.topic}
          </Text>
        </StoryText>
      </View>
    </StoryPhoto>
  </StoryLink>
);

const styles = StyleSheet.create({
  text: {
    ...StyleSheet.absoluteFill,
    justifyContent: "flex-end",
    padding: 14,
  },
  detail: { ...TYPOGRAPHY_DETAIL, color: PALETTE.body },
});

const HomeCard = registerComponent("HomeCard", HomeCardBase);

export { HomeCard };
