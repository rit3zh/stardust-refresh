import { GALLERY_TILE_SHAPE } from "@/constants/components/gallery.const";
import { PALETTE } from "@/constants/palette.const";
import type { TZoomRect } from "@/hooks/interface";
import { useZoomRect } from "@/hooks/use-zoom-rect";
import { registerComponent } from "@/utils/register-component.util";
import { Image } from "expo-image";
import { Link } from "expo-router";
import type { FC } from "react";
import { Pressable, StyleSheet } from "react-native";

import type { IGalleryTile } from "./interface";

const GalleryTileBase: FC<IGalleryTile> = ({
  story,
  width,
}: IGalleryTile & React.ComponentProps<typeof GalleryTileBase>) => {
  const height: number = width * GALLERY_TILE_SHAPE;
  const zoomRect: TZoomRect = useZoomRect<number>(story.photo, width, height);

  return (
    <Link href={{ pathname: "/photo/[id]", params: { id: story.id } }} asChild>
      <Link.AppleZoom alignmentRect={zoomRect}>
        <Pressable
          style={{ ...styles.tile, width, height }}
          accessibilityRole="imagebutton"
          accessibilityLabel={story.headline}
        >
          <Image
            source={story.photo}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
          />
        </Pressable>
      </Link.AppleZoom>
    </Link>
  );
};

const styles = StyleSheet.create({
  tile: { overflow: "hidden", backgroundColor: PALETTE.card },
});

const GalleryTile = registerComponent("GalleryTile", GalleryTileBase);

export { GalleryTile };
