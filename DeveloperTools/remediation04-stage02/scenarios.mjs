// Stage 02 full-app scenarios. Tokens are the accepted V17 jump tokens; the D-H pilot starts the
// departure from each destination's D-H predecessor. `legs` sets fixture-only cruise durations
// through the external timing configuration (never the packaged defaults). `windows` name
// marked spans for windowed frame statistics.
const BH_WINDOWS = { cruise: ['cruise', 'arrived'], observe: ['arrived', 'end'] };

export const SCENARIOS = {
  // First black hole of the D-H route, reached from a scene without one (ordinary approach).
  'a0620-approach-40s': { token: 70, legs: { 'l-v16-spaghetti|a0620': { seconds: 40 } }, windows: BH_WINDOWS,
    steps: ['seek', ['mark', 'cruise'], 'inspect', ['wait', 41], ['mark', 'arrived'], 'inspect', 'shot', ['wait', 6], ['mark', 'end'], 'shot'] },
  // The same approach with an 8 s cruise (short-approach preparation lead).
  'a0620-approach-8s': { token: 70, legs: { 'l-v16-spaghetti|a0620': { seconds: 8 } }, windows: BH_WINDOWS,
    steps: ['seek', ['mark', 'cruise'], 'inspect', ['wait', 9], ['mark', 'arrived'], 'inspect', 'shot', ['wait', 6], ['mark', 'end'], 'shot'] },
  // Cold restore directly into the A0620-00 observation (no preparation lead).
  'a0620-arrival': { token: 70, arrival: true, windows: { observe: ['ready', 'end'] },
    steps: ['inspect', 'shot', ['wait', 8], ['mark', 'end'], 'shot'] },
  // Cold start in the late V404 Cygni departure (a black hole is already in view).
  'cygx1-from-v404': { token: 75, legs: { 'v404|cygx1': { seconds: 40 } }, windows: { start: ['ready', 'cruise'], ...BH_WINDOWS },
    steps: [['wait', 6], 'shot', 'seek', ['mark', 'cruise'], ['wait', 41], ['mark', 'arrived'], 'inspect', 'shot', ['wait', 4], ['mark', 'end']] },
  // Irregular bodies: cold restore into the authored observation, the late 67P departure and an
  // ordinary approach. Screenshots bracket the first frames after startup.
  '67p-arrival': { token: 230, arrival: true, windows: { observe: ['ready', 'end'] },
    steps: ['shot', ['wait', 0.5], 'shot', ['wait', 1], 'shot', ['wait', 1], 'shot', ['wait', 2], 'shot', ['wait', 4], ['mark', 'end'], 'shot'] },
  'arrokoth-arrival': { token: 231, arrival: true, windows: { observe: ['ready', 'end'] },
    steps: ['shot', ['wait', 0.5], 'shot', ['wait', 1], 'shot', ['wait', 1], 'shot', ['wait', 2], 'shot', ['wait', 4], ['mark', 'end'], 'shot'] },
  '67p-late-departure': { token: 20, windows: { depart: ['ready', 'end'] },
    steps: ['shot', ['wait', 0.5], 'shot', ['wait', 1], 'shot', ['wait', 1], 'shot', ['wait', 2], 'shot', ['wait', 3], ['mark', 'end'], 'shot'] },
  '67p-approach-40s': { token: 230, legs: { 'callisto|comet-67p': { seconds: 40 } }, windows: BH_WINDOWS,
    steps: ['seek', ['mark', 'cruise'], ['wait', 41], ['mark', 'arrived'], 'shot', ['wait', 4], ['mark', 'end'], 'shot'] },
  // Galactic Centre Radio Arc, inbound from Sagittarius A* (Audit 03 D sample: 110 s cruise).
  'radioarc-inbound-110s': { token: 245, direction: 'inbound', legs: { 'sgra|l-v17-radioarc': { seconds: 110 } },
    windows: BH_WINDOWS,
    steps: ['seek', ['mark', 'cruise'], 'shot', ['wait', 15], 'shot', ['wait', 15], 'shot', ['wait', 15], 'shot', ['wait', 15], 'shot',
      ['wait', 15], 'shot', ['wait', 15], 'shot', ['wait', 21], ['mark', 'arrived'], 'shot', ['wait', 3], ['mark', 'end']] },
  // Milky Way exterior after Sagittarius A* (Audit 03 D: 37.5 s cruise; layer late in observation).
  'milkyway-exterior-37s': { token: 217, legs: { 'sgra|galaxy:g0': { seconds: 37.5, kind: 'coincident' } }, windows: BH_WINDOWS,
    steps: ['seek', ['mark', 'cruise'], ['wait', 38], ['mark', 'arrived'], 'shot', ['wait', 4], 'shot', ['wait', 4], 'shot', ['wait', 4], 'shot',
      ['wait', 4], ['mark', 'end'], 'shot'] },
  // Radcliffe Wave arrival (Audit 01/04: post-entry dip) and steady observation, with GPU time.
  'radcliffe-approach-30s': { token: 239, legs: { 'l-v16-r-aquarii|l-v17-radcliffe': { seconds: 30 } },
    windows: { cruise: ['cruise', 'arrived'], entry: ['arrived', 'entry6'], observe: ['entry6', 'end'] },
    steps: ['seek', ['mark', 'cruise'], ['wait', 30], ['mark', 'arrived'], ['wait', 6], ['mark', 'entry6'], 'shot', ['wait', 14], ['mark', 'end'], 'shot'] },
  'radcliffe-arrival': { token: 239, arrival: true, windows: { entry: ['ready', 'entry6'], observe: ['entry6', 'end'] },
    steps: [['wait', 6], ['mark', 'entry6'], 'shot', ['wait', 14], ['mark', 'end'], 'shot'] },
  // Africa Nebula observation, GPU time across the dated sequence.
  'africa-arrival': { token: 246, arrival: true, windows: { entry: ['ready', 'entry6'], observe: ['entry6', 'end'] },
    steps: [['wait', 6], ['mark', 'entry6'], 'shot', ['wait', 20], 'shot', ['wait', 20], ['mark', 'end'], 'shot'] },
  // M13 verification: Red Rectangle approach ranges, both directions, with a suppression-uniform trace.
  'redrect-outbound-40s': { token: 209, extraProbe: 'uniform-trace.js', legs: { 'a0620|l-v16-red-rectangle': { seconds: 40 } },
    windows: { cruise: ['cruise', 'arrived'], observe: ['arrived', 'end'] },
    steps: ['seek', ['mark', 'cruise'], ['wait', 2], 'shot', ['wait', 10], 'shot', ['wait', 10], 'shot', ['wait', 10], 'shot',
      ['wait', 6], 'shot', ['wait', 2.5], ['mark', 'arrived'], ['wait', 3], 'shot', ['wait', 15], 'shot', ['mark', 'end'],
      ['eval', 'window.__s2uniforms']] },
  'redrect-inbound-40s': { token: 209, direction: 'inbound', extraProbe: 'uniform-trace.js',
    legs: { 'l-v16-double-pulsar|l-v16-red-rectangle': { seconds: 40 } },
    windows: { cruise: ['cruise', 'arrived'], observe: ['arrived', 'end'] },
    steps: ['seek', ['mark', 'cruise'], ['wait', 2], 'shot', ['wait', 10], 'shot', ['wait', 10], 'shot', ['wait', 10], 'shot',
      ['wait', 6], 'shot', ['wait', 2.5], ['mark', 'arrived'], ['wait', 3], 'shot', ['wait', 15], 'shot', ['mark', 'end'],
      ['eval', 'window.__s2uniforms']] },
  'milkyway-exterior-profile': { token: 217, legs: { 'sgra|galaxy:g0': { seconds: 37.5, kind: 'coincident' } },
    windows: { cruise: ['cruise', 'arrived'] },
    steps: ['seek', ['mark', 'cruise'], ['wait', 22], ['profile', 12], ['wait', 4], ['mark', 'arrived']] },
  'radcliffe-profile': { token: 239, legs: { 'l-v16-r-aquarii|l-v17-radcliffe': { seconds: 30 } },
    windows: { cruise: ['cruise', 'arrived'] },
    steps: ['seek', ['mark', 'cruise'], ['wait', 20], ['profile', 14], ['mark', 'arrived']] },
  // Repeated entry and residency: 12 consecutive D-H stops from A0620 by phase-boundary seeks
  // (each stop: departure, cruise, arrival), sampling live WebGL objects and JS heap at each arrival.
  'repeated-entry': { token: 70, arrival: true, windows: {},
    steps: [['eval', 'JSON.stringify({ res: __s2probe.res, heap: performance.memory && performance.memory.usedJSHeapSize })'],
      ...Array.from({ length: 12 }, () => ['seek', ['wait', 1.5], 'seek', ['wait', 1.5], 'seek', ['wait', 3],
        ['eval', 'JSON.stringify({ phase: __reachTiming.inspect().phase, res: __s2probe.res, heap: performance.memory && performance.memory.usedJSHeapSize })']]).flat()] },
  'africa-profile': { token: 246, arrival: true, windows: { observe: ['ready', 'end'] },
    steps: [['wait', 10], ['profile', 7], ['wait', 1], ['mark', 'end']] },
  // Section 14 profile coverage: shorter historical profile A and the game example, seeking through
  // departure, cruise and arrival with only a few seconds of real time in each (minimal lead time).
  ...Object.fromEntries([['profileA', 'reachTimingProfile=A'], ['game', 'reachTimingMode=game&reachTimingProfile=game-example']].map(([key, q]) =>
    [`a0620-${key}`, { token: 70, query: `reach=1&reachReadiness=1&reachAstronomicalPilot=1&${q}&reachAstronomicalToken=70`,
      windows: { cruise: ['cruise', 'arrived'], observe: ['arrived', 'end'] },
      steps: ['inspect', ['wait', 3], 'seek', ['mark', 'cruise'], ['wait', 3], 'inspect', 'seek', ['mark', 'arrived'], ['wait', 6], 'inspect', ['mark', 'end']] }])),
  // Closeout lifecycle fault injection (fault.js; app-perf appends s2fault). Inspect once per second
  // across the cruise to check that the journey clock keeps advancing during deferral.
  'fault-noparallel': { token: 70, fault: 'noparallel', extraProbe: 'fault.js', legs: { 'l-v16-spaghetti|a0620': { seconds: 8 } },
    windows: BH_WINDOWS, steps: ['inspect', 'seek', ['mark', 'cruise'], ...ticks(10), ['mark', 'arrived'], ['wait', 3], ['mark', 'end'],
      ['eval', 'window.__s2fault.log']] },
  'fault-hold': { token: 70, fault: 'hold=60000', extraProbe: 'fault.js', legs: { 'l-v16-spaghetti|a0620': { seconds: 8 } },
    windows: BH_WINDOWS, steps: ['inspect', 'seek', ['mark', 'cruise'], ...ticks(10), ['mark', 'arrived'], ['wait', 3], ['mark', 'end'],
      ['eval', 'window.__s2fault.log']] },
  'fault-context': { token: 70, extraProbe: 'fault.js', legs: { 'l-v16-spaghetti|a0620': { seconds: 20 } },
    windows: { cruise: ['cruise', 'arrived'], observe: ['arrived', 'end'] },
    steps: ['seek', ['mark', 'cruise'], ['wait', 3], ['eval', 'window.__s2fault.lose(1000)'], ['wait', 3], 'inspect', ['wait', 16],
      ['mark', 'arrived'], 'inspect', ['wait', 4], ['mark', 'end'], ['eval', 'window.__s2fault.log']] },
  'fault-layer-hold': { token: 245, direction: 'inbound', fault: 'hold=60000', extraProbe: 'fault.js',
    legs: { 'sgra|l-v17-radioarc': { seconds: 110 } }, windows: { cruise: ['cruise', 'end'] },
    steps: ['seek', ['mark', 'cruise'], ...ticks(6), ['mark', 'end'], ['eval', 'window.__s2fault.log']] },
  'fault-destination-change': { token: 169, extraProbe: 'fault.js', fault: 'hold=60000',
    legs: { 'galaxy:g55|l-v14-einsteincross': { seconds: 30 } }, windows: { run: ['ready', 'end'] },
    // Startup times out at 2.5 s under the hold; the layer is then requested while pending, and three
    // back-to-back seeks move the destination past it before the next frame.
    steps: [['wait', 3.5], ['mark', 'cruise'], 'seek', 'seek', 'seek', 'inspect', ['wait', 4], 'inspect', ['mark', 'end'],
      ['eval', 'window.__s2fault.log'], ['eval', 'window.__s2probe && window.__s2probe.res']] },
  ...lensScenarios(),
};

/** Section 4 dedicated lens encounters: outbound and inbound 30 s approaches and cold arrival restore. */
function ticks(n) { return Array.from({ length: n }, () => [['wait', 1], 'inspect']).flat(); }

function lensScenarios() {
  const lenses = [['einsteincross', 169, 'l-v14-einsteincross', 'galaxy:g55', 'l-v15-jo206'],
    ['dragon', 223, 'l-v16-dragon-arc', 'l-v14-at2022tsd', 'l-v15-rbh1'],
    ['sunburst', 172, 'l-v14-sunburst', 'l-v16-3c279', 'l-v14-bullet'],
    ['zigzag', 224, 'l-v16-zigzag', 'l-v14-3c273', 'l-v17-j1531'],
    ['refsdal', 171, 'l-v14-refsdal', 'galaxy:g57', 'l-v16-3c279'],
    ['horseshoe', 116, 'galaxy:g57', 'l-v17-j1531', 'l-v14-refsdal']];
  const res = ['eval', 'window.__s2probe.res'];
  const approach = ['seek', ['mark', 'cruise'], res, ['wait', 30], ['mark', 'arrived'], ['wait', 3], 'shot', ['wait', 7], ['mark', 'end'],
    'shot', res, 'seek', ['mark', 'depart'], ['wait', 4], res, 'seek', ['wait', 14], res, ['mark', 'released']];
  const windows = { cruise: ['cruise', 'arrived'], observe: ['arrived', 'end'], release: ['depart', 'released'] };
  const out = {};
  for (const [key, token, id, prev, next] of lenses) {
    out[`lens-${key}-outbound`] = { token, legs: { [`${prev}|${id}`]: { seconds: 30 } }, windows, steps: approach };
    out[`lens-${key}-inbound`] = { token, direction: 'inbound', legs: { [`${next}|${id}`]: { seconds: 30 } }, windows, steps: approach };
    out[`lens-${key}-arrival`] = { token, arrival: true, windows: { entry: ['ready', 'entry6'], observe: ['entry6', 'end'] },
      steps: [res, ['wait', 6], ['mark', 'entry6'], 'shot', ['wait', 6], ['mark', 'end'], 'shot', res] };
  }
  return out;
}
