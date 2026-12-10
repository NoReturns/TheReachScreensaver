// Stage 01 numerical clock-precision analysis (baseline vs candidate). Pure computation:
// emulates float32 uniform uploads (Math.fround) and the shader float arithmetic.
// Usage: node clock-precision.mjs <output json>
import { writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const clock = await import(pathToFileURL(resolve(import.meta.dirname, '../../../Universe/src/render/AnimationClock.ts')));
const f32 = Math.fround;
const J2000 = 2_451_545;
const secondsAt = iso => ((Date.parse(iso) / 86_400_000 + 2_440_587.5) - J2000) * 86_400;
const vec = () => ({ x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } });
const ulp = x => { const a = Math.abs(f32(x)); const b = f32(a * (1 + 2 ** -23)); return b > a ? b - a : 2 ** -149; };
/** Spacing of float32 values at |x| (exact). */
function spacing(x) {
  const a = Math.abs(f32(x));
  if (a === 0) return 2 ** -149;
  const e = Math.floor(Math.log2(a));
  return 2 ** (e - 23);
}

const EPOCHS = [['1950-06-01', '1950-06-01T00:00:00Z'], ['2000-01-02', '2000-01-02T00:00:00Z'],
  ['audit 2026-12-07', '2026-12-07T00:00:00Z'], ['2026-12-10', '2026-12-10T00:00:00Z'],
  ['2100-06-01', '2100-06-01T00:00:00Z'], ['2500-06-01', '2500-06-01T00:00:00Z'], ['3000-06-01', '3000-06-01T00:00:00Z']];

const R = clock.AMBIENT_RATE, C = clock.CYCLE_RATE;
// Candidate worst-case uploaded spacing, converted to simulation seconds.
const candidateResolution = {
  'star noise (tau < 8)': spacing(clock.AMBIENT_PERIOD * 0.999) / R.star * 3600,
  'clouds noise': spacing(clock.AMBIENT_PERIOD * 0.999) / R.clouds * 3600,
  'corona noise': spacing(clock.AMBIENT_PERIOD * 0.999) / R.corona * 3600,
  'gas noise': spacing(clock.AMBIENT_PERIOD * 0.999) / R.gas * 3600,
  'disk clock (h < 500)': spacing(clock.DISK_PERIOD_H * 0.999) * 3600,
  'beam streak phase': spacing(2 * Math.PI * 0.999) / C.beam * 3600,
  'lava phase': spacing(2 * Math.PI * 0.999) / C.lava * 3600,
  'storm phase': spacing(2 * Math.PI * 0.999) / C.storm * 3600,
  'belt relative clock (< 2^20 s)': spacing(clock.BELT_EPOCH_S * 0.999),
};
const epochTable = EPOCHS.map(([label, iso]) => {
  const t = secondsAt(iso);
  return { epoch: label, secondsSinceJ2000: t, hoursSinceJ2000: t / 3600,
    baselineBodyHourSpacingS: spacing(t / 3600) * 3600, baselineBeltSpacingS: spacing(t),
    doubleSecondsSpacingS: Math.abs(t) * 2 ** -52, jdDoubleSpacingS: (J2000 + t / 86400) * 2 ** -52 * 86400 };
});

// 120 s at 30 FPS, 1x, current epoch: distinct uploads and longest hold per consumer.
function holdStats(values, dt) {
  let distinct = 1, hold = 0, longest = 0;
  for (let i = 1; i < values.length; i++) {
    if (values[i] !== values[i - 1]) { distinct++; hold = 0; } else { hold++; longest = Math.max(longest, hold); }
  }
  return { distinct, longestHoldS: +(longest * dt).toFixed(4) };
}
const t0 = secondsAt('2026-12-10T00:00:00Z') + 7;
const frames = Array.from({ length: 3601 }, (_, i) => t0 + i / 30);
const tmp = vec();
const sequences = {
  'body hours (baseline uTime)': [frames.map(t => f32(t / 3600)), frames.map(t => f32(clock.ambientClock(t / 3600, R.star, tmp).x))],
  'belt seconds (baseline uTime)': [frames.map(t => f32(t)), frames.map(t => f32(t - clock.beltEpoch(t)))],
  'beam streak 30 rad/h': [frames.map(t => f32(f32(t / 3600) * 30)), frames.map(t => f32(clock.cyclePhase(t / 3600, C.beam)))],
  'clouds noise': [frames.map(t => f32(f32(t / 3600) * 0.01)), frames.map(t => f32(clock.ambientClock(t / 3600, R.clouds, tmp).x))],
  'disk clock': [frames.map(t => f32(((t / 3600 % 500) + 500) % 500)), frames.map(t => f32(clock.ambientClock(t / 3600, 1, tmp, 500, 100).x))],
};
const holds = Object.fromEntries(Object.entries(sequences).map(([k, [base, cand]]) =>
  [k, { baseline: holdStats(base, 1 / 30), candidate: holdStats(cand, 1 / 30) }]));

// Rate changes: 1x -> 60x -> 3600x -> 1x, 30 FPS. Candidate tau must follow the double clock.
function rateRun() {
  const rates = [[1, 90], [60, 90], [3600, 90], [1, 90]];
  let t = t0, maxError = 0, maxErrorNoWrap = 0, wraps = 0, prev = null;
  for (const [rate, n] of rates) for (let i = 0; i < n; i++) {
    t += rate / 30;
    const exact = clock.reduce(t / 3600 * R.star, clock.AMBIENT_PERIOD);
    const c = clock.ambientClock(t / 3600, R.star, vec());
    const err = Math.abs(f32(c.x) - exact);
    maxError = Math.max(maxError, err);
    if (prev !== null && c.x < prev) wraps++;
    prev = c.x;
  }
  return { frames: 360, maxUploadErrorNoiseUnits: maxError, wraps };
}

// Ashima simplex 3D (double), fbm as in common.glsl.
function mod289(x) { return x - Math.floor(x / 289) * 289; }
function permute(x) { return mod289((x * 34 + 1) * x); }
function snoise(vx, vy, vz) {
  const C = [1 / 6, 1 / 3];
  const s = (vx + vy + vz) * C[1];
  let ix = Math.floor(vx + s), iy = Math.floor(vy + s), iz = Math.floor(vz + s);
  const t = (ix + iy + iz) * C[0];
  const x0 = [vx - ix + t, vy - iy + t, vz - iz + t];
  const g = [x0[0] >= x0[1] ? 1 : 0, x0[1] >= x0[2] ? 1 : 0, x0[2] >= x0[0] ? 1 : 0];
  const l = [1 - g[0], 1 - g[1], 1 - g[2]];
  const i1 = [Math.min(g[0], l[2]), Math.min(g[1], l[0]), Math.min(g[2], l[1])];
  const i2 = [Math.max(g[0], l[2]), Math.max(g[1], l[0]), Math.max(g[2], l[1])];
  const x1 = x0.map((v, k) => v - i1[k] + C[0]);
  const x2 = x0.map((v, k) => v - i2[k] + C[1]);
  const x3 = x0.map(v => v - 0.5);
  ix = mod289(ix); iy = mod289(iy); iz = mod289(iz);
  const corners = [[0, 0, 0], i1, i2, [1, 1, 1]];
  const xs = [x0, x1, x2, x3];
  let sum = 0;
  for (let k = 0; k < 4; k++) {
    const p = permute(permute(permute(iz + corners[k][2]) + iy + corners[k][1]) + ix + corners[k][0]);
    const ns = [2 / 7, 0.5 - 1, 1 / 7];
    const j = p - 49 * Math.floor(p * ns[2] * ns[2]);
    const x_ = Math.floor(j * ns[2]);
    const y_ = Math.floor(j - 7 * x_);
    const gx = x_ * ns[0] + ns[1], gy = y_ * ns[0] + ns[1];
    let h = 1 - Math.abs(gx) - Math.abs(gy);
    let ax = gx, ay = gy;
    if (h < 0) { ax = gx + (Math.floor(gx) * 2 + 1) * -1; ay = gy + (Math.floor(gy) * 2 + 1) * -1; }
    const norm = 1.79284291400159 - 0.85373472095314 * (ax * ax + ay * ay + h * h);
    const m = Math.max(0.6 - (xs[k][0] ** 2 + xs[k][1] ** 2 + xs[k][2] ** 2), 0);
    sum += m * m * m * m * norm * (ax * xs[k][0] + ay * xs[k][1] + h * xs[k][2]);
  }
  return 42 * sum;
}
function fbm(x, y, z, octaves) {
  let v = 0, a = 0.5, s = 0;
  for (let i = 0; i < octaves; i++) {
    v += a * snoise(x, y, z); s += a;
    x = x * 2.03 + 17.3; y = y * 2.03 + 9.1; z = z * 2.03 + 5.7; a *= 0.5;
  }
  return v / s;
}
const blend = (a, b, w) => (a * (1 - w) + b * w) / Math.sqrt(1 - 2 * w * (1 - w));
/** Star granulation g1 term along the candidate clock, sampled in noise-time units. */
function wrapContinuity() {
  const P = clock.AMBIENT_PERIOD, W = clock.AMBIENT_WINDOW;
  const probes = Array.from({ length: 600 }, (_, i) => [Math.sin(i * 12.9898) * 6, Math.cos(i * 78.233) * 6, Math.sin(i * 3.7) * 6]);
  const field = (tau, p) => {
    const c = { x: 0, y: 0, z: 0 };
    const u = (tau - (P - W)) / W;
    c.x = tau; c.y = tau - P; c.z = u <= 0 ? 0 : u >= 1 ? 1 : u * u * u * (u * (u * 6 - 15) + 10);
    const a = fbm(p[0] + c.x, p[1] - c.x * 0.7, p[2] + c.x * 0.3, 4);
    if (c.z === 0) return a;
    const b = fbm(p[0] + c.y, p[1] - c.y * 0.7, p[2] + c.y * 0.3, 4);
    return blend(a, b, c.z);
  };
  const step = 0.002;
  const outside = [], inside = [];
  let seam = 0;
  for (const p of probes.slice(0, 60)) {
    for (let tau = P - W - 0.4; tau < P - step; tau += step) {
      const d = Math.abs(field(tau + step, p) - field(tau, p));
      (tau < P - W ? outside : inside).push(d);
    }
    // Across the wrap: tau = P - step/2 (end of period) to tau = step/2 (next period).
    seam = Math.max(seam, Math.abs(field(step / 2, p) - field(P - step / 2, p)));
  }
  const q = (arr, f) => [...arr].sort((x, y) => x - y)[Math.floor(f * (arr.length - 1))];
  const std = tau => { const v = probes.map(p => field(tau, p)); const m = v.reduce((s, x) => s + x, 0) / v.length; return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / v.length); };
  const stdRaw = tau => { const u = (tau - (P - W)) / W, w = u <= 0 ? 0 : u >= 1 ? 1 : u * u * u * (u * (u * 6 - 15) + 10);
    const v = probes.map(p => { const a = fbm(p[0] + tau, p[1] - tau * 0.7, p[2] + tau * 0.3, 4); const b = fbm(p[0] + tau - P, p[1] - (tau - P) * 0.7, p[2] + (tau - P) * 0.3, 4); return a * (1 - w) + b * w; });
    const m = v.reduce((s, x) => s + x, 0) / v.length; return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / v.length); };
  const contrast = [P - W - 0.5, P - W + 0.5, P - W / 2, P - 0.5, 0.25].map(tau =>
    ({ tau, std: +std(tau).toFixed(4), stdWithoutVarianceCorrection: +stdRaw(tau).toFixed(4) }));
  return { stepNoiseUnits: step, outsideWindowP99: q(outside, 0.99), outsideWindowMax: Math.max(...outside),
    insideWindowP99: q(inside, 0.99), insideWindowMax: Math.max(...inside), seamAcrossWrapMax: seam, contrast };
}

// Belt orbits: shader float arithmetic M = mod(M0 + n * uTime, 2pi).
function beltShader(M0, n, uTime) {
  let M = f32(f32(M0) + f32(f32(n) * f32(uTime)));
  M = f32(M - f32(6.28318530718) * Math.floor(M / f32(6.28318530718)));
  return M;
}
function beltTrack() {
  const AU = 149_597_870.7, GM = 1.32712440018e11;
  const a = 2.75 * AU, n = Math.sqrt(GM / a ** 3), M0 = 1.234;
  const wrapPi = m => { let r = m % (2 * Math.PI); if (r >= Math.PI) r -= 2 * Math.PI; else if (r < -Math.PI) r += 2 * Math.PI; return r; };
  const along = (M, ref) => { let d = M - ref; d -= 2 * Math.PI * Math.round(d / (2 * Math.PI)); return d * a; };
  const run = (fn) => {
    const pos = frames.map(fn);
    const ref = pos[0];
    const km = pos.map(M => along(M, ref));
    let maxJump = 0, distinct = 1;
    for (let i = 1; i < km.length; i++) { const j = Math.abs(km[i] - km[i - 1]); maxJump = Math.max(maxJump, j); if (pos[i] !== pos[i - 1]) distinct++; }
    return { distinctPositions: distinct, maxFrameJumpKm: +maxJump.toFixed(1), trueMotionPerFrameKm: +(n * a / 30).toFixed(3) };
  };
  const baseline = run(t => beltShader(M0, n, t));
  const candidate = run(t => { const e = clock.beltEpoch(t); return beltShader(wrapPi(M0 + n * e), n, t - e); });
  // Rebase discontinuity across one epoch boundary, 24,000 belt-like particles.
  const boundary = (Math.floor(t0 / clock.BELT_EPOCH_S) + 1) * clock.BELT_EPOCH_S;
  let worst = 0, worstKm = 0;
  for (let i = 0; i < 24000; i++) {
    const ai = (2.06 + 1.22 * ((i * 0.6180339887) % 1)) * AU, ni = Math.sqrt(GM / ai ** 3), mi = (i * 2.399963) % (2 * Math.PI);
    const before = beltShader(wrapPi(mi + ni * (boundary - clock.BELT_EPOCH_S)), ni, clock.BELT_EPOCH_S - 1 / 60);
    const after = beltShader(wrapPi(mi + ni * boundary), ni, 1 / 60);
    let d = after - before - ni / 30; d -= 2 * Math.PI * Math.round(d / (2 * Math.PI));
    worst = Math.max(worst, Math.abs(d)); worstKm = Math.max(worstKm, Math.abs(d) * ai);
  }
  return { particleAU: 2.75, baseline, candidate, rebase: { boundarySeconds: boundary, particles: 24000,
    maxDiscontinuityRad: worst, maxDiscontinuityKm: +worstKm.toFixed(1), everySimulationDays: +(clock.BELT_EPOCH_S / 86400).toFixed(2) } };
}

// BlackHolePass baseline seams.
function diskSeams() {
  const radii = [3, 4, 6, 9, 12];
  return radii.map(r => {
    const omega = 0.9 / r ** 1.5;
    const jump = ((500 * omega * 25) % (2 * Math.PI));
    return { radiusRs: r, azimuthJumpAt500hRad: +Math.min(jump, 2 * Math.PI - jump).toFixed(3),
      turbulenceJumpEvery50hNoiseUnits: 1.0 };
  });
}

// Crab: sampled spin phase per frame at representative cadences.
function crab() {
  const P = 33.392e-3;
  let seed = 0x5eed;
  const random = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const gauss = () => Math.sqrt(-2 * Math.log(Math.max(random(), 1e-9))) * Math.cos(2 * Math.PI * random());
  const slot144 = []; for (let k = 0, last = -1; slot144.length < 900; k++) { const ms = k * 1000 / 144; const s = Math.floor(ms * 30 / 1000); if (s !== last) { slot144.push(ms / 1000); last = s; } }
  const cadences = { '30fps': i => i / 30, '29.9fps': i => i / 29.9, '60fps': i => i / 60,
    '144hz-slots': i => slot144[i], 'jitter-1ms': i => i / 30 + 0.001 * gauss() };
  const tilt = 55 * Math.PI / 180, half = 12 * Math.PI / 180, los = 55 * Math.PI / 180;
  // pulse for a viewer at `los` from the spin axis, azimuth 0, both beams.
  const pulseAt = phi => {
    const m = [Math.sin(tilt) * Math.cos(phi), Math.cos(tilt), Math.sin(tilt) * Math.sin(phi)];
    const v = [Math.sin(los), Math.cos(los), 0];
    const ang = Math.acos(Math.min(1, Math.abs(m[0] * v[0] + m[1] * v[1] + m[2] * v[2])));
    return Math.exp(-(ang * ang) / (half * half * 0.5));
  };
  let integrated = 0; for (let k = 0; k < 32; k++) integrated += pulseAt(2 * Math.PI * k / 32); integrated /= 32;
  const out = {};
  for (const [label, time] of Object.entries(cadences)) {
    const steps = [], pulses = [];
    let prev = null;
    for (let i = 0; i < 900; i++) {
      const t = time(i);
      const phi = 2 * Math.PI * (t / P);
      pulses.push(pulseAt(phi));
      if (prev !== null) { let d = (phi - prev) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; steps.push(d * 180 / Math.PI); }
      prev = phi;
    }
    const absSteps = steps.map(Math.abs);
    const mean = steps.reduce((s, x) => s + x, 0) / steps.length;
    const pm = pulses.reduce((s, x) => s + x, 0) / pulses.length;
    const swing = pulses.slice(1).map((p, i) => Math.abs(p - pulses[i]));
    out[label] = { meanApparentStepDeg: +mean.toFixed(3), maxAbsStepDeg: +Math.max(...absSteps).toFixed(1),
      stdStepDeg: +Math.sqrt(steps.reduce((s, x) => s + (x - mean) ** 2, 0) / steps.length).toFixed(2),
      apparentRotationHz: +(mean / 360 * (label === '60fps' ? 60 : 30)).toFixed(4),
      baselinePulseMean: +pm.toFixed(4), baselinePulseMax: +Math.max(...pulses).toFixed(3),
      baselineCoronaGainRange: [+(1 + 1.5 * Math.min(...pulses)).toFixed(3), +(1 + 1.5 * Math.max(...pulses)).toFixed(3)],
      baselineMaxFrameToFrameGainChange: +(1.5 * Math.max(...swing)).toFixed(3),
      candidateIntegratedPulse: +integrated.toFixed(4), candidateCoronaGain: +(1 + 1.5 * integrated).toFixed(4) };
  }
  return { periodMs: 33.392, physicalHz: +(1 / P).toFixed(3), cadences: out,
    integrationRule: `|P| < ${(2 * clock.PRESENTATION_EXPOSURE_S * 1000).toFixed(1)} ms`,
    vela: { periodMs: 89.33, integrated: clock.spinNeedsIntegration(0.08933), framesPerTurnAt30: +(0.08933 * 30).toFixed(2) },
    // Every catalogue pulsar (Universe/src/data/pulsars.ts) against the integration rule.
    catalogue: Object.fromEntries([['l-crabpsr', 33.392], ['l-vela', 89.33], ['l-b1919', 1337.3], ['l-lich', 6.219],
      ['l-j1748', 1.3961], ['l-hulsetaylor', 59.03], ['l-geminga', 237.1], ['l-j0437', 5.7575], ['l-sgr1806', 7560]]
      .map(([id, ms]) => [id, { periodMs: ms, integrated: clock.spinNeedsIntegration(ms / 1000), framesPerTurnAt30: +(ms * 0.03).toFixed(2) }])),
    crabIntegrated: clock.spinNeedsIntegration(0.033392) };
}

// Primary and follower: followers adopt the primary's shared jd (structured clone, exact double).
function primaryFollower() {
  const jd = J2000 + t0 / 86400;
  const fromJd = jd => (jd - J2000) * 86400;
  const primary = fromJd(jd), follower = fromJd(structuredClone(jd));
  const a = clock.ambientClock(primary / 3600, R.star, vec()), b = clock.ambientClock(follower / 3600, R.star, vec());
  return { identicalSeconds: primary === follower, identicalAmbient: a.x === b.x && a.y === b.y && a.z === b.z,
    identicalBeltEpoch: clock.beltEpoch(primary) === clock.beltEpoch(follower),
    note: 'Every Stage 01 clock is a pure function of the shared Julian date; no per-display state.' };
}

// CPU cost of the clock helpers.
function cost() {
  const out = vec(); let sink = 0;
  const n = 2_000_000; let start = performance.now();
  for (let i = 0; i < n; i++) sink += clock.ambientClock(236_088 + i * 1e-5, 0.05, out).x;
  const ambientNs = (performance.now() - start) / n * 1e6;
  start = performance.now();
  for (let i = 0; i < n; i++) sink += clock.cyclePhase(236_088 + i * 1e-5, 30);
  const cycleNs = (performance.now() - start) / n * 1e6;
  const M0 = new Float64Array(24000).map((_, i) => i * 0.001), nn = new Float64Array(24000).fill(4e-8), e1 = new Float32Array(96000);
  start = performance.now();
  for (let r = 0; r < 50; r++) for (let i = 0; i < 24000; i++) { let m = (M0[i] + nn[i] * 8.5e8) % (2 * Math.PI); if (m >= Math.PI) m -= 2 * Math.PI; e1[i * 4 + 1] = m; }
  const rebaseMs = (performance.now() - start) / 50;
  return { ambientClockNs: +ambientNs.toFixed(1), cyclePhaseNs: +cycleNs.toFixed(1), beltRebase24kMs: +rebaseMs.toFixed(3),
    beltRebaseUploadBytes: 24000 * 16 + 1700 * 16 + 3000 * 16, sink: sink > 0 };
}

const result = {
  generated: new Date().toISOString(),
  constants: { AMBIENT_PERIOD: clock.AMBIENT_PERIOD, AMBIENT_WINDOW: clock.AMBIENT_WINDOW, AMBIENT_RATE: R, CYCLE_RATE: C,
    DISK_PERIOD_H: clock.DISK_PERIOD_H, DISK_WINDOW_H: clock.DISK_WINDOW_H, BELT_EPOCH_S: clock.BELT_EPOCH_S },
  epochTable, candidateResolutionSeconds: candidateResolution, holds1x120s: holds, rateChanges: rateRun(),
  wrapContinuity: wrapContinuity(), belt: beltTrack(), diskSeams: diskSeams(), crab: crab(),
  primaryFollower: primaryFollower(), cost: cost(),
};
await writeFile(process.argv[2] ?? 'clock-precision.json', JSON.stringify(result, null, 1));
console.log(JSON.stringify({ epochs: epochTable.map(e => [e.epoch, +e.baselineBodyHourSpacingS.toFixed(3), e.baselineBeltSpacingS]),
  candidate: candidateResolution, holds, wrap: result.wrapContinuity, belt: result.belt, crab30: result.crab.cadences['30fps'] }, null, 1));
