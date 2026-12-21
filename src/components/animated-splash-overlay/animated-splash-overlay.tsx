import {
  SPLASH_DURATION_MS,
  SPLASH_KEYFRAMES,
} from "@/constants/components/animated-splash-overlay.const";
import { registerComponent } from "@/utils/register-component.util";
import { Image } from "expo-image";
import * as SplashScreen from "expo-splash-screen";
import { type FC, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { Keyframe } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

const AnimatedSplashOverlayBase: FC = () => {
  const [animate, setAnimate] = useState<boolean>(false);
  const [visible, setVisible] = useState<boolean>(true);

  if (!visible) return null;

  const logo = (
    <Image
      style={styles.image}
      source={require("@/assets/images/expo-logo.png")}
    />
  );

  return animate ? (
    <Animated.View
      entering={new Keyframe(SPLASH_KEYFRAMES)
        .duration(SPLASH_DURATION_MS)
        .withCallback((__finished) => {
          "worklet";
          if (__finished) scheduleOnRN(setVisible, false);
        })}
      style={styles.overlay}
    >
      {logo}
    </Animated.View>
  ) : (
    <View
      onLayout={() => {
        SplashScreen.hideAsync().finally(() => setAnimate(true));
      }}
      style={styles.overlay}
    >
      {logo}
    </View>
  );
};

const styles = StyleSheet.create({
  image: {
    width: 76,
    height: 71,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "#208AEF",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  },
});

const AnimatedSplashOverlay = registerComponent(
  "AnimatedSplashOverlay",
  AnimatedSplashOverlayBase,
);

export { AnimatedSplashOverlay };
