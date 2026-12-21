import { AddEquation, BackSide, ClampToEdgeWrapping, CustomBlending, Data3DTexture, DataTexture, DataUtils, HalfFloatType, LinearFilter,
  Mesh, OneFactor, OneMinusSrcAlphaFactor, RedFormat, RGBAFormat, ShaderMaterial, SphereGeometry, UnsignedByteType, Vector3, Vector4,
  ZeroFactor, type IUniform, type Texture } from 'three';
import { africaYear, RADCLIFFE_ALONG, RADCLIFFE_MIDDLE, radcliffeMyr, REACH_V17_STAGE4_INFO, type ReachV17Stage4Encounter } from './ReachV17Stage4';
import { RADCLIFFE_CLOUDS, RADCLIFFE_WAVE } from './ReachV17Stage4Data';
import { grainTexture, traceVertex } from './ReachV17Stage2Layers';
import { common, main, vec } from './ReachV17Trace';

type FrameUniforms = Record<'basis' | 'center' | 'pxPerRad' | 'skyRadius' | 'opacity', IUniform>;

// ------------------------------------------------------------------------------------------------ Radcliffe Wave
const unitPc = REACH_V17_STAGE4_INFO.radcliffe.anchor[3];
/** Parsecs covered by the cloud map along, across and above the wave, and its grid. */
export const RADCLIFFE_MAP = { long: 1480, wide: 190, tall: 190, size: [288, 40, 40] } as const;
/** Angular speed of the vertical oscillation near the Sun, radians per million years (74 km/s/kpc, Konietzka et al. 2024). */
export const RADCLIFFE_TURN = 74 * 1.02271e-3;

/** The published baseline: a parabola through three points. Returns its length along, and where it lies in the wave's own axes. */
function radcliffeSpine() {
  const [[ax, ay], [bx, by], [cx, cy]] = RADCLIFFE_WAVE.ends, [ux, uy] = RADCLIFFE_ALONG, rows: [number, number, number][] = [];
  let s = 0, px = NaN, py = NaN;
  for (let i = -40; i <= 1100; i++) {
    const t = i / 1000, k0 = 2 * (t - .5) * (t - 1), k1 = -4 * t * (t - 1), k2 = 2 * t * (t - .5);
    const x = ax * k0 + bx * k1 + cx * k2, y = ay * k0 + by * k1 + cy * k2;
    if (i > -40) s += Math.hypot(x - px, y - py);
    [px, py] = [x, y];
    const dx = x - RADCLIFFE_MIDDLE[0], dy = y - RADCLIFFE_MIDDLE[1];
    rows.push([s, dx * ux + dy * uy, dx * uy - dy * ux]);
  }
  const zero = rows[40][0];
  return rows.map(([length, along, across]) => [(length - zero) / 1000, along, across] as const);
}
const spine = radcliffeSpine();
/** Baseline offset across, and the two parts of the height, at a distance along the wave in parsecs. */
export function radcliffeAt(along: number): { across: number; level: number; quarter: number } {
  let i = 1;
  while (i < spine.length - 1 && spine[i][1] < along) i++;
  const [a, b] = [spine[i - 1], spine[i]], t = Math.max(-.5, Math.min(1.5, (along - a[1]) / (b[1] - a[1])));
  const s = a[0] + (b[0] - a[0]) * t, W = RADCLIFFE_WAVE;
  const height = W.amplitude / (1 + ((s - W.peak) / W.width) ** 2), phase = W.phase + W.a * s + W.b * s * s;
  return { across: a[2] + (b[2] - a[2]) * t, level: height * Math.sin(phase), quarter: height * Math.cos(phase) };
}
/** Clouds in the wave's own axes, parsecs: along, across, height above today's wave, strength. */
export function radcliffeClouds(): [number, number, number, number][] {
  const out: [number, number, number, number][] = [], [ux, uy] = RADCLIFFE_ALONG;
  for (let i = 0; i < RADCLIFFE_CLOUDS.length; i += 4) {
    const dx = RADCLIFFE_CLOUDS[i] - RADCLIFFE_MIDDLE[0], dy = RADCLIFFE_CLOUDS[i + 1] - RADCLIFFE_MIDDLE[1];
    const along = dx * ux + dy * uy, at = radcliffeAt(along);
    out.push([along, dx * uy - dy * ux - at.across, RADCLIFFE_CLOUDS[i + 2] - at.level, RADCLIFFE_CLOUDS[i + 3]]);
  }
  return out;
}
function radcliffeTextures() {
  const { long, wide, tall, size: [nx, ny, nz] } = RADCLIFFE_MAP, density = new Float32Array(nx * ny * nz);
  const cell = [2 * long / nx, 2 * wide / ny, 2 * tall / nz];
  radcliffeClouds().forEach(([a, b, c, major], k) => {
    // Sizes are chosen: the survey gives a distance for each sightline, not a size.
    const radius = (major ? 20 : 25) * (.8 + .5 * ((k * .618) % 1)), weight = major ? .48 : .34;
    const at = [(a + long) / cell[0] - .5, (b + wide) / cell[1] - .5, (c + tall) / cell[2] - .5], reach = 4.5 * radius;
    for (let z = Math.max(0, Math.ceil(at[2] - reach / cell[2])); z <= Math.min(nz - 1, at[2] + reach / cell[2]); z++)
      for (let y = Math.max(0, Math.ceil(at[1] - reach / cell[1])); y <= Math.min(ny - 1, at[1] + reach / cell[1]); y++)
        for (let x = Math.max(0, Math.ceil(at[0] - reach / cell[0])); x <= Math.min(nx - 1, at[0] + reach / cell[0]); x++) {
          const d = ((x - at[0]) * cell[0] / 1.9) ** 2 + ((y - at[1]) * cell[1]) ** 2 + ((z - at[2]) * cell[2]) ** 2;
          density[x + nx * (y + ny * z)] += weight * Math.exp(-d / (radius * radius));
        }
  });
  const map = new Data3DTexture(Uint8Array.from(density, v => Math.round(255 * (1 - Math.exp(-v)))), nx, ny, nz);
  map.format = RedFormat; map.type = UnsignedByteType; map.unpackAlignment = 1;
  map.minFilter = map.magFilter = LinearFilter;
  map.wrapS = map.wrapT = map.wrapR = ClampToEdgeWrapping;
  const rows = 512, line = new Uint16Array(rows * 4);
  for (let i = 0; i < rows; i++) {
    const { across, level, quarter } = radcliffeAt(((i + .5) / rows * 2 - 1) * long);
    [across, level, quarter, 1].forEach((v, k) => { line[i * 4 + k] = DataUtils.toHalfFloat(k < 3 ? v / unitPc : 1); });
  }
  const curve = new DataTexture(line, rows, 1, RGBAFormat, HalfFloatType);
  curve.minFilter = curve.magFilter = LinearFilter;
  map.needsUpdate = curve.needsUpdate = true;
  return { map, curve };
}
const toSun = new Vector3(-RADCLIFFE_MIDDLE[0] * RADCLIFFE_ALONG[0] - RADCLIFFE_MIDDLE[1] * RADCLIFFE_ALONG[1], 0,
  -RADCLIFFE_MIDDLE[0] * RADCLIFFE_ALONG[1] + RADCLIFFE_MIDDLE[1] * RADCLIFFE_ALONG[0]).divideScalar(unitPc);
const pcs = (n: number) => (n / unitPc).toFixed(6);
const radcliffeShader = common + `
precision highp sampler2D;
uniform sampler3D map;
uniform sampler2D curve;
uniform vec2 swing; // cosine and sine of the oscillation's phase
const vec3 HALF = vec3(${pcs(RADCLIFFE_MAP.long)}, ${pcs(RADCLIFFE_MAP.wide)}, ${pcs(RADCLIFFE_MAP.tall)});
const vec3 SUN = ${vec(toSun)};
void trace(vec3 eye, vec3 ray) {
  // Every cloud stays inside this box at every phase.
  vec3 reach = vec3(HALF.x * 0.995, ${pcs(380)}, ${pcs(420)});
  vec3 inv = 1.0 / (abs(ray) + 1e-6) * sign(ray + 1e-9), a = (-reach - eye) * inv, b = (reach - eye) * inv;
  vec3 lo = min(a, b), hi = max(a, b);
  float near = max(0.0, max(lo.x, max(lo.y, lo.z))), far = min(hi.x, min(hi.y, hi.z));
  // The Sun, drawn far larger than life so it can be found.
  vec3 toSun = SUN - eye; float sunAt = dot(toSun, ray);
  vec3 gold = vec3(1.0, 0.74, 0.30) * (glare(eye, ray, SUN, 0.0016) * 1.6 + 0.10 * glare(eye, ray, SUN, 0.012));
  bool sunDone = sunAt <= 0.0;
  float t = near + 0.010 * dither();
  for (int i = 0; i < 190; i++) {
    if (t > far || open < 0.02) break;
    if (!sunDone && t > sunAt) { light += open * gold; sunDone = true; }
    vec3 p = eye + ray * t;
    vec4 row = textureLod(curve, vec2(0.5 + 0.5 * p.x / HALF.x, 0.5), 0.0);
    // Along, across, and height above the moving wave.
    vec3 q = vec3(p.x, p.z - row.x, p.y - row.y * swing.x - row.z * swing.y);
    vec3 side = abs(q) - HALF;
    float gap = max(side.y, side.z);
    float dt = max(0.0075, 0.0052 * t);
    if (gap > 0.0) { t += max(dt, gap * 0.55); continue; }
    float bulk = textureLod(map, q / HALF * 0.5 + 0.5, 0.0).r;
    if (bulk > 0.012) {
      float pixel = max(t / pxPerRad, 0.35 * dt);
      vec3 w = q * 15.0;
      vec3 bend = vec3(noise(w), noise(w + 9.0), noise(w + 17.0));
      float puff = layered(w * 1.35 + bend * 1.6, pixel * 20.0, 5);
      float vein = 1.0 - abs(layered(w * 2.1 + bend * 2.4 + 31.0, pixel * 32.0, 4)) * 6.0;
      float body = bulk * (1.0 + 2.6 * puff) + 0.55 * puff * smoothstep(0.0, 0.25, bulk);
      float thick = smoothstep(0.04, 0.70, body);
      thick = thick * (0.30 + 1.1 * thick) * (0.40 + 0.95 * max(0.0, vein));
      if (thick > 0.002) {
        // Thin dust is blue, dense cores are rose, and the brightest gas holds newborn stars.
        vec3 hue = mix(vec3(0.20, 0.38, 0.95), vec3(0.95, 0.40, 0.42), smoothstep(0.25, 0.95, body));
        hue = mix(hue, vec3(1.0, 0.80, 0.58), smoothstep(0.90, 1.50, body + 0.5 * puff));
        float through = exp(-thick * dt * 20.0);
        light += open * hue * (0.13 + 0.62 * body * body) * (0.55 + 0.9 * max(0.0, vein)) * (1.0 - through);
        open *= mix(1.0, through, 0.85);
      }
    }
    t += dt;
  }
  if (!sunDone) light += open * gold;
}` + main;

// ------------------------------------------------------------------------------------------------ Curved strands
type Point = readonly [x: number, y: number, z: number, width: number];
/** Smooth a path through its points. */
function strand(points: readonly Point[], parts: number): Vector4[] {
  const out: Vector4[] = [], at = (i: number, k: number) => points[Math.max(0, Math.min(points.length - 1, i))][k];
  for (let i = 0; i < points.length - 1; i++) for (let j = 0; j < parts; j++) {
    const t = j / parts;
    out.push(new Vector4(...[0, 1, 2, 3].map(k => {
      const [a, b, c, d] = [at(i - 1, k), at(i, k), at(i + 1, k), at(i + 2, k)];
      return b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
    }) as [number, number, number, number]));
  }
  out.push(new Vector4(...points[points.length - 1]));
  return out;
}
/** Distance to one strand out of several that share a path array. Width is the fourth number of each point. */
const strandCode = (total: number) => `
uniform vec4 path[${total}];
// The part of a ray that passes near a strand, and which pieces it passes.
bool passes(vec3 eye, vec3 ray, int first, int last, float wide, out vec2 span, out ivec2 pieces) {
  span = vec2(1e6, -1e6); pieces = ivec2(last, first);
  for (int i = first; i < last; i++) {
    vec3 a = path[i].xyz - eye, d = path[i + 1].xyz - path[i].xyz;
    float big = max(path[i].w, path[i + 1].w) * wide, len = length(d);
    vec3 mid = a + d * 0.5;
    float at = dot(mid, ray), room = big + len * 0.5;
    if (dot(mid, mid) - at * at > room * room) continue;
    // Closest points of the ray and this piece.
    float b = dot(d, ray), c = max(len * len - b * b, 1e-9);
    float h = clamp((dot(a, ray) * b - dot(a, d)) / c, 0.0, 1.0);
    vec3 q = a + d * h;
    float t = dot(q, ray), m2 = dot(q, q) - t * t;
    if (m2 > big * big || t < -room) continue;
    span = vec2(min(span.x, at - room), max(span.y, at + room));
    pieces = ivec2(min(pieces.x, i), max(pieces.y, i));
  }
  span.x = max(span.x, 0.0);
  return span.y > span.x;
}
// Nearest place on the strand: distance, width there, and how far along in pieces.
vec3 nearest(vec3 p, ivec2 pieces) {
  float best = 1e9; vec3 found = vec3(1e3, 1.0, 0.0);
  for (int i = pieces.x; i <= pieces.y; i++) {
    vec3 a = p - path[i].xyz, d = path[i + 1].xyz - path[i].xyz;
    float h = clamp(dot(a, d) / dot(d, d), 0.0, 1.0);
    float m = length(a - d * h), w = mix(path[i].w, path[i + 1].w, h);
    if (m < best) { best = m; found = vec3(m, w, float(i) + h); }
  }
  return found;
}
`;

// ------------------------------------------------------------------------------------------------ 3C 75
/**
 * Paths traced on the VLA map of both sources (Owen et al. 1985; image 12 arcmin across, 0.463 kpc per arcsec), in pixels at
 * six times its scale from the point between the cores. Depth is invented, apart from keeping the two strands that meet apart.
 */
const radioPixel = 12 * 60 / 576 * .463 / 40 / 6;
const trace75 = (rows: readonly (readonly [number, number, number, number])[]): Vector4[] =>
  strand(rows.map(([x, y, z, w]) => [(x - 870) * radioPixel, (1025 - y) * radioPixel, z, w * radioPixel] as const), 3);
export const THREEC75 = {
  // The northern source first: one jet goes west then north, the other east. Then the southern source.
  jets: [
    trace75([[873, 988, .012, 2.2], [908, 972, .016, 4], [938, 930, .035, 7], [970, 868, .050, 10], [1018, 800, .020, 12], [1046, 738, -.050, 14], [1016, 678, -.070, 16],
      [988, 628, -.005, 18], [1052, 560, .075, 22], [1112, 492, .050, 24], [1082, 418, -.030, 27], [988, 325, -.050, 34], [920, 230, -.02, 40], [896, 110, .02, 48]]),
    trace75([[873, 988, .012, 2.2], [825, 1008, .030, 5], [775, 1015, .055, 7], [715, 1004, .085, 6], [655, 986, .115, 6.5], [610, 974, .14, 8], [578, 958, .16, 14], [582, 900, .18, 20],
      [552, 840, .21, 27], [490, 806, .24, 34], [410, 822, .27, 40], [310, 826, .30, 42], [200, 780, .33, 46], [90, 750, .36, 52]]),
    trace75([[866, 1064, -.012, 2.2], [886, 1028, -.020, 3.5], [912, 980, -.028, 5], [940, 936, -.030, 8], [984, 876, -.030, 11], [1000, 792, .030, 13], [1010, 730, .060, 15], [1036, 668, .030, 17],
      [1046, 612, -.060, 19], [1024, 545, -.040, 22], [1076, 470, .040, 25], [1060, 390, .060, 28], [950, 338, .030, 34], [872, 245, .02, 40], [846, 130, -.03, 48]]),
    trace75([[866, 1064, -.012, 2.2], [842, 1108, -.040, 5], [806, 1153, -.075, 11], [758, 1180, -.11, 13], [700, 1170, -.14, 14], [640, 1170, -.17, 17], [570, 1166, -.20, 28],
      [500, 1172, -.22, 44], [440, 1186, -.24, 46]]),
  ],
  years: 1e5, speed: .1, // of light; assumed
};
const flat75 = THREEC75.jets.flat(), starts75 = THREEC75.jets.map((_, i) => THREEC75.jets.slice(0, i).reduce((n, j) => n + j.length, 0));
const along75 = THREEC75.jets.flatMap(jet => { let sum = 0; return jet.map((v, i) => sum += i ? Math.hypot(v.x - jet[i - 1].x, v.y - jet[i - 1].y, v.z - jet[i - 1].z) : 0); });
const cores75 = [flat75[starts75[0]], flat75[starts75[2]]].map(v => new Vector3(v.x, v.y, v.z));
/** How far material moves during the visit, in scene units. */
export const threec75Drift = THREEC75.years * THREEC75.speed * .306601 / 40e3;
const threeShader = common + strandCode(flat75.length) + `
const vec3 NORTH = ${vec(cores75[0])};
const vec3 SOUTH = ${vec(cores75[1])};
// Old starlight of one galaxy, summed along the whole ray in closed form.
float stars(vec3 eye, vec3 ray, vec3 at, float size) {
  vec3 d = at - eye; float along = dot(d, ray);
  float m2 = dot(d, d) - along * along;
  float front = 0.5 + 0.5 * along / sqrt(along * along + m2 + size * size);
  return front / (1.0 + m2 / (size * size));
}
uniform float along[${flat75.length}]; // distance from the source
// Light given off at one place by one jet, and how much it hides.
vec4 plasma(vec3 p, int first, int last, ivec2 pieces, float pixel, vec3 warm, vec3 cool, float seed) {
  vec3 at = nearest(p, pieces);
  float w = max(at.y, 0.75 * pixel), m = at.x / w;
  if (m > 2.8) return vec4(0.0);
  int i0 = min(int(at.z), last - 1);
  float part = at.z - float(i0), s = mix(along[i0], along[i0 + 1], part), whole = s / along[last];
  vec3 off = (p - mix(path[i0].xyz, path[i0 + 1].xyz, part)) / w;
  // Texture leaves the source with the gas and grows as the jet widens.
  float from = max(-0.16, s - clock * ${threec75Drift.toFixed(5)});
  vec3 q = vec3(log(1.0 + from * 4.0) * 22.0, off.xy * 0.95 + off.z * vec2(0.45, -0.30) + seed);
  vec3 bend = vec3(noise(q * 0.9), noise(q * 0.9 + 5.0), noise(q * 0.9 + 11.0));
  float foot = pixel / w;
  float lump = layered(q * 0.8 + bend * 1.2, foot, 4), fine = layered(q * vec3(1.1, 1.9, 1.9) + bend * 2.4 + 23.0, foot * 2.0, 5);
  float edge = max(0.0, m + 1.5 * lump + 0.9 * fine);
  float tube = exp(-edge * edge * 1.15), strand0 = pow(max(0.0, 1.0 - abs(fine) * 6.5), 3.0);
  // Narrow jets are bright. They dim in a gap near the source, flare, then fade into plumes.
  float gap = smoothstep(0.0, 0.03, s) * (0.40 + 0.60 * smoothstep(0.05, 0.18, s));
  float strength = gap * mix(1.0, 0.24, smoothstep(0.12, 0.80, whole)) * (1.0 - smoothstep(0.80, 1.0, whole));
  float glow = tube * max(0.03, 0.30 + 2.4 * lump + 1.1 * strand0) * strength * min(1.0, at.y / w);
  vec3 hue = mix(warm, cool, clamp(smoothstep(0.05, 0.9, whole) + 1.2 * lump - 0.4 * strand0, 0.0, 1.0));
  return vec4(hue * glow * 0.62, glow * 0.85) / w;
}
// Two jets in one pass, so each can cross in front of the other.
void jets(vec3 eye, vec3 ray, ivec2 one, ivec2 two) {
  vec2 s0, s1; ivec2 p0, p1;
  bool a = passes(eye, ray, one.x, one.y, 2.9, s0, p0), b = passes(eye, ray, two.x, two.y, 2.9, s1, p1);
  if (!a && !b) return;
  float from = min(a ? s0.x : 1e6, b ? s1.x : 1e6), to = max(a ? s0.y : -1e6, b ? s1.y : -1e6);
  float steps = clamp((to - from) / 0.0095, 14.0, 72.0), dt = (to - from) / steps, t = from + dt * dither();
  for (int i = 0; i < 72; i++) {
    if (t > to || open < 0.02) break;
    vec3 p = eye + ray * t; float pixel = max(t / pxPerRad, 0.25 * dt);
    vec4 sum = vec4(0.0);
    if (a && t > s0.x - dt && t < s0.y + dt) sum += plasma(p, one.x, one.y, p0, pixel, vec3(1.0, 0.60, 0.20), vec3(0.86, 0.24, 0.07), 17.0);
    if (b && t > s1.x - dt && t < s1.y + dt) sum += plasma(p, two.x, two.y, p1, pixel, vec3(0.30, 0.66, 1.0), vec3(0.10, 0.24, 0.90), 41.0);
    float through = exp(-sum.a * dt);
    light += open * sum.rgb * dt * (sum.a * dt > 1e-4 ? (1.0 - through) / (sum.a * dt) : 1.0);
    open *= through;
    t += dt;
  }
}
void trace(vec3 eye, vec3 ray) {
  // The galaxy is double: two old, yellow hearts in one wide halo.
  vec3 old = vec3(1.0, 0.80, 0.58);
  light += old * (0.050 * stars(eye, ray, NORTH, 0.030) + 0.050 * stars(eye, ray, SOUTH, 0.030) + 0.011 * stars(eye, ray, (NORTH + SOUTH) * 0.5, 0.20));
  jets(eye, ray, ivec2(${starts75[0]}, ${starts75[1] - 1}), ivec2(${starts75[2]}, ${starts75[3] - 1}));
  jets(eye, ray, ivec2(${starts75[1]}, ${starts75[2] - 1}), ivec2(${starts75[3]}, ${flat75.length - 1}));
  light += vec3(1.0, 0.86, 0.62) * (glare(eye, ray, NORTH, 0.0024) * 2.4 + 0.06 * glare(eye, ray, NORTH, 0.014));
  light += vec3(0.78, 0.90, 1.0) * (glare(eye, ray, SOUTH, 0.0024) * 2.4 + 0.06 * glare(eye, ray, SOUTH, 0.014));
}` + main;

// ------------------------------------------------------------------------------------------------ SDSS J1531+3414
/**
 * The 19 numbered clusters and both nuclei, read from Fig. 2 of Tremblay et al. 2014 (12 kpc is 187 pixels), then turned so
 * that the string runs across the view. The third number is depth, invented so the string winds round both galaxies.
 */
const beadPixel = 12 / 187 / 14;
const place = ([x, y, z]: readonly [number, number, number]) => {
  const a = REACH_V17_STAGE4_INFO.j1531.roll * Math.PI / 180, u = (x - 1070) * beadPixel, v = (1060 - y) * beadPixel;
  // Rolling the view turns "up" from north toward east, which is to the left.
  return new Vector3(u * Math.cos(a) + v * Math.sin(a), v * Math.cos(a) - u * Math.sin(a), z);
};
export const J1531 = {
  beads: ([[1027, 1270, .10], [1012, 1232, .15], [1010, 1203, .19], [985, 1158, .22], [1117, 1125, .20], [1078, 1090, .25], [1085, 1062, .29], [1098, 1037, .31], [1135, 982, .28],
    [1035, 1045, .22], [1082, 1007, .24], [1050, 975, .17], [1025, 990, .13], [1032, 953, .06], [1123, 925, .22], [1152, 912, .18], [1135, 899, .16], [1150, 881, .12], [1175, 870, .07]] as const).map(place),
  size: [1.0, 1.0, 1.15, .7, .55, .65, .6, .65, 1.05, 1.0, 1.2, .7, 1.0, 1.0, 1.0, .75, 1.1, .85, .8],
  nuclei: ([[1033, 895, -.16], [987, 1020, -.10]] as const).map(place),
  unitKpc: 14,
};
const thread = (list: readonly number[], lead: readonly Vector3[] = [], tail: readonly Vector3[] = []): Vector4[] =>
  strand([...lead, ...list.map(n => J1531.beads[n - 1]), ...tail].map(v => [v.x, v.y, v.z, .021] as const), 2);
const threads = [
  thread([1, 2, 3, 4], [], [place([955, 1105, .20]), place([958, 1060, .12])]),
  thread([5, 6, 7, 8, 11, 9, 15, 17, 18, 19], [], [place([1165, 825, .02])]),
  thread([10, 11, 12, 14], [place([985, 1052, .16])], [place([1012, 915, -.04])]),
  thread([13, 12, 9, 16, 18], [place([990, 1005, .06])]),
];
const flat1531 = threads.flat(), starts1531 = threads.map((_, i) => threads.slice(0, i).reduce((n, j) => n + j.length, 0));
const beadShader = common + strandCode(flat1531.length) + `
uniform vec4 beads[19];
const vec3 NW = ${vec(J1531.nuclei[0])};
const vec3 SE = ${vec(J1531.nuclei[1])};
float stars(vec3 eye, vec3 ray, vec3 at, float size, float steep) {
  vec3 d = at - eye; float along = dot(d, ray);
  float m2 = dot(d, d) - along * along;
  float front = 0.5 + 0.5 * along / sqrt(along * along + m2 + size * size);
  return front * pow(1.0 + m2 / (size * size), -steep);
}
void gas(vec3 eye, vec3 ray, int first, int last, float seed) {
  vec2 span; ivec2 pieces;
  if (!passes(eye, ray, first, last, 4.7, span, pieces)) return;
  float steps = clamp((span.y - span.x) / 0.006, 14.0, 64.0), dt = (span.y - span.x) / steps, t = span.x + dt * dither();
  for (int i = 0; i < 64; i++) {
    if (t > span.y) break;
    vec3 p = eye + ray * t, q = p * 9.0 + seed;
    vec3 bend = vec3(noise(q), noise(q + 7.0), noise(q + 15.0)), fray = vec3(noise(q * 3.1), noise(q * 3.1 + 7.0), noise(q * 3.1 + 15.0));
    // The gas wanders off the line through the clusters and splits into finer strands.
    vec3 at = nearest(p + bend * 0.055 + fray * 0.020, pieces);
    float pixel = max(t / pxPerRad, 0.30 * dt), w = max(at.y, 0.8 * pixel);
    if (at.x < 3.0 * w) {
      float puff = layered(p * 30.0 + fray * 2.0 + seed, pixel * 30.0, 5);
      float wisp = pow(max(0.0, 1.0 - abs(layered(p * 34.0 + fray * 4.5 + 9.0, pixel * 34.0, 5)) * 7.0), 3.5);
      float m = max(0.0, at.x / w + 2.2 * puff);
      float glow = exp(-m * m * 0.9) * (0.10 + 1.5 * wisp + max(0.0, 1.6 * puff)) * max(0.12, 0.75 + 2.2 * bend.y);
      float end = smoothstep(0.0, 1.6, at.z - float(first)) * (1.0 - smoothstep(-1.6, 0.0, at.z - float(last)));
      vec3 hue = mix(vec3(0.12, 0.32, 1.0), vec3(0.50, 0.36, 1.0), clamp(0.35 + 1.2 * bend.x + 0.8 * fray.x, 0.0, 1.0));
      light += open * hue * glow * end * dt / w * 0.27;
    }
    t += dt;
  }
}
void trace(vec3 eye, vec3 ray) {
  // Two old galaxies behind the string, held down so the young clusters are seen first.
  vec3 old = vec3(1.0, 0.66, 0.36);
  light += old * (0.34 * stars(eye, ray, NW, 0.036, 0.85) + 0.36 * stars(eye, ray, SE, 0.038, 0.85) + 0.050 * stars(eye, ray, (NW + SE) * 0.5, 0.50, 1.2));
  ${threads.map((_, i) => `gas(eye, ray, ${starts1531[i]}, ${(starts1531[i + 1] ?? flat1531.length) - 1}, ${i * 13 + 4}.0);`).join('\n  ')}
  for (int i = 0; i < 19; i++) {
    vec3 d = beads[i].xyz - eye;
    float along = dot(d, ray);
    if (along <= 0.0) continue;
    vec3 miss = ray * along - d;
    float pixel = along / pxPerRad, size = 0.034 * beads[i].w, r = length(miss) / size;
    if (r > 9.0) continue;
    // A ragged heap of thousands of young stars, brighter toward its middle.
    vec3 q = (miss + beads[i].xyz) / size + float(i) * 3.7;
    vec3 warp = vec3(noise(q * 0.8), noise(q * 0.8 + 5.0), noise(q * 0.8 + 9.0));
    float lumps = layered(q * 1.2 + warp * 1.5, pixel / size * 1.2, 4), spark = layered(q * 13.0 + 3.0, pixel / size * 8.0, 3);
    float rough = max(0.0, r * 0.95 + 2.6 * lumps + 1.5 * warp.x), heap = exp(-rough * rough * 1.1);
    float stars0 = pow(max(0.0, spark * 3.2), 3.0);
    float middle = exp(-r * r * 4.5);
    float halo = max(0.0, 1.0 / (1.0 + 2.2 * r * r) - 1.0 / 179.0);
    light += (vec3(0.50, 0.72, 1.0) * heap * (0.22 + 1.5 * max(0.0, lumps + 0.15)) + vec3(0.85, 0.93, 1.0) * stars0 * exp(-rough * rough * 0.7) * 0.7
      + vec3(0.80, 0.90, 1.0) * middle * 0.62 + vec3(0.12, 0.28, 0.95) * halo * 0.10) * (0.7 + 0.5 * beads[i].w);
  }
}` + main;

// ------------------------------------------------------------------------------------------------ Africa Nebula
/**
 * Parsecs at 9.4 kpc. Outline, ring and bubble sizes from the 2023 MeerKAT image (Cowie et al. 2026, Gasealahwe et al. 2025).
 * Both fronts follow the published launch year, speeds and the date each reached 2 pc, slowing steadily. They fill cones
 * 28 degrees wide about position angles 308 and 128. The central jets bend because their direction changes about 5 degrees a year.
 */
export const AFRICA = {
  unit: 10, half: 28, depth: 1.4,
  fronts: [{ angle: 308, launch: 1972, speed: .29, slow: .00148 }, { angle: 128, launch: 1979, speed: .30, slow: .00195 }],
  jet: { year: 2018, angle: -9, turn: 5, speed: .19 },
};
export function africaFront(side: 0 | 1, year: number): number {
  const { launch, speed, slow } = AFRICA.fronts[side], t = year - launch;
  return speed * .306601 * t - .5 * slow * t * t;
}
/** Direction on the sky: x west, y north. */
const onSky = (angle: number, toward = 0) => new Vector3(-Math.sin(angle * Math.PI / 180) * Math.cos(toward),
  Math.cos(angle * Math.PI / 180) * Math.cos(toward), Math.sin(toward));
const NW_OUT = onSky(321, .22), SE_OUT = onSky(143, -.22);
const africaShader = common + `
uniform vec2 fronts;  // outer edge of each shock front, parsecs
uniform float jetTurn; // direction of the jets at the source, radians
const vec3 NW = ${vec(onSky(AFRICA.fronts[0].angle))};
const vec3 SE = ${vec(onSky(AFRICA.fronts[1].angle))};
const vec3 NW_OUT = ${vec(NW_OUT)};
const vec3 SE_OUT = ${vec(SE_OUT)};
float egg(vec3 p, vec3 size) { float k = length(p / size); return k * (k - 1.0) / max(length(p / (size * size)), 1e-4); }
float join0(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
// The lopsided shell: a round north, a narrowing waist and a southern lobe.
float shell(vec3 p) {
  float north = egg(p - vec3(0.50, -0.10, 0.0), vec3(6.65, 6.45, 6.3));
  float waist = egg(p - vec3(-0.30, -4.6, 0.0), vec3(4.4, 5.4, 4.2));
  float south = egg(p - vec3(0.60, -12.2, 0.0), vec3(3.2, 4.1, 3.0));
  return join0(join0(north, waist, 2.4), south, 1.6);
}
// A bubble blown out of the shell by an early jet, and the bright ring at its foot.
float bubble(vec3 p, vec3 out0, float foot, float tall, float wide) {
  float s = dot(p, out0);
  return egg(vec3(s - foot - tall * 0.40, length(p - out0 * s), 0.0), vec3(tall * 0.62, wide, wide));
}
float ring(vec3 p, vec3 out0, float foot, float wide, float thick) {
  float s = dot(p, out0), r = length(p - out0 * s) - wide;
  return exp(-((s - foot) * (s - foot) + r * r) / (thick * thick));
}
// One wide, filled cap: sharp outside, fading inward, with a brighter patch.
float cap(vec3 p, vec3 axis, float edge, float tear, float hot) {
  float r = length(p), c = dot(p, axis) / max(r, 1e-3);
  float behind = edge - r + tear * 0.34;
  if (behind < -0.1 || behind > 2.2) return 0.0;
  float angle = acos(clamp(c, -1.0, 1.0)) / ${(AFRICA.half * Math.PI / 180).toFixed(5)};
  float round0 = 1.0 - smoothstep(0.45, 1.12, angle + 0.9 * tear);
  float body = smoothstep(-0.05, 0.10, behind) * exp(-behind / 0.42) * (1.0 - smoothstep(0.5, ${AFRICA.depth.toFixed(1)}, behind));
  vec3 toward = normalize(axis + hot * vec3(axis.y, -axis.x, 0.35));
  float patch0 = length(p / max(r, 1e-3) - toward) / 0.17;
  return round0 * body * (0.55 + 1.5 * exp(-patch0 * patch0));
}
void trace(vec3 eye0, vec3 ray) {
  vec3 eye = eye0 * ${AFRICA.unit}.0;
  float near, far;
  // Everything lies in one ball centred between the northern bubble and the southern tip.
  vec3 middle = vec3(0.6, -3.2, 0.0);
  if (within(eye - middle, ray, 14.2, near, far)) {
    float shake = dither(), t = near + 0.20 * shake;
    for (int i = 0; i < 150; i++) {
      if (t > far) break;
      vec3 p = eye + ray * t;
      float r = length(p), pixel = t / pxPerRad, skin = shell(p), foot = max(pixel, 0.055);
      float bub0 = bubble(p, NW_OUT, 5.4, 5.0, 2.45), bub1 = bubble(p, SE_OUT, 5.7, 3.2, 1.9);
      float outside = min(skin, min(bub0, bub1));
      if (outside > 1.1) { t += max(0.16, (outside - 0.9) * 0.9); continue; }
      // Full detail is worked out only where there is a wall, a front or a jet. The rest is thin haze with long steps.
      bool doubled = p.x > 0.8 && p.y > -7.2, wallish = skin < 1.1 && skin > (doubled ? -2.9 : -1.75);
      float dt = wallish ? max(0.17, 0.0060 * t) : clamp(-skin * 0.20, 0.28, 0.75);
      float side0 = dot(p, NW), side1 = dot(p, SE), closest = 9.0;
      if (r < 4.2) {
        float cap0 = max(max(r - fronts.x - 0.32, fronts.x - 1.5 - r), 0.66 * r - side0);
        float cap1 = max(max(r - fronts.y - 0.32, fronts.y - 1.5 - r), 0.66 * r - side1);
        float jets0 = max(r - 1.1, abs(p.z) - 0.20);
        closest = min(min(cap0, cap1), jets0);
        dt = min(dt, max(jets0 < 0.05 ? 0.055 : 0.095, closest * 0.8));
      }
      // Uneven steps stop neighbouring rays from sampling the same surfaces.
      dt *= 0.70 + 0.60 * fract(shake + float(i) * 0.61803);
      vec3 glow = vec3(0.0);
      if (wallish) {
        vec3 q = p * 0.42 + vec3(5.0, 2.0, 8.0);
        vec3 bend = vec3(noise(q), noise(q + 7.0), noise(q + 13.0));
        float wrinkle = layered(q * 1.3 + bend * 1.1, foot * 0.6, 4);
        float sheet = skin + 1.5 * wrinkle;
        float wall = exp(-sheet * sheet / (sheet > 0.0 ? 0.05 : 0.32));
        // The western rim is double.
        float second = sheet + 1.55 + 0.5 * bend.x;
        wall += 0.75 * exp(-second * second / 0.16) * smoothstep(1.0, 5.0, p.x) * smoothstep(-7.0, -3.0, p.y);
        // The inner arc across the southern lobe.
        float arc0 = p.y < -8.0 ? length(vec2(length(p.xz - vec2(0.8, 0.0)) - 2.3, p.y + 11.2 - 0.20 * p.x * p.x)) : 9.0, arcs = exp(-arc0 * arc0 / 0.10);
        float ridge = 0.0;
        if (wall + arcs > 0.04) {
          ridge = pow(max(0.0, 1.0 - abs(layered(q * 2.2 + bend * 2.0 + 21.0, foot * 1.6, 4)) * 6.0), 4.0);
          float uneven = 0.55 + 0.9 * smoothstep(0.2, 1.0, 0.5 + 0.5 * dot(normalize(p + vec3(0.0, 2.0, 0.0)), vec3(0.75, 0.50, 0.1)) + 1.2 * bend.y);
          glow += mix(vec3(0.62, 0.20, 0.06), vec3(1.0, 0.66, 0.30), clamp(ridge + 2.0 * wrinkle, 0.0, 1.0)) * wall * (0.16 + 1.5 * ridge) * uneven * 0.135;
          glow += vec3(1.0, 0.55, 0.22) * arcs * (0.3 + 2.0 * ridge) * 0.09;
        }
        glow += vec3(0.40, 0.13, 0.05) * smoothstep(0.4, -2.2, skin) * max(0.0, 0.35 + 2.4 * wrinkle) * 0.0085;
      } else if (skin < 0.0) glow += vec3(0.40, 0.13, 0.05) * max(0.0, 0.35 + 1.5 * noise(p * 0.55 + vec3(5.0, 2.0, 8.0))) * 0.0085;
      // Faint, smooth bubbles outside the shell.
      if (skin > -0.3 && min(bub0, bub1) < 0.9) {
        float outer = smoothstep(-0.3, 0.4, skin) * max(0.25, 1.0 + 2.6 * layered(p * 0.55 + 40.0, foot, 3));
        float thin = exp(-bub0 * bub0 / 0.075) * (0.7 + 0.5 * smoothstep(8.5, 10.5, dot(p, NW_OUT))) + exp(-bub1 * bub1 / 0.060);
        glow += (vec3(0.42, 0.40, 0.95) * thin * 0.036 + vec3(0.20, 0.17, 0.46) * smoothstep(0.1, -0.5, min(bub0, bub1)) * 0.004) * outer;
      }
      float rings = ring(p, NW_OUT, 5.65, 2.15, 0.20) + 0.9 * ring(p, SE_OUT, 5.95, 1.75, 0.19);
      if (rings > 0.004) glow += vec3(1.0, 0.82, 0.60) * rings * pow(max(0.0, 0.62 + 2.6 * layered(p * 1.3 + 3.0, pixel * 1.3, 4)), 1.7) * 0.42;
      if (closest < 0.02) {
        // The texture is carried along with each front.
        bool first = side0 > side1;
        vec3 u = first ? p / fronts.x * 5.0 + 3.0 : p / fronts.y * 4.2 + 12.0;
        float tear = layered(u, max(pixel, 0.02) * 2.5, 5), lit = first ? cap(p, NW, fronts.x, tear, 0.05) : cap(p, SE, fronts.y, tear, -0.16);
        if (lit > 0.004) {
          float frill = pow(max(0.0, 1.0 - abs(layered(u * 1.4 + 2.2 * tear + 5.0, max(pixel, 0.02) * 3.5, 4)) * 6.5), 3.0);
          glow += (first ? vec3(0.22, 0.74, 0.86) : vec3(0.26, 0.84, 0.64)) * lit * max(0.04, 0.35 + 3.6 * tear + 1.1 * frill) * 0.80;
        }
        // The jets bend because older gas left in an older direction. Thin, short and secondary.
        if (r < 1.15 && abs(p.z) < 0.25) {
          float at = jetTurn - radians(${AFRICA.jet.turn}.0) * r / ${(AFRICA.jet.speed * .306601).toFixed(6)};
          vec2 way = vec2(-sin(at), cos(at));
          float off = length(vec2(p.x * way.y - p.y * way.x, p.z)), w = max(0.035 + 0.05 * r, 0.9 * pixel);
          glow += vec3(0.95, 0.92, 1.0) * exp(-off * off / (w * w)) * (1.0 - smoothstep(0.45, 1.05, r)) * max(0.2, 1.0 + 3.0 * tear) * 1.5;
        }
      }
      light += glow * dt;
      t += dt;
    }
  }
  light += vec3(0.90, 0.95, 1.0) * glare(eye, ray, vec3(0.0), 0.030) * 1.4;
}` + main;

// ------------------------------------------------------------------------------------------------ Slug Nebula
/**
 * Units of 160 kpc (19 arcsec). The quasar is at the origin. The glow on the sky follows the Keck image (Cantalupo et al. 2014):
 * a bright ridge south-east of the quasar inside a ragged envelope about 450 kpc across. Depth is one possibility. The sharp
 * change in helium light suggests the gas runs far along our line of sight (Cantalupo et al. 2019).
 */
const arc = 8.4 / 160; // one arcsecond
export const SLUG = {
  thread: strand([[12 * arc, 9 * arc, .95, .20], [4 * arc, 3 * arc, .38, .20], [-4 * arc, -1 * arc, .02, .17], [-8 * arc, -5.5 * arc, -.30, .17], [-12 * arc, -11 * arc, -.68, .22],
    [-19 * arc, -13 * arc, -1.10, .27], [-28 * arc, -14 * arc, -1.50, .27], [-37 * arc, -19 * arc, -1.90, .20]], 2),
  spur: strand([[-6 * arc, -3 * arc, -.12, .13], [-15 * arc, 1 * arc, -.28, .15], [-23 * arc, 5 * arc, -.36, .16], [-31 * arc, 2 * arc, -.30, .13]], 2),
  companion: new Vector3(-13 * arc, -21 * arc, -.75), source: new Vector3(-5 * arc, -1 * arc, -.02), unitKpc: 160,
};
const flatSlug = [...SLUG.thread, ...SLUG.spur];
const slugShader = common + strandCode(flatSlug.length) + `
const vec3 MATE = ${vec(SLUG.companion)};
const vec3 KNOT = ${vec(SLUG.source)};
void trace(vec3 eye, vec3 ray) {
  vec2 s0, s1; ivec2 p0, p1;
  bool a = passes(eye, ray, 0, ${SLUG.thread.length - 1}, 2.5, s0, p0), b = passes(eye, ray, ${SLUG.thread.length}, ${flatSlug.length - 1}, 2.5, s1, p1);
  vec3 quasar = vec3(0.86, 0.92, 1.0) * (glare(eye, ray, vec3(0.0), 0.0040) * 5.0 + 0.16 * glare(eye, ray, vec3(0.0), 0.030));
  float lampAt = -dot(eye, ray);
  bool lampDone = lampAt <= 0.0;
  if (a || b) {
    float from = min(a ? s0.x : 1e6, b ? s1.x : 1e6), to = max(a ? s0.y : -1e6, b ? s1.y : -1e6);
    float shake = dither(), t = from + 0.018 * shake;
    for (int i = 0; i < 110; i++) {
      if (t > to || open < 0.02) break;
      if (!lampDone && t > lampAt) { light += open * quasar; lampDone = true; }
      vec3 p = eye + ray * t;
      float dt = max(0.026, 0.0185 * t) * (0.70 + 0.60 * fract(shake + float(i) * 0.61803)), pixel = max(t / pxPerRad, 0.50 * dt);
      vec3 n0 = a ? nearest(p, p0) : vec3(1e3, 1.0, 0.0), n1 = b ? nearest(p, p1) : vec3(1e3, 1.0, 0.0);
      float m0 = n0.x / n0.y, m1 = n1.x / n1.y, m = min(m0, m1);
      if (m > 2.05) { t += max(dt, 0.9 * min(n0.x - 2.0 * n0.y, n1.x - 2.0 * n1.y)); continue; }
      vec3 q = p * 3.4 + vec3(2.0, 7.0, 4.0);
      vec3 bend = vec3(noise(q), noise(q + 5.0), noise(q + 12.0));
      // Sheets and clumps at many sizes. The real clumps are far smaller than any image can show.
      float broad = layered(q * 1.2 + bend * 1.5, pixel * 4.0, 4);
      float body = exp(-m0 * m0 * 1.1) + 0.62 * exp(-m1 * m1 * 1.1);
      float gas = body * (1.0 + 2.4 * broad) - 0.10 + 0.50 * broad;
      if (gas < 0.03) { t += dt; continue; }
      gas *= gas;
      float fold = layered(q * 2.2 + bend * 2.6 + 17.0, pixel * 7.5, 4);
      float crease = pow(max(0.0, 1.0 - abs(fold) * 7.0), 2.5);
      float away = length(p);
      // The lamp's light thins with distance and is blocked unevenly, so neighbouring parts differ sharply.
      vec3 bearing = p / max(away, 1e-3);
      float beam = noise(bearing * 2.6 + 3.0) + 0.5 * noise(bearing * 5.5 + 9.0);
      float lit = (0.24 + 0.50 / (1.0 + away * away * 1.6)) * smoothstep(-0.34, 0.20, beam + 0.05);
      float glow = gas * (0.16 + 1.15 * crease + 0.55 * max(0.0, 2.0 * broad)) * (0.22 + lit);
      vec3 hue = mix(vec3(0.05, 0.25, 0.62), vec3(0.20, 0.78, 0.94), clamp(lit + 0.35 * crease, 0.0, 1.0));
      // Helium glows near one small galaxy only.
      vec3 near0 = p - KNOT - vec3(-0.08, 0.0, 0.0);
      hue = mix(hue, vec3(0.62, 0.30, 1.0), 0.85 * exp(-dot(near0, near0) / 0.030));
      float depth = glow * dt * mix(3.6, 1.5, exp(-dot(near0, near0) / 0.045));
      light += open * hue * depth;
      open *= exp(-0.35 * depth);
      t += dt;
    }
  }
  if (!lampDone) light += open * quasar;
  light += vec3(0.80, 0.90, 1.0) * (glare(eye, ray, MATE, 0.0020) + 0.05 * glare(eye, ray, MATE, 0.010));
  light += vec3(1.0, 0.86, 0.95) * glare(eye, ray, KNOT, 0.0016) * 0.45;
}` + main;

// ------------------------------------------------------------------------------------------------ Scene assembly
const shaders: Record<ReachV17Stage4Encounter, { fragment: string; radius: number; uniforms(): Record<string, IUniform> }> = {
  radcliffe: { fragment: radcliffeShader, radius: 2.65, uniforms: () => {
    const { map, curve } = radcliffeTextures();
    return { map: { value: map }, curve: { value: curve }, swing: { value: [1, 0] } };
  } },
  threec75: { fragment: threeShader, radius: 3.4, uniforms: () => ({ path: { value: flat75 }, along: { value: along75 } }) },
  j1531: { fragment: beadShader, radius: 3.2, uniforms: () => ({ path: { value: flat1531 },
    beads: { value: J1531.beads.map((v, i) => new Vector4(v.x, v.y, v.z, J1531.size[i])) } }) },
  africa: { fragment: africaShader, radius: 2.4, uniforms: () => ({ fronts: { value: [1, 1] }, jetTurn: { value: 0 } }) },
  slug: { fragment: slugShader, radius: 3.6, uniforms: () => ({ path: { value: flatSlug } }) },
};
export function makeReachV17Stage4Materials(id: ReachV17Stage4Encounter, shared: FrameUniforms): ShaderMaterial[] {
  const { fragment, uniforms } = shaders[id], own = uniforms(), grain = grainTexture();
  const material = new ShaderMaterial({
    vertexShader: traceVertex, fragmentShader: fragment,
    uniforms: { ...shared, ...own, grain: { value: grain }, clock: { value: 0 } },
    side: BackSide, transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation,
    blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
  });
  const textures = [grain, ...Object.values(own).map(u => u.value as Texture).filter(value => value.isTexture)];
  material.addEventListener('dispose', () => textures.forEach(texture => texture.dispose()));
  return [material];
}
export function makeReachV17Stage4Meshes(id: ReachV17Stage4Encounter, materials: readonly ShaderMaterial[]): Mesh[] {
  const sphere = new SphereGeometry(shaders[id].radius, 48, 32);
  // Unused attributes would select a different program from the one prepared during cruise.
  sphere.deleteAttribute('normal');
  sphere.deleteAttribute('uv');
  const mesh = new Mesh(sphere, materials[0]);
  mesh.frustumCulled = false;
  mesh.renderOrder = -9;
  return [mesh];
}
/** Everything that moves is a function of progress, so every display and every restart agree. */
export function updateReachV17Stage4Materials(id: ReachV17Stage4Encounter, [{ uniforms }]: readonly ShaderMaterial[], progress: number): void {
  uniforms.clock.value = progress;
  if (id === 'radcliffe') {
    const phase = RADCLIFFE_TURN * radcliffeMyr(progress);
    uniforms.swing.value = [Math.cos(phase), Math.sin(phase)];
  }
  if (id === 'africa') {
    const year = africaYear(progress), { jet } = AFRICA;
    uniforms.fronts.value = [africaFront(0, year), africaFront(1, year)];
    uniforms.jetTurn.value = (jet.angle + jet.turn * (year - jet.year)) * Math.PI / 180;
  }
}
