import { VOYAGER_ICON, VOYAGER_TICK_MS } from "@/constants/components/sky.const";
import { useNow } from "@/hooks/use-now";
import { registerComponent } from "@/utils/register-component.util";
import type { FC } from "react";
import { SkyTile } from "./sky-tile";
import { getVoyagerDistance } from "./utils/sky.util";

const VoyagerTileBase: FC = () => {
  const distance: number = getVoyagerDistance(useNow(VOYAGER_TICK_MS));

  return (
    <SkyTile
      icon={VOYAGER_ICON}
      label="Voyager 1"
      value={Math.floor(distance).toLocaleString("en-US")}
      detail="km from Earth"
    />
  );
};

const VoyagerTile = registerComponent("VoyagerTile", VoyagerTileBase);

export { VoyagerTile };
