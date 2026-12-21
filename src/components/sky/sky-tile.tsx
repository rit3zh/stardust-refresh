import { Icon } from "@/components/ui/icon";
import { SKY_ICON_SIZE, SKY_TILE_RADIUS } from "@/constants/components/sky.const";
import { PALETTE } from "@/constants/palette.const";
import {
  TYPOGRAPHY_DETAIL,
  TYPOGRAPHY_HEADLINE,
  TYPOGRAPHY_LABEL,
} from "@/constants/typography.const";
import { registerComponent } from "@/utils/register-component.util";
import type { FC } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { ISkyTile } from "./interface";

const SkyTileBase: FC<ISkyTile> = ({
  icon,
  label,
  value,
  detail,
}: ISkyTile & React.ComponentProps<typeof SkyTileBase>) => (
  <View style={styles.tile} accessible>
    <View style={styles.top}>
      <Text style={TYPOGRAPHY_LABEL}>{label}</Text>
      <Icon name={icon} size={SKY_ICON_SIZE} />
    </View>
    <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
      {value}
    </Text>
    <Text style={TYPOGRAPHY_DETAIL} numberOfLines={1}>
      {detail}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: SKY_TILE_RADIUS,
    borderCurve: "continuous",
    backgroundColor: PALETTE.card,
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  value: { ...TYPOGRAPHY_HEADLINE, fontVariant: ["tabular-nums"] },
});

const SkyTile = registerComponent("SkyTile", SkyTileBase);

export { SkyTile };
