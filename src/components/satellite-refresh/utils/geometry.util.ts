import { SATELLITE_MATERIALS } from '@/constants/components/satellite-refresh.const';

import type { TProfile, TVector3, TVertexData } from '../interface';
import { Mesh } from './mesh.util';
import { add, cross, mul, unit } from './vector.util';

const createParts = (): TVertexData => {
  const m: Mesh = new Mesh();
  for (const [part, s] of [
    [0, 1],
    [1, -1],
  ] as const) {
    m.lathe(
      [18 * s, 0, 0],
      [s, 0, 0],
      [
        [0, 5.4],
        [2.4, 5.4],
        [2.6, 3.2],
        [4.4, 3.2],
      ],
      SATELLITE_MATERIALS.dark,
      part
    );
    m.rod([20 * s, 0, 0], [32 * s, 13, 0], 0.75, SATELLITE_MATERIALS.silver, part);
    m.rod([20 * s, 0, 0], [32 * s, -13, 0], 0.75, SATELLITE_MATERIALS.silver, part);
    m.rod([20 * s, 0, 0], [32 * s, 0, 0], 1.1, SATELLITE_MATERIALS.silver, part);
    m.rod([33 * s, -19, 8.5], [33 * s, 19, -8.5], 0.9, SATELLITE_MATERIALS.dark, part);
  }
  const aim: TVector3 = unit([0.1, -0.62, 0.78]);
  const base: TVector3 = [0, -27, 14];
  const shell: TProfile = Array.from({ length: 9 }, (_: unknown, i: number) => {
    const r: number = (i / 8) * 18;
    return [(r * r) / 52, Math.max(r, 0.01)];
  });
  m.lathe(base, aim, shell, SATELLITE_MATERIALS.white, 2, 44);
  m.lathe(
    add(base, mul(aim, -0.7)),
    aim,
    shell.map(([d, r]: [number, number]) => [d, r * 1.02] as [number, number]).reverse(),
    SATELLITE_MATERIALS.silver,
    2,
    44
  );
  m.lathe(
    add(base, mul(aim, 5.5)),
    aim,
    [
      [0, 18.2],
      [0.9, 18.5],
      [1.4, 18],
    ],
    SATELLITE_MATERIALS.silver,
    2,
    44
  );
  const u: TVector3 = unit(cross(aim, [0, 1, 0]));
  const v: TVector3 = cross(aim, u);
  const focus: TVector3 = add(base, mul(aim, 14));
  for (let i: number = 0; i < 3; i++) {
    const t: number = (i / 3) * Math.PI * 2 + 0.5;
    const foot: TVector3 = add(
      add(base, mul(aim, 4.2)),
      add(mul(u, Math.cos(t) * 14.5), mul(v, Math.sin(t) * 14.5))
    );
    m.rod(foot, focus, 0.45, SATELLITE_MATERIALS.silver, 2);
  }
  m.lathe(
    add(focus, mul(aim, -2.2)),
    aim,
    [
      [0, 1.2],
      [0.4, 2.6],
      [3.4, 2.6],
      [3.8, 0.01],
    ],
    SATELLITE_MATERIALS.gold,
    2,
    18
  );
  m.rod([0, -20, 6], add(base, mul(aim, -0.5)), 2, SATELLITE_MATERIALS.dark, 2);
  m.box([0, 23.8, 0], [13, 0.8, 13], SATELLITE_MATERIALS.white, 3);
  m.rod([9, 24, -5], [9, 42, -5], 0.5, SATELLITE_MATERIALS.silver, 3);
  m.lathe(
    [9, 41, -5],
    [0, 1, 0],
    [
      [0, 0.01],
      [0.5, 1.2],
      [1.6, 1.7],
      [2.7, 1.2],
      [3.2, 0.01],
    ],
    SATELLITE_MATERIALS.beacon,
    3,
    16
  );
  m.lathe(
    [-6, 24.5, 4],
    [0, 1, 0],
    [
      [0, 2],
      [2, 2],
      [7.5, 4.6],
      [7.6, 4.1],
      [3, 1.4],
    ],
    SATELLITE_MATERIALS.silver,
    3,
    22
  );
  m.lathe(
    [3, 24.5, 6],
    [0, 1, 0],
    [
      [0, 2.6],
      [3.4, 2.6],
      [3.6, 0.01],
    ],
    SATELLITE_MATERIALS.dark,
    3,
    18
  );
  m.lathe(
    [1, 6, 17.5],
    [0, 0, 1],
    [
      [0, 8.2],
      [6.5, 8.2],
      [7, 7.6],
      [7, 6.4],
      [3.2, 6],
    ],
    SATELLITE_MATERIALS.dark,
    4,
    34
  );
  m.lathe(
    [1, 6, 20.8],
    [0, 0, 1],
    [
      [0, 6.1],
      [0.8, 4],
      [1.1, 0.01],
    ],
    SATELLITE_MATERIALS.glass,
    4,
    34
  );
  m.lathe(
    [1, 6, 23],
    [0, 0, 1],
    [
      [0, 8.7],
      [1.2, 8.7],
    ],
    SATELLITE_MATERIALS.gold,
    4,
    34
  );
  m.lathe(
    [-11.5, 15.5, 17.5],
    [0, 0.15, 1],
    [
      [0, 2.4],
      [5, 2.8],
      [5.1, 2.1],
      [2, 1.8],
    ],
    SATELLITE_MATERIALS.silver,
    4,
    18
  );
  m.box([-12, -4.5, 18.6], [3.6, 8.5, 0.6], SATELLITE_MATERIALS.white, 4);
  m.box([12.3, -4.5, 18.6], [3, 4, 0.8], SATELLITE_MATERIALS.dark, 4);
  return new Float32Array(m.data);
};

const createCore = (divisions: number = 18): TVertexData => {
  const data: number[] = [];
  const at = (i: number) => {
    const t: number = (i / divisions) * 2 - 1;
    return Math.sign(t) * (1 - Math.pow(1 - Math.abs(t), 1.5));
  };
  for (let axis: number = 0; axis < 3; axis++) {
    for (const side of [-1, 1]) {
      const point = (i: number, j: number) => {
        const p: number[] = [0, 0, 0];
        p[axis] = side;
        p[(axis + 1) % 3] = at(i);
        p[(axis + 2) % 3] = at(j);
        return p;
      };
      for (let i: number = 0; i < divisions; i++) {
        for (let j: number = 0; j < divisions; j++) {
          const c: number[][] = [
            point(i, j),
            point(i + 1, j),
            point(i + 1, j + 1),
            point(i, j + 1),
          ];
          for (const k of [0, 1, 2, 0, 2, 3]) data.push(...c[k]);
        }
      }
    }
  }
  return new Float32Array(data);
};

const createTile = (across: number = 10, along: number = 6): TVertexData => {
  const data: number[] = [];
  const quad = (points: number[][]) => {
    for (const k of [0, 1, 2, 0, 2, 3]) data.push(...points[k]);
  };
  const u = (i: number) => (i / across) * 2 - 1;
  const v = (j: number) => (j / along) * 2 - 1;
  for (let i: number = 0; i < across; i++) {
    for (let j: number = 0; j < along; j++) {
      for (const w of [-1, 1]) {
        quad([
          [u(i), v(j), w, 0],
          [u(i + 1), v(j), w, 0],
          [u(i + 1), v(j + 1), w, 0],
          [u(i), v(j + 1), w, 0],
        ]);
      }
    }
    for (const s of [-1, 1])
      quad([
        [u(i), s, -1, 2],
        [u(i + 1), s, -1, 2],
        [u(i + 1), s, 1, 2],
        [u(i), s, 1, 2],
      ]);
  }
  for (let j: number = 0; j < along; j++) {
    for (const s of [-1, 1])
      quad([
        [s, v(j), -1, 1],
        [s, v(j + 1), -1, 1],
        [s, v(j + 1), 1, 1],
        [s, v(j), 1, 1],
      ]);
  }
  return new Float32Array(data);
};

export { createCore, createParts, createTile };
