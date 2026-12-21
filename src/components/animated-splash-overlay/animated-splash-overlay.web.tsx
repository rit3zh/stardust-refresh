import { registerComponent } from "@/utils/register-component.util";
import type { FC } from "react";

const AnimatedSplashOverlayBase: FC = () => null;
const AnimatedSplashOverlay = registerComponent(
  "AnimatedSplashOverlay",
  AnimatedSplashOverlayBase,
);

export { AnimatedSplashOverlay };
