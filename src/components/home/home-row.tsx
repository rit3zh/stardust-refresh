import {
  getStoryDetail,
  StoryLink,
  StoryPhoto,
  StoryText,
} from "@/components/story";
import {
  HOME_ROW_HEIGHT,
  HOME_ROW_RADIUS,
  HOME_ROW_WIDTH,
} from "@/constants/components/home.const";
import { LAYOUT_MARGIN } from "@/constants/layout.const";
import {
  TYPOGRAPHY_DETAIL,
  TYPOGRAPHY_HEADLINE,
  TYPOGRAPHY_LABEL,
} from "@/constants/typography.const";
import { registerComponent } from "@/utils/register-component.util";
import type { FC } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { IHomeRow } from "./interface";

const HomeRowBase: FC<IHomeRow> = ({
  ref,
  story,
  stage,
  lands,
}: IHomeRow & React.ComponentProps<typeof HomeRowBase>) => (
  <StoryLink story={story} style={styles.row} stage={stage} lands={lands}>
    <StoryPhoto
      ref={ref}
      story={story}
      width={HOME_ROW_WIDTH}
      height={HOME_ROW_HEIGHT}
      radius={HOME_ROW_RADIUS}
      stage={stage}
      lands={lands}
    />
    <View style={styles.text}>
      <StoryText stage={stage} lands={lands}>
        <Text style={TYPOGRAPHY_LABEL}>{story.topic}</Text>
      </StoryText>
      <StoryText stage={stage} lands={lands} line={1}>
        <Text style={TYPOGRAPHY_HEADLINE} numberOfLines={2}>
          {story.headline}
        </Text>
      </StoryText>
      <StoryText stage={stage} lands={lands} line={2}>
        <Text style={TYPOGRAPHY_DETAIL}>{getStoryDetail(story)}</Text>
      </StoryText>
    </View>
  </StoryLink>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginHorizontal: LAYOUT_MARGIN,
    marginBottom: 14,
  },
  text: { flex: 1, gap: 4 },
});

const HomeRow = registerComponent("HomeRow", HomeRowBase);

export { HomeRow };
