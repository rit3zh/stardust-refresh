import { RoundButton } from "@/components/ui/round-button";
import { ROUND_BUTTON_SIZE } from "@/constants/components/round-button.const";
import { LAYOUT_MARGIN } from "@/constants/layout.const";
import { registerComponent } from "@/utils/register-component.util";
import { Image } from "expo-image";
import type { FC } from "react";
import { StyleSheet, View } from "react-native";
import type { IHomeHeader } from "./interface";

const HomeHeaderBase: FC<IHomeHeader> = ({
  onLaunch,
}: IHomeHeader & React.ComponentProps<typeof HomeHeaderBase>) => (
  <View style={styles.bar}>
    <RoundButton
      icon={{
        ios: "antenna.radiowaves.left.and.right",
        android: "satellite_alt",
        web: "satellite_alt",
      }}
      label="Get the latest news"
      onPress={onLaunch}
    />
    <Image
      source={require("@/assets/images/space/wordmark.svg")}
      style={styles.wordmark}
      contentFit="contain"
      accessibilityLabel="Orbit"
    />
    <Image
      source={require("@/assets/images/space/visor.jpg")}
      style={styles.avatar}
      accessibilityLabel="Profile"
    />
  </View>
);

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: LAYOUT_MARGIN,
    paddingTop: 4,
  },
  wordmark: { width: 92, height: 22 },
  avatar: {
    width: ROUND_BUTTON_SIZE,
    height: ROUND_BUTTON_SIZE,
    borderRadius: ROUND_BUTTON_SIZE / 2,
  },
});

const HomeHeader = registerComponent("HomeHeader", HomeHeaderBase);

export { HomeHeader };
