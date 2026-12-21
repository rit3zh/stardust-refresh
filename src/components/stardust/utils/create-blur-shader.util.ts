import { STARDUST_SHADER_SCREEN } from '@/constants/components/stardust-shaders.const';

import type { TBlurDirection } from '../interface';

const createBlurShader = (direction: TBlurDirection): string => `
${STARDUST_SHADER_SCREEN}
@group(0) @binding(0) var linear: sampler;
@group(0) @binding(1) var from_: texture_2d<f32>;
@fragment fn fragment(in: Out) -> @location(0) vec4f {
  let px = ${direction === 'x' ? 'vec2f(1.0, 0.0)' : 'vec2f(0.0, 1.0)'} / vec2f(textureDimensions(from_));
  var c = textureSampleLevel(from_, linear, in.uv, 0.0).rgb * 0.13;
  var total = 0.13;
  for (var i = 1; i <= 8; i++) {
    let d = f32(i) * 1.9;
    let weight = 0.13 * exp(-d * d / 72.0) + 0.012 * exp(-d / 12.0);
    c += (textureSampleLevel(from_, linear, in.uv + px * d, 0.0).rgb
      + textureSampleLevel(from_, linear, in.uv - px * d, 0.0).rgb) * weight;
    total += weight * 2.0;
  }
  return vec4f(c / total, 1.0);
}`;

export { createBlurShader };
