import type { ReactNode } from "react";
import type { SharedValue } from "react-native-reanimated";

/** Where one card sits on screen, and how much of it shows, on every page. */
interface ICarouselTrack {
  lefts: number[];
  widths: number[];
}

interface ICarouselItem {
  index: number;
  /** The full width of the card. It is laid out once, at this size. */
  width: number;
  height: number;
  radius: number;
  track: ICarouselTrack;
  page: SharedValue<number>;
  isOpen: boolean;
  onOpen: (index: number) => void;
  renderItem: (index: number, shown: SharedValue<number>) => ReactNode;
}

interface IMaterialCarousel<T> {
  data: readonly T[];
  height: number;
  radius: number;
  /** The page as a fraction, for dots and the like. */
  page: SharedValue<number>;
  /** The open card's index, set as the carousel passes the halfway point. */
  openIndex: number;
  onOpenChange: (index: number) => void;
  /** Draws a card at its full width. `shown` is how much of it is visible. */
  renderItem: (
    item: T,
    index: number,
    width: number,
    shown: SharedValue<number>,
  ) => ReactNode;
}

export type { ICarouselItem, ICarouselTrack, IMaterialCarousel };
