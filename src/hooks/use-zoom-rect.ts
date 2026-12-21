import { Image, useWindowDimensions } from "react-native";
import type { TZoomRect } from "./interface";

const useZoomRect = <T extends number>(
  photo: T,
  width: T,
  height: T,
): TZoomRect => {
  const screen = useWindowDimensions();

  const { width: photoWidth = 1, height: photoHeight = 1 } =
    Image.resolveAssetSource(photo) ?? {};
  const onCard = Math.max(width / photoWidth, height / photoHeight);
  const onScreen = Math.max(
    screen.width / photoWidth,
    screen.height / photoHeight,
  );
  const grownWidth = (width * onScreen) / onCard;
  const grownHeight = (height * onScreen) / onCard;
  return {
    x: (screen.width - grownWidth) / 2,
    y: (screen.height - grownHeight) / 2,
    width: grownWidth,
    height: grownHeight,
  };
};

export { useZoomRect };
