import { landing } from "@/components/stardust";
import { StoryText } from "@/components/story";
import {
  HOME_DOT_GAP,
  HOME_LEAD_HEIGHT,
  HOME_LEAD_RADIUS,
} from "@/constants/components/home.const";
import type { IStory } from "@/constants/interface";
import MaterialCarousel from "@/shared/components/molecules/material-carousel";
import { getTracks } from "@/shared/components/molecules/material-carousel/track";
import type { ICarouselTrack } from "@/shared/components/molecules/material-carousel/types";
import { registerComponent } from "@/utils/register-component.util";
import { type FC, useCallback, useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { type SharedValue, useSharedValue } from "react-native-reanimated";
import { HomeDot } from "./home-dot";
import { HomeLead } from "./home-lead";
import type { IHomeCarousel } from "./interface";
import { getLanding } from "./utils/edition.util";

const HomeCarouselBase: FC<IHomeCarousel> = ({
  stories,
  stage,
  flying,
  onPhoto,
}: IHomeCarousel & React.ComponentProps<typeof HomeCarouselBase>) => {
  const screen: number = useWindowDimensions().width;
  const [openIndex, setOpenIndex] = useState<number>(0);
  const page = useSharedValue<number>(0);

  const renderItem = useCallback(
    (
      story: IStory,
      index: number,
      width: number,
      shown: SharedValue<number>,
    ) => (
      <HomeLead
        story={story}
        width={width}
        height={HOME_LEAD_HEIGHT}
        shown={shown}
        stage={stage}
        lands={getLanding(flying, index)}
      />
    ),
    [stage, flying],
  );

  return (
    <>
      <View>
        <MaterialCarousel
          data={stories}
          height={HOME_LEAD_HEIGHT}
          radius={HOME_LEAD_RADIUS}
          page={page}
          openIndex={openIndex}
          onOpenChange={setOpenIndex}
          renderItem={renderItem}
        />
        {/* The cards only move by transform, so these mark where each one shows, for the dust. */}
        {getTracks(stories.length, screen).map(
          ({ lefts, widths }: ICarouselTrack, index: number) => (
            <View
              key={index}
              ref={(view) => onPhoto(index, view)}
              collapsable={false}
              style={[
                styles.place,
                { left: lefts[openIndex], width: widths[openIndex] },
              ]}
            />
          ),
        )}
      </View>
      <StoryText style={styles.dots} stage={stage} lands={landing(0)}>
        {stories.map((_: IStory, index: number) => (
          <HomeDot
            key={index}
            index={index}
            count={stories.length}
            page={page}
          />
        ))}
      </StoryText>
    </>
  );
};

const styles = StyleSheet.create({
  place: { position: "absolute", top: 0, bottom: 0, pointerEvents: "none" },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: HOME_DOT_GAP,
    marginTop: 16,
  },
});

const HomeCarousel = registerComponent("HomeCarousel", HomeCarouselBase);

export { HomeCarousel };
