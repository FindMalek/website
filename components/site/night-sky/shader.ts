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
// Where the far galaxy sits, in the same units as the banner's uv, and its size.
uniform vec3 uGalaxy;
// The Milky Way: a point on its spine and its slope.
uniform vec3 uBand;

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

  // The cigarette's ember: the one warm cell in the picture.
  if (depth > 0.99) {
    vec3 warm = mix(vec3(0.85, 0.32, 0.12), vec3(1.0, 0.78, 0.45), light);
    float a = step(0.3, light);
    outColor = vec4(warm * a, a);
    return;
  }

  // Light comes from the sky above. A thin rim on edges that face it, and
  // a wider falloff below them, give things volume instead of outlines.
  float rim = 0.0;
  float bevel = 0.0;
  float edge = 0.0;
  if (depth > 0.02) {
    float lo = depth - 0.04;
    edge = max(
      max(step(texel(p + ivec2(0, -1)).g, lo), step(texel(p + ivec2(0, 1)).g, lo)),
      max(step(texel(p + ivec2(-1, 0)).g, lo), step(texel(p + ivec2(1, 0)).g, lo))
    );
    float up = texel(p + ivec2(0, -1)).g;
    float diag = texel(p + ivec2(1, -1)).g;
    rim = max(step(up, depth - 0.04), step(diag, depth - 0.04) * 0.7);
    float d = 16.0;
    for (int i = 1; i <= 16; i++) {
      if (texel(p + ivec2(i / 3, -i)).g < depth - 0.04) { d = float(i); break; }
    }
    // The figure gets a broad lit top plane, the way 1-bit shading bands a
    // form; everything else just a soft falloff under its edge.
    bevel = depth > 0.58
      ? pow(1.0 - d / 16.0, 1.3) * 0.38
      : pow(1.0 - d / 16.0, 2.2) * 0.42;
    // Cells drawn with no light at all are in shadow: nothing reaches them.
    float shade = step(0.004, light);
    rim *= shade;
    bevel *= shade;
  }
  // No outline: edges facing the sky get only a little more light than the
  // falloff under them, so form comes from dot density, as in the banner.
  float lit = light + rim * 0.12 + bevel;
  float density = lit;
  // The brightest lit edges go white, like the banner's core.
  heat = max(heat, smoothstep(0.7, 1.05, lit) * uDark);

  // Light mode prints: the figure, the dish and the tree are solid ink and
  // their light is paper showing through; the ground stays sparse.
  float solidInk = depth > 0.06 ? 1.0 - uDark : 0.0;
  // Printed: a one-cell ink contour around every shape, and a halftone
  // inside that opens up where the light falls, like a two-colour print.
  if (solidInk > 0.0) density = edge > 0.0 ? 0.8 : 0.62 - light * 1.1 - bevel * 0.35;

  // Open sky: the Milky Way and a far galaxy, the banner's own galaxy seen
  // from the ground, with the same arms, haze and core.
  if (depth <= 0.02) {
    vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
    float top = gl_FragCoord.y / uRes.y;
    float fade = smoothstep(1.0, 0.7, top);

    float across = (uv.y - uBand.y) - (uv.x - uBand.x) * uBand.z;
    vec2 hp = uv + vec2(uTime * 0.004, 0.0);
    float cloud = fbm(hp * 2.2 + 3.0);
    float lanes = fbm(hp * 5.0 - 7.0);
    float band = exp(-across * across / 0.012) * (0.35 + 0.9 * cloud) - exp(-across * across / 0.002) * lanes * 0.35;
    density += max(0.0, band) * mix(0.14, 0.42, uDark) * fade;

    vec2 g = (uv - uGalaxy.xy) / uGalaxy.z;
    float tilt = 0.42;
    g = mat2(cos(tilt), -sin(tilt), sin(tilt), cos(tilt)) * g;
    g.y /= 0.42;
    float r = length(g);
    float ang = atan(g.y, g.x);
    float swirl = log(r + 0.02) * 4.2;
    float arms = pow(0.5 + 0.5 * sin(2.0 * ang - swirl * 1.15 + uTime * 0.06), 3.0);
    vec2 q = vec2(cos(ang + uTime * 0.02), sin(ang + uTime * 0.02)) * r;
    float n = fbm(q * 3.2 + vec2(swirl * 0.35));
    float disc = exp(-r * 1.9) * smoothstep(0.0, 0.12, r);
    float core = exp(-r * r * 260.0) * 1.3 + exp(-r * 13.0) * 0.4;
    float galaxy = (core + disc * arms * (0.25 + 1.25 * n)) * smoothstep(2.4, 1.2, r);
    density += galaxy * fade;
    heat = max(heat, clamp(core * 1.4, 0.0, 1.0));
  }
  // Fade the faintest tones out instead of cutting them off.
  density *= smoothstep(0.03, 0.1, density);

  float threshold = bayer8(gl_FragCoord.xy);
  float levels = mix(1.0, 4.0, uDark);
  float tone = floor(clamp(density, 0.0, 1.2) * levels + threshold) / levels;
  tone = clamp(tone, 0.0, 1.0);

  vec3 blue = vec3(0.45, 0.62, 1.0);
  vec3 white = vec3(0.96, 0.97, 1.0);
  vec3 ink = vec3(0.05, 0.08, 0.3);
  vec3 inkBlue = vec3(0.16, 0.4, 0.95);
  float h = max(clamp(heat, 0.0, 1.0), solidInk * mix(0.3, 1.0, edge));
  vec3 color = mix(mix(blue, white, h), mix(inkBlue, ink, h), 1.0 - uDark);
  float alpha = tone * mix(mix(0.62, 0.92, h), 0.9, uDark);

  // Solid ground hides the page's starfield; open sky lets it through.
  float solid = depth > 0.02 ? 1.0 : 0.0;
  vec3 rgb = color * alpha + uGround * solid * (1.0 - alpha);
  float a = max(alpha, solid);
  outColor = vec4(rgb, a);
}
`
