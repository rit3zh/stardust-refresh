import {
  MOON_PHASES,
  SKY_AU_KM,
  SKY_DAY_MS,
  SKY_EPOCH_MS,
  VOYAGER_LATITUDE,
  VOYAGER_LIGHT_DAY_KM,
  VOYAGER_LIGHT_DAY_MS,
  VOYAGER_LONGITUDE,
  VOYAGER_SPEED_KM_S,
} from "@/constants/components/sky.const";
import type { IMoon } from "../interface";

const sin = (degrees: number): number => Math.sin((degrees * Math.PI) / 180);
const cos = (degrees: number): number => Math.cos((degrees * Math.PI) / 180);

const daysSinceEpoch = (now: number): number =>
  (now - SKY_EPOCH_MS) / SKY_DAY_MS;

const earthTowardVoyager = (now: number): number => {
  const earth: number = 100.46 + 0.9856474 * daysSinceEpoch(now);
  return SKY_AU_KM * cos(VOYAGER_LATITUDE) * cos(earth - VOYAGER_LONGITUDE);
};

const getVoyagerDistance = (now: number): number =>
  VOYAGER_LIGHT_DAY_KM +
  (VOYAGER_SPEED_KM_S * (now - VOYAGER_LIGHT_DAY_MS)) / 1000 +
  earthTowardVoyager(VOYAGER_LIGHT_DAY_MS) -
  earthTowardVoyager(now);

const getMoon = (now: number): IMoon => {
  const days: number = daysSinceEpoch(now);
  const elongation: number = 297.8502 + 12.19074912 * days;
  const sun: number = 357.5291 + 0.98560028 * days;
  const moon: number = 134.9634 + 13.06499295 * days;
  const angle: number =
    elongation +
    6.289 * sin(moon) -
    2.1 * sin(sun) +
    1.274 * sin(2 * elongation - moon) +
    0.658 * sin(2 * elongation) +
    0.214 * sin(2 * moon) +
    0.11 * sin(elongation);
  const turn: number = (((angle % 360) + 360) % 360) / 360;
  return {
    ...MOON_PHASES[Math.round(turn * MOON_PHASES.length) % MOON_PHASES.length],
    lit: (1 - cos(angle)) / 2,
  };
};

export { getMoon, getVoyagerDistance };
