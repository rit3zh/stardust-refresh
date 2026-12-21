import { StoryText } from "@/components/story";
import { Icon } from "@/components/ui/icon";
import {
  HOME_ENTER_AFTER_MS,
  HOME_ENTER_MS,
  HOME_ENTER_RISE,
  HOME_ENTER_STAGGER_MS,
  HOME_SECTION_GAP,
} from "@/constants/components/home.const";
import { LAYOUT_MARGIN } from "@/constants/layout.const";
import { PALETTE } from "@/constants/palette.const";
import { TYPOGRAPHY_DETAIL, TYPOGRAPHY_SECTION } from "@/constants/typography.const";
import { registerComponent } from "@/utils/register-component.util";
import { Link } from "expo-router";
import type { FC } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import Animated, { Easing, FadeInDown } from "react-native-reanimated";
import type { IHomeSection } from "./interface";

const HomeSectionBase: FC<IHomeSection> = ({
  order,
  title,
  viewAll,
  stage,
  lands,
  children,
}: IHomeSection & React.ComponentProps<typeof HomeSectionBase>) => (
  <Animated.View
    style={styles.section}
    entering={FadeInDown.delay(HOME_ENTER_AFTER_MS + order * HOME_ENTER_STAGGER_MS)
      .duration(HOME_ENTER_MS)
      .easing(Easing.out(Easing.cubic))
      .withInitialValues({
        opacity: 0,
        transform: [{ translateY: HOME_ENTER_RISE }],
      })}
  >
    <StoryText style={styles.heading} stage={stage} lands={lands}>
      <Text style={TYPOGRAPHY_SECTION} accessibilityRole="header">
        {title}
      </Text>
      {viewAll && (
        <Link href={viewAll} asChild>
          <Pressable
            style={styles.link}
            hitSlop={12}
            accessibilityRole="link"
            accessibilityLabel={`View all ${title}`}
          >
            <Text style={TYPOGRAPHY_DETAIL}>View all</Text>
            <Icon
              name={{
                ios: "chevron.right",
                android: "chevron_right",
                web: "chevron_right",
              }}
              size={12}
              color={PALETTE.secondary}
            />
          </Pressable>
        </Link>
      )}
    </StoryText>
    {children}
  </Animated.View>
);

const styles = StyleSheet.create({
  section: { marginTop: HOME_SECTION_GAP },
  heading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: LAYOUT_MARGIN,
    marginBottom: 12,
  },
  link: { flexDirection: "row", alignItems: "center", gap: 4 },
});

const HomeSection = registerComponent("HomeSection", HomeSectionBase);

export { HomeSection };
