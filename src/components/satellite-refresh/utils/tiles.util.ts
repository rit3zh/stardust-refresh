import {
  SATELLITE_COLUMNS,
  SATELLITE_RINGS,
  SATELLITE_SECTORS,
  SATELLITE_TILES,
  SATELLITE_TILE_FLOATS,
} from '@/constants/components/satellite-refresh.const';
import { clamp01, mix } from '@/utils/easing.util';

import type { ISatelliteScene } from '../interface';

const writeTiles = (out: Float32Array, s: ISatelliteScene) => {
  'worklet';
  const step: number = (Math.PI * 2) / SATELLITE_SECTORS;
  const spinAtBreak: number = s.spin;
  const slowed: number =
    s.build > 0 ? spinAtBreak + 1.1 * (1 - Math.exp(-s.build * 3.2)) : spinAtBreak;
  const offset: number = Math.round(spinAtBreak / step);
  const cy: number = Math.cos(s.yaw / 2);
  const sy: number = Math.sin(s.yaw / 2);
  const cp: number = Math.cos(s.pitch / 2);
  const sp: number = Math.sin(s.pitch / 2);
  const qx: number = sp * cy;
  const qy: number = cp * sy;
  const qz: number = -sp * sy;
  const qw: number = cp * cy;
  for (let i: number = 0; i < SATELLITE_TILES; i++) {
    const k: number = i % SATELLITE_SECTORS;
    const row: number = i < SATELLITE_SECTORS ? 0 : 1;
    const placed: number =
      ((((k + offset) % SATELLITE_SECTORS) + SATELLITE_SECTORS + SATELLITE_SECTORS / 2) %
        SATELLITE_SECTORS) -
      SATELLITE_SECTORS / 2;
    const fromSide: number = placed + 0.5;
    const right: boolean = Math.abs(fromSide) < SATELLITE_SECTORS / 4;
    const away: number = right ? Math.abs(fromSide) : SATELLITE_SECTORS / 2 - Math.abs(fromSide);
    const column: number = SATELLITE_COLUMNS - 1 - Math.floor(away);
    const line: number = (fromSide > 0 ? 2 : 0) + (fromSide > 0 ? row : 1 - row);
    const side: number = right ? 1 : -1;

    const angle: number = (k + 0.5) * step + slowed;
    const middle: number = mix(
      s.radius * 0.7,
      ((SATELLITE_RINGS[row][0] + SATELLITE_RINGS[row][1]) / 2) * s.radius,
      s.ring
    );
    const ca: number = Math.cos(angle);
    const sa: number = Math.sin(angle);
    const ct: number = Math.cos(s.tilt);
    const st: number = Math.sin(s.tilt);
    const cr: number = Math.cos(s.roll);
    const sr: number = Math.sin(s.roll);
    const px: number = ca * middle;
    const pz: number = sa * middle;
    const ty: number = -pz * st;
    const tz: number = pz * ct;
    const x0: number = px * cr - ty * sr;
    const y0: number = px * sr + ty * cr;
    const z0: number = tz;
    const tx: number = -sa;
    const tzz: number = ca;
    const a1: number = tx * cr + tzz * st * sr;
    const a2: number = tx * sr - tzz * st * cr;
    const a3: number = tzz * ct;
    const b1: number = ca * cr + sa * st * sr;
    const b2: number = ca * sr - sa * st * cr;
    const b3: number = sa * ct;
    const c1: number = -ct * sr;
    const c2: number = ct * cr;
    const c3: number = st;
    const trace: number = a1 + b2 + c3;
    let rx: number = 0;
    let ry: number = 0;
    let rz: number = 0;
    let rw: number = 1;
    if (trace > 0) {
      const f: number = 0.5 / Math.sqrt(trace + 1);
      rw = 0.25 / f;
      rx = (b3 - c2) * f;
      ry = (c1 - a3) * f;
      rz = (a2 - b1) * f;
    } else if (a1 > b2 && a1 > c3) {
      const f: number = 2 * Math.sqrt(1 + a1 - b2 - c3);
      rw = (b3 - c2) / f;
      rx = 0.25 * f;
      ry = (b1 + a2) / f;
      rz = (c1 + a3) / f;
    } else if (b2 > c3) {
      const f: number = 2 * Math.sqrt(1 + b2 - a1 - c3);
      rw = (c1 - a3) / f;
      rx = (b1 + a2) / f;
      ry = 0.25 * f;
      rz = (c2 + b3) / f;
    } else {
      const f: number = 2 * Math.sqrt(1 + c3 - a1 - b2);
      rw = (a2 - b1) / f;
      rx = (c1 + a3) / f;
      ry = (c2 + b3) / f;
      rz = 0.25 * f;
    }

    const start: number = 0.06 + column * 0.055 + line * 0.022;
    const p: number = s.build < 0 ? 0 : clamp01((s.build - start) / 0.62);
    const e: number = p * p * p * (p * (p * 6 - 15) + 10);
    const folded: number = clamp01(s.fold * 1.5 - (SATELLITE_COLUMNS - 1 - column) * 0.055);
    const reach: number = 39.5 + column * 11.3 + Math.floor(column / 3) * 2.6;
    const wx: number = side * mix(reach, 14, folded);
    const wy: number = (line - 1.5) * 11.3 * (1 - folded * 0.7);
    const wing: number = -0.42;
    const cw: number = Math.cos(wing / 2);
    const sw: number = Math.sin(wing / 2);
    const vx: number = wx;
    const vy: number = wy * Math.cos(wing);
    const vz: number = wy * Math.sin(wing);
    const ux: number = 2 * (qy * vz - qz * vy);
    const uy: number = 2 * (qz * vx - qx * vz);
    const uz: number = 2 * (qx * vy - qy * vx);
    const x1: number = vx + qw * ux + qy * uz - qz * uy;
    const y1: number = vy + qw * uy + qz * ux - qx * uz;
    const z1: number = vz + qw * uz + qx * uy - qy * ux;
    let ex: number = qw * sw + qx * cw;
    let ey: number = qy * cw + qz * sw;
    let ez: number = qz * cw - qy * sw;
    let ew: number = qw * cw - qx * sw;
    const tumble: number = (1 - e) * Math.PI * (line % 2 === 0 ? 1 : -1);
    const cu: number = Math.cos(tumble / 2);
    const su: number = Math.sin(tumble / 2);
    if (e > 0) {
      const nx: number = ew * su + ex * cu;
      const ny: number = ey * cu + ez * su;
      const nz: number = ez * cu - ey * su;
      const nw: number = ew * cu - ex * su;
      ex = nx;
      ey = ny;
      ez = nz;
      ew = nw;
    }
    let dot: number = rx * ex + ry * ey + rz * ez + rw * ew;
    const flip: number = dot < 0 ? -1 : 1;
    dot = Math.min(dot * flip, 1);
    const theta: number = Math.acos(dot);
    const w0: number = theta < 0.001 ? 1 - e : Math.sin((1 - e) * theta) / Math.sin(theta);
    const w1: number = (theta < 0.001 ? e : Math.sin(e * theta) / Math.sin(theta)) * flip;
    const lift: number = Math.sin(Math.PI * e);
    const o: number = i * SATELLITE_TILE_FLOATS;
    out[o] = mix(x0, x1, e) + ca * lift * 16;
    out[o + 1] = mix(y0, y1, e) + lift * (line - 1.5) * 9;
    out[o + 2] = mix(z0, z1, e) + lift * 34;
    out[o + 3] = e;
    out[o + 4] = rx * w0 + ex * w1;
    out[o + 5] = ry * w0 + ey * w1;
    out[o + 6] = rz * w0 + ez * w1;
    out[o + 7] = rw * w0 + ew * w1;
    out[o + 8] = middle;
    out[o + 9] = ((SATELLITE_RINGS[row][1] - SATELLITE_RINGS[row][0]) / 2) * s.radius * s.ring;
    out[o + 10] = (1 - folded) * (s.ring > 0.01 ? 1 : 0);
    out[o + 11] = p >= 1 ? Math.exp(-(s.build - start - 0.62) * 7) : 0;
  }
};

export { writeTiles };
