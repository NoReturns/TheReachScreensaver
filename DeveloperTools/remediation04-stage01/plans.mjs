// Capture plans for the Stage 01 clock harness. Times are seconds since J2000 (doubles).
const J2000_JD = 2_451_545;
const secondsAt = iso => ((Date.parse(iso) / 86_400_000 + 2_440_587.5) - J2000_JD) * 86_400;
/** Reference epoch for development evidence: the assignment date, 2026-12-10 00:00 UTC. */
export const EPOCH = secondsAt('2026-12-10T00:00:00Z');
const f32 = Math.fround;
const builds = ['baseline', 'candidate'];
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const every = (n, k) => range(n, i => i).filter(i => i % k === 0 || i === n - 1);

/** Instants inside [start, start + span) where float32(hours since J2000) changes. */
export function hourSteps(start, span) {
  const steps = [];
  let last = f32(start / 3600);
  for (let t = start; t < start + span; t += 0.001) {
    const v = f32(t / 3600);
    if (v !== last) { steps.push(t); last = v; }
  }
  return steps;
}

function sequence(id, scene, times, png, params, note, size) {
  return builds.map(build => ({ id: `${id}-${build}`, build, scene, times, png, params, note, ...size }));
}

export const PLANS = {
  'm03-1x': () => {
    const start = EPOCH + 7;
    const times = range(121, i => start + i);
    const step = hourSteps(start, 120)[0];
    const around = [step - 1 / 30, step + 1 / 30];
    const runs = [];
    for (const scene of ['sun', 'neptune', 'earth', 'io', 'vela']) {
      runs.push(...sequence(`${scene}-1x`, scene, times, every(121, 30), { spinEpochSeconds: start },
        '1x, 1 s sampling, spin frozen at the window start to isolate the shader clock'));
      runs.push(...sequence(`${scene}-step`, scene, around, [0, 1], { spinEpochSeconds: start },
        `frames 1/30 s either side of the float32 hour step at ${step.toFixed(3)} s`));
    }
    return { description: 'M03/T02 body shader clocks at 1x near the current epoch', runs };
  },
  'm03-rate': () => {
    const start = EPOCH + 3;
    const rate = 900;
    const times = range(91, i => start + i * rate / 30);
    const runs = [];
    for (const scene of ['sun', 'neptune', 'earth'])
      runs.push(...sequence(`${scene}-900x`, scene, times, every(91, 15), { spinEpochSeconds: start },
        '900x at 30 FPS (30 s of simulation per frame), spin frozen'));
    return { description: 'M03 body shader clocks at a supported higher simulation rate', runs };
  },
  'm03-epochs': () => {
    const runs = [];
    for (const [label, iso] of [['1950', '1950-06-01T00:00:00Z'], ['2100', '2100-06-01T00:00:00Z'], ['2500', '2500-06-01T00:00:00Z']]) {
      const start = secondsAt(iso);
      const times = range(61, i => start + i * 2);
      runs.push(...sequence(`sun-${label}`, 'sun', times, [0, 60], { spinEpochSeconds: start },
        `1x near ${label}, 2 s sampling over 120 s`));
    }
    return { description: 'M03 representative historical and future epochs', runs };
  },
  belt: () => {
    const start = EPOCH + 11;
    const times = range(201, i => start + i);
    const boundary = (Math.floor(EPOCH / 2 ** 20) + 1) * 2 ** 20;
    const across = range(61, i => boundary - 1 + i / 30);
    return { description: 'T02 belt clock at 1x and across a candidate belt epoch boundary', runs: [
      ...sequence('belt-1x', 'belt', times, every(201, 1), {}, '1x, 1 s sampling, narrow field inside the main belt', { width: 640, height: 360 }),
      ...sequence('belt-epoch', 'belt', across, [29, 30, 31], {}, `1x across the belt epoch boundary at ${boundary} s`, { width: 640, height: 360 }),
    ] };
  },
  crab: () => {
    const start = EPOCH + 5;
    const n = 75;
    let seed = 0x5eed;
    const random = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    const gauss = () => Math.sqrt(-2 * Math.log(Math.max(random(), 1e-9))) * Math.cos(2 * Math.PI * random());
    const slot144 = [];
    for (let k = 0, last = -1; slot144.length < n; k++) {
      const ms = k * 1000 / 144;
      const slot = Math.floor(ms * 30 / 1000);
      if (slot !== last) { slot144.push(start + ms / 1000); last = slot; }
    }
    const cadences = {
      '30fps': range(n, i => start + i / 30),
      '29.9fps': range(n, i => start + i / 29.9),
      '60fps': range(n, i => start + i / 60),
      '144hz-slots': slot144,
      'jitter-1ms': range(n, i => start + i / 30 + 0.001 * gauss()),
    };
    const runs = [];
    for (const [label, times] of Object.entries(cadences)) {
      runs.push(...sequence(`crab-${label}`, 'crab', times, every(n, 1), { spinEpochSeconds: start, losDeg: 55 },
        `${label}; camera 55 degrees from the spin axis, inside the beam sweep`, { width: 400, height: 300 }));
    }
    runs.push(...sequence('crab-30fps-los20', 'crab', cadences['30fps'], every(n, 1), { spinEpochSeconds: start, losDeg: 20 },
      '30 FPS; camera 20 degrees from the spin axis, outside the beam sweep', { width: 400, height: 300 }));
    runs.push({ id: 'crab-slowed60-comparison', build: 'baseline', scene: 'crab', times: cadences['30fps'], png: every(n, 1),
      params: { spinEpochSeconds: start, losDeg: 55, spinSlow: 60 }, width: 400, height: 300,
      note: 'Comparison only (not implemented): instantaneous beam with spin slowed 60x for display' });
    return { description: 'M04/T03 Crab beam presentation at representative cadences', runs };
  },
  'crab-gain': () => {
    const start = EPOCH + 5;
    const times = range(8, i => start + i / 30);
    const runs = [];
    for (const gain of [1, 4, 8, 12]) {
      for (const losDeg of [55, 20]) {
        runs.push({ id: `crab-gain${gain}-los${losDeg}`, build: 'candidate', scene: 'crab', times, png: [0, 7],
          params: { spinEpochSeconds: start, losDeg, beamGain: gain }, width: 400, height: 300,
          note: `Presentation-gain study: integrated envelope x${gain}, camera ${losDeg} degrees from the spin axis` });
      }
    }
    runs.push({ id: 'crab-instantaneous-ref', build: 'baseline', scene: 'crab', times, png: [0], params: { spinEpochSeconds: start, losDeg: 55 },
      width: 400, height: 300, note: 'Reference: current instantaneous beam brightness' });
    return { description: 'M04/T03 presentation gain of the exposure-integrated Crab envelope', runs };
  },
  perf: () => {
    const [PERF_W, PERF_H] = (process.env.STAGE01_PERF_SIZE ?? '960x540').split('x').map(Number);
    // Frame-time comparison at 60 FPS cadence: 360 frames (60 warm-up) per scene and build, at
    // the current epoch and, for ambient-clock scenes, inside the cross-fade window of the
    // scene's dominant noise clock (the candidate's worst case: two noise evaluations).
    const H = EPOCH / 3600;
    const windowSeconds = rate => (Math.ceil((H * rate - 7) / 8) * 8 + 7) / rate * 3600;
    const frames = start => range(360, i => start + i / 60);
    const cases = [
      ['sun', 'sun', {}, EPOCH], ['sun-window', 'sun', {}, windowSeconds(0.05)],
      ['neptune', 'neptune', {}, EPOCH], ['neptune-window', 'neptune', {}, windowSeconds(0.02)],
      ['earth', 'earth', {}, EPOCH], ['earth-window', 'earth', {}, windowSeconds(0.01)],
      ['vela', 'vela', {}, EPOCH], ['crab', 'crab', { losDeg: 55 }, EPOCH], ['belt', 'belt', {}, EPOCH],
      ['blackhole', 'blackhole', {}, EPOCH], ['blackhole-window', 'blackhole', {}, (Math.ceil(H / 500) * 500 - 50) * 3600],
    ];
    const runs = [];
    for (const [id, scene, params, start] of cases) {
      for (const build of ['baseline', 'candidate']) {
        runs.push({ id: `${id}-${build}`, build, scene, times: frames(start), bench: true, warmup: 60,
          params: { spinEpochSeconds: start, ...params }, width: PERF_W, height: PERF_H });
      }
    }
    return { description: 'Stage 01 frame-time comparison (render + GPU sync), baseline vs candidate', runs };
  },
  blackhole: () => {
    const hours = EPOCH / 3600;
    const wrap = Math.ceil(hours / 500) * 500;
    let saw = Math.ceil(hours / 50) * 50;
    if (saw % 500 === 0) saw += 50;
    const around = h => range(31, i => h * 3600 + (i - 15) / 30);
    const window = [400, 425, 450, 475, 499.5, 500.5].map(x => (wrap - 500 + x) * 3600);
    return { description: 'M11 BlackHolePass disk clock across its periodic boundaries', runs: [
      ...sequence('bh-500h', 'blackhole', around(wrap), [14, 15, 16], {}, `1x across the 500 h wrap at H=${wrap}`),
      ...sequence('bh-50h', 'blackhole', around(saw), [14, 15, 16], {}, `1x across the 50 h turbulence boundary at H=${saw}`),
      ...sequence('bh-window', 'blackhole', window, range(window.length, i => i), {}, 'Samples inside the candidate blend window and after the wrap'),
    ] };
  },
};
