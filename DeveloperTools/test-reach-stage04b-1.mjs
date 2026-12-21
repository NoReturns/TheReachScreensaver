// Remediation 04 Stage 04B-1: six V17 layer encounters (Luhman 16, GW Orionis, WASP-121 b, HH 211, Epsilon
// Aurigae, SS 433 and W50) gain revision 2 candidates with a continued subject clock (`encounter-motion`).
// Usage: node DeveloperTools/test-reach-stage04b-1.mjs [out.json]
// Deterministic and logical: the real director, resolver, checkpoint parser, panorama validator and layer
// update code on the isolated D-H timing route; no browser and no real-time playback. Synthetic approvals are
// added inside this process only and removed afterwards; the production approved-endpoint registry stays empty
// and no historical definition is modified.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { directorFixture, host, laterCandidateKeys, read, web } from './reach-timing-fixture.mjs';

const outPath = resolve(process.argv[2] || resolve(host, 'artifacts/v17-remediation04-stage04b-1/stage04b-1-report.json'));
const quick = process.argv.includes('--quick');
const { make, step, hasTarget, modules } = await directorFixture();
const { pilot, solar, kernel, journey, timing, recipes, panorama, infoCard, subjectMotion: M, subjectMotionLayers: ML,
  v17Stage2Layers: L2, v17Stage3Layers: L3 } = modules;
const { Vector3, Quaternion } = await import(pathToFileURL(resolve(web, 'node_modules/three/build/three.module.js')));
const report = {};
const DEG = Math.PI / 180;
const approvals = timing.REACH_TIMING_APPROVED_ENDPOINTS;
const registry = recipes.REACH_RECIPE_REVISIONS;
const snapshot = () => JSON.stringify([...registry].map(([id, m]) => [id, [...m.keys()]]));
const registryBefore = snapshot();
const ENCOUNTERS = ['luhman16', 'gworionis', 'wasp121', 'hh211', 'epsaur', 'ss433'];
const IDS = ENCOUNTERS.map(e => 'l-v17-' + e);
const OTHER = ['comet-67p', 'alpha-centauri-ab', 'sgra'];

// ---------------------------------------------------------------------------------- A. Registry and channels
assert.equal(approvals.size, 0, 'production approved-endpoint registry is empty');
report.registry = {};
for (const [i, id] of IDS.entries()) {
  const r1 = registry.get(id).get(1), r2 = registry.get(id).get(2);
  assert.ok(r1 && r2, id + ' revisions 1 and 2 are executable');
  assert.equal(registry.get(id).size, 2, id + ' has exactly revisions 1 and 2');
  assert.equal(r1.status, 'accepted'); assert.deepEqual(r1.observation, { kind: 'hold' }, id + ' revision 1 unchanged');
  assert.equal(r1.camera, undefined, id + ' revision 1 runs the accepted pose code');
  assert.equal(r2.status, 'candidate');
  assert.equal(r2.kind, 'spatial'); assert.equal(r2.encounterId, ENCOUNTERS[i]); assert.equal(r2.encounterId, r1.encounterId);
  assert.equal(r2.demonstrationSeconds, r1.demonstrationSeconds, id + ' same demonstration length');
  assert.equal(r2.camera, undefined, id + ' revision 2 keeps the accepted demonstration camera (no new opening pose)');
  assert.equal(r2.observation.kind, 'encounter-motion');
  const motion = M.v17SubjectMotion(r2.observation.motion);
  assert.ok(motion && motion.encounter === ENCOUNTERS[i], id + ' motion definition resolves');
  assert.ok(Math.abs(motion.subjectRate - 1 / r1.demonstrationSeconds) < 1e-15, id + ' clock continues at the demonstration rate');
  assert.ok(Object.isFrozen(motion) && Object.isFrozen(r2), id + ' frozen definitions');
  assert.equal(recipes.selectRecipe(id).revision, 1, id + ' default channel is revision 1');
  for (const ch of ['candidate', 'candidate-04a', 'candidate-04a-r']) assert.equal(recipes.selectRecipe(id, ch).revision, 1, id + ' ' + ch + ' unchanged');
  assert.equal(recipes.selectRecipe(id, 'candidate-04b-1').revision, 2);
  report.registry[id] = { demonstrationSeconds: r1.demonstrationSeconds, motion: motion.id, card: motion.card,
    camera: motion.camera ?? null, reframe: motion.reframe ?? null, rest: motion.rest ?? null };
}
assert.deepEqual(OTHER.map(id => recipes.selectRecipe(id, 'candidate-04b-1').revision), [3, 3, 2], 'channel carries the 04A-R pilots');
assert.deepEqual(OTHER.map(id => recipes.selectRecipe(id, 'candidate-04a-r').revision), [3, 3, 2], '04A-R channel unchanged');
// Stage 04B-2 later registers five more revision 2 candidates (its own test covers them).
assert.deepEqual([...registry.values()].flatMap(m => [...m.values()]).filter(def => def.revision !== 1).map(recipes.recipeKey).sort(),
  ['alpha-binary@2', 'alpha-binary@3', 'comet-67p@2', 'comet-67p@3', 'sagittarius-a@2',
    ...['luhman16', 'gworionis', 'wasp121', 'hh211', 'epsaur', 'ss433', 'hr8799', 'wr140', 'radcliffe', 'threec75', 'africa']
      .map(e => 'l-v17-' + e + '@2'), ...laterCandidateKeys(modules)].sort(),
  'registry holds exactly the revisions of the registered batches');
assert.equal(registry.size, 139, 'one recipe identity per authored destination');

// ------------------------------------------------------------- B. Clock, camera and layer profiles (pure)
report.profiles = {};
for (const e of ENCOUNTERS) {
  const m = M.V17_SUBJECT_MOTION_R2[e];
  assert.equal(M.v17SubjectClock(m, 0), 1, 'clock starts at the demonstration end');
  const h = 1e-4;
  assert.ok(Math.abs((M.v17SubjectClock(m, h) - 1) / h - m.subjectRate) < 1e-12, 'join keeps the demonstration rate');
  if (m.rest) {
    const r = m.restSeconds;
    assert.ok(Math.abs((M.v17SubjectRestClock(m, h) - 1) / h - m.subjectRate) < 1e-4 * m.subjectRate + 1e-9, 'rest clock leaves at the demonstration rate');
    assert.ok(M.v17SubjectRestClock(m, r) === M.v17SubjectRestClock(m, 10 * r), 'and comes to rest after restSeconds');
    assert.ok(Math.abs(M.v17SubjectRestClock(m, r - h) - M.v17SubjectRestClock(m, r)) < 1e-9, 'smoothly');
  }
  const rows = [];
  for (const dwell of [4, 8, 60, 304, 548, 1748]) {
    const cam = t => M.v17CameraDegrees(m, t, dwell), pan = t => M.v17ReframeDegrees(m, t, dwell);
    let peak = 0;
    for (let t = h; t < dwell - h; t += dwell / 3000) peak = Math.max(peak, Math.abs(cam(t + h) - cam(t - h)) / (2 * h));
    if (m.camera) {
      assert.ok(peak <= Math.abs(m.camera.degreesPerSecond) * (1 + 1e-6), 'camera never faster than nominal');
      assert.ok(Math.abs(cam(h)) / h < 0.02 + 1e-9 && Math.abs(cam(dwell) - cam(dwell - h)) / h < 0.02 + 1e-9, 'camera rests at both ends');
      assert.ok(Math.abs(cam(dwell)) <= m.camera.maxDegrees + 1e-9, 'camera bounded');
    } else assert.equal(cam(dwell / 2), 0);
    if (m.reframe) {
      assert.ok(Math.abs(pan(dwell) - m.reframe.degrees) < 1e-12 && Math.abs(pan(h)) / h < 0.01, 'pan rest to rest');
    } else assert.equal(pan(dwell), 0);
    rows.push({ dwell, cameraTotalDeg: +cam(dwell).toFixed(6), cameraPeakDegPerS: +peak.toFixed(6),
      reframeDeg: pan(dwell), subjectClockAtEnd: +M.v17SubjectClock(m, dwell).toFixed(6),
      representedPhysical: e === 'luhman16' ? (dwell * 736 / 3600).toFixed(1) + ' h'
        : e === 'gworionis' ? (dwell * 4 / 50).toFixed(2) + ' yr' : e === 'wasp121' ? (dwell / 216).toFixed(2) + ' orbits'
        : e === 'hh211' ? (dwell * 100 / 52).toFixed(0) + ' yr illustrative' : e === 'epsaur' ? 'disc at rest after 16 s'
        : (dwell / 18.67).toFixed(1) + ' precession turns' });
  }
  report.profiles[e] = rows;
}
// Layer equivalence: at the join the continued clock is exactly the accepted update at progress 1, and later it is
// the accepted timeline extended (Epsilon Aurigae's disc translation, Luhman 16's zonal drift and HH 211's bow shocks excepted, which rest).
{
  const shared = () => ({ basis: { value: null }, center: { value: new Vector3() }, pxPerRad: { value: 1 }, skyRadius: { value: 1 }, opacity: { value: 1 } });
  const values = mats => JSON.stringify(Object.fromEntries(Object.entries(mats[0].uniforms)
    .filter(([k]) => !['grain', 'basis', 'center', 'pxPerRad', 'skyRadius', 'opacity'].includes(k)).map(([k, u]) => [k, u.value])));
  const make2 = e => ['hh211', 'epsaur', 'ss433'].includes(e) ? L3.makeReachV17Stage3Materials(e, shared()) : L2.makeReachV17Stage2Materials(e, shared());
  const hist = (e, mats, p) => ['hh211', 'epsaur', 'ss433'].includes(e) ? L3.updateReachV17Stage3Materials(e, mats, p) : L2.updateReachV17Stage2Materials(e, mats, p);
  report.layers = {};
  for (const e of ENCOUNTERS) {
    const m = M.V17_SUBJECT_MOTION_R2[e];
    const a = make2(e), b = make2(e);
    hist(e, a, 1); ML.updateV17SubjectMotionLayers(m, b, 0);
    assert.equal(values(b), values(a), e + ' join is the accepted progress-1 state');
    hist(e, a, 1 + 100 * m.subjectRate); ML.updateV17SubjectMotionLayers(m, b, 100);
    if (e === 'epsaur') {
      const disc = b[0].uniforms.disc.value;
      const held = L3.epsAurDisc(M.v17SubjectRestClock(m, 100), new Vector3());
      assert.ok(disc.distanceTo(held) < 1e-12 && a[0].uniforms.clock.value === b[0].uniforms.clock.value, 'disc rests, dust keeps turning');
      const end = L3.epsAurDisc(1, new Vector3());
      report.layers[e] = { discAtJoin: end.toArray(), discAtRest: held.toArray(), restShiftUnits: +held.distanceTo(end).toFixed(4),
        bared: b[0].uniforms.bared.value };
    } else if (e === 'hh211') {
      const rested = M.v17SubjectRestClock(m, 100);
      assert.ok(Math.abs(b[0].uniforms.shock.value - rested) < 1e-12 && rested < 1 + 100 * m.subjectRate, 'bow shocks rest');
      assert.equal(b[0].uniforms.clock.value, a[0].uniforms.clock.value, 'knots keep flowing on the continued clock');
      assert.equal(a[0].uniforms.shock.value, a[0].uniforms.clock.value, 'accepted timeline: shock equals clock');
      report.layers[e] = { knotClockAt100s: b[0].uniforms.clock.value, shockClockAtRest: rested };
    } else if (e === 'luhman16') {
      const rested = M.v17SubjectRestClock(m, 100);
      assert.ok(Math.abs(b[0].uniforms.clock.value - rested) < 1e-12 && rested < 1 + 100 * m.subjectRate, 'zonal drift rests');
      assert.equal(JSON.stringify(b[0].uniforms.spin.value), JSON.stringify(a[0].uniforms.spin.value), 'globes keep turning on the continued clock');
      report.layers[e] = { spinClockAt100s: 1 + 100 * m.subjectRate, driftClockAtRest: rested };
    } else {
      assert.equal(values(b), values(a), e + ' later state is the accepted timeline extended');
      report.layers[e] = { clockAt100s: b[0].uniforms.clock.value };
    }
    if (e === 'ss433') {
      assert.equal(b[0].uniforms.span.value, L3.ss433Span(1), 'SS 433 keeps the whole-remnant scale');
    }
    for (const mat of [...a, ...b]) mat.dispose();
  }
}

// ------------------------------------------------------------------------------------ Route helpers
const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
    new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const wall = Date.parse('2026-12-03T12:00:00Z');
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
  base.revision = 'stage04b-1-' + Object.values(budgets).join('-');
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
// Camera relative to the scene centre (landmarks are points: the director keeps the camera in the scene frame).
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

// ----------------------------- C. Each encounter, both directions, four budgets: demonstration, dwell, departure
report.walks = {};
const budgets = quick ? [60, 360] : [60, 360, 600, 1800];
for (const [i, id] of IDS.entries()) {
  const e = ENCOUNTERS[i], r1 = registry.get(id).get(1), motion = M.V17_SUBJECT_MOTION_R2[e], D = r1.demonstrationSeconds;
  const key = id + '@2';
  report.walks[e] = [];
  for (const direction of ['outbound', 'inbound']) for (const budget of budgets) {
    approvals.add(key);
    try {
      const T = (channel = 'candidate-04b-1') => timer(channel, { [id]: budget });
      const r = make(null, select, T());
      r.director.startAstronomicalApproach(id, direction);
      const dep0 = capture(r);
      assert.equal(dep0.phase.kind, 'departure');
      assert.deepEqual(pinOf(dep0), { recipeId: id, revision: 2 }, 'departure toward the subject pins revision 2');
      toPhase(r, ['cruise']);
      assert.deepEqual(pinOf(capture(r)), { recipeId: id, revision: 2 }, 'cruise keeps the pin');
      // Mid-cruise restore under both channels arrives identically (once per encounter and direction).
      let cruiseRestore = null;
      if (budget === budgets[0]) {
        advance(r, capture(r).phase.duration * 0.6, 1e9);
        const saved = capture(r);
        const restored = ['candidate-04b-1', 'accepted'].map(ch => make(parse(saved, r), select, T(ch)));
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
      const before = pose(r);
      advance(r, 2e-4, 1);
      const entry = capture(r);
      assert.equal(entry.phase.kind, 'dwell');
      const W = entry.phase.duration;
      assert.ok(Math.abs(W - (budget - D)) < 1e-9, 'dwell = budget - demonstration');
      const joinPose = poseDelta(before, pose(r));
      assert.ok(joinPose.orientationDeg < 1e-3 && joinPose.positionRel < 1e-6, e + ' demonstration-to-dwell camera join ' + JSON.stringify(joinPose));
      assert.ok(subject(r) && subject(r).seconds < 1e-3, 'subject clock starts at the join');
      assert.ok(r.director.observation.elapsed >= D, 'card continues across the join');
      // Walk the dwell: camera rate, restores, end at rest.
      const center = r.camera.position.clone().sub(r.camera.position); // landmark frames are camera-relative to the scene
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
          for (const ch of ['candidate-04b-1', 'accepted']) {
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
      assert.equal(dep.phase.kind, 'departure', e + ' ' + direction + ' ' + budget + ' W=' + W + ' at ' + JSON.stringify(dep.phase).slice(0, 200));
      assert.deepEqual(dep.phase.encounterMotion, { revision: 2, seconds: W }, 'departure holds the dwell length');
      const departJoin = poseDelta(dwellEnd, pose(r));
      assert.ok(departJoin.orientationDeg < 1e-2, e + ' dwell-to-departure camera join ' + JSON.stringify(departJoin));
      assert.ok(Math.abs(subject(r).seconds - endSubject) < 1e-3, 'subject clock continuous into the departure');
      advance(r, 2, 0.5);
      assert.ok(Math.abs(subject(r).seconds - (W + capture(r).phase.elapsed)) < 1e-9, 'and keeps running at the same rate');
      // Mid-departure restore under both channels.
      const savedDep = capture(r);
      for (const ch of ['candidate-04b-1', 'accepted']) {
        const x = make(parse(savedDep, r), select, T(ch));
        assert.deepEqual(subject(x), subject(r), 'departure restore keeps the subject clock (' + ch + ')');
        advance(x, 1, 0.25);
        if (ch === 'accepted') { advance(r, 1, 0.25); near(poseDelta(pose(x), pose(r)), 'restored departure continues identically'); assert.deepEqual(subject(x), subject(r)); }
      }
      toPhase(r, ['cruise']);
      const cruise = capture(r);
      assert.equal(cruise.phase.encounterMotion, undefined, 'no subject record in cruise');
      assert.equal(subject(r), null, 'outgoing encounter no longer driven in cruise');
      report.walks[e].push({ direction, budget, demonstrationSeconds: D, dwellSeconds: W, demoMaxDeltaDeg: demoMax,
        joinDemoToDwell: joinPose, joinDwellToDeparture: departJoin, peakCameraDegPerS: +peakDegPerS.toFixed(5),
        finalCameraDegPerS: +finalRate.toFixed(6), subjectClockAtDeparture: +M.v17SubjectClock(motion, W).toFixed(6),
        cruiseRestore });
    } finally { approvals.delete(key); }
  }
}

// --------------------------------- D. Checkpoint validation of the departure's held subject clock
{
  const id = IDS[0], key = id + '@2';
  approvals.add(key);
  try {
    const T = () => timer('candidate-04b-1', { [id]: 120 });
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
      stringRevision: forged(p => { p.encounterMotion.revision = '2'; }),
      extraField: forged(p => { p.encounterMotion.motion = 'x'; }),
      notRecord: forged(p => { p.encounterMotion = 12; }),
    };
    for (const [k, v] of Object.entries(bad)) assert.equal(v, null, 'held subject clock ' + k + ' rejected');
    const absent = forged(p => { delete p.encounterMotion; });
    assert.ok(absent, 'absent held clock parses (legacy departure)');
    const x = make(absent, select, T());
    assert.equal(subject(x), null, 'and applies no subject motion');
    // Forged onto a departure from a source without encounter motion. Sagittarius A* revision 2 orbits the camera; the
    // Boomerang gained a motion revision 2 in Stage 04C-20, so only its accepted still revision 1 is a forgery there.
    for (const [source, revision] of [['sgra', 2], ['sgra', 1], ['l-v13-boomerang', 1]]) {
      const other = make(null, select, timer('accepted'));
      other.director.startAstronomicalApproach(source, 'outbound');
      toPhase(other, ['demonstration']); toPhase(other, ['departure']);
      const od = capture(other);
      assert.ok(parse(od, other), source + ' unforged departure parses');
      assert.notEqual(registry.get(recipes.recipeIdFor(source)).get(revision).observation.kind, 'encounter-motion');
      od.phase.encounterMotion = { revision, seconds: 10 };
      assert.equal(parse(od, other), null, 'forged onto ' + source + '@' + revision + ' rejected');
    }
    // Schema 1 (production) checkpoints can never carry it.
    const s1 = structuredClone(dep); s1.schema = 1; delete s1.timing;
    assert.equal(parse(s1, r), null, 'schema 1 rejected');
    // Unavailable revision: parser and director both refuse.
    const parsedDwell = parse(dep, r);
    const def = registry.get(id).get(2);
    registry.get(id).delete(2);
    try {
      assert.equal(parse(dep, r), null, 'unavailable held revision rejected by the parser');
      assert.throws(() => make(parsedDwell, select, T()), /Unavailable recipe revision/, 'director refuses an unavailable held revision');
    } finally { registry.get(id).set(2, def); }
    report.checkpoint = { rejected: Object.keys(bad).concat(['otherSource', 'schema1', 'unavailable']), absentParses: true };
  } finally { approvals.delete(key); }
}

// ------------------------------- E. Channel change during an active pinned visit; revision 1 with a dwell
{
  const id = 'l-v17-hh211';
  for (const direction of ['outbound', 'inbound']) {
    const choices = {};
    const r = make(null, select, timer('accepted', { [id]: 120 }, choices));
    r.director.startAstronomicalApproach(id, direction);
    toPhase(r, ['cruise']); advance(r, capture(r).phase.duration * 0.5, 1e9);
    choices[id] = 2;
    toPhase(r, ['demonstration']);
    assert.equal(capture(r).timing.recipe.revision, 1, direction + ' active pinned visit unaffected by the channel change');
    // A synthetic approval of revision 1: its dwell keeps the accepted still frame, and its departure holds nothing.
    approvals.add(id + '@1');
    try {
      toPhase(r, ['dwell']);
      assert.equal(subject(r), null, 'revision 1 dwell has no subject clock');
      assert.equal(r.director.encounterMotionCard, null);
      const p0 = pose(r); advance(r, 30, 1);
      near(poseDelta(p0, pose(r)), 'revision 1 dwell holds its final pose');
      toPhase(r, ['departure']);
      assert.equal(capture(r).phase.encounterMotion, undefined, 'revision 1 departure holds no subject clock');
    } finally { approvals.delete(id + '@1'); }
  }
  // A channel change during the candidate visit affects only the next leg.
  approvals.add(id + '@2');
  try {
    const choices = {};
    const r = make(null, select, timer('candidate-04b-1', { [id]: 120 }, choices));
    r.director.startAstronomicalApproach(id, 'outbound');
    toPhase(r, ['dwell']);
    const next = capture(r);
    choices[id] = 1;
    advance(r, 10, 1);
    assert.equal(capture(r).timing.recipe.revision, 2, 'candidate visit keeps revision 2 after a channel change');
    assert.ok(subject(r), 'and its subject clock');
    report.channelChange = { pinnedVisitKept: true, dwellAt: next.phase.elapsed };
  } finally { approvals.delete(id + '@2'); }
}

// ------------------------------------------------------------------ F. Panorama contract (followers)
{
  const ok = panorama.validFrame;
  if (ok) {
    const base = frame({ director: { encounterSubject: null } });
    assert.ok(ok(base), 'frame without subject clock valid');
    assert.ok(ok({ ...base, encounterMotion: 'v17-motion-r2:hh211', encounterSeconds: 12.5 }), 'subject clock frame valid');
    for (const [k, v] of Object.entries({ onlyMotion: { encounterMotion: 'v17-motion-r2:hh211' }, onlySeconds: { encounterSeconds: 1 },
      negative: { encounterMotion: 'v17-motion-r2:hh211', encounterSeconds: -1 }, badId: { encounterMotion: 'X Y', encounterSeconds: 1 },
      infinite: { encounterMotion: 'v17-motion-r2:hh211', encounterSeconds: Infinity },
      tooLarge: { encounterMotion: 'v17-motion-r2:hh211', encounterSeconds: 1e6 + 1 } }))
      assert.ok(!ok({ ...base, ...v }), 'panorama ' + k + ' rejected');
    report.panorama = 'validated';
  } else report.panorama = 'validator not exported; contract covered by tsc only';
}

// Closeout: the card uses the real display opacity function at both joins, including short/absent dwells.
report.closeoutCards = [];
for (const id of ['alpha-centauri-ab', 'comet-67p']) {
  for (const channel of ['accepted', 'candidate', 'candidate-04b-1']) {
    const recipe = recipes.selectRecipe(id, channel);
    const key = recipes.recipeKey(recipe);
    const demo = recipe.demonstrationSeconds;
    approvals.add(key);
    try {
      for (const dwell of [0, 2, 30]) {
        const run = make(null, select, timer(channel, { [id]: demo + dwell }));
        run.director.startAstronomicalApproach(id, 'outbound');
        toPhase(run, [id === 'comet-67p' ? 'demonstration' : 'binary']);
        advance(run, demo - 0.0001, 1);
        const opacity = () => infoCard.reachInfoOpacity(run.director.observation);
        const continuous = recipe.revision === 3 && dwell > 0;
        assert.ok(continuous ? opacity() === 1 : opacity() < 0.001, key + ' end of demonstration');
        advance(run, 0.0002);
        if (dwell) {
          assert.equal(capture(run).phase.kind, 'dwell');
          assert.ok(continuous ? opacity() > 0.999 : opacity() < 0.001, key + ' dwell entry');
          const phase = capture(run).phase;
          advance(run, phase.duration - phase.elapsed - 0.1, 1);
          assert.ok(opacity() < (continuous ? 0.06 : 0.25), key + ' actual departure fade');
          advance(run, 0.11);
        }
        assert.equal(capture(run).phase.kind, 'departure', key + ' departs');
        assert.equal(opacity(), 0, key + ' card hidden during departure');
        report.closeoutCards.push({ key, dwell, continuous });
      }
    } finally { approvals.delete(key); }
  }
}

report.closeoutBounds = [];
for (const id of IDS) {
  const recipe = recipes.selectRecipe(id, 'candidate-04b-1');
  const budget = timing.REACH_TIMING_LIMITS.dwell;
  const key = recipes.recipeKey(recipe);
  const makeTimer = () => timer('candidate-04b-1', { [id]: budget });
  assert.throws(() => timer('candidate-04b-1', { [id]: budget + 1 }), /observationSeconds/);
  approvals.add(key);
  try {
    const run = make(null, select, makeTimer());
    run.director.startAstronomicalApproach(id, 'outbound');
    toPhase(run, ['dwell']);
    const dwell = capture(run).phase.duration;
    assert.equal(dwell, budget - recipe.demonstrationSeconds);
    advance(run, dwell - 0.125, 60);
    const restored = make(parse(capture(run), run), select, makeTimer());
    near(poseDelta(pose(restored), pose(run)), key + ' maximum dwell restore');
    assert.deepEqual(subject(restored), subject(run));
    for (const visit of [run, restored]) advance(visit, 0.25);
    near(poseDelta(pose(restored), pose(run)), key + ' maximum dwell departure');
    assert.deepEqual(capture(restored).phase.encounterMotion, { revision: 2, seconds: dwell });
    assert.deepEqual(subject(restored), subject(run));
    const direct = make(null, select, timer('candidate-04b-1', { [id]: recipe.demonstrationSeconds }));
    direct.director.startAstronomicalApproach(id, 'outbound');
    toPhase(direct, ['demonstration']);
    advance(direct, recipe.demonstrationSeconds - 0.1, 1);
    assert.ok(infoCard.reachInfoOpacity(direct.director.observation) < 0.03, key + ' zero-dwell fade');
    advance(direct, 0.11);
    assert.equal(capture(direct).phase.kind, 'departure');
    assert.deepEqual(capture(direct).phase.encounterMotion, { revision: 2, seconds: 0 });
    report.closeoutBounds.push({ key, budget, dwell, zeroDwell: true });
  } finally { approvals.delete(key); }
}

assert.equal(snapshot(), registryBefore, 'registry restored');
assert.equal(approvals.size, 0, 'approved-endpoint registry empty after the test');
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(report, null, 1));
console.log('PASS test-reach-stage04b-1 ->', outPath);
