import { MoonTile, VoyagerTile } from "@/components/sky";
import { landing } from "@/components/stardust";
import { StoryText } from "@/components/story";
import {
  HOME_IMAGE_SHAPE,
  HOME_IMAGE_WIDTH,
  HOME_LEAD_COUNT,
} from "@/constants/components/home.const";
import type { IStory } from "@/constants/interface";
import { LAYOUT_GAP, LAYOUT_MARGIN } from "@/constants/layout.const";
import { registerComponent } from "@/utils/register-component.util";
import type { FC } from "react";
import { StyleSheet, useWindowDimensions } from "react-native";
import { HomeCarousel } from "./home-carousel";
import { HomeRail } from "./home-rail";
import { HomeRow } from "./home-row";
import { HomeSection } from "./home-section";
import type { IHomeContent, IHomeSlots } from "./interface";
import { getLanding } from "./utils/edition.util";

const HomeContentBase: FC<IHomeContent> = ({
  edition,
  stage,
  flying,
  onPhoto,
}: IHomeContent & React.ComponentProps<typeof HomeContentBase>) => {
  const { width } = useWindowDimensions();
  const imageWidth: number = Math.round(width * HOME_IMAGE_WIDTH);
  const firstRow: number = HOME_LEAD_COUNT + edition.images.length;
  const slots: IHomeSlots = { stage, flying, onPhoto };
  const last: number = landing(flying.length);

  return (
    <>
      <HomeSection order={0} title="Latest News" stage={stage} lands={landing(0)}>
        <HomeCarousel
          {...slots}
          stories={edition.stories.slice(0, HOME_LEAD_COUNT)}
        />
      </HomeSection>
      <HomeSection
        order={1}
        title="NASA Photos"
        viewAll="/gallery"
        stage={stage}
        lands={getLanding(flying, HOME_LEAD_COUNT)}
      >
        <HomeRail
          {...slots}
          stories={edition.images}
          firstSlot={HOME_LEAD_COUNT}
          width={imageWidth}
          height={Math.round(imageWidth * HOME_IMAGE_SHAPE)}
        />
      </HomeSection>
      <HomeSection order={2} title="Right Now" stage={stage} lands={last}>
        <StoryText style={styles.tiles} stage={stage} lands={last}>
          <VoyagerTile />
          <MoonTile />
        </StoryText>
      </HomeSection>
      <HomeSection order={3} title="More Stories" stage={stage} lands={last}>
        {edition.stories
          .slice(HOME_LEAD_COUNT)
          .map((story: IStory, index: number) => (
            <HomeRow
              key={index}
              ref={(view) => onPhoto(firstRow + index, view)}
              story={story}
              stage={stage}
              lands={getLanding(flying, firstRow + index)}
            />
          ))}
      </HomeSection>
    </>
  );
};

const styles = StyleSheet.create({
  tiles: {
    flexDirection: "row",
    gap: LAYOUT_GAP,
    marginHorizontal: LAYOUT_MARGIN,
  },
});

const HomeContent = registerComponent("HomeContent", HomeContentBase);

export { HomeContent };
