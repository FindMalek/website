export const VERTEX = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`

// A spiral galaxy drawn from noise in polar coordinates, then ordered-
// dithered down to a few tones. uBirth runs 0 to 1 on load: a point of
// light, a shockwave, and the galaxy condensing out of it.
export const FRAGMENT = `#version 300 es
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform float uBirth;
uniform vec2 uMouse;
uniform float uDark;
uniform float uPixel;
uniform vec2 uCenter;
uniform float uScale;
uniform vec4 uShield;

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

void main() {
  vec2 cell = floor(gl_FragCoord.xy / uPixel) * uPixel + 0.5 * uPixel;
  vec2 uv = (cell - 0.5 * uRes) / uRes.y;

  vec2 p = uv - uCenter - uMouse * 0.025;
  float tilt = 0.42;
  p = mat2(cos(tilt), -sin(tilt), sin(tilt), cos(tilt)) * p;
  p.y /= 0.42;
  p *= 1.55 * uScale;

  float r = length(p);
  float a = atan(p.y, p.x);
  float t = uTime;

  float swirl = log(r + 0.02) * 4.2;
  float arms = 0.5 + 0.5 * sin(2.0 * a - swirl * 1.15 + t * 0.06);
  arms = pow(arms, 3.0);

  vec2 q = vec2(cos(a + t * 0.02), sin(a + t * 0.02)) * r;
  float n = fbm(q * 3.2 + vec2(swirl * 0.35));
  float dust = fbm(q * 7.0 - vec2(swirl * 0.5) + 11.0);

  float disc = exp(-r * 1.9) * smoothstep(0.0, 0.12, r);
  float core = exp(-r * r * 260.0) * 1.3 + exp(-r * 13.0) * 0.4;
  float galaxy = core + disc * arms * (0.25 + 1.25 * n) - disc * dust * 0.3 + disc * n * 0.18;

  vec2 hp = uv + vec2(t * 0.006, 0.0);
  float haze = fbm(hp * 1.5 + 3.0) * fbm(hp * 3.1 - 7.0);
  haze *= smoothstep(1.3, 0.1, length(uv - vec2(-0.2, 0.15)));
  float density = galaxy + haze * mix(0.3, 0.42, uDark);

  float b = clamp(uBirth, 0.0, 1.0);
  float grow = smoothstep(0.18, 1.0, b);
  float rr = length(uv - uCenter);
  float flash = exp(-rr * rr / (0.0006 + b * b * 0.05)) * (1.0 - b) * 2.4;
  float shock = exp(-pow((rr - b * 1.25) * 16.0, 2.0)) * (1.0 - b) * 0.9;
  density = density * grow + flash + shock;

  float threshold = bayer8(gl_FragCoord.xy / uPixel);
  float levels = mix(1.0, 4.0, uDark);
  float tone = floor(clamp(density, 0.0, 1.2) * levels + threshold) / levels;
  tone = clamp(tone, 0.0, 1.0);

  float heat = clamp(core * 1.4 + flash, 0.0, 1.0);
  vec3 blue = vec3(0.45, 0.62, 1.0);
  vec3 white = vec3(0.96, 0.97, 1.0);
  vec3 ink = vec3(0.05, 0.08, 0.3);
  vec3 inkBlue = vec3(0.16, 0.4, 0.95);

  // Light mode prints in ink: the core is the darkest point, like a halftone.
  vec3 color = mix(mix(blue, white, heat), mix(inkBlue, ink, heat), 1.0 - uDark);
  float body = clamp(galaxy * grow * 2.0 + flash, 0.0, 1.0);
  float alpha = tone * mix(mix(0.22, mix(0.62, 0.92, heat), body), 0.9, uDark);

  // Behind the bio column the galaxy drops to a faint ghost so text stays readable.
  float shieldX = 1.0 - smoothstep(uShield.x, uShield.y, abs(uv.x));
  float shieldY = 1.0 - smoothstep(uShield.w, uShield.z, uv.y);
  alpha *= 1.0 - mix(0.86, 0.72, uDark) * shieldX * shieldY;
  outColor = vec4(color * alpha, alpha);
}
`
