import type {
  ISatelliteRefreshHandle,
  TRefreshMotion,
} from "@/components/satellite-refresh";
import type { IStardustHandle, TStage } from "@/components/stardust";
import type { IArrival } from "@/components/story";
import type { IEdition, IStory } from "@/constants/interface";
import type { Href } from "expo-router";
import type { ReactNode, Ref, RefObject } from "react";
import type { HostInstance } from "react-native";
import type { SharedValue } from "react-native-reanimated";

type TPhotoView = HostInstance | null;

interface IHomeSlot {
  story: IStory;
  radius: number;
}

interface IHomeHeader {
  onLaunch: () => void;
}

interface IHomeSlots {
  stage: TStage;
  flying: readonly number[];
  onPhoto: (slot: number, view: TPhotoView) => void;
}

interface IHomeContent extends IHomeSlots {
  edition: IEdition;
}

interface IHomeRail extends IHomeSlots {
  stories: IStory[];
  firstSlot: number;
  width: number;
  height: number;
}

interface IHomeCarousel extends IHomeSlots {
  stories: IStory[];
}

interface IHomeDot {
  index: number;
  count: number;
  page: SharedValue<number>;
}

interface IHomeSection extends IArrival {
  order: number;
  title: string;
  viewAll?: Href;
  children: ReactNode;
}

interface IHomeRow extends IArrival {
  ref: Ref<HostInstance>;
  story: IStory;
}

interface IHomeCard extends IHomeRow {
  width: number;
  height: number;
}

interface IHomeLead extends Omit<IHomeCard, "ref"> {
  /** How much of the card shows right now, up to its full width. */
  shown: SharedValue<number>;
}

type THomeRefresh = {
  edition: IEdition;
  flying: readonly number[];
  motion: TRefreshMotion;
  stage: TStage;
  satelliteRef: RefObject<ISatelliteRefreshHandle | null>;
  stardustRef: RefObject<IStardustHandle | null>;
  pageRef: RefObject<HostInstance | null>;
  photosRef: RefObject<TPhotoView[]>;
  refresh: () => Promise<void>;
};

export {
  type IHomeCard,
  type IHomeCarousel,
  type IHomeContent,
  type IHomeDot,
  type IHomeHeader,
  type IHomeLead,
  type IHomeRail,
  type IHomeRow,
  type IHomeSection,
  type IHomeSlot,
  type IHomeSlots,
  type THomeRefresh,
  type TPhotoView,
};
