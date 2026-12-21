import type { TVector3 } from '../interface';

const add = (a: TVector3, b: TVector3): TVector3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

const mul = (a: TVector3, s: number): TVector3 => [a[0] * s, a[1] * s, a[2] * s];

const cross = (a: TVector3, b: TVector3): TVector3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

const unit = (a: TVector3): TVector3 => mul(a, 1 / (Math.hypot(...a) || 1));

export { add, cross, mul, unit };
