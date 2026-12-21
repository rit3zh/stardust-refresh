import { SATELLITE_TILES } from './satellite-refresh.const';

const SATELLITE_SHADER_SHARED: string = `
struct Scene {
  view: vec4f,
  center: vec4f,
  turn: vec4f,
  body: vec4f,
  state: vec4f,
  island: vec4f,
  misc: vec4f,
  page: vec4f,
  parts: array<vec4f, 5>,
};
@group(0) @binding(0) var<uniform> u: Scene;

const SUN = vec3f(0.48, 0.62, 0.62);

fn rotate(q: vec4f, v: vec3f) -> vec3f {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}
fn project(p: vec3f) -> vec4f {
  let w = (u.view.z - p.z) / u.view.z;
  let at = vec2f(u.center.x, u.center.y);
  let ndc = vec2f(at.x / u.view.x * 2.0 - 1.0, 1.0 - at.y / u.view.y * 2.0);
  return vec4f(ndc * w + p.xy * 2.0 / u.view.xy, (0.5 - p.z / 1200.0) * w, w);
}
fn hash(p: vec3f) -> vec3f {
  var q = fract(p * vec3f(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yxz + 33.33);
  return fract((q.xxy + q.yxx) * q.zyx);
}
fn grain(x: f32) -> f32 {
  let i = floor(x); let f = x - i; let s = f * f * (3.0 - 2.0 * f);
  return mix(hash(vec3f(i, 7.0, 3.0)).x, hash(vec3f(i + 1.0, 7.0, 3.0)).x, s);
}

fn sky(d: vec3f, rough: f32) -> vec3f {
  let sun = dot(d, normalize(SUN));
  let wide = mix(0.965, 0.55, rough);
  var c = vec3f(0.012, 0.014, 0.02);
  c += vec3f(0.12, 0.26, 0.55) * smoothstep(0.15 + rough * 0.4, -0.75, d.y) * 0.9;
  c += vec3f(1.0, 0.93, 0.82) * smoothstep(wide, mix(0.995, 0.95, rough), sun) * mix(9.0, 2.2, rough);
  c += vec3f(1.0, 0.95, 0.88) * 0.5 * smoothstep(0.25, 0.95, sun);
  let side = dot(d, normalize(vec3f(-0.86, 0.22, 0.2)));
  c += vec3f(0.55, 0.72, 1.0) * smoothstep(mix(0.9, 0.55, rough), 0.99, side) * 1.3;
  return c;
}
fn highlight(n: vec3f, v: vec3f, rough: f32) -> f32 {
  let h = normalize(normalize(SUN) + v);
  let a = max(rough * rough, 0.004);
  let d = max(dot(n, h), 0.0);
  let k = d * d * (a * a - 1.0) + 1.0;
  return min(a * a / (3.14159 * k * k), 60.0) * max(dot(n, normalize(SUN)), 0.0);
}
fn metal(tint: vec3f, n: vec3f, v: vec3f, rough: f32) -> vec3f {
  let f = tint + (vec3f(1.0) - tint) * pow(1.0 - max(dot(n, v), 0.0), 5.0);
  return f * (sky(reflect(-v, n), rough) + highlight(n, v, rough) * 0.5);
}
fn paint(color: vec3f, n: vec3f, v: vec3f, rough: f32) -> vec3f {
  let sun = max(dot(n, normalize(SUN)), 0.0);
  let earth = max(-n.y * 0.6 + 0.4, 0.0);
  let f = 0.04 + 0.96 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
  return color * (vec3f(1.0, 0.95, 0.87) * sun * 1.25 + vec3f(0.10, 0.17, 0.32) * earth + 0.03)
    + f * sky(reflect(-v, n), rough);
}

const DAWN = vec3f(0.80, 0.13, 0.58);
fn axis() -> vec3f {
  let ct = cos(u.misc.z); let st = sin(u.misc.z);
  return vec3f(-ct * sin(u.misc.w), ct * cos(u.misc.w), st);
}

fn ice(r: f32, soft: f32) -> f32 {
  let ringlets = grain(r * 46.0) * 0.34 + mix(0.12, grain(r * 120.0) * 0.24, soft) + mix(0.09, grain(r * 260.0) * 0.18, soft * soft);
  let c = smoothstep(1.24, 1.30, r) * (1.0 - smoothstep(1.50, 1.54, r)) * (0.10 + 0.22 * smoothstep(1.25, 1.52, r));
  let b = smoothstep(1.50, 1.56, r) * (1.0 - smoothstep(1.93, 1.945, r)) * (0.72 + 0.28 * smoothstep(1.55, 1.75, r));
  let a = smoothstep(2.025, 2.045, r) * (1.0 - smoothstep(2.27, 2.29, r)) * 0.62
    * (1.0 - 0.85 * soft * smoothstep(0.014, 0.005, abs(r - 2.215)));
  return clamp((c + b + a) * (0.35 + ringlets * 1.25), 0.0, 1.0);
}

fn liquid(n: vec3f) -> vec3f {
  let r = reflect(vec3f(0.0, 0.0, -1.0), n);
  let fresnel = 0.08 + 0.92 * pow(1.0 - clamp(n.z, 0.0, 1.0), 3.0);
  let glint = pow(max(dot(n, normalize(vec3f(0.42, 0.55, 0.75))), 0.0), 110.0) * 1.8
    + pow(max(dot(n, normalize(vec3f(-0.62, 0.30, 0.72))), 0.0), 70.0) * 0.3;
  let under = smoothstep(0.1, -0.95, r.y) * vec3f(0.20, 0.52, 1.0) * 1.4;
  let side = smoothstep(0.35, 1.0, abs(r.x)) * vec3f(0.55, 0.66, 0.85) * 0.5;
  return (under + side) * fresnel + glint;
}

fn rim(depth: f32) -> vec3f {
  return exp(-max(depth, 0.0) / 0.8) * vec3f(0.35, 0.62, 1.0) * 0.5;
}
fn film(c: vec3f) -> vec3f {
  let x = c * 0.92;
  return pow(clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), vec3f(0.0), vec3f(1.0)), vec3f(1.0 / 2.2));
}
`;

const SATELLITE_SHADER_DROP: string = `
${SATELLITE_SHADER_SHARED}
struct Out { @builtin(position) at: vec4f, @location(0) p: vec2f };
@vertex fn vertex(@builtin(vertex_index) i: u32) -> Out {
  let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
  return Out(vec4f(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.9999, 1.0), p * u.view.xy);
}
@fragment fn fragment(in: Out) -> @location(0) vec4f {
  let half = u.island.zw + u.state.z;
  let e = abs(in.p - u.island.xy) - half + half.y;
  let pill = length(max(e, vec2f(0.0))) + min(max(e.x, e.y), 0.0) - half.y;

  let ball = length(in.p - u.center.xy) - u.center.z * (1.0 - 0.22 * max(u.center.w, 0.0));
  let k = min(u.center.z * 2.6 + 8.0, 62.0) * u.state.y;
  let near = clamp(0.5 + 0.5 * (pill - ball) / max(k, 0.01), 0.0, 1.0);
  let d = mix(pill, ball, near) - k * near * (1.0 - near);
  let px = 0.75 / u.view.w;
  let inside = 1.0 - smoothstep(-px, px, d);
  let below = smoothstep(u.island.y + half.y - 4.0, u.island.y + half.y + 14.0, in.p.y);

  let curve = 2300.0;
  let above = length(in.p - vec2f(u.island.x, u.page.x + curve - 12.0)) - curve;
  let across = (in.p.x - u.island.x) / u.view.x;
  let spread = exp(-across * across * 7.0);
  let air = exp(-max(above, 0.0) / 46.0) * vec3f(0.05, 0.19, 0.55) + exp(-max(above, 0.0) / 120.0) * vec3f(0.03, 0.075, 0.19)
    + exp(-max(above, 0.0) / 9.0) * vec3f(0.22, 0.50, 0.85) + exp(-abs(above) / 1.1) * vec3f(0.75, 0.9, 1.0) * 0.8;
  let light = air * (0.25 + 0.75 * spread) * smoothstep(-1.2, 0.6, above) * u.page.y;
  let shown = pow(clamp(light, vec3f(0.0), vec3f(1.0)), vec3f(1.0 / 1.6));

  let cell = floor(in.p / 23.0);
  let seed = hash(vec3f(cell, 5.0));
  let away = length(in.p - (cell + 0.15 + 0.7 * seed.xy) * 23.0);
  let twinkle = 0.7 + 0.3 * sin(u.misc.x * (1.0 + seed.x * 2.0) + seed.y * 40.0);
  let star = (1.0 - smoothstep(0.25, 0.95, away)) * step(0.62, seed.z) * (0.2 + 0.8 * seed.x) * twinkle
    * smoothstep(18.0, 110.0, above) * u.page.y * 0.8;
  let noise = (hash(vec3f(in.at.xy, 1.0)).x - 0.5) / 255.0 * u.page.y;
  let night = max(shown + star + noise, vec3f(0.0));
  let backdrop = vec4f(night, max(night.r, max(night.g, night.b)));

  let toPill = normalize(max(e, vec2f(0.0)) + vec2f(1e-4)) * sign(in.p - u.island.xy);
  let toBall = (in.p - u.center.xy) / max(length(in.p - u.center.xy), 0.01);
  let slope = mix(toPill, toBall, near) * vec2f(1.0, -1.0);
  let bulge = clamp(-d / max(min(u.center.z, 20.0), 5.0), 0.0, 1.0);
  let up = sqrt(1.0 - (1.0 - bulge) * (1.0 - bulge));
  let n = normalize(vec3f(slope * (1.0 - bulge), up + 0.02));
  let onBall = smoothstep(0.55, 1.0, near);

  let edge = rim(-d / max(length(slope), 0.12));
  let wet = film((liquid(n) * onBall + edge) * below * smoothstep(1.0, 7.0, u.center.z));
  let there = max(step(0.001, u.state.y), step(0.01, u.state.z));
  let body = vec4f(wet * inside, inside) * there;
  let drop = body + backdrop * (1.0 - body.a);

  let size = u.center.z / 27.0;
  let dish = rotate(u.turn, vec3f(1.4, -35.7, 25.0) * size);
  let aim = rotate(u.turn, vec3f(0.1, -0.62, 0.45)).xy;
  let w = in.p - u.center.xy - vec2f(dish.x, -dish.y);
  let far = length(w);
  let cone = smoothstep(0.80, 0.93, dot(w / max(far, 0.01), normalize(vec2f(aim.x, -aim.y))));
  var arcs = 0.0;
  for (var i = 0; i < 3; i++) {
    let f = fract(u.misc.x * 0.55 + f32(i) / 3.0);
    arcs += (1.0 - smoothstep(0.45, 1.15, abs(far - 7.0 - 36.0 * f))) * sin(3.14159 * f) * 0.6;
  }
  let wave = arcs * cone * u.state.w;
  return drop + vec4f(vec3f(1.0, 0.95, 0.9) * wave, wave) * (1.0 - drop.a);
}`;

const SATELLITE_SHADER_CORE: string = `
${SATELLITE_SHADER_SHARED}
struct Out {
  @builtin(position) at: vec4f,
  @location(0) world: vec3f,
  @location(1) normal: vec3f,
  @location(2) local: vec3f,
};
@vertex fn vertex(@location(0) cube: vec3f) -> Out {
  let round = normalize(cube);
  let half = u.body.xyz * u.center.z / 27.0;
  let soft = 2.6;
  let q = cube * half;
  let inner = clamp(q, -(half - soft), half - soft);
  let boxNormal = normalize(q - inner + cube * 0.0001);
  let box = inner + boxNormal * soft;
  let p = mix(round * u.center.z, box, u.body.w);
  let n = normalize(mix(round, boxNormal, clamp(u.body.w, 0.0, 1.0)));
  var world = rotate(u.turn, p);

  let pole = axis();
  world -= pole * dot(world, pole) * 0.09 * (1.0 - clamp(u.body.w, 0.0, 1.0));
  return Out(project(world), world, rotate(u.turn, n), p);
}
fn saturn(world: vec3f, n: vec3f, v: vec3f) -> vec3f {
  let size = max(u.center.z, 0.01);
  let sun = normalize(DAWN);
  let pole = axis();
  let lat = dot(normalize(world), pole);

  let drift = sin(atan2(world.z, world.x) * 3.0 + lat * 9.0 - u.misc.x * 0.4) * 0.006;
  let y = lat + drift;
  let belts = grain(y * 5.0 + 20.0) * 0.5 + grain(y * 13.0 + 40.0) * 0.32 + grain(y * 34.0 + 60.0) * 0.18;
  var c = mix(vec3f(0.30, 0.145, 0.05), vec3f(0.78, 0.52, 0.24), smoothstep(0.25, 0.72, belts));
  c = mix(c, vec3f(0.88, 0.66, 0.37), exp(-pow(lat * 5.5, 2.0)) * 0.6);
  c = mix(c, vec3f(0.24, 0.20, 0.15), smoothstep(0.70, 0.98, abs(lat)) * 0.7);
  let facing = max(dot(n, v), 0.0);
  let day = smoothstep(-0.10, 0.95, dot(n, sun));

  let away = -dot(world, pole) / dot(sun, pole);
  let crossing = length(world + sun * away) / size;
  let shadow = select(0.0, ice(crossing, 0.0) * u.misc.y, away > 0.0);
  var lit = c * day * 1.12 * (1.0 - shadow * 0.8);
  lit *= mix(vec3f(0.62, 0.45, 0.32), vec3f(1.0), pow(facing, 0.45));

  lit += c * vec3f(0.05, 0.055, 0.075) + vec3f(0.02, 0.06, 0.16) * max(-n.y, 0.0);
  return lit;
}
@fragment fn fragment(in: Out) -> @location(0) vec4f {
  let v = normalize(vec3f(-in.world.xy, u.view.z - in.world.z));
  let n = normalize(in.normal);

  let q = in.local / 6.4;
  var best = 9.0; var second = 9.0; var facet = vec3f(0.0); var toward = vec3f(0.0);
  let cell = floor(q);
  for (var x = -1; x <= 1; x++) { for (var y = -1; y <= 1; y++) { for (var z = -1; z <= 1; z++) {
    let c = cell + vec3f(f32(x), f32(y), f32(z));
    let h = hash(c + 71.0);
    let d = distance(q, c + h);
    if (d < best) { second = best; best = d; facet = h; toward = q - c - h; } else if (d < second) { second = d; }
  } } }
  let ridge = abs(fract(vec3f(dot(q, vec3f(1.3, 2.1, 0.7)), dot(q, vec3f(-1.9, 1.1, 1.6)), dot(q, vec3f(0.8, -1.4, 2.2))) + facet * 3.0) - 0.5) * 2.0 - 0.5;
  let foil = normalize(n + (facet - 0.5) * 0.62 + toward * 0.5 + sign(ridge) * sqrt(abs(ridge)) * 0.17);
  var gold = metal(vec3f(1.0, 0.56, 0.16), foil, v, 0.3);
  gold += vec3f(0.3, 0.125, 0.02) * (0.25 + 0.75 * max(dot(n, normalize(SUN)), 0.0)) * 0.7;

  let half = u.body.xyz;
  let seam = min(min(abs(abs(in.local.y) - half.y * 0.55), 9.0), 9.0);
  gold *= mix(0.45, 1.0, smoothstep(0.15, 0.6, seam));

  var planet = saturn(in.world, normalize(in.world), v);

  let closing = u.center.w < 0.0;
  if (closing) { planet = liquid(n) + rim(u.center.z * (1.0 - sqrt(max(1.0 - n.z * n.z, 0.0)))); }

  let line = in.local.y / 27.0 + (facet.x - 0.5) * 0.35;
  let level = mix(-1.5, 1.5, u.state.x);
  let open = smoothstep(level + 0.03, level - 0.03, line);
  let hot = exp(-abs(line - level) * 16.0) * step(0.001, u.state.x) * step(u.state.x, 0.999);
  let c = mix(planet, gold, open) + vec3f(1.0, 0.62, 0.25) * hot * 2.2;

  let run = in.world.y / max(u.center.z, 0.01) + sin(in.world.x * 0.22 + 1.0) * 0.07 + sin(in.world.x * 0.51) * 0.03;
  let uncovered = smoothstep(0.03, -0.03, run - mix(-1.25, 1.25, u.center.w));
  let bare = select(uncovered, step(u.state.y, 0.7), closing);
  let solid = max(bare, open);
  if (solid < 0.004) { discard; }
  return vec4f(film(c) * solid, solid);
}`;

const SATELLITE_SHADER_PARTS: string = `
${SATELLITE_SHADER_SHARED}
struct Out {
  @builtin(position) at: vec4f,
  @location(0) world: vec3f,
  @location(1) normal: vec3f,
  @location(2) @interpolate(flat) material: f32,
  @location(3) local: vec3f,
};
@vertex fn vertex(@location(0) p: vec3f, @location(1) n: vec3f, @location(2) kind: vec2f) -> Out {
  let part = u.parts[u32(kind.y + 0.5)];
  let grown = part.xyz + (p - part.xyz) * part.w;
  let world = rotate(u.turn, grown * u.center.z / 27.0);
  let gone = part.w < 0.01;
  return Out(select(project(world), vec4f(0.0, 0.0, 2.0, 1.0), gone), world, rotate(u.turn, n), kind.x, p);
}
@fragment fn fragment(in: Out, @builtin(front_facing) front: bool) -> @location(0) vec4f {
  let v = normalize(vec3f(-in.world.xy, u.view.z - in.world.z));
  var n = normalize(in.normal);
  if (dot(n, v) < 0.0) { n = -n; }
  let m = i32(in.material + 0.5);
  var c = vec3f(0.0);
  if (m == 0) { c = paint(vec3f(0.82, 0.83, 0.84), n, v, 0.55); }
  else if (m == 1) { c = metal(vec3f(0.78, 0.8, 0.84), n, v, 0.38) + 0.03; }
  else if (m == 2) { c = paint(vec3f(0.05, 0.052, 0.06), n, v, 0.4); }
  else if (m == 3) {
    let facing = max(dot(n, v), 0.0);
    c = vec3f(0.01, 0.015, 0.05) + sky(reflect(-v, n), 0.05) * 0.35
      + mix(vec3f(0.35, 0.1, 0.6), vec3f(0.05, 0.35, 0.6), facing) * 0.35 * (1.0 - facing * 0.5);
  }
  else if (m == 4) {
    let blink = pow(max(sin(u.misc.x * 5.0), 0.0), 8.0);
    c = vec3f(1.0, 0.09, 0.05) * (0.25 + 3.0 * blink);
  }
  else { c = metal(vec3f(1.0, 0.7, 0.3), n, v, 0.3); }
  return vec4f(film(c), 1.0);
}`;

const SATELLITE_SHADER_TILE: string = `
${SATELLITE_SHADER_SHARED}
struct Tile { at: vec4f, turn: vec4f, shape: vec4f };
@group(0) @binding(1) var<storage, read> tiles: array<Tile>;
struct Out {
  @builtin(position) at: vec4f,
  @location(0) world: vec3f,
  @location(1) normal: vec3f,
  @location(2) uv: vec3f,
  @location(3) ring: vec3f,
  @location(4) @interpolate(flat) id: f32,
};
@vertex fn vertex(@location(0) corner: vec4f, @builtin(instance_index) index: u32) -> Out {
  let t = tiles[index];
  let s = t.at.w;
  let shape = t.shape;
  let flatness = smoothstep(0.0, 0.7, s);
  let a = corner.x * 3.14159265 / ${SATELLITE_TILES / 2}.0;
  let r = shape.x + corner.y * shape.y;
  let curved = vec3f(r * sin(a), r * cos(a) - shape.x, corner.z * 0.25);
  let cell = vec3f(corner.x * 5.3, corner.y * 5.3, corner.z * 0.55);
  let size = u.center.z / 27.0;
  let local = mix(curved, cell * size * shape.z, flatness);
  let p = t.at.xyz + rotate(t.turn, local);
  var n = vec3f(0.0, 0.0, corner.z);
  if (corner.w == 1.0) { n = vec3f(corner.x, 0.0, 0.0); }
  if (corner.w == 2.0) { n = vec3f(0.0, corner.y, 0.0); }
  n = rotate(t.turn, n);

  var out: Out;
  out.at = project(p);
  if (shape.z < 0.01 && u.misc.y < 0.01) { out.at = vec4f(0.0, 0.0, 2.0, 1.0); }
  out.world = p;
  out.normal = n;
  out.uv = corner.xyz;
  out.ring = vec3f(r / max(u.center.z, 0.01), s, shape.w);
  out.id = f32(index);
  return out;
}
@fragment fn fragment(in: Out) -> @location(0) vec4f {
  let v = normalize(vec3f(-in.world.xy, u.view.z - in.world.z));
  var n = normalize(in.normal);
  let front = dot(n, v) > 0.0;
  if (!front) { n = -n; }
  let s = in.ring.y;

  let r = in.ring.x;
  let density = ice(r, clamp(1.5 - fwidth(r) * 90.0, 0.0, 1.0));
  let sun = normalize(DAWN);
  let size = max(u.center.z, 0.01);
  let toward = dot(in.world, sun);
  let miss = length(in.world - sun * toward) / size;
  let shade = select(1.0, smoothstep(0.93, 1.03, miss), toward < 0.0);
  let tint = mix(vec3f(0.26, 0.17, 0.10), vec3f(0.70, 0.52, 0.33), smoothstep(1.38, 1.72, r));
  let ring = mix(tint, vec3f(0.50, 0.42, 0.33), smoothstep(1.97, 2.05, r)) * (0.25 + 0.95 * density) * (0.05 + 0.95 * shade);

  let seed = hash(vec3f(in.id, 3.0, 11.0));
  let tilted = normalize(n + (seed - 0.5) * 0.09);
  let wires = abs(fract((in.uv.xy * 0.5 + 0.5) * vec2f(6.0, 2.0)) - 0.5);
  let wire = max(smoothstep(0.43, 0.48, wires.x) * 0.5, smoothstep(0.465, 0.49, wires.y));
  let frame = smoothstep(0.86, 0.9, max(abs(in.uv.x), abs(in.uv.y)));
  let glancing = pow(1.0 - max(dot(tilted, v), 0.0), 3.0);
  var cell = paint(mix(vec3f(0.006, 0.014, 0.05), vec3f(0.01, 0.025, 0.085), seed.y), tilted, v, 0.16);
  cell = mix(cell, vec3f(0.10, 0.2, 0.62) * dot(cell, vec3f(0.33)) * 2.0, 0.72);
  cell = cell / (1.0 + dot(cell, vec3f(0.33)) * 1.6);
  cell += vec3f(0.018, 0.05, 0.2) * (0.4 + glancing * 2.0) * max(dot(tilted, normalize(SUN)), 0.0);
  cell = mix(cell, metal(vec3f(0.75, 0.78, 0.85), n, v, 0.45) * 0.55 + 0.02, max(wire * 0.35, frame * 0.75));
  if (!front || abs(in.uv.z) < 0.98) { cell = metal(vec3f(0.95, 0.66, 0.34), n, v, 0.55) * 0.55 + 0.02; }

  let turned = smoothstep(0.12, 0.62, s);
  var c = mix(ring, cell, turned);
  c += vec3f(1.0, 0.75, 0.45) * (exp(-pow((s - 0.35) * 5.0, 2.0)) * 0.12 * step(0.001, s) + in.ring.z * 0.16);

  let solid = mix(clamp(density * 1.25, 0.0, 0.97), 1.0, turned);
  return vec4f(film(c) * solid, solid);
}`;

export {
  SATELLITE_SHADER_CORE,
  SATELLITE_SHADER_DROP,
  SATELLITE_SHADER_PARTS,
  SATELLITE_SHADER_SHARED,
  SATELLITE_SHADER_TILE,
};
