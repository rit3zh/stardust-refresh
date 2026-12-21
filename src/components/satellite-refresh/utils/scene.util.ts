import {
  SATELLITE_BALL_RADIUS,
  SATELLITE_HOLD,
  SATELLITE_HOLD_Y,
  SATELLITE_PLANET_RADIUS,
} from '@/constants/components/satellite-refresh.const';
import { clamp01, ease, mix, snap } from '@/utils/easing.util';

import type { ISatelliteScene } from '../interface';

const pullScene = (
  pull: number,
  spin: number,
  time: number,
  islandY: number,
  top: number
): ISatelliteScene => {
  'worklet';
  const g: number = pull / SATELLITE_HOLD;
  const open: number = clamp01(g);
  return {
    x: 0,
    y: islandY + (SATELLITE_HOLD_Y - islandY) * Math.max(g, 0),
    radius: SATELLITE_PLANET_RADIUS * ease(-0.12, 0.92, open),
    ring: ease(0.42, 0.95, open),
    spin,
    tilt: mix(0.16, 0.4, ease(0.4, 1, open)),
    roll: -0.36,
    coat: ease(0.34, 0.74, open),
    pageTop: top + pull,
    glow: ease(0.02, 0.32, open),
    build: -1,
    box: 0,
    reveal: 0,
    yaw: 0,
    pitch: 0,
    parts: [0, 0, 0, 0, 0],
    fold: 0,
    neck: 1,
    gulp: 0,
    signal: 0,
    time,
  };
};

const buildScene = (
  t: number,
  pull: number,
  spin: number,
  time: number,
  islandY: number,
  top: number
): ISatelliteScene => {
  'worklet';
  const s: ISatelliteScene = pullScene(pull, spin, time, islandY, top);
  const live: number = ease(0.9, 1.8, t);
  s.build = t;
  s.radius = mix(s.radius, SATELLITE_BALL_RADIUS, ease(0.1, 0.75, t));
  s.box = snap(0.32, 0.85, t);
  s.reveal = ease(0.42, 1.0, t);
  s.parts = [
    snap(0.62, 0.95, t),
    snap(0.62, 0.95, t),
    snap(0.95, 1.4, t),
    snap(1.05, 1.45, t),
    snap(0.85, 1.2, t),
  ];
  s.yaw = mix(-1.5, 0.42 + 0.34 * Math.sin((t - 1.2) * 1.15) * live, ease(0.25, 1.35, t));
  s.pitch = mix(0, 0.26 + 0.06 * Math.sin(t * 0.9) * live, ease(0.3, 1.2, t));
  s.y += Math.sin(t * 1.7) * 3.5 * live;
  s.neck = 1 - ease(0, 0.2, t);
  s.signal = ease(1.3, 1.8, t);
  return s;
};

const leaveScene = (
  t: number,
  built: number,
  spin: number,
  time: number,
  islandY: number,
  pull: number,
  top: number
): ISatelliteScene => {
  'worklet';
  const s: ISatelliteScene = buildScene(built, SATELLITE_HOLD, spin, time, islandY, top);
  s.pageTop = top + pull;
  s.glow = ease(0, 0.3, pull / SATELLITE_HOLD);
  s.coat = -1;
  const away: number = ease(0.32, 0.72, t);
  s.fold = ease(0, 0.42, t);
  const shut: number = 1 - ease(0.04, 0.36, t);
  s.parts = [shut, shut, shut, shut, shut];
  s.box = 1 - ease(0.26, 0.5, t);
  s.reveal = 1 - ease(0.22, 0.46, t);
  s.yaw += 2.4 * ease(0.05, 0.6, t);
  s.radius = mix(SATELLITE_BALL_RADIUS, 9, ease(0.36, 0.72, t));
  s.y = mix(s.y, islandY, away * away);
  s.ring = 1 - ease(0.45, 0.62, t);
  s.neck = ease(0.4, 0.55, t);
  s.signal = 1 - ease(0, 0.2, t);
  const after: number = Math.max(t - 0.7, 0);
  s.gulp = after > 0 ? Math.exp(-after * 11) * Math.max(Math.sin(after * 20), 0) * 10 : 0;
  if (t > 0.72) s.radius = 0;
  return s;
};

export { buildScene, leaveScene, pullScene };
