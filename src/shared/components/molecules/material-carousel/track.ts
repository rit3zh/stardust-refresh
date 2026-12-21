import {
  GAP,
  LARGE_SHARE,
  MARGIN,
  MEDIUM_SHARE,
  SMALL_SHARE,
} from "./const";
import type { ICarouselTrack } from "./types";

const getLargeWidth = (screen: number): number =>
  Math.round(screen * LARGE_SHARE);

/**
 * The open card lines up with the left margin. On the last two pages the row
 * lines up with the right margin instead, so it never ends in empty space.
 */
const getTracks = (count: number, screen: number): ICarouselTrack[] => {
  const large: number = getLargeWidth(screen);
  const medium: number = Math.round(screen * MEDIUM_SHARE);
  const small: number = Math.round(screen * SMALL_SHARE);
  const tracks: ICarouselTrack[] = Array.from({ length: count }, () => ({
    lefts: [],
    widths: [],
  }));

  for (let page = 0; page < count; page++) {
    const next: number = page === count - 1 ? page - 1 : page + 1;
    const widths: number[] = tracks.map((_, index: number) =>
      index === page ? large : index === next ? medium : small,
    );
    const lefts: number[] = [];
    if (count > 2 && page >= count - 2) {
      let right: number = screen - MARGIN;
      for (let index = count - 1; index >= 0; index--) {
        lefts[index] = right - widths[index];
        right = lefts[index] - GAP;
      }
    } else {
      let left: number = MARGIN;
      for (let index = page; index < count; index++) {
        lefts[index] = left;
        left += widths[index] + GAP;
      }
      let right = 0;
      for (let index = page - 1; index >= 0; index--) {
        lefts[index] = right - widths[index];
        right = lefts[index] - GAP;
      }
    }
    tracks.forEach((track: ICarouselTrack, index: number) => {
      track.lefts.push(lefts[index]);
      track.widths.push(widths[index]);
    });
  }
  return tracks;
};

export { getLargeWidth, getTracks };
