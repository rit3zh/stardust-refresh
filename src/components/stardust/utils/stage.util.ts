import {
  STARDUST_DEVELOP_SECONDS,
  STARDUST_FADE_SECONDS,
  STARDUST_HANDOVER_SECONDS,
  STARDUST_IDLE,
  STARDUST_RETURN_SECONDS,
  STARDUST_TEXT_SECONDS,
  STARDUST_TEXT_STAGGER_SECONDS,
} from '@/constants/components/stardust.const';
import { clamp01, ease } from '@/utils/easing.util';

import type { TStage } from '../interface';

const landing = (order: number): number => {
  'worklet';
  return 0.3 + order * 0.1 + 0.34 + 0.28 + STARDUST_RETURN_SECONDS;
};

const photoOpacity = (stage: TStage, lands: number): number => {
  'worklet';
  if (stage.apart.get() <= 0.03) return 1;
  const developsAt: number = lands - STARDUST_HANDOVER_SECONDS - STARDUST_DEVELOP_SECONDS;
  return ease(0, 1, (stage.arrived.get() - developsAt) / STARDUST_DEVELOP_SECONDS);
};

const leaving = (stage: TStage): number => {
  'worklet';
  return ease(0, 1, -stage.apart.get() / STARDUST_FADE_SECONDS);
};

const shadeOpacity = (stage: TStage): number => {
  'worklet';
  if (stage.apart.get() === STARDUST_IDLE || stage.apart.get() > 0.03) return 1;
  return leaving(stage);
};

const textProgress = (stage: TStage, lands: number, line: number): number => {
  'worklet';
  const startsAt: number =
    lands - STARDUST_HANDOVER_SECONDS + line * STARDUST_TEXT_STAGGER_SECONDS;
  return clamp01((stage.arrived.get() - startsAt) / STARDUST_TEXT_SECONDS);
};

const textOpacity = (stage: TStage, lands: number, line: number = 0): number => {
  'worklet';
  if (stage.apart.get() === STARDUST_IDLE) return 1;
  if (stage.apart.get() <= 0) return leaving(stage);
  return ease(0, 0.7, textProgress(stage, lands, line));
};

const textDrop = (stage: TStage, lands: number, line: number): number => {
  'worklet';
  if (stage.apart.get() <= 0) return 0;
  return Math.pow(1 - textProgress(stage, lands, line), 3);
};

export { landing, photoOpacity, shadeOpacity, textDrop, textOpacity };
