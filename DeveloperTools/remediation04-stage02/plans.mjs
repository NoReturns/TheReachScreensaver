// Capture plans for the Stage 02 harness: pulsar envelope draw consolidation and ambient
// blend-window load. Times are seconds since J2000 (doubles). Baseline = Universe HEAD 9819c91
// (Stage 01 committed), candidate = Stage 02 working tree.
const J2000_JD = 2_451_545;
const secondsAt = iso => ((Date.parse(iso) / 86_400_000 + 2_440_587.5) - J2000_JD) * 86_400;
export const EPOCH = secondsAt('2026-12-10T00:00:00Z');
const builds = ['baseline', 'candidate'];
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const size = () => (process.env.STAGE02_PERF_SIZE ?? '960x540').split('x').map(Number);
export const PULSAR_NAMES = ['crab', 'hulse-taylor', 'lich', 'j0437', 'j1748', 'vela-control'];

/** Representative views: three angles from the spin axis at the 40-radius standoff, plus range. */
function pulsarCases() {
  const cases = [];
  for (let p = 0; p < PULSAR_NAMES.length; p++)
    for (const losDeg of [20, 55, 85]) cases.push([`${PULSAR_NAMES[p]}-los${losDeg}-r40`, { pulsar: p, losDeg, distRadii: 40 }]);
  for (const distRadii of [15, 120, 400]) cases.push([`crab-los55-r${distRadii}`, { pulsar: 0, losDeg: 55, distRadii }]);
  return cases;
}

/** Hours where every listed ambient clock (noise units per hour, period 8, window 2) is inside or outside its window. */
function ambientHours(rates, inside) {
  for (let h = Math.floor(EPOCH / 3600); h < EPOCH / 3600 + 2e6; h += 1) {
    const all = rates.every(rate => ((h * rate) % 8) >= 6.2 && ((h * rate) % 8) <= 7.8);
    const none = rates.every(rate => ((h * rate) % 8) <= 5.8 && ((h * rate) % 8) >= 0.2);
    if (inside ? all : none) return h;
  }
  throw new Error('no ambient hour');
}

export const PLANS = {
  'pulsar-perf': () => {
    const [w, h] = size();
    const frames = range(360, i => EPOCH + i / 60);
    const runs = [];
    for (const [id, params] of pulsarCases())
      for (const build of builds) runs.push({ id: `${id}-${build}`, build, scene: 'pulsar', times: frames, bench: true, warmup: 60,
        params: { spinEpochSeconds: EPOCH, ...params }, width: w, height: h });
    return { description: 'Averaged pulsar envelope: 64 cone meshes (baseline) vs one instanced draw (candidate)', runs };
  },
  'pulsar-images': () => {
    const runs = [];
    for (const [id, params] of pulsarCases())
      for (const build of builds) runs.push({ id: `${id}-${build}`, build, scene: 'pulsar', times: [EPOCH, EPOCH + 1 / 30, EPOCH + 0.5],
        png: [0, 1, 2], params: { spinEpochSeconds: EPOCH, ...params }, width: 960, height: 540 });
    return { description: 'Matched pulsar envelope frames, both builds', runs };
  },
  'ambient-multi': () => {
    const [w, h] = size();
    // star 0.05, gas 0.02, clouds/corona 0.01 noise units per hour
    const inside = ambientHours([0.05, 0.02, 0.01], true) * 3600;
    const outside = ambientHours([0.05, 0.02, 0.01], false) * 3600;
    const runs = [];
    for (const count of [1, 2, 4])
      for (const [label, start] of [['inside', inside], ['outside', outside]])
        for (const build of builds) runs.push({ id: `ambient${count}-${label}-${build}`, build, scene: 'ambient-multi',
          times: range(360, i => start + i / 60), bench: true, warmup: 60, params: { count, spinEpochSeconds: start }, width: w, height: h });
    return { description: 'Ambient noise clocks: 1, 2 and 4 bodies, all inside vs all outside their blend windows', runs };
  },
  'ambient-images': () => {
    const inside = ambientHours([0.05, 0.02, 0.01], true) * 3600;
    return { description: 'Ambient multi-body frame', runs: builds.map(build => ({ id: `ambient4-inside-${build}`, build,
      scene: 'ambient-multi', times: [inside], png: [0], params: { count: 4, spinEpochSeconds: inside }, width: 960, height: 540 })) };
  },
};
