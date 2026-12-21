import type { TProfile, TVector3 } from '../interface';
import { add, cross, mul, unit } from './vector.util';

class Mesh {
  data: number[] = [];
  private vertex(p: TVector3, n: TVector3, material: number, part: number) {
    this.data.push(...p, ...n, material, part);
  }
  quad(p: TVector3[], n: TVector3[], material: number, part: number) {
    for (const i of [0, 1, 2, 0, 2, 3]) this.vertex(p[i], n[i], material, part);
  }
  box(center: TVector3, half: TVector3, material: number, part: number) {
    for (let axis: number = 0; axis < 3; axis++) {
      for (const side of [-1, 1]) {
        const n: TVector3 = [0, 0, 0];
        n[axis] = side;
        const u: TVector3 = [0, 0, 0];
        u[(axis + 1) % 3] = half[(axis + 1) % 3];
        const v: TVector3 = [0, 0, 0];
        v[(axis + 2) % 3] = half[(axis + 2) % 3];
        const c: TVector3 = add(center, mul(n, half[axis]));
        this.quad(
          [
            add(add(c, mul(u, -1)), mul(v, -1)),
            add(add(c, u), mul(v, -1)),
            add(add(c, u), v),
            add(add(c, mul(u, -1)), v),
          ],
          [n, n, n, n],
          material,
          part
        );
      }
    }
  }
  lathe(
    from: TVector3,
    axis: TVector3,
    profile: TProfile,
    material: number,
    part: number,
    sides: number = 28
  ) {
    const a: TVector3 = unit(axis);
    const u: TVector3 = unit(cross(a, Math.abs(a[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
    const v: TVector3 = cross(a, u);
    const ring = (i: number) => {
      const t: number = (i / sides) * Math.PI * 2;
      return add(mul(u, Math.cos(t)), mul(v, Math.sin(t)));
    };
    for (let k: number = 0; k + 1 < profile.length; k++) {
      const [d0, r0] = profile[k];
      const [d1, r1] = profile[k + 1];
      for (let i: number = 0; i < sides; i++) {
        const o0: TVector3 = ring(i);
        const o1: TVector3 = ring(i + 1);
        const n0: TVector3 = unit(add(mul(o0, d1 - d0), mul(a, r0 - r1)));
        const n1: TVector3 = unit(add(mul(o1, d1 - d0), mul(a, r0 - r1)));
        const at = (o: TVector3, d: number, r: number) => add(from, add(mul(a, d), mul(o, r)));
        this.quad(
          [at(o0, d0, r0), at(o1, d0, r0), at(o1, d1, r1), at(o0, d1, r1)],
          [n0, n1, n1, n0],
          material,
          part
        );
      }
    }
  }
  rod(from: TVector3, to: TVector3, radius: number, material: number, part: number) {
    const axis: TVector3 = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
    const length: number = Math.hypot(...axis);
    this.lathe(
      from,
      axis,
      [
        [0, 0.001],
        [0.001, radius],
        [length, radius],
        [length + 0.001, 0.001],
      ],
      material,
      part,
      10
    );
  }
}

export { Mesh };
