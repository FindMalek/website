export const VERTEX = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`

// The scene arrives as a small texture drawn on a 2D canvas, one texel per
// 2px dither cell: red is light, green is depth (0 for sky, nearer things
// higher), blue is heat (the ember, the white-hot core of the galaxy).
// Everything below turns it into the galaxy banner's dots: the same 8x8
// Bayer threshold, the same four tones in dark and one ink tone in light,
// the same blue to white ramp and blue to navy ink.
export const FRAGMENT = `#version 300 es
precision highp float;

uniform sampler2D uScene;
uniform vec2 uRes;
uniform float uTime;
uniform float uDark;
uniform vec3 uGround;

out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.03;
    a *= 0.5;
  }
  return v;
}

float bayer2(vec2 a) {
  a = floor(a);
  return fract(dot(a, vec2(0.5, a.y * 0.75)));
}
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }

vec3 texel(ivec2 p) {
  p = clamp(p, ivec2(0), ivec2(uRes) - 1);
  return texelFetch(uScene, p, 0).rgb;
}

void main() {
  // Texture rows run top down; gl_FragCoord runs bottom up.
  ivec2 p = ivec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec3 s = texel(p);
  float light = s.r;
  float depth = s.g;
  float heat = s.b;

  // Rim light: an edge of something that has open sky, or something
  // further back, above it or toward the galaxy on the upper right.
  float rim = 0.0;
  if (depth > 0.02) {
    float up = texel(p + ivec2(0, -1)).g;
    float up2 = texel(p + ivec2(0, -2)).g;
    float diag = texel(p + ivec2(1, -1)).g;
    float side = texel(p + ivec2(1, 0)).g;
    rim = max(
      max(step(up, depth - 0.04), step(diag, depth - 0.04) * 0.85),
      max(step(side, depth - 0.04) * 0.55, step(up2, depth - 0.04) * 0.4)
    );
  }

  // Soft light on the tops of things: how far below the nearest edge that
  // faces the sky this cell sits.
  float bevel = 0.0;
  if (depth > 0.02) {
    float d = 10.0;
    for (int i = 1; i <= 10; i++) {
      if (texel(p + ivec2(i / 3, -i)).g < depth - 0.04) { d = float(i); break; }
    }
    bevel = pow(1.0 - d / 10.0, 2.0) * 0.22;
  }
  float lit = light + rim * 0.62 + bevel;
  float density = lit;

  // Light mode prints: the figure, the dish and the tree are solid ink and
  // their light is paper showing through; the ground stays sparse.
  float solidInk = depth > 0.06 ? 1.0 - uDark : 0.0;
  if (solidInk > 0.0) density = 0.96 - lit * 1.1;

  // Open sky keeps the galaxy banner's faint haze, so the two ends of the
  // page are the same sky.
  if (depth <= 0.02) {
    vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
    vec2 hp = uv + vec2(uTime * 0.006, 0.0);
    float haze = fbm(hp * 1.5 + 3.0) * fbm(hp * 3.1 - 7.0);
    float fromTop = gl_FragCoord.y / uRes.y;
    density += haze * mix(0.2, 0.42, uDark) * 0.6 * smoothstep(0.95, 0.35, fromTop);
  }
  if (density < 0.06) density = 0.0;

  float threshold = bayer8(gl_FragCoord.xy);
  float levels = mix(1.0, 4.0, uDark);
  float tone = floor(clamp(density, 0.0, 1.2) * levels + threshold) / levels;
  tone = clamp(tone, 0.0, 1.0);

  vec3 blue = vec3(0.45, 0.62, 1.0);
  vec3 white = vec3(0.96, 0.97, 1.0);
  vec3 ink = vec3(0.05, 0.08, 0.3);
  vec3 inkBlue = vec3(0.16, 0.4, 0.95);
  float h = max(clamp(heat, 0.0, 1.0), solidInk * 0.8);
  vec3 color = mix(mix(blue, white, h), mix(inkBlue, ink, h), 1.0 - uDark);
  float alpha = tone * mix(mix(0.62, 0.92, h), 0.9, uDark);

  // Solid ground hides the page's starfield; open sky lets it through.
  float solid = depth > 0.02 ? 1.0 : 0.0;
  vec3 rgb = color * alpha + uGround * solid * (1.0 - alpha);
  float a = max(alpha, solid);
  outColor = vec4(rgb, a);
}
`
