import type { IStory } from "@/constants/interface";
import { LAYOUT_GAP, LAYOUT_MARGIN } from "@/constants/layout.const";
import { registerComponent } from "@/utils/register-component.util";
import type { FC } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { HomeCard } from "./home-card";
import type { IHomeRail } from "./interface";
import { getLanding } from "./utils/edition.util";

const HomeRailBase: FC<IHomeRail> = ({
  stories,
  firstSlot,
  width,
  height,
  stage,
  flying,
  onPhoto,
}: IHomeRail & React.ComponentProps<typeof HomeRailBase>) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    decelerationRate="fast"
    snapToInterval={width + LAYOUT_GAP}
    contentContainerStyle={styles.rail}
  >
    {stories.map((story: IStory, index: number) => (
      <HomeCard
        key={index}
        ref={(view) => onPhoto(firstSlot + index, view)}
        story={story}
        width={width}
        height={height}
        stage={stage}
        lands={getLanding(flying, firstSlot + index)}
      />
    ))}
  </ScrollView>
);

const styles = StyleSheet.create({
  rail: { gap: LAYOUT_GAP, paddingHorizontal: LAYOUT_MARGIN },
});

const HomeRail = registerComponent("HomeRail", HomeRailBase);

export { HomeRail };
