// Remediation 04 Stage 04B-2: five V17 layer encounters (HR 8799, WR 140, Radcliffe Wave, 3C 75, Africa Nebula)
// gain revision 2 candidates with sustained `encounter-motion` observation compositions on channel candidate-04b-2.
// Usage: node DeveloperTools/test-reach-stage04b-2.mjs [out.json] [--quick]
// Deterministic and logical: the real director, resolver, checkpoint parser, panorama validator and layer update
// code on the isolated D-H timing route; no browser and no real-time playback. Synthetic approvals are added
// inside this process only and removed afterwards; the production approved-endpoint registry stays empty and no
// historical definition is modified. Extended durations are reached by deterministic seeks of the voyage clock.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { directorFixture, host, laterCandidateKeys, read, web } from './reach-timing-fixture.mjs';

const outPath = resolve(process.argv.slice(2).find(a => !a.startsWith('--'))
  ?? resolve(host, 'artifacts/v17-remediation04-stage04b-2/stage04b-2-report.json'));
const quick = process.argv.includes('--quick');
const { make, step, hasTarget, modules } = await directorFixture();
const { pilot, solar, kernel, journey, timing, recipes, panorama, infoCard, subjectMotion: R2, subjectMotionLayers: R2L,
  subjectMotion04B2: M, subjectMotion04B2Layers: ML, subjectMotionResolver: RES,
  v17Stage1Layers: L1, v17Stage2Layers: L2, v17Stage4Layers: L4, v17Stage4: S4 } = modules;
assert.ok(M && ML && RES, 'Stage 04B-2 modules present');
const { Vector3 } = await import(pathToFileURL(resolve(web, 'node_modules/three/build/three.module.js')));
const report = {};
const DEG = Math.PI / 180;
const approvals = timing.REACH_TIMING_APPROVED_ENDPOINTS;
const registry = recipes.REACH_RECIPE_REVISIONS;
const snapshot = () => JSON.stringify([...registry].map(([id, m]) => [id, [...m.keys()]]));
const registryBefore = snapshot();
const ENCOUNTERS = ['hr8799', 'wr140', 'radcliffe', 'threec75', 'africa'];
const IDS = ENCOUNTERS.map(e => 'l-v17-' + e);
const STAGE04B1 = ['luhman16', 'gworionis', 'wasp121', 'hh211', 'epsaur', 'ss433'];
const OTHER = ['comet-67p', 'alpha-centauri-ab', 'sgra'];
const CHANNEL = 'candidate-04b-2';
const MAX = timing.REACH_TIMING_LIMITS.dwell;

// ---------------------------------------------------------------------------------- A. Registry and channels
assert.equal(approvals.size, 0, 'production approved-endpoint registry is empty');
report.registry = {};
for (const [i, id] of IDS.entries()) {
  const r1 = registry.get(id).get(1), r2 = registry.get(id).get(2);
  assert.ok(r1 && r2, id + ' revisions 1 and 2 are executable');
  assert.equal(registry.get(id).size, 2, id + ' has exactly revisions 1 and 2');
  assert.equal(r1.status, 'accepted'); assert.deepEqual(r1.observation, { kind: 'hold' }, id + ' revision 1 unchanged');
  assert.equal(r1.camera, undefined, id + ' revision 1 runs the accepted pose code');
  assert.equal(r2.status, 'candidate'); assert.equal(r2.kind, 'spatial');
  assert.equal(r2.encounterId, ENCOUNTERS[i]); assert.equal(r2.encounterId, r1.encounterId);
  assert.equal(r2.demonstrationSeconds, r1.demonstrationSeconds, id + ' same demonstration length');
  assert.equal(r2.camera, undefined, id + ' revision 2 keeps the accepted demonstration camera');
  assert.equal(r2.observation.kind, 'encounter-motion');
  const motion = RES.subjectMotion(r2.observation.motion);
  assert.equal(motion, M.V17_SUBJECT_MOTION_04B2[ENCOUNTERS[i]], id + ' resolver finds the 04B-2 definition');
  assert.ok(Math.abs(motion.subjectRate - 1 / r1.demonstrationSeconds) < 1e-15, id + ' clock continues at the demonstration rate');
  assert.ok(Object.isFrozen(motion) && Object.isFrozen(r2), id + ' frozen definitions');
  assert.equal(recipes.selectRecipe(id).revision, 1, id + ' default channel is revision 1');
  for (const ch of ['candidate', 'candidate-04a', 'candidate-04a-r', 'candidate-04b-1'])
    assert.equal(recipes.selectRecipe(id, ch).revision, 1, id + ' ' + ch + ' unchanged');
  assert.equal(recipes.selectRecipe(id, CHANNEL).revision, 2);
  report.registry[id] = { demonstrationSeconds: r1.demonstrationSeconds, motion: motion.id, subject: motion.subject,
    period: motion.period ?? null, card: motion.card, cardClass: motion.motion, camera: motion.camera ?? null, reframe: motion.reframe ?? null };
}
for (const e of STAGE04B1) {
  assert.equal(recipes.selectRecipe('l-v17-' + e, CHANNEL).revision, 2, e + ' 04B-1 candidate carried on the cumulative channel');
  assert.equal(RES.subjectMotion('v17-motion-r2:' + e), R2.V17_SUBJECT_MOTION_R2[e], e + ' 04B-1 id resolves to the same frozen definition');
}
assert.deepEqual(OTHER.map(id => recipes.selectRecipe(id, CHANNEL).revision), [3, 3, 2], 'channel carries the 04A-R pilots');
assert.deepEqual(OTHER.map(id => recipes.selectRecipe(id, 'candidate-04b-1').revision), [3, 3, 2], '04B-1 channel unchanged');
assert.deepEqual([...registry.values()].flatMap(m => [...m.values()]).filter(def => def.revision !== 1).map(recipes.recipeKey).sort(),
  ['alpha-binary@2', 'alpha-binary@3', 'comet-67p@2', 'comet-67p@3', 'sagittarius-a@2',
    ...['luhman16', 'gworionis', 'wasp121', 'hh211', 'epsaur', 'ss433', 'hr8799', 'wr140', 'radcliffe', 'threec75', 'africa']
      .map(e => 'l-v17-' + e + '@2'), ...laterCandidateKeys(modules)].sort(),
  'registry holds exactly the revisions of the registered batches');
assert.equal(registry.size, 139, 'one recipe identity per authored destination');
assert.equal(recipes.RECIPE_CHANNELS[recipes.RECIPE_CHANNELS.indexOf('candidate-04b-1') + 1], CHANNEL);

// ------------------------------------------------ B. Layer equivalence and scientific horizon / accumulation
const shared = () => ({ basis: { value: null }, center: { value: new Vector3() }, pxPerRad: { value: 1 }, skyRadius: { value: 1 }, opacity: { value: 1 } });
const values = mats => JSON.stringify(mats.map(m => Object.fromEntries(Object.entries(m.uniforms)
  .filter(([k]) => !['grain', 'basis', 'center', 'pxPerRad', 'skyRadius', 'opacity', 'map', 'curve'].includes(k)).map(([k, u]) => [k, u.value]))));
const makeMats = e => e === 'wr140' ? L1.makeReachV17Materials(e, shared()) : e === 'hr8799' ? L2.makeReachV17Stage2Materials(e, shared())
  : L4.makeReachV17Stage4Materials(e, shared());
const hist = (e, mats, p) => e === 'wr140' ? L1.updateReachV17Materials(e, mats, p, 1) : e === 'hr8799'
  ? L2.updateReachV17Stage2Materials(e, mats, p) : L4.updateReachV17Stage4Materials(e, mats, p);
report.layers = {};
const longest = MAX - 48; // longest dwell of a 48 s demonstration at the maximum budget
for (const e of ENCOUNTERS) {
  const m = M.V17_SUBJECT_MOTION_04B2[e];
  const a = makeMats(e), b = makeMats(e);
  hist(e, a, 1); ML.updateV17SubjectMotion04B2Layers(m, b, 0);
  assert.equal(values(b), values(a), e + ' join is the accepted progress-1 state');
  // The resolver dispatches to the same update.
  const c = makeMats(e); RES.updateSubjectMotionLayers(m, c, 37.5); ML.updateV17SubjectMotion04B2Layers(m, b, 37.5);
  assert.equal(values(c), values(b), e + ' resolver dispatch');
  const row = { subject: m.subject };
  if (e === 'hr8799') {
    // Continue: later states are the accepted timeline extended; geometry stays on the fitted ellipses in one plane.
    hist(e, a, 1 + 100 * m.subjectRate); ML.updateV17SubjectMotion04B2Layers(m, b, 100);
    assert.equal(values(b), values(a), 'HR 8799 later state is the accepted timeline extended');
    const { HR8799 } = L2;
    const pole = new Vector3().crossVectors(L2.orbitPoint(1, 0, HR8799.inclination * DEG, HR8799.node * DEG, 0, 0),
      L2.orbitPoint(1, 0, HR8799.inclination * DEG, HR8799.node * DEG, 0, 90 * DEG)).normalize();
    let worstRadius = 0, worstPlane = 0;
    for (let s = 0; s <= 86_400; s += s < longest ? 7.3 : 997) {
      ML.updateV17SubjectMotion04B2Layers(m, b, s);
      b[0].uniforms.planets.value.forEach((p, i) => {
        const { a: semi, e: ecc } = HR8799.planets[i], r = p.length() * HR8799.unit;
        worstRadius = Math.max(worstRadius, Math.max(semi * (1 - ecc) - r, r - semi * (1 + ecc), 0) / semi);
        worstPlane = Math.max(worstPlane, Math.abs(p.dot(pole)) / p.length());
      });
    }
    assert.ok(worstRadius < 1e-9 && worstPlane < 1e-9, 'every planet stays on its fitted ellipse in the fitted plane');
    const yearsPerSecond = HR8799.years * m.subjectRate;
    // Float32 resolution of the shader's apsidal-turn argument at the longest checkpoint-valid clock (86,400 s).
    const arg = (HR8799.start - HR8799.epoch) + HR8799.years * (1 + 86_400 * m.subjectRate);
    row.hr8799 = { yearsPerSecond, speedUp: yearsPerSecond * 365.25 * 86400, outerOrbitSeconds: HR8799.planets[3].period / yearsPerSecond,
      innerOrbitSeconds: HR8799.planets[0].period / yearsPerSecond, apsidalTurnDegPerSecond: HR8799.turn * yearsPerSecond,
      representedYearsAtLongestDwell: yearsPerSecond * longest, worstRadiusDeviation: worstRadius, worstPlaneDeviation: worstPlane,
      shaderTurnArgumentFloat32UlpYearsAt86400s: 2 ** (Math.floor(Math.log2(arg)) - 23) };
  } else if (e === 'wr140') {
    // Cycle: the wrapped clock stays in (0, 1] and the set of visible shell radii at u -> 0+ equals that at u = 1.
    for (let s = 0; s <= 86_400; s += s < 400 ? 0.37 : 911) {
      const u = M.v17CycleClock(M.v17Clock04B2(m, s), m.period);
      assert.ok(u > 0 && u <= 1, 'wrapped shell clock in (0, 1]');
    }
    const mesh = L1.makeReachV17Meshes('wr140', b)[0], geometry = mesh.geometry;
    const start = geometry.getAttribute('startRadius').array, shells = [...new Set(geometry.getAttribute('shell').array)];
    const spacing = b[0].uniforms.spacing.value;
    const smooth = (a0, b0, x) => { const t = Math.min(1, Math.max(0, (x - a0) / (b0 - a0))); return t * t * (3 - 2 * t); };
    const visible = (u, v) => shells.map(i => start[v] + (i + u) * spacing)
      .filter(r => r > 0.002 && 1 - smooth(0.90, 1.04, r) > 0).sort((x, y) => x - y);
    let worst = 0, minCount = Infinity, maxCount = 0;
    for (let v = 0; v < start.length; v += 37) {
      const hi = visible(1, v), lo = visible(1e-9, v);
      assert.equal(hi.length, lo.length, 'same number of visible shells either side of the wrap');
      hi.forEach((r, k) => { worst = Math.max(worst, Math.abs(r - lo[k])); });
      for (let u = 0.01; u <= 1; u += 0.05) { const n = visible(u, v).length; minCount = Math.min(minCount, n); maxCount = Math.max(maxCount, n); }
    }
    assert.ok(worst < 1e-8, 'shell radii identical either side of the wrap ' + worst);
    assert.ok(maxCount - minCount <= 1, 'one shell forms while one fades; nothing accumulates');
    // The wrap is invisible: the continued clock passes an integer at the same radii.
    hist(e, a, 1); ML.updateV17SubjectMotion04B2Layers(m, b, 48);
    assert.equal(b[0].uniforms.clock.value, 1, 'one orbit later the shell clock is back at 1');
    geometry.dispose();
    row.wr140 = { wrapMaxRadiusDifference: worst, visibleShellsPerVertex: [minCount, maxCount], instances: shells.length,
      orbitSeconds: 1 / m.subjectRate, speedUp: 2895 * 86400 / (1 / m.subjectRate) };
  } else if (e === 'threec75') {
    // Flow: two copies inside the accepted clock range [0, 2], complementary weights, wraps only at zero weight.
    const drift = L4.threec75Drift;
    assert.ok(2 * drift < 0.16, 'within [0, 2] the accepted texture coordinate never reaches its clamp');
    let prev = M.v17FlowPhases(m, 0), jumps = 0, maxWeightStep = 0;
    for (let s = 0.05; s <= 86_400; s += s < 800 ? 0.05 : 517) {
      const f = M.v17FlowPhases(m, s);
      for (const k of [f.primary, f.second]) assert.ok(k >= 0 && k < 2 + 1e-12, 'flow copy clock in [0, 2]');
      assert.ok(f.weight >= 0 && f.weight <= 1);
      if (s < 800) {
        if (Math.abs(f.primary - prev.primary) > 0.5) { jumps++; assert.ok(f.weight > 1 - 0.01, 'primary wraps only while unseen'); }
        if (Math.abs(f.second - prev.second) > 0.5) { jumps++; assert.ok(f.weight < 0.01, 'second wraps only while unseen'); }
        maxWeightStep = Math.max(maxWeightStep, Math.abs(f.weight - prev.weight));
      }
      prev = f;
    }
    assert.ok(jumps > 0 && maxWeightStep < 0.002, 'weights continuous');
    hist(e, a, 0.5); assert.equal(a[0].uniforms.flowMix.value, 0, 'accepted timeline keeps one flow phase');
    ML.updateV17SubjectMotion04B2Layers(m, b, 30);
    hist(e, b, 0.7); assert.equal(b[0].uniforms.flowMix.value, 0, 'accepted update resets the second phase');
    row.threec75 = { yearsPerSecond: 1e5 / m.demonstrationSeconds, flowPeriodSeconds: m.period / m.subjectRate,
      maxCopyDriftUnits: 2 * drift, clamp: 0.16 };
  } else {
    // Hold: the finite sequence's endpoint, at every time up to the checkpoint bound.
    for (const s of [0, 1, 17.4, 300, longest, 86_400]) {
      ML.updateV17SubjectMotion04B2Layers(m, b, s);
      assert.equal(values(b), values(a), e + ' holds the accepted progress-1 state at ' + s + ' s');
    }
    const label = S4.reachV17Stage4Label(e, 1);
    if (e === 'radcliffe') {
      assert.equal(S4.radcliffeMyr(1), 40); assert.equal(S4.radcliffeMyr(0.97), 40, 'model limit reached before the demonstration ends');
      assert.deepEqual(label, ['Time shown', '40 million years from now (model)']);
    } else {
      assert.equal(S4.africaYear(1), 2025); assert.equal(S4.africaYear(0.8), 2025, 'last image reached before the demonstration ends');
      assert.deepEqual(label, ['Year shown', '2025 (observed)']);
    }
    row.hold = { acceptedRowShown: label, endpointReachedAtProgress: e === 'radcliffe' ? 0.97 : 0.8 };
  }
  for (const mat of [...a, ...b, ...c]) mat.dispose();
  report.layers[e] = row;
}
// Camera profiles (the 04B-1 functions, evaluated through the resolver).
report.profiles = {};
for (const e of ENCOUNTERS) {
  const m = M.V17_SUBJECT_MOTION_04B2[e], h = 1e-4, rows = [];
  for (const dwell of [4, 8, 60, 304, 552, 1752, MAX - m.demonstrationSeconds]) {
    const cam = t => RES.subjectCameraDegrees(m, t, dwell), pan = t => RES.subjectReframeDegrees(m, t, dwell);
    let peak = 0;
    for (let t = h; t < dwell - h; t += dwell / 3000) peak = Math.max(peak, Math.abs(cam(t + h) - cam(t - h)) / (2 * h));
    if (m.camera) {
      assert.ok(peak <= Math.abs(m.camera.degreesPerSecond) * (1 + 1e-6), 'camera never faster than nominal');
      assert.ok(Math.abs(cam(h)) / h < 0.02 && Math.abs(cam(dwell) - cam(dwell - h)) / h < 0.02, 'camera rests at both ends');
      assert.ok(Math.abs(cam(dwell)) <= m.camera.maxDegrees + 1e-9, 'camera bounded');
    } else assert.equal(cam(dwell / 2), 0);
    if (m.reframe) assert.ok(Math.abs(pan(dwell) - m.reframe.degrees) < 1e-12, 'pan completes');
    else assert.equal(pan(dwell), 0);
    rows.push({ dwell, cameraTotalDeg: +cam(dwell).toFixed(4), cameraPeakDegPerS: +peak.toFixed(5), reframeDeg: pan(dwell) });
  }
  report.profiles[e] = rows;
}

// ------------------------------------------- C. Historical shader equivalence of the 3C 75 accepted-layer edit
{
  const base = execFileSync('git', ['-C', web, 'show', 'f6963b2d7e4c6161d8a8aa8f7e38708603409459:src/reach/ReachV17Stage4Layers.ts'], { encoding: 'utf8' }).replace(/\r\n/g, '\n');
  const now = readFileSync(resolve(web, 'src/reach/ReachV17Stage4Layers.ts'), 'utf8').replace(/\r\n/g, '\n');
  const start = now.indexOf('  // Stage 04B-2: a second flow phase');
  const end = now.indexOf('  float edge = max(0.0, m + 1.5 * lump + 0.9 * fine);');
  const reverted = (now.slice(0, start) + now.slice(end))
    .replace('\nuniform float flow2, flowMix; // Stage 04B-2: second flow phase and its weight (zero on the accepted timeline)', '')
    .replace(',\n    flow2: { value: 0 }, flowMix: { value: 0 } }) },', ' }) },')
    .replace("  // The accepted timeline has one flow phase only (Stage 04B-2 adds the second for continued observation).\n  if (id === 'threec75') uniforms.flowMix.value = 0;\n", '');
  assert.equal(reverted, base, 'removing the four 04B-2 edits reproduces the 04B-1 checkpoint source exactly');
  const block = now.slice(start, end);
  assert.ok(/^  if \(flowMix > 0\.0\) \{/m.test(block) && block.trim().endsWith('}'), 'the second phase is one block guarded by flowMix > 0');
  // On the accepted timeline the guard is never true.
  const mats = L4.makeReachV17Stage4Materials('threec75', shared());
  for (let p = 0; p <= 1; p += 0.01) { L4.updateReachV17Stage4Materials('threec75', mats, p); assert.equal(mats[0].uniforms.flowMix.value, 0); }
  mats.forEach(x => x.dispose());
  report.historicalShader = { file: 'src/reach/ReachV17Stage4Layers.ts', base: 'f6963b2', editsRemovedEqualsBase: true, acceptedFlowMix: 0 };
}

// ------------------------------------------------------------------------------------ Route helpers
const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
    new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const wall = Date.parse('2026-12-11T12:00:00Z');
// Accepted endpoints hold only on the local production route since V17.1 Local RC1 (Universe 65128e6).
const select = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id: modules.nav.REACH_LOCAL_ROUTE_ID });
const capture = r => JSON.parse(JSON.stringify(r.director.capture()));
const parse = (state, r) => journey.parseReachJourney(JSON.stringify(state), select(r.world), hasTarget(r));
const angle = (a, b) => {
  const sign = a.dot(b) < 0 ? -1 : 1;
  const d = Math.hypot(a.x - sign * b.x, a.y - sign * b.y, a.z - sign * b.z, a.w - sign * b.w);
  const s = Math.hypot(a.x + sign * b.x, a.y + sign * b.y, a.z + sign * b.z, a.w + sign * b.w);
  return 4 * Math.atan2(d, s) / DEG;
};
function advance(r, seconds, size = 0.5) {
  for (let left = seconds; left > 1e-12;) {
    const { phase } = capture(r);
    const dt = Math.min(left, size, Math.max(1e-3, phase.duration - phase.elapsed));
    step(r, dt);
    left -= dt;
  }
}
function toPhase(r, kinds, limit = 60) {
  for (let i = 0; i < limit; i++) {
    const { phase } = capture(r);
    if (kinds.includes(phase.kind)) return;
    step(r, Math.max(1e-3, phase.duration - phase.elapsed));
  }
  throw new Error('phase not reached: ' + kinds);
}
function config(budgets) {
  const base = JSON.parse(readFileSync(resolve(web, 'src/reach/ReachTimingDefaults.json'), 'utf8'));
  base.revision = 'stage04b-2-' + Object.values(budgets).join('-');
  for (const ruleSet of Object.values(base.ruleSets))
    for (const [id, seconds] of Object.entries(budgets)) (ruleSet.destinationOverrides ??= {})[id] = { observationSeconds: [seconds, seconds] };
  return JSON.stringify(base);
}
function timer(channel = 'accepted', budgets, choices) {
  const t = new timing.ReachExpeditionTiming('screensaver', undefined, channel);
  if (budgets) t.replace(config(budgets));
  if (choices) {
    const base = t.selectRecipe.bind(t);
    t.selectRecipe = id => {
      const recipeId = recipes.recipeIdFor(id);
      return recipeId && choices[recipeId] ? { recipeId, revision: choices[recipeId] } : base(id);
    };
  }
  return t;
}
const pose = r => ({ offset: r.camera.position.clone(), quaternion: r.camera.quaternion.clone() });
const poseDelta = (a, b) => ({ positionRel: a.offset.distanceTo(b.offset) / Math.max(1, a.offset.length()), orientationDeg: angle(a.quaternion, b.quaternion) });
const near = (d, tag, pos = 1e-9, deg = 1e-6) => assert.ok(d.positionRel < pos && d.orientationDeg < deg, tag + ' ' + JSON.stringify(d));
const subject = r => r.director.encounterSubject;
const pinOf = s => s.timing?.recipe ?? null;
const frame = (r, extra = {}) => {
  const s = subject(r);
  return { sequence: 1, jd: 2461000, rate: 1, paused: false, starId: 'c0',
    position: [0, 0, 0], orientation: [0, 0, 0, 1], referenceId: 'sun', targetId: 'x', destinationId: 'x', phase: 'DEPART',
    secondsLeft: 1, compositionShiftX: 0, ...(s ? { encounterMotion: s.motion, encounterSeconds: s.seconds } : {}), ...extra };
};
const opacity = r => infoCard.reachInfoOpacity(r.director.observation);

// ----------------------------- D. Each encounter, both directions, four budgets: demonstration, dwell, departure
report.walks = {};
const budgets = quick ? [60, 360] : [60, 360, 600, 1800];
for (const [i, id] of IDS.entries()) {
  const e = ENCOUNTERS[i], r1 = registry.get(id).get(1), motion = M.V17_SUBJECT_MOTION_04B2[e], D = r1.demonstrationSeconds;
  const key = id + '@2';
  report.walks[e] = [];
  for (const direction of ['outbound', 'inbound']) for (const budget of budgets) {
    approvals.add(key);
    try {
      const T = (channel = CHANNEL) => timer(channel, { [id]: budget });
      const r = make(null, select, T());
      r.director.startAstronomicalApproach(id, direction);
      const dep0 = capture(r);
      assert.equal(dep0.phase.kind, 'departure');
      assert.deepEqual(pinOf(dep0), { recipeId: id, revision: 2 }, 'departure toward the subject pins revision 2');
      toPhase(r, ['cruise']);
      assert.deepEqual(pinOf(capture(r)), { recipeId: id, revision: 2 }, 'cruise keeps the pin');
      let cruiseRestore = null;
      if (budget === budgets[0]) {
        // Mid-cruise restore under three channels (cumulative, 04B-1 and accepted) arrives identically.
        advance(r, capture(r).phase.duration * 0.6, 1e9);
        const saved = capture(r);
        const restored = [CHANNEL, 'candidate-04b-1', 'accepted'].map(ch => make(parse(saved, r), select, T(ch)));
        toPhase(r, ['demonstration']);
        cruiseRestore = restored.map(x => { toPhase(x, ['demonstration']); return poseDelta(pose(x), pose(r)); });
        cruiseRestore.forEach((d, k) => near(d, e + ' ' + direction + ' cruise restore channel ' + k + ' arrives identically'));
        restored.forEach(x => assert.deepEqual(pinOf(capture(x)), { recipeId: id, revision: 2 }, 'restored visit keeps the pin'));
      } else toPhase(r, ['demonstration']);
      // Historical demonstration preserved: the accepted channel, no approval, same poses.
      const h = make(null, select, T('accepted'));
      h.director.startAstronomicalApproach(id, direction);
      toPhase(h, ['demonstration']);
      assert.equal(capture(h).timing.recipe.revision, 1);
      let demoMax = 0;
      for (const f of [0.25, 0.5, 0.75, 0.999]) {
        const target = f * D - capture(r).phase.elapsed;
        advance(r, target, 1); advance(h, target, 1);
        const d = poseDelta(pose(r), pose(h));
        demoMax = Math.max(demoMax, d.orientationDeg);
        near(d, e + ' demonstration identical to revision 1 at ' + f);
        assert.equal(subject(r), null, 'accepted timeline during the demonstration');
        assert.deepEqual(r.director.encounterMotionCard, motion.card, 'candidate card row during the demonstration');
        assert.equal(h.director.encounterMotionCard, null, 'revision 1 keeps the accepted row');
      }
      assert.equal(r.director.observation.departing, false, 'card does not fade out at the demonstration end (a dwell follows)');
      // Demonstration -> dwell join.
      advance(r, D - 1e-4 - capture(r).phase.elapsed, 0.05);
      const before = pose(r), cardBefore = opacity(r);
      advance(r, 2e-4, 1);
      const entry = capture(r);
      assert.equal(entry.phase.kind, 'dwell');
      const W = entry.phase.duration;
      assert.ok(Math.abs(W - (budget - D)) < 1e-9, 'dwell = budget - demonstration');
      const joinPose = poseDelta(before, pose(r));
      assert.ok(joinPose.orientationDeg < 1e-3 && joinPose.positionRel < 1e-6, e + ' demonstration-to-dwell camera join ' + JSON.stringify(joinPose));
      assert.ok(subject(r) && subject(r).seconds < 1e-3, 'subject clock starts at the join');
      assert.ok(r.director.observation.elapsed >= D, 'card continues across the join');
      const cardJoin = [cardBefore, opacity(r)];
      assert.ok(cardJoin[0] > 0.999 && cardJoin[1] > 0.999, e + ' card stays fully visible across the join ' + cardJoin);
      let last = pose(r), clock = entry.phase.elapsed, peakDegPerS = 0, finalRate = 0;
      const stepSize = Math.min(1, W / 60);
      const restoreAt = [0.1, 0.5, 0.9].map(f => f * W).filter(t => t + 1 < W - 2 * stepSize);
      const restores = [];
      while (clock < W - 2 * stepSize) {
        advance(r, stepSize, stepSize); clock += stepSize;
        const now = pose(r);
        const rate = angle(last.quaternion, now.quaternion) / stepSize;
        peakDegPerS = Math.max(peakDegPerS, rate); finalRate = rate; last = now;
        assert.ok(Math.abs(subject(r).seconds - clock) < 1e-6, 'subject clock is the dwell clock');
        assert.ok(panorama.validFrame(frame(r)), 'panorama frame valid');
        if (restoreAt.length && clock >= restoreAt[0]) {
          restoreAt.shift();
          const saved = capture(r);
          for (const ch of [CHANNEL, 'accepted']) {
            const x = make(parse(saved, r), select, T(ch));
            near(poseDelta(pose(x), pose(r)), e + ' mid-dwell restore (' + ch + ')');
            assert.deepEqual(subject(x), subject(r), 'subject clock restored');
            advance(x, 1, 0.25);
            restores.push(x);
          }
          advance(r, 1, 1); clock += 1;
          for (const x of restores.splice(0)) {
            near(poseDelta(pose(x), pose(r)), e + ' restored dwell continues identically', 1e-9, 1e-6);
            assert.deepEqual(subject(x), subject(r));
          }
          last = pose(r);
        }
      }
      const allowed = (motion.camera ? Math.abs(motion.camera.degreesPerSecond) : 0)
        + (motion.reframe ? 1.5 * motion.reframe.degrees / Math.min(motion.reframe.seconds, W) : 0);
      assert.ok(peakDegPerS <= allowed + 1e-6, e + ' camera turn rate within its composition ' + peakDegPerS + ' > ' + allowed);
      // Dwell -> departure join.
      advance(r, W - capture(r).phase.elapsed - 1e-4, 0.05);
      const dwellEnd = pose(r), endSubject = subject(r).seconds;
      advance(r, 2e-4, 1);
      const dep = capture(r);
      assert.equal(dep.phase.kind, 'departure');
      assert.deepEqual(dep.phase.encounterMotion, { revision: 2, seconds: W }, 'departure holds the dwell length');
      const departJoin = poseDelta(dwellEnd, pose(r));
      assert.ok(departJoin.orientationDeg < 1e-2, e + ' dwell-to-departure camera join ' + JSON.stringify(departJoin));
      assert.ok(Math.abs(subject(r).seconds - endSubject) < 1e-3, 'subject clock continuous into the departure');
      assert.equal(opacity(r), 0, 'card fades normally at actual departure');
      advance(r, 2, 0.5);
      assert.ok(Math.abs(subject(r).seconds - (W + capture(r).phase.elapsed)) < 1e-9, 'and keeps running at the same rate');
      const savedDep = capture(r);
      for (const ch of [CHANNEL, 'accepted']) {
        const x = make(parse(savedDep, r), select, T(ch));
        assert.deepEqual(subject(x), subject(r), 'departure restore keeps the subject clock (' + ch + ')');
        advance(x, 1, 0.25);
        if (ch === 'accepted') { advance(r, 1, 0.25); near(poseDelta(pose(x), pose(r)), 'restored departure continues identically'); assert.deepEqual(subject(x), subject(r)); }
      }
      toPhase(r, ['cruise']);
      assert.equal(capture(r).phase.encounterMotion, undefined, 'no subject record in cruise');
      assert.equal(subject(r), null, 'outgoing encounter no longer driven in cruise');
      report.walks[e].push({ direction, budget, demonstrationSeconds: D, dwellSeconds: W, demoMaxDeltaDeg: demoMax,
        joinDemoToDwell: joinPose, joinDwellToDeparture: departJoin, cardAcrossJoin: cardJoin,
        peakCameraDegPerS: +peakDegPerS.toFixed(5), finalCameraDegPerS: +finalRate.toFixed(6),
        subjectClockAtDeparture: +M.v17Clock04B2(motion, W).toFixed(6), cruiseRestore });
    } finally { approvals.delete(key); }
  }
  console.log('walks', e, report.walks[e].length);
}

// --------------------------------- E. Checkpoint validation of the departure's held subject clock
{
  const id = 'l-v17-wr140', key = id + '@2';
  approvals.add(key);
  try {
    const T = () => timer(CHANNEL, { [id]: 120 });
    const r = make(null, select, T());
    r.director.startAstronomicalApproach(id, 'outbound');
    toPhase(r, ['dwell']); toPhase(r, ['departure']); advance(r, 1, 1);
    const dep = capture(r);
    assert.ok(parse(dep, r), 'valid departure parses');
    const forged = mutate => { const s = structuredClone(dep); mutate(s.phase); return parse(s, r); };
    const bad = {
      negative: forged(p => { p.encounterMotion.seconds = -1; }),
      tooLong: forged(p => { p.encounterMotion.seconds = 86_401; }),
      string: forged(p => { p.encounterMotion.seconds = '10'; }),
      nan: forged(p => { p.encounterMotion.seconds = null; }),
      revision1: forged(p => { p.encounterMotion.revision = 1; }),
      revision99: forged(p => { p.encounterMotion.revision = 99; }),
      extraField: forged(p => { p.encounterMotion.motion = 'v17-motion-04b2:wr140'; }),
      notRecord: forged(p => { p.encounterMotion = 12; }),
    };
    for (const [k, v] of Object.entries(bad)) assert.equal(v, null, 'held subject clock ' + k + ' rejected');
    const parsedDep = parse(dep, r);
    const def = registry.get(id).get(2);
    registry.get(id).delete(2);
    try {
      assert.equal(parse(dep, r), null, 'unavailable held revision rejected by the parser');
      assert.throws(() => make(parsedDep, select, T()), /Unavailable recipe revision/, 'director refuses an unavailable held revision');
    } finally { registry.get(id).set(2, def); }
    report.checkpoint = { rejected: Object.keys(bad).concat(['unavailable']) };
  } finally { approvals.delete(key); }
}

// ------------------------------- F. Channel change during an active pinned visit
{
  const id = 'l-v17-threec75';
  for (const direction of ['outbound', 'inbound']) {
    const choices = {};
    const r = make(null, select, timer('accepted', { [id]: 120 }, choices));
    r.director.startAstronomicalApproach(id, direction);
    toPhase(r, ['cruise']); advance(r, capture(r).phase.duration * 0.5, 1e9);
    choices[id] = 2;
    toPhase(r, ['demonstration']);
    assert.equal(capture(r).timing.recipe.revision, 1, direction + ' active pinned visit unaffected by the channel change');
  }
  approvals.add(id + '@2');
  try {
    const choices = {};
    const r = make(null, select, timer(CHANNEL, { [id]: 120 }, choices));
    r.director.startAstronomicalApproach(id, 'outbound');
    toPhase(r, ['dwell']);
    choices[id] = 1;
    advance(r, 10, 1);
    assert.equal(capture(r).timing.recipe.revision, 2, 'candidate visit keeps revision 2 after a channel change');
    assert.ok(subject(r), 'and its subject clock');
    report.channelChange = { pinnedVisitKept: true };
  } finally { approvals.delete(id + '@2'); }
}

// ------------------------------------------------------------------ G. Panorama contract
{
  const base = frame({ director: { encounterSubject: null } });
  for (const e of ENCOUNTERS) assert.ok(panorama.validFrame({ ...base, encounterMotion: M.V17_SUBJECT_MOTION_04B2[e].id, encounterSeconds: 3544 }), e + ' frame id valid');
  report.panorama = 'validated';
}

// --------------------------- H. Short, zero and maximum budgets: card, restore and departure
report.bounds = [];
for (const id of IDS) {
  const recipe = recipes.selectRecipe(id, CHANNEL), key = recipes.recipeKey(recipe), demo = recipe.demonstrationSeconds;
  assert.throws(() => timer(CHANNEL, { [id]: MAX + 1 }), /observationSeconds/);
  approvals.add(key);
  try {
    for (const dwell of [0, 2, 30]) {
      const run = make(null, select, timer(CHANNEL, { [id]: demo + dwell }));
      run.director.startAstronomicalApproach(id, 'outbound');
      toPhase(run, ['demonstration']);
      advance(run, demo - 0.0001, 1);
      assert.ok(dwell > 0 ? opacity(run) === 1 : opacity(run) < 0.001, key + ' end of demonstration (dwell ' + dwell + ')');
      advance(run, 0.0002);
      if (dwell) {
        assert.equal(capture(run).phase.kind, 'dwell');
        assert.ok(opacity(run) > 0.999, key + ' dwell entry');
        const phase = capture(run).phase;
        advance(run, phase.duration - phase.elapsed - 0.1, 1);
        assert.ok(opacity(run) < 0.06, key + ' actual departure fade');
        advance(run, 0.11);
      }
      assert.equal(capture(run).phase.kind, 'departure', key + ' departs');
      assert.equal(opacity(run), 0, key + ' card hidden during departure');
      assert.deepEqual(capture(run).phase.encounterMotion, { revision: 2, seconds: capture(run).phase.encounterMotion.seconds });
      assert.ok(Math.abs(capture(run).phase.encounterMotion.seconds - dwell) < 1e-6, 'held dwell length ' + dwell);
    }
    const makeTimer = () => timer(CHANNEL, { [id]: MAX });
    const run = make(null, select, makeTimer());
    run.director.startAstronomicalApproach(id, 'outbound');
    toPhase(run, ['dwell']);
    const dwell = capture(run).phase.duration;
    assert.equal(dwell, MAX - demo);
    advance(run, dwell - 0.125, 60);
    const restored = make(parse(capture(run), run), select, makeTimer());
    near(poseDelta(pose(restored), pose(run)), key + ' maximum dwell restore');
    assert.deepEqual(subject(restored), subject(run));
    for (const visit of [run, restored]) advance(visit, 0.25);
    near(poseDelta(pose(restored), pose(run)), key + ' maximum dwell departure');
    assert.deepEqual(capture(restored).phase.encounterMotion, { revision: 2, seconds: dwell });
    assert.deepEqual(subject(restored), subject(run));
    report.bounds.push({ key, maxBudget: MAX, maxDwell: dwell, zeroDwell: true, shortDwells: [2, 30] });
  } finally { approvals.delete(key); }
}

assert.equal(snapshot(), registryBefore, 'registry restored');
assert.equal(approvals.size, 0, 'approved-endpoint registry empty after the test');
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(report, null, 1));
console.log('PASS test-reach-stage04b-2 ->', outPath);
