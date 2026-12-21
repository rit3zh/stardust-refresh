import {
  STARDUST_CARD_STRIDE,
  STARDUST_HANDOVER_SECONDS,
  STARDUST_MAX_CARDS,
  STARDUST_RETURN_SECONDS,
} from './stardust.const';

const STARDUST_SHADER_SCENE: string = `
struct Card {
  rect: vec4f,
  before: vec4f,
  after: vec4f,
  grid: vec4f,
};
struct Scene {
  view: vec4f,
  clock: vec4f,
  galaxy: vec4f,
  dish: vec4f,
  card: array<Card, ${STARDUST_MAX_CARDS}>,
};
@group(0) @binding(0) var<uniform> u: Scene;
const PI = 3.14159265;
const CAMERA = 900.0;
const TILT = 1.08;
const ROLL = -0.34;

const WIND = 2.35;

fn turn(p: vec2f, a: f32) -> vec2f {
  let c = cos(a); let s = sin(a);
  return vec2f(p.x * c - p.y * s, p.x * s + p.y * c);
}
fn spin() -> f32 { return u.view.w * 0.5; }
fn square(x: f32) -> f32 { return x * x; }
`;

const STARDUST_SHADER_SCREEN: string = `
struct Out { @builtin(position) at: vec4f, @location(0) uv: vec2f };
@vertex fn vertex(@builtin(vertex_index) i: u32) -> Out {
  let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
  return Out(vec4f(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0), p);
}`;

const STARDUST_SHADER_DUST: string = `
${STARDUST_SHADER_SCENE}
@group(0) @binding(1) var linear: sampler;
@group(1) @binding(0) var before: texture_2d<f32>;
@group(1) @binding(1) var after: texture_2d<f32>;

struct Out {
  @builtin(position) at: vec4f,
  @location(0) uv: vec2f,
  @location(1) onCard: vec2f,
  @location(2) @interpolate(flat) light: vec3f,
  @location(3) @interpolate(flat) state: vec2f,
  @location(4) @interpolate(flat) card: u32,
  @location(5) @interpolate(flat) stay: f32,
};

fn rand(n: u32) -> vec4f {
  var v = vec4u(n, n * 1664525u + 1013904223u, n ^ 0x9e3779b9u, n * 747796405u + 2891336453u);
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.w; v.y += v.z * v.x; v.z += v.x * v.y; v.w += v.y * v.z;
  v ^= v >> vec4u(16u);
  v.x += v.y * v.w; v.y += v.z * v.x; v.z += v.x * v.y; v.w += v.y * v.z;
  return vec4f(v >> vec4u(8u)) / 16777216.0;
}

fn starlight(r: f32, h: f32) -> vec3f {
  let c = mix(vec3f(1.0, 0.70, 0.38), vec3f(0.30, 0.50, 1.0), smoothstep(0.08, 0.5, r));
  return mix(c, vec3f(1.0, 0.24, 0.46), step(0.88, h) * smoothstep(0.2, 0.4, r));
}

@vertex fn vertex(@builtin(vertex_index) corner: u32, @builtin(instance_index) instance: u32) -> Out {
  let which = instance / ${STARDUST_CARD_STRIDE}u;
  let i = instance % ${STARDUST_CARD_STRIDE}u;
  let q = vec2f(f32(corner & 1u), f32((corner >> 1u) & 1u)) * 2.0 - 1.0;
  let card = u.card[which];
  let columns = u32(card.grid.x);
  let cell = card.rect.zw / card.grid.xy;
  let inside = (vec2f(f32(i % columns), f32(i / columns)) + 0.5) * cell;
  let home = vec3f(card.rect.xy + inside + vec2f(0.0, u.clock.z), 0.0);
  let h = rand(instance);
  let k = rand(instance ^ 0x5bd1e995u);

  var r = -log(max((1.0 - h.x) * (1.0 - k.w), 0.0001)) * 0.215;
  if (r > 1.12) { r = 0.3 + 0.75 * h.z; }
  let bell = (k.x + k.y + k.z - 1.5) * 0.9;
  let arm = floor(h.y * 2.0) * PI + step(0.8, h.z) * PI * 0.5;
  var angle = arm - log(r + 0.09) * WIND + bell * mix(1.6, 0.55, smoothstep(0.05, 0.5, r)) + spin() * (1.15 - 0.3 * r);
  var high = bell * 0.03 * (1.0 + 2.0 * exp(-r * 9.0));
  if (h.w < 0.07) {
    r = pow(h.x, 1.8) * 0.2; angle = h.y * 2.0 * PI + spin() * 2.0;
    high = (h.z - 0.5) * 0.2 * (1.0 - r * 3.0);
  }
  let ct = cos(TILT); let st = sin(TILT);
  let disc = vec3f(cos(angle) * r, sin(angle) * r, high) * u.galaxy.z;
  let g = vec3f(turn(vec2f(disc.x, disc.y * ct - disc.z * st), ROLL) + u.galaxy.xy, disc.y * st + disc.z * ct);

  let a = u.clock.x; let b = u.clock.y;
  let ragged = 0.5 + 0.5 * sin(home.x * 0.024 + sin(home.y * 0.019) * 2.2 + f32(which));
  let goAt = clamp(home.y / u.view.y - 0.36, 0.0, 0.85) * 0.75 + ragged * 0.20 + h.x * 0.14;
  let o = clamp((a - goAt) / 1.55, 0.0, 1.0);
  let gone = o * o * o * (o * (o * 6.0 - 15.0) + 10.0);
  let backAt = 0.30 + card.grid.w * 0.10 + inside.y / card.rect.w * 0.34 + ragged * 0.10 + h.z * 0.18;

  let t = clamp((b - backAt) / ${STARDUST_RETURN_SECONDS}, 0.0, 1.0);
  let back = 1.0 - pow(1.0 - t, 4.0) * (1.0 + 4.0 * t);
  let f = gone * (1.0 - back);

  let arc = sin(PI * f);
  let home_ = home.xy - u.galaxy.xy;
  let sweep = arc * select(1.15, -0.95, back > 0.0) * (0.85 + 0.3 * h.y);
  var p = mix(home, g, f);
  p = vec3f(turn(p.xy - u.galaxy.xy, sweep) + u.galaxy.xy, p.z);
  let weather = vec2f(
    sin(home_.y * 0.021 + u.view.w * 1.6 + h.x * 0.9) + 0.5 * sin(home_.y * 0.057 - u.view.w * 2.3),
    cos(home_.x * 0.019 + u.view.w * 1.3 + h.y * 0.9) + 0.5 * cos(home_.x * 0.061 + u.view.w * 2.0));
  p = vec3f(p.xy + weather * arc * 24.0, p.z + arc * (h.w * h.w * h.w * 480.0 - 40.0));

  let wave = b * 2.4;
  let arrived = step(0.0, b);
  let fresh = arrived * smoothstep(-0.02, 0.05, wave - r);
  let ring = arrived * exp(-square((wave - r) * 8.0)) * f;

  let old = textureSampleLevel(before, linear, card.before.xy + inside / card.rect.zw * card.before.zw, 0.0).rgb;
  let new_ = textureSampleLevel(after, linear, card.after.xy + inside / card.rect.zw * card.after.zw, 0.0).rgb;
  let photo = mix(old, new_, fresh);
  let bright = max(photo.r, max(photo.g, photo.b));

  let grey = dot(photo, vec3f(0.33));
  let vivid = max(photo + (photo - grey) * 0.8, vec3f(0.0)) / max(bright, 0.3) * (0.3 + 0.7 * bright);
  var light = mix(starlight(r, fract(k.w * 57.3)) * (0.25 + 0.45 * h.z), vivid, smoothstep(0.08, 0.4, bright) * 0.9);
  let star = step(0.988, k.z);
  let twinkle = 1.0 + 0.45 * sin(u.view.w * 6.0 + h.y * 60.0) * step(0.55, h.x);
  light = light * (0.85 + star * 1.6) * twinkle
    + vec3f(0.55, 0.78, 1.0) * ring * 1.3;

  let dot_ = 0.75 + 0.75 * h.y * h.y + star * 1.9;
  let loose = smoothstep(0.0, 0.22, f);
  let half = mix(cell * 0.5 + 0.02, vec2f(dot_), loose);
  let w = (CAMERA - p.z) / CAMERA;
  let mid = u.view.xy * 0.5;
  let at = (p.xy + q * half - mid) / w + mid;
  var out: Out;
  out.at = vec4f(at.x / u.view.x * 2.0 - 1.0, 1.0 - at.y / u.view.y * 2.0, 0.0, 1.0);
  out.uv = q;
  out.onCard = inside + q * half;
  out.light = light;
  out.state = vec2f(f, fresh);
  out.card = which;
  let lands = 0.30 + card.grid.w * 0.10 + 0.34 + 0.28 + ${STARDUST_RETURN_SECONDS};
  out.stay = 1.0 - smoothstep(lands - ${STARDUST_HANDOVER_SECONDS}, lands, b);
  return out;
}
@fragment fn fragment(in: Out) -> @location(0) vec4f {
  let card = u.card[in.card];
  let size = card.rect.zw;

  let old = textureSampleLevel(before, linear, card.before.xy + in.onCard / size * card.before.zw, 0.0).rgb;
  let new_ = textureSampleLevel(after, linear, card.after.xy + in.onCard / size * card.after.zw, 0.0).rgb;
  let e = abs(in.onCard - size * 0.5) - size * 0.5 + card.grid.z;
  let whole = 1.0 - smoothstep(-0.4, 0.4, length(max(e, vec2f(0.0))) - card.grid.z);

  let glow = max(exp(-dot(in.uv, in.uv) * 3.4) - 0.033, 0.0);
  let loose = smoothstep(0.0, 0.22, in.state.x);
  return mix(vec4f(mix(old, new_, in.state.y) * whole, whole), vec4f(in.light * glow, glow * 0.12), loose) * in.stay;
}`;

const STARDUST_SHADER_HAZE: string = `
${STARDUST_SHADER_SCENE}
${STARDUST_SHADER_SCREEN}
fn hash(p: vec2f) -> f32 { return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453); }
fn noise(p: vec2f) -> f32 {
  let i = floor(p); let f = fract(p); let s = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2f(1.0, 0.0)), s.x),
    mix(hash(i + vec2f(0.0, 1.0)), hash(i + vec2f(1.0, 1.0)), s.x), s.y);
}
@fragment fn fragment(in: Out) -> @location(0) vec4f {
  let p = in.uv * u.view.xy;
  let a = u.clock.x; let b = u.clock.y;
  let flat_ = turn(p - u.galaxy.xy, -ROLL) / u.galaxy.z;
  let disc = vec2f(flat_.x, flat_.y / cos(TILT));
  let r = length(disc);

  let heart = length(flat_ * vec2f(1.0, 1.3));

  let lane = atan2(disc.y, disc.x) + log(r + 0.09) * WIND - spin() * (1.15 - 0.3 * r);
  let arms = pow(max(0.5 + 0.5 * cos(lane * 2.0), 0.0), 1.5);
  let turned = turn(disc, -spin());
  let clouds = noise(turned * 5.0) * 0.6 + noise(turned * 13.0) * 0.4;
  var c = mix(vec3f(0.80, 0.42, 0.17), vec3f(0.07, 0.17, 0.72), smoothstep(0.05, 0.45, r))
    * exp(-r * 2.6) * (0.2 + 1.25 * arms * clouds) * 0.8;
  c += vec3f(0.72, 0.10, 0.34) * arms * clouds * clouds * clouds * exp(-square((r - 0.55) * 3.4)) * 0.8;
  c += vec3f(1.0, 0.66, 0.34) * (exp(-heart * heart * 130.0) * 5.0 + exp(-heart * 13.0) * 1.6 + exp(-heart * 5.0) * 0.16);
  c *= smoothstep(0.6, 1.9, a) * (1.0 - smoothstep(0.3, 1.5, b));

  let path = u.galaxy.xy - u.dish.xy;
  let along = clamp(dot(p - u.dish.xy, path) / dot(path, path), 0.0, 1.0);
  let off = length(p - u.dish.xy - path * along);
  let fired = smoothstep(-0.32, 0.0, b);
  let blade = fired * (1.0 - smoothstep(0.05, 0.45, b)) * smoothstep(0.0, 0.2, fired * 1.2 - along) * smoothstep(0.0, 0.04, along);
  c += (vec3f(1.6, 2.0, 2.6) * exp(-off * off / 1.8) + vec3f(0.10, 0.34, 1.0) * exp(-off / 8.0) * 0.6) * blade;
  let since = max(b, 0.0);
  let flash = step(0.0, b) * exp(-since * 4.5);
  c += vec3f(0.75, 0.9, 1.2) * flash * (exp(-heart * 5.0) * 1.8 + exp(-abs(flat_.y) * 55.0) * exp(-abs(flat_.x) * 2.0) * 2.2);
  c += vec3f(0.22, 0.50, 1.0) * step(0.0, b) * exp(-square((since * 2.4 - r) * 9.0)) * exp(-since * 2.2) * 0.9;
  return vec4f(c, max(c.r, max(c.g, c.b)) * 0.35);
}`;

const STARDUST_SHADER_BRIGHT: string = `
${STARDUST_SHADER_SCREEN}
@group(0) @binding(0) var linear: sampler;
@group(0) @binding(1) var from_: texture_2d<f32>;
@fragment fn fragment(in: Out) -> @location(0) vec4f {
  let px = 1.0 / vec2f(textureDimensions(from_));
  var c = vec3f(0.0);
  for (var x = -1; x <= 1; x += 2) { for (var y = -1; y <= 1; y += 2) {
    let s = textureSampleLevel(from_, linear, in.uv + vec2f(f32(x), f32(y)) * px, 0.0).rgb;
    c += max(s - 0.92, vec3f(0.0)) / (1.0 + max(s.r, max(s.g, s.b)) * 0.12);
  } }
  return vec4f(c * 0.25, 1.0);
}`;

const STARDUST_SHADER_FINISH: string = `
${STARDUST_SHADER_SCREEN}
@group(0) @binding(0) var linear: sampler;
@group(0) @binding(1) var light: texture_2d<f32>;
@group(0) @binding(2) var bloom: texture_2d<f32>;
@fragment fn fragment(in: Out) -> @location(0) vec4f {
  let s = textureLoad(light, vec2i(in.at.xy), 0);
  let glow = textureSampleLevel(bloom, linear, in.uv, 0.0).rgb * 1.1;
  let c = s.rgb + glow;
  let peak = max(c.r, max(c.g, c.b));

  let over = max(peak - 1.0, 0.0);
  let shown = mix(c / max(peak, 1.0), vec3f(1.0), 1.0 - exp(-over * 0.17));
  return vec4f(shown, clamp(max(s.a, max(glow.r, max(glow.g, glow.b)) * 0.4), 0.0, 1.0));
}`;

export {
  STARDUST_SHADER_BRIGHT,
  STARDUST_SHADER_DUST,
  STARDUST_SHADER_FINISH,
  STARDUST_SHADER_HAZE,
  STARDUST_SHADER_SCENE,
  STARDUST_SHADER_SCREEN,
};
