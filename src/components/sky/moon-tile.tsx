import { MOON_TICK_MS } from "@/constants/components/sky.const";
import { useNow } from "@/hooks/use-now";
import { registerComponent } from "@/utils/register-component.util";
import type { FC } from "react";
import type { IMoon } from "./interface";
import { SkyTile } from "./sky-tile";
import { getMoon } from "./utils/sky.util";

const MoonTileBase: FC = () => {
  const moon: IMoon = getMoon(useNow(MOON_TICK_MS));

  return (
    <SkyTile
      icon={moon.icon}
      label="Moon"
      value={moon.name}
      detail={`${Math.round(moon.lit * 100)}% lit`}
    />
  );
};

const MoonTile = registerComponent("MoonTile", MoonTileBase);

export { MoonTile };
