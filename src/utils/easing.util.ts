const clamp01 = <T extends number>(x: T): number => {
  "worklet";
  return Math.min(Math.max(x, 0), 1);
};
const ease = <T extends number>(from: T, to: T, x: T): number => {
  "worklet";
  const t: number = clamp01((x - from) / (to - from));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number): number => {
  "worklet";
  return a + (b - a) * t;
};

const snap = (from: number, to: number, x: number): number => {
  "worklet";
  const t: number = clamp01((x - from) / (to - from)) - 1;
  return 1 + 2.4 * t * t * t + 1.4 * t * t;
};

export { clamp01, ease, mix, snap };
