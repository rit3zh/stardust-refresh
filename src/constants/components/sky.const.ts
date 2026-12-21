import type { IMoonPhase } from "@/components/sky/interface";
import type { TIconName } from "@/components/ui/icon";

const MOON_PHASES: readonly IMoonPhase[] = [
  { name: "New moon", icon: { ios: "moonphase.new.moon", android: "circle", web: "circle" } },
  { name: "Waxing crescent", icon: { ios: "moonphase.waxing.crescent", android: "bedtime", web: "bedtime" } },
  { name: "First quarter", icon: { ios: "moonphase.first.quarter", android: "contrast", web: "contrast" } },
  { name: "Waxing gibbous", icon: { ios: "moonphase.waxing.gibbous", android: "bedtime", web: "bedtime" } },
  { name: "Full moon", icon: { ios: "moonphase.full.moon", android: "circle", web: "circle" } },
  { name: "Waning gibbous", icon: { ios: "moonphase.waning.gibbous", android: "bedtime", web: "bedtime" } },
  { name: "Last quarter", icon: { ios: "moonphase.last.quarter", android: "contrast", web: "contrast" } },
  { name: "Waning crescent", icon: { ios: "moonphase.waning.crescent", android: "bedtime", web: "bedtime" } },
];
const MOON_TICK_MS: number = 60000;

const SKY_AU_KM: number = 149597870.7;
const SKY_DAY_MS: number = 86400000;
const SKY_EPOCH_MS: number = Date.UTC(2000, 0, 1, 12);
const SKY_ICON_SIZE: number = 22;
const SKY_TILE_RADIUS: number = 26;

const VOYAGER_ICON: TIconName = {
  ios: "dot.radiowaves.left.and.right",
  android: "sensors",
  web: "sensors",
};
const VOYAGER_LATITUDE: number = 35;
const VOYAGER_LIGHT_DAY_KM: number = 25902068371;
const VOYAGER_LIGHT_DAY_MS: number = Date.UTC(2026, 10, 18, 10, 16);
const VOYAGER_LONGITUDE: number = 255.6;
const VOYAGER_SPEED_KM_S: number = 16.9;
const VOYAGER_TICK_MS: number = 100;

export {
  MOON_PHASES,
  MOON_TICK_MS,
  SKY_AU_KM,
  SKY_DAY_MS,
  SKY_EPOCH_MS,
  SKY_ICON_SIZE,
  SKY_TILE_RADIUS,
  VOYAGER_ICON,
  VOYAGER_LATITUDE,
  VOYAGER_LIGHT_DAY_KM,
  VOYAGER_LIGHT_DAY_MS,
  VOYAGER_LONGITUDE,
  VOYAGER_SPEED_KM_S,
  VOYAGER_TICK_MS,
};
