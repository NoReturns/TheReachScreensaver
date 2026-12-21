// Remediation 04 Stage 04A: Alpha Centauri revision 3 candidate, HUD presentation, observation readiness.
// Usage: node DeveloperTools/test-reach-stage04a.mjs [out.json]
// Deterministic and logical: the real director, resolver and checkpoint parser on the isolated D-H
// timing route; no browser, no real-time playback. Synthetic approvals are added inside this process
// only and removed afterwards; the production approved-endpoint registry stays empty.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { directorFixture, host, read, web } from './reach-timing-fixture.mjs';

const outPath = resolve(process.argv[2] || resolve(host, 'artifacts/v17-remediation04-stage04a/stage04a-report.json'));
const { make, step, hasTarget, modules } = await directorFixture();
const { pilot, solar, kernel, journey, timing, recipes, alphaTour, observationReadiness, countdownOverlay, alphaModule } = modules;
const { Vector3, Quaternion } = await import(pathToFileURL(resolve(web, 'node_modules/three/build/three.module.js')));
const report = {};
const DEG = Math.PI / 180;
const approvals = timing.REACH_TIMING_APPROVED_ENDPOINTS;
const registry = recipes.REACH_RECIPE_REVISIONS;

// ------------------------------------------------------------------------- A. Registry and channels
assert.equal(approvals.size, 0, 'production approved-endpoint registry is empty');
const catalogue = read(resolve(web, 'src/reach/ReachTimingCatalogue.json'));
const authored = Object.entries(catalogue.destinations).filter(([, row]) => row[2] > 0).map(([id]) => id);
assert.equal(authored.length, 139);
for (const id of authored) {
  assert.equal(recipes.selectRecipe(id, 'accepted').revision, 1, id + ' accepted channel is revision 1');
  assert.equal(recipes.selectRecipe(id).revision, 1, id + ' default channel is revision 1');
}
const r1 = registry.get('alpha-binary').get(1), r2 = registry.get('alpha-binary').get(2), r3 = registry.get('alpha-binary').get(3);
assert.ok(r1 && r2 && r3, 'alpha-binary revisions 1, 2 and 3 are executable');
assert.equal(r3.status, 'candidate');
assert.equal(r3.shots, recipes.ALPHA_BINARY_SHOTS_R1, 'revision 3 shares the frozen revision 1 shot table');
assert.equal(r3.demonstrationSeconds, r1.demonstrationSeconds);
assert.deepEqual(r2.observation, { kind: 'orbit', center: 'camera-target', axis: 'camera-up', degreesPerSecond: 0.06, rampSeconds: 12, maxDegrees: 24 },
  'revision 2 candidate unchanged');
assert.deepEqual(r3.observation, { kind: 'binary-tour', tour: 'alpha-binary-tour-r3' });
assert.ok(Object.isFrozen(alphaTour.ALPHA_BINARY_TOUR_R3), 'tour constants frozen');
assert.equal(recipes.selectRecipe('alpha-centauri-ab', 'candidate').revision, 2, 'Stage 03 candidate channel unchanged');
assert.equal(recipes.selectRecipe('alpha-centauri-ab', 'candidate-04a').revision, 3);
assert.equal(recipes.selectRecipe('comet-67p', 'candidate-04a').revision, 2, '67P keeps revision 2 (no revision 3)');
assert.equal(recipes.selectRecipe('sgra', 'candidate-04a').revision, 2);
assert.ok(registry.get('comet-67p').get(2), '67P revision 2 retained'); // Stage 04A-R adds comet-67p@3
assert.equal(registry.get('sagittarius-a').size, 2);
assert.equal(recipes.recipeRevision({ recipeId: 'alpha-binary', revision: 4 }), undefined, 'unknown revision');
report.registry = { revisions: [...registry.values()].reduce((n, m) => n + m.size, 0),
  candidates: [...registry.values()].flatMap(m => [...m.values()]).filter(d => d.status === 'candidate').map(recipes.recipeKey) };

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
const route0 = select(make(null, select, new timing.ReachExpeditionTiming('screensaver')).world);
const ids = route0.stops.map(s => s.id);
assert.equal(new Set(ids).size, 250, '250 unique destinations');
assert.equal(ids.indexOf('l-v14-herculesa'), 249, 'Hercules A is the last stop');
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
function toPhase(r, kinds) {
  for (let i = 0; i < 60; i++) {
    const { phase } = capture(r);
    if (kinds.includes(phase.kind)) return;
    step(r, Math.max(1e-3, phase.duration - phase.elapsed));
  }
  throw new Error('phase not reached: ' + kinds);
}
function config(budgets) {
  const base = JSON.parse(readFileSync(resolve(web, 'src/reach/ReachTimingDefaults.json'), 'utf8'));
  base.revision = 'stage04a-' + Object.values(budgets).join('-');
  for (const ruleSet of Object.values(base.ruleSets))
    for (const [id, seconds] of Object.entries(budgets)) (ruleSet.destinationOverrides ??= {})[id] = { observationSeconds: [seconds, seconds] };
  return JSON.stringify(base);
}
function timer(channel, budgets) {
  const t = new timing.ReachExpeditionTiming('screensaver', undefined, channel);
  if (budgets) t.replace(config(budgets));
  return t;
}
const world = r => {
  const a = r.world.get(`s${alphaModule.ALPHA_A_INDEX}-star`), b = r.world.get(`s${alphaModule.ALPHA_B_INDEX}-star`);
  return { a, b, bary: r.world.get(alphaModule.ALPHA_BARY_ID) };
};
function view(r) {
  const { a, b, bary } = world(r);
  const forward = new Vector3(0, 0, -1).applyQuaternion(r.camera.quaternion);
  const right = new Vector3(1, 0, 0).applyQuaternion(r.camera.quaternion);
  const to = body => body.position.clone().sub(r.camera.position);
  const off = body => to(body).angleTo(forward) / DEG;
  const side = body => Math.sign(to(body).dot(right));
  return { aOffAxisDeg: off(a), bOffAxisDeg: off(b), aSide: side(a), bSide: side(b),
    aRadiusDeg: Math.asin(Math.min(1, a.radius / to(a).length())) / DEG,
    bRadiusDeg: Math.asin(Math.min(1, b.radius / to(b).length())) / DEG,
    aDistanceRadiiA: to(a).length() / a.radius, separationKm: a.position.distanceTo(b.position),
    baryDistanceSeparations: to(bary).length() / a.position.distanceTo(b.position),
    radii: [a.radius, b.radius] };
}
const pose = r => ({ state: capture(r), position: r.camera.position.clone(), quaternion: r.camera.quaternion.clone() });
function same(x, y, tag, tolerance = 1e-6) {
  const scale = Math.max(1, x.position.length());
  assert.ok(x.position.distanceTo(y.position) <= scale * tolerance, tag + ' position ' + x.position.distanceTo(y.position) / scale);
  assert.ok(angle(x.quaternion, y.quaternion) < 1e-5, tag + ' orientation ' + angle(x.quaternion, y.quaternion));
  assert.ok(Math.abs(x.state.phase.elapsed - y.state.phase.elapsed) < 1e-6, tag + ' clock');
  assert.deepEqual(x.state.timing?.recipe, y.state.timing?.recipe, tag + ' recipe');
}

// ---------------------------------------------- B. Alpha tour: exact rig recovery (pure composition)
{
  const scene = { a: new Vector3(-1.6e9, 2e8, 3e7), b: new Vector3(1.9e9, -2.4e8, -4e7), barycenter: new Vector3(0, 0, 0), radiusA: 8.5e5 };
  let worst = 0;
  for (const duration of [60, 150, 302, 600, 1800]) {
    const plan = alphaTour.alphaTourPlan(duration);
    assert.ok(Math.abs(plan.at(-1).end - duration) < 1e-9, 'plan fills the dwell ' + duration);
    for (let i = 1; i < plan.length; i++) assert.ok(Math.abs(plan[i].start - plan[i - 1].end) < 1e-9, 'contiguous plan');
    for (const roll0 of [0, 0.7, -1.4, 1.5707963, 2.9]) for (const t of [0, 0.3, 7, 35.9, 0.37 * duration, 0.81 * duration, duration]) {
      const side = new Vector3(0.1, 0.9, -0.4).normalize();
      const u = scene.b.clone().sub(scene.a).normalize();
      side.addScaledVector(u, -side.dot(u)).normalize();
      const rig = { side, sign: roll0 > 2 ? -1 : 1, roll0: roll0 > 2 ? roll0 - Math.PI : roll0 };
      const p = new Vector3(), q = new Quaternion();
      alphaTour.alphaTourPose(scene, rig, t, duration, p, q);
      const back = alphaTour.recoverAlphaTourRig(scene, q, t, duration);
      const p2 = new Vector3(), q2 = new Quaternion();
      alphaTour.alphaTourPose(scene, back, t + 3, duration, p2, q2);
      const p3 = new Vector3(), q3 = new Quaternion();
      alphaTour.alphaTourPose(scene, rig, t + 3, duration, p3, q3);
      worst = Math.max(worst, p2.distanceTo(p3) / p3.length(), angle(q2, q3) / 360);
    }
  }
  assert.ok(worst < 1e-9, 'rig recovered exactly ' + worst);
  // Constant rig rate: dwell length never changes the speed of the turn.
  const rate = d => (alphaTour.alphaTourPsi(d / 2 + 1, d) - alphaTour.alphaTourPsi(d / 2 - 1, d)) / 2;
  for (const d of [150, 302, 600, 3512]) assert.ok(Math.abs(rate(d) - 0.2) < 1e-12, 'constant rig rate at ' + d);
  report.tourRecovery = { worstRelative: worst, rigDegreesPerSecond: 0.2,
    plans: Object.fromEntries([90, 150, 302, 420, 600, 1800, 3512].map(d => [d,
      alphaTour.alphaTourPlan(d).map(s => s.name + ':' + (s.end - s.start).toFixed(1))])) };
}

// ------------------------------------------- C. Alpha revision 3 through the real director, both directions
const dwell = {};
function runAlpha(direction, budget, channel = 'candidate-04a') {
  const key = recipes.recipeKey(recipes.selectRecipe('alpha-centauri-ab', channel));
  approvals.add(key);
  try {
    const timed = timer(channel, { 'alpha-centauri-ab': budget });
    const r = make(null, select, timed);
    r.director.startAstronomicalApproach('alpha-centauri-ab', direction);
    toPhase(r, ['binary']);
    // The nine revision 1 shots, then the join.
    for (let i = 0; i < 400 && capture(r).phase.kind === 'binary'; i++) {
      const p = capture(r).phase;
      if (p.shot !== 'final-overview') { advance(r, Math.max(1e-3, p.duration - p.elapsed)); continue; }
      if (p.duration - p.elapsed > 1e-3) { advance(r, p.duration - p.elapsed - 1e-3, 30); continue; }
      break;
    }
    const final = pose(r);
    const hud = { demonstration: r.director.hudPresentation, countdown: r.director.countdown };
    advance(r, 1e-3 + 1e-6, 1);
    const entry = pose(r);
    assert.equal(entry.state.phase.kind, 'dwell', key + ' enters dwell');
    assert.equal(entry.state.phase.completedDemonstration, 88);
    const duration = entry.state.phase.duration;
    assert.ok(Math.abs(duration - (budget - 88)) < 1e-9, 'dwell = budget - demonstration');
    const join = { positionRel: entry.position.distanceTo(final.position) / view(r).separationKm, orientationDeg: angle(entry.quaternion, final.quaternion) };
    assert.ok(join.positionRel < 1e-6 && join.orientationDeg < 1e-3, key + ' join ' + JSON.stringify(join));
    // Walk the whole dwell; record the view, the camera turn rate and restores at representative times.
    const plan = alphaTour.alphaTourPlan(duration);
    const restoreAt = new Set([0.05, 0.3, 0.5, 0.75, 0.97].map(f => Math.round(f * duration * 4) / 4));
    for (const s of plan) restoreAt.add(Math.round((s.start + s.end) / 2 * 4) / 4);
    const samples = [], restores = [];
    let clock = entry.state.phase.elapsed, maxRate = 0, maxRatio = 0, last = pose(r), lastRate = null;
    const hudDwell = r.director.hudPresentation;
    const views = {};
    while (clock < duration - 0.3) {
      const dt = 0.25;
      advance(r, dt, 0.25);
      clock += dt;
      const now = pose(r);
      const rate = angle(last.quaternion, now.quaternion) / dt;
      if (lastRate !== null && Math.max(rate, lastRate) > 0.5) maxRatio = Math.max(maxRatio, Math.abs(rate - lastRate));
      maxRate = Math.max(maxRate, rate);
      lastRate = rate;
      last = now;
      const segment = r.director.observationSegment;
      const current = plan.find(p => clock >= p.start && clock < p.end);
      if (current && !views[segment] && clock >= (current.start + current.end) / 2) views[segment] = { t: clock, ...view(r) };
      if (Math.abs(clock % 10) < 1e-9) samples.push({ t: clock, segment, cameraRateDegPerS: rate, ...view(r) });
      if (restoreAt.has(Math.round(clock * 4) / 4)) {
        const parsed = parse(capture(r), r);
        assert.ok(parsed, 'dwell checkpoint parses at ' + clock);
        const restored = make(parsed, select, timer(channel, { 'alpha-centauri-ab': budget }));
        same(pose(r), pose(restored), key + ' restored at ' + clock);
        const twin = make(parse(capture(r), r), select, timer(channel, { 'alpha-centauri-ab': budget }));
        // Continue inside the dwell only (crossing into departure is a separate join check below).
        const follow = Math.min(5, duration - clock - 0.5);
        advance(twin, follow, 0.25);
        const shadow = make(parse(capture(r), r), select, timer(channel, { 'alpha-centauri-ab': budget }));
        advance(shadow, follow / 2, 0.05); advance(shadow, follow / 2, 0.5);
        same(pose(twin), pose(shadow), key + ' restored continuation independent of step size at ' + clock, 1e-9);
        restores.push({ t: clock, segment });
      }
    }
    advance(r, duration - clock - 0.2, 0.05);
    const late = pose(r);
    advance(r, 0.2 - 1e-6, 0.05);
    const end = pose(r);
    const endRate = angle(late.quaternion, end.quaternion) / 0.2;
    advance(r, 2e-6 + 0.05, 0.05);
    const departing = pose(r);
    assert.equal(departing.state.phase.kind, 'departure', key + ' departs after dwell');
    const departureJoin = { orientationDeg: angle(end.quaternion, departing.quaternion),
      positionRel: end.position.distanceTo(departing.position) / view(r).separationKm };
    assert.ok(endRate < 0.02, key + ' ends at rest ' + endRate);
    assert.ok(departureJoin.orientationDeg < 0.05 && departureJoin.positionRel < 1e-3, 'departure join ' + JSON.stringify(departureJoin));
    const hudDeparture = { presentation: r.director.hudPresentation, countdown: r.director.countdown };
    return { key, direction, budget, dwell: duration, plan: plan.map(s => [s.name, +(s.end - s.start).toFixed(2)]), join,
      maxCameraRateDegPerS: maxRate, maxRateStepDegPerS: maxRatio, endRateDegPerS: endRate, departureJoin,
      restores: restores.length, views, samples, hud: { ...hud, dwell: hudDwell, departure: hudDeparture } };
  } finally { approvals.delete(key); }
}
for (const direction of ['outbound', 'inbound']) for (const budget of [178, 360, 554, 1800]) {
  const result = runAlpha(direction, budget);
  const at = name => result.views[name];
  if (at('alpha-a')) {
    // A is the subject, B is its visible companion, both at true size and distance.
    assert.ok(at('alpha-a').aOffAxisDeg < 0.5, 'A centred ' + at('alpha-a').aOffAxisDeg);
    assert.ok(Math.abs(at('alpha-a').aDistanceRadiiA - 8) < 1e-6, 'A at 8 radii');
    assert.ok(Math.abs(at('alpha-a').bOffAxisDeg - 26) < 0.6, 'B companion at 26 deg ' + at('alpha-a').bOffAxisDeg);
  }
  if (at('alpha-b')) {
    assert.ok(at('alpha-b').bOffAxisDeg < 0.5, 'B centred');
    assert.ok(Math.abs(at('alpha-b').aOffAxisDeg - 26) < 0.6, 'A companion at 26 deg ' + at('alpha-b').aOffAxisDeg);
    assert.ok(at('alpha-b').bRadiusDeg < at('alpha-a').aRadiusDeg, 'B appears smaller at the same distance (true radii)');
    assert.equal(at('alpha-b').aSide, -at('alpha-a').bSide, 'companions on opposite sides; the card takes the other side');
  }
  assert.equal(result.hud.demonstration.until, 'SEQUENCE-END', 'approved demonstration counts to the sequence end');
  assert.equal(result.hud.dwell.activity, 'OBSERVING');
  assert.equal(result.hud.dwell.until, 'DEPARTURE');
  assert.equal(result.hud.departure.presentation.activity, null, 'departure keeps the accepted wording');
  assert.equal(result.hud.departure.countdown.phase, 'CRUISE');
  dwell[direction + '|' + budget] = result;
}
// The same scientific geometry in every revision: radii and separation are read from the system, never set.
{
  const g = Object.values(dwell).map(d => Object.values(d.views)[0]);
  for (const v of g) assert.deepEqual(v.radii, g[0].radii, 'stellar radii unchanged');
}
report.alphaR3 = dwell;

// -------------------------------- D. Revision 2 still restores as revision 2; revision 1 stays sequence-only
{
  const key = 'alpha-binary@2';
  approvals.add(key);
  try {
    const r = make(null, select, timer('candidate', { 'alpha-centauri-ab': 360 }));
    r.director.startAstronomicalApproach('alpha-centauri-ab', 'outbound');
    toPhase(r, ['dwell']);
    advance(r, 100, 1);
    const saved = capture(r);
    assert.equal(saved.timing.recipe.revision, 2);
    const restored = make(parse(saved, r), select, timer('candidate-04a', { 'alpha-centauri-ab': 360 }));
    assert.equal(capture(restored).timing.recipe.revision, 2, 'revision 2 restores as itself under the 04A channel');
    advance(r, 20, 1); advance(restored, 20, 1);
    same(pose(r), pose(restored), 'revision 2 continues as revision 2');
    assert.equal(restored.director.observationSegment, null, 'revision 2 runs no tour');
  } finally { approvals.delete(key); }
  const r = make(null, select, timer('accepted'));
  r.director.startAstronomicalApproach('alpha-centauri-ab', 'inbound');
  toPhase(r, ['binary']);
  advance(r, 88.5, 2);
  assert.equal(capture(r).phase.kind, 'departure', 'accepted channel: revision 1 departs after the sequence');
  // A forged revision 3 checkpoint without an approval cannot dwell.
  approvals.add('alpha-binary@3');
  let forged;
  try {
    const a = make(null, select, timer('candidate-04a', { 'alpha-centauri-ab': 360 }));
    a.director.startAstronomicalApproach('alpha-centauri-ab', 'outbound');
    toPhase(a, ['dwell']);
    forged = { state: capture(a), a };
  } finally { approvals.delete('alpha-binary@3'); }
  assert.equal(parse(forged.state, forged.a), null, 'unapproved dwell checkpoint is rejected');
  const unknown = structuredClone(forged.state);
  unknown.timing.recipe.revision = 4;
  approvals.add('alpha-binary@3');
  try { assert.equal(parse(unknown, forged.a), null, 'unknown revision fails closed'); }
  finally { approvals.delete('alpha-binary@3'); }
}

// ------------------------------------------------------------------------------------------ E. HUD
{
  const text = countdownOverlay.reachCountdownText;
  const none = { activity: null, subjectId: 'x', until: null };
  // Ordinary stops and phases: byte-identical to the accepted wording.
  assert.equal(text('DEPART', 'SIRIUS', 125, false, none), 'DEPART: SIRIUS 02:05');
  assert.equal(text('NEXT', 'SIRIUS', 600, false, none), 'NEXT: SIRIUS 10:00');
  assert.equal(text('CRUISE', 'SIRIUS', 8, false, none), 'CRUISE: SIRIUS 00:08');
  assert.equal(text('DEPART', 'HERCULES A', 12, true, none), 'OBSERVE: HERCULES A 00:12');
  assert.equal(text('DEPART', 'HERCULES A', 0, true, none), 'ARRIVED: HERCULES A');
  assert.equal(text('DEPART', 'COMET 67P', 312, false, { activity: 'OBSERVING', subjectId: 'comet-67p', until: 'DEPARTURE' }),
    'OBSERVING: COMET 67P · DEPARTS IN 05:12');
  assert.equal(text('DEPART', 'COMET 67P', 31, false, { activity: 'OBSERVING', subjectId: 'comet-67p', until: 'SEQUENCE-END' }),
    'OBSERVING: COMET 67P · SEQUENCE ENDS IN 00:31');
  // Real director, production-shaped (accepted channel, no approval): every phase of an authored visit
  // and an ordinary encounter, with the countdown enum and values exactly as the accepted director computes them.
  const phases = (id, direction, channel = 'accepted') => {
    const r = make(null, select, timer(channel));
    r.director.startAstronomicalApproach(id, direction);
    const seen = [];
    for (let guard = 0; guard < 400 && seen.filter(s => s.kind === 'cruise').length < 2; guard++) {
      const s = capture(r);
      const c = r.director.countdown;
      const p = r.director.hudPresentation;
      if (!seen.length || seen.at(-1).kind !== s.phase.kind || seen.at(-1).id !== s.destinationId) {
        // Countdown semantics: DEPART while at the destination, CRUISE in departure, NEXT in cruise.
        const expected = s.phase.kind === 'departure' ? 'CRUISE' : s.phase.kind === 'cruise' ? 'NEXT' : 'DEPART';
        assert.equal(c.phase, expected, id + ' ' + s.phase.kind + ' countdown phase');
        if (s.phase.kind !== 'binary') assert.ok(Math.abs(c.secondsLeft - (s.phase.duration - s.phase.elapsed)) < 1e-9, 'countdown value');
        seen.push({ kind: s.phase.kind, id: s.destinationId, countdown: c.phase, activity: p.activity, until: p.until,
          text: text(c.phase, r.director.countdownLabel.toUpperCase(), c.secondsLeft, r.director.terminalObservation, p) });
      }
      step(r, Math.min(20, Math.max(1e-3, s.phase.duration - s.phase.elapsed)));
    }
    return seen;
  };
  const authoredVisit = phases('comet-67p', 'outbound');
  const ordinaryId = route0.stops.find(s => !recipes.recipeIdFor(s.id) && s.profile !== 'moon'
    && route0.stops.indexOf(s) > 5 && route0.stops.indexOf(s) < 240)?.id;
  const ordinaryVisit = phases(ordinaryId, 'outbound');
  const atStop = list => list.filter(s => ['demonstration', 'dwell', 'observe', 'binary'].includes(s.kind));
  assert.ok(atStop(authoredVisit).every(s => s.activity === 'OBSERVING' && s.until === 'DEPARTURE'), '67P reads OBSERVING / DEPARTS');
  assert.ok(atStop(ordinaryVisit).length && atStop(ordinaryVisit).every(s => s.activity === null && s.text.startsWith('DEPART: ')),
    'ordinary encounter keeps the accepted wording');
  assert.ok([...authoredVisit, ...ordinaryVisit].filter(s => s.kind === 'departure' || s.kind === 'cruise').every(s => s.activity === null),
    'departure and cruise keep the accepted wording');
  report.hud = { authoredVisit, ordinaryId, ordinaryVisit };
}

// --------------------------------------------------------------------------- F. Observation readiness
{
  const { observationResources, observationMilestones } = observationReadiness;
  const has = records => (subject, milestone) => !!records[subject]?.includes(milestone);
  const comet = observationResources({ kind: 'spatial', destinationId: 'comet-67p', irregularShape: 'comet67p' });
  const cases = {
    // Cold restore inside the dwell: framed immediately, nucleus worker still building.
    'cold restore, mesh absent': [{ 'irregular:comet67p': ['requested'] }, true],
    'cpu ready, program pending': [{ 'irregular:comet67p': ['requested', 'cpu-ready'] }, true],
    'ready, not attached': [{ 'irregular:comet67p': ['requested', 'cpu-ready', 'program-ready'] }, true],
    'attached, not yet lit': [{ 'irregular:comet67p': ['requested', 'cpu-ready', 'program-ready', 'attached', 'first-submit'] }, true],
    'attached and visible': [{ 'irregular:comet67p': ['requested', 'cpu-ready', 'program-ready', 'attached', 'first-submit', 'first-visible'] }, true],
    'visible resource, not framed': [{ 'irregular:comet67p': ['requested', 'cpu-ready', 'program-ready', 'attached', 'first-visible'] }, false],
    'no worker request at all': [{}, true],
  };
  const out = {};
  for (const [name, [records, framed]] of Object.entries(cases)) out[name] = observationMilestones(comet, has(records), framed, 0.2).reached;
  assert.ok(!out['cold restore, mesh absent'].includes('resource-ready') && out['cold restore, mesh absent'].includes('framed'),
    'framed, but no resource-ready while the nucleus mesh is unavailable');
  assert.ok(!out['cpu ready, program pending'].includes('resource-ready'));
  assert.ok(out['ready, not attached'].includes('resource-ready') && !out['ready, not attached'].includes('resource-attached'));
  assert.ok(out['attached, not yet lit'].includes('resource-attached') && !out['attached, not yet lit'].includes('visible'));
  assert.ok(out['attached and visible'].includes('visible'));
  assert.ok(!out['visible resource, not framed'].includes('visible'), 'visible requires framing as well');
  assert.ok(!out['no worker request at all'].includes('resource-requested'));
  assert.deepEqual(observationMilestones(comet, has({}), false, 0.5).reached, ['eligible', 'midpoint'], 'midpoint is elapsed time only');
  const sgr = observationResources({ kind: 'sagittarius', destinationId: 'sgra' });
  assert.ok(!observationMilestones(sgr, has({ 'lensing:sgra': ['requested', 'first-submit', 'first-visible'] }), true, 0).reached.includes('resource-ready'),
    'Sgr A* needs the shared lensing program');
  assert.ok(observationMilestones(sgr, has({ 'lensing-program': ['requested', 'program-ready'],
    'lensing:sgra': ['requested', 'first-submit', 'first-visible'] }), true, 0).reached.includes('visible'));
  const alpha = observationResources({ kind: 'alpha-binary', destinationId: 'alpha-centauri-ab' });
  const alphaOut = observationMilestones(alpha, has({ 'startup-programs': ['requested', 'program-ready'] }), true, 0);
  assert.ok(alphaOut.reached.includes('resource-ready') && alphaOut.unestablished.includes('visible')
    && alphaOut.unestablished.includes('resource-attached'), 'Alpha: visibility not claimed without a renderer subject');
  report.readiness = { comet: out, alphaUnestablished: alphaOut.unestablished };
}

assert.equal(approvals.size, 0, 'production approved-endpoint registry is empty at exit');
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(report, null, 1));
console.log(JSON.stringify({ ok: true, revisions: report.registry.revisions, candidates: report.registry.candidates,
  alphaRuns: Object.keys(report.alphaR3).length,
  restores: Object.values(report.alphaR3).reduce((n, r) => n + r.restores, 0),
  maxCameraRate: Math.max(...Object.values(report.alphaR3).map(r => r.maxCameraRateDegPerS)),
  ordinary: report.hud.ordinaryId }, null, 1));
