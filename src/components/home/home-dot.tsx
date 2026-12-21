import {
  HOME_DOT_FULL_COUNT,
  HOME_DOT_SCALES,
  HOME_DOT_SIZE,
} from "@/constants/components/home.const";
import { PALETTE } from "@/constants/palette.const";
import { registerComponent } from "@/utils/register-component.util";
import type { FC } from "react";
import { StyleSheet, type ViewStyle } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
} from "react-native-reanimated";
import type { IHomeDot } from "./interface";

const SCALE_STEPS: number[] = HOME_DOT_SCALES.map(
  (_: number, step: number) => step,
);

const HomeDotBase: FC<IHomeDot> = ({
  index,
  count,
  page,
}: IHomeDot & React.ComponentProps<typeof HomeDotBase>) => {
  const dotStyle = useAnimatedStyle<ViewStyle>(() => {
    const near: number = Math.max(1 - Math.abs(index - page.get()), 0);
    const first: number = Math.min(
      Math.max(page.get() - 1, 0),
      Math.max(count - HOME_DOT_FULL_COUNT, 0),
    );
    const last: number = first + HOME_DOT_FULL_COUNT - 1;
    const outside: number = Math.max(first - index, index - last, 0);
    return {
      opacity: 0.32 + 0.68 * near,
      transform: [
        {
          scale: interpolate(
            outside,
            SCALE_STEPS,
            [...HOME_DOT_SCALES],
            Extrapolation.CLAMP,
          ),
        },
      ],
    };
  });

  return <Animated.View style={[styles.dot, dotStyle]} />;
};

const styles = StyleSheet.create({
  dot: {
    width: HOME_DOT_SIZE,
    height: HOME_DOT_SIZE,
    borderRadius: HOME_DOT_SIZE / 2,
    backgroundColor: PALETTE.text,
  },
});

const HomeDot = registerComponent("HomeDot", HomeDotBase);

export { HomeDot };
