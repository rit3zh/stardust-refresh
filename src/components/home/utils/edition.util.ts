import { type ITraveller, landing } from "@/components/stardust";
import {
  HOME_CARD_RADIUS,
  HOME_DOWNLOAD_MS,
  HOME_FLYING_CARDS,
  HOME_LEAD_COUNT,
  HOME_LEAD_RADIUS,
  HOME_ROW_RADIUS,
} from "@/constants/components/home.const";
import type { IEdition, IStory } from "@/constants/interface";
import type { HostInstance } from "react-native";
import type { IHomeSlot, TPhotoView } from "../interface";

const downloadEdition = () =>
  new Promise<void>((resolve: () => void) =>
    setTimeout(resolve, HOME_DOWNLOAD_MS),
  );

const getSlots = ({ stories, images }: IEdition): IHomeSlot[] => [
  ...stories.slice(0, HOME_LEAD_COUNT).map((story: IStory) => ({
    story,
    radius: HOME_LEAD_RADIUS,
  })),
  ...images.map((story: IStory) => ({ story, radius: HOME_CARD_RADIUS })),
  ...stories.slice(HOME_LEAD_COUNT).map((story: IStory) => ({
    story,
    radius: HOME_ROW_RADIUS,
  })),
];

const getFlyingPhotos = (
  edition: IEdition,
  flying: readonly number[],
): number[] => {
  const slots: IHomeSlot[] = getSlots(edition);
  return flying.map((slot: number) => slots[slot].story.photo);
};

const getLanding = (flying: readonly number[], slot: number): number => {
  const order: number = flying.indexOf(slot);
  return landing(order === -1 ? flying.length : order);
};

const findVisibleSlots = (
  views: TPhotoView[],
  width: number,
  height: number,
): number[] =>
  views
    .map((view: TPhotoView, slot: number) => ({
      slot,
      place: view?.getBoundingClientRect(),
    }))
    .filter(
      ({ place }) =>
        place !== undefined &&
        place.x < width &&
        place.y < height &&
        place.x + place.width > 0 &&
        place.y + place.height > 0,
    )
    .map(({ slot }) => slot)
    .slice(0, HOME_FLYING_CARDS);

const measureTravellers = (
  current: IEdition,
  next: IEdition,
  page: HostInstance | null,
  views: TPhotoView[],
  flying: readonly number[],
): ITraveller[] => {
  const before: IHomeSlot[] = getSlots(current);
  const after: IHomeSlot[] = getSlots(next);
  const origin: DOMRect | undefined = page?.getBoundingClientRect();
  return flying.map((slot: number) => {
    const card: DOMRect | undefined = views[slot]?.getBoundingClientRect();
    return {
      before: before[slot].story.photo,
      after: after[slot].story.photo,
      place: {
        x: (card?.x ?? 0) - (origin?.x ?? 0),
        y: (card?.y ?? 0) - (origin?.y ?? 0),
        width: card?.width ?? 0,
        height: card?.height ?? 0,
        radius: before[slot].radius,
      },
    };
  });
};

export {
  downloadEdition,
  findVisibleSlots,
  getFlyingPhotos,
  getLanding,
  measureTravellers,
};
