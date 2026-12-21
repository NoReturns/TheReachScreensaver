// Remediation 04 Stage 04A-R: incoming recipe pinning, 67P revision 3 (constant nominal rate with a held
// departure angle) and the checkpoint contract extensions behind them.
// Usage: node DeveloperTools/test-reach-stage04a-r.mjs [out.json]
// Deterministic and logical: the real director, resolver and checkpoint parser on the isolated D-H timing
// route; no browser, no real-time playback. Synthetic approvals and synthetic revisions are added inside this
// process only and removed afterwards; the production approved-endpoint registry stays empty and no
// historical definition is modified.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { directorFixture, host, read, web } from './reach-timing-fixture.mjs';

const outPath = resolve(process.argv[2] || resolve(host, 'artifacts/v17-remediation04-stage04a-r/stage04a-r-report.json'));
const { make, step, hasTarget, modules } = await directorFixture();
const { pilot, solar, kernel, journey, timing, recipes, director: directorModule } = modules;
const v17s3 = modules.landmarksReachV17Stage3;
const { Vector3, Quaternion, Matrix4 } = await import(pathToFileURL(resolve(web, 'node_modules/three/build/three.module.js')));
const report = {};
const DEG = Math.PI / 180;
const approvals = timing.REACH_TIMING_APPROVED_ENDPOINTS;
const registry = recipes.REACH_RECIPE_REVISIONS;
const snapshot = () => JSON.stringify([...registry].map(([id, m]) => [id, [...m.keys()]]));
const registryBefore = snapshot();

// ---------------------------------------------------------------------------------- A. Registry
assert.equal(approvals.size, 0, 'production approved-endpoint registry is empty');
const r67 = [1, 2, 3].map(n => registry.get('comet-67p').get(n));
assert.ok(r67.every(Boolean), 'comet-67p revisions 1, 2 and 3 are executable');
assert.deepEqual(r67[1].observation, { kind: 'body-turn', degreesPerSecond: 2.2715, rampSeconds: 7.28 }, 'revision 2 unchanged');
assert.deepEqual(r67[2].observation, { kind: 'body-spin', degreesPerSecond: 2.2715, rampSeconds: 7.28 });
assert.equal(r67[2].status, 'candidate');
assert.equal(r67[2].encounterId, r67[0].encounterId, 'same demonstration encounter');
assert.equal(r67[2].demonstrationSeconds, r67[0].demonstrationSeconds);
assert.equal(r67[2].camera, undefined, 'revision 3 runs the accepted pose code (same camera framing)');
assert.equal(recipes.selectRecipe('comet-67p').revision, 1, 'default channel stays revision 1');
assert.equal(recipes.selectRecipe('comet-67p', 'candidate-04a').revision, 2, 'Stage 04A channel unchanged');
assert.equal(recipes.selectRecipe('comet-67p', 'candidate-04a-r').revision, 3);
assert.equal(recipes.selectRecipe('alpha-centauri-ab', 'candidate-04a-r').revision, 3);
assert.equal(recipes.selectRecipe('sgra', 'candidate-04a-r').revision, 2);

// ------------------------------------------------- B. body-spin profile: constant nominal rate, no rounding
{
  const o = r67[2].observation, rows = [];
  for (const duration of [0.5, 4, 8, 14.56, 60, 308, 1748, 3548]) {
    const at = t => recipes.observationDegrees(o, t, duration);
    const h = Math.min(1e-3, duration / 1000);
    let peak = 0;
    for (let t = h; t < duration - h; t += Math.max(h, duration / 4000)) peak = Math.max(peak, (at(t + h) - at(t - h)) / (2 * h));
    const ramp = Math.min(o.rampSeconds, duration / 2);
    const total = at(duration);
    assert.ok(Math.abs(total - o.degreesPerSecond * (duration - ramp)) < 1e-9, 'total = nominal rate x (dwell - ramp), unrounded');
    assert.ok(peak <= o.degreesPerSecond * (1 + 1e-6), 'never faster than nominal ' + peak);
    assert.ok(total > 0, 'short dwells still turn');
    assert.ok(Math.abs(at(h) / h) < 2e-2 * o.degreesPerSecond + 1e-9 && Math.abs((total - at(duration - h)) / h) < 2e-2 * o.degreesPerSecond + 1e-9,
      'rests at both ends ' + duration);
    if (duration > 2 * o.rampSeconds + 1)
      assert.ok(Math.abs((at(duration / 2 + h) - at(duration / 2 - h)) / (2 * h) - o.degreesPerSecond) < 1e-6, 'held at the nominal rate');
    // Revision 2 for comparison: whole turns rescale the held rate (or stop it).
    const r2 = recipes.observationDegrees(r67[1].observation, duration, duration);
    rows.push({ dwell: duration, r3TotalDeg: total, r3PeakDegPerS: peak,
      r2TotalDeg: r2, r2HeldRateDegPerS: duration - ramp > 0 ? r2 / (duration - ramp) : 0 });
  }
  report.bodySpinProfile = rows;
}

// ------------------------------------------------------------------------------------ Route helpers
const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
    new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const wall = Date.parse('2026-12-03T12:00:00Z');
// comet-67p@3 is a local:v17-1 approved endpoint only; the historical timing-route id rejects its dwell hold.
const select = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id: 'local:v17-1' });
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
  base.revision = 'stage04a-r-' + Object.values(budgets).join('-');
  for (const ruleSet of Object.values(base.ruleSets))
    for (const [id, seconds] of Object.entries(budgets)) (ruleSet.destinationOverrides ??= {})[id] = { observationSeconds: [seconds, seconds] };
  return JSON.stringify(base);
}
/**
 * A timing instance on `channel`. `choices` (mutable, recipeId -> revision) is a synthetic development
 * channel layered on top: it changes only which revision a NEW visit selects, exactly as a channel does.
 */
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
const relativePose = (r, id) => {
  const target = r.world.get(id);
  return { offset: target ? r.camera.position.clone().sub(target.position) : r.camera.position.clone(),
    quaternion: r.camera.quaternion.clone() };
};
const poseDelta = (a, b) => ({ positionRel: a.offset.distanceTo(b.offset) / Math.max(1, a.offset.length()), orientationDeg: angle(a.quaternion, b.quaternion) });

// ---------------------------------------------- C. Cruise recipe pinning (synthetic opening poses)
// Synthetic revisions 901 of three adjacent spatial recipes, each with its own executable camera whose
// progress-0 pose is deliberately unlike revision 1's. The historical camera code is not touched.
const SUBJECT = 'l-v13-boomerang', NEIGHBOURS = { outbound: 'l-v16-sn1006', inbound: 'l-v17-llpegasi' };
const SYNTHETIC = 901;
const synthetic = [SUBJECT, ...Object.values(NEIGHBOURS)].map(id => {
  const first = registry.get(id).get(1);
  assert.equal(first.kind, 'spatial');
  const camera = Object.freeze({ id: 'synthetic-04a-r-' + id, pose: input => {
    // A fixed vantage on another side of the subject, turning slowly with progress.
    const offset = new Vector3(1, 0.6, -0.4).normalize().applyAxisAngle(new Vector3(0, 1, 0), 0.4 * input.progress)
      .multiplyScalar(input.radius * 4);
    const up = new Vector3(0, 1, 0);
    return { offset, up, orientation: new Matrix4().lookAt(offset, new Vector3(), up) };
  } });
  const def = Object.freeze({ ...first, revision: SYNTHETIC, status: 'candidate', camera,
    provenance: 'SYNTHETIC Stage 04A-R pinning regression; never registered outside this test process.' });
  registry.get(id).set(SYNTHETIC, def);
  return def;
});
const pinOf = state => state.timing?.recipe ?? null;
const pin = { outbound: {}, inbound: {} };
try {
  for (const direction of ['outbound', 'inbound']) {
    const source = direction === 'outbound' ? NEIGHBOURS.inbound : NEIGHBOURS.outbound;
    const run = choices => {
      const r = make(null, select, timer('accepted', undefined, choices));
      r.director.startAstronomicalApproach(SUBJECT, direction);
      return r;
    };
    const arrive = r => { toPhase(r, ['demonstration']); return { pose: relativePose(r, SUBJECT), state: capture(r) }; };
    // C1/C2: a cruise pinned to revision 1, and one pinned to the synthetic revision.
    const one = run({}), alt = run({ [SUBJECT]: SYNTHETIC });
    const depOne = capture(one), depAlt = capture(alt);
    assert.equal(depOne.phase.kind, 'departure');
    assert.deepEqual(pinOf(depOne), { recipeId: SUBJECT, revision: 1 }, 'departure pins revision 1');
    assert.deepEqual(pinOf(depAlt), { recipeId: SUBJECT, revision: SYNTHETIC }, 'departure pins the alternative');
    toPhase(one, ['cruise']); toPhase(alt, ['cruise']);
    assert.deepEqual(pinOf(capture(one)), { recipeId: SUBJECT, revision: 1 }, 'cruise keeps the pin');
    const a1 = arrive(one), a2 = arrive(alt);
    assert.deepEqual(pinOf(a1.state), { recipeId: SUBJECT, revision: 1 }, 'arrives with revision 1');
    assert.deepEqual(pinOf(a2.state), { recipeId: SUBJECT, revision: SYNTHETIC }, 'arrives with the alternative');
    const opening = poseDelta(a1.pose, a2.pose);
    assert.ok(opening.orientationDeg > 10, 'the two revisions open differently ' + JSON.stringify(opening));
    // Each arrival equals its own revision's progress-0 pose: the synthetic one is known in closed form.
    // The synthetic camera's orientation is frame independent; the arrival must open exactly on it.
    const expected = new Quaternion().setFromRotationMatrix(synthetic[0].camera.pose({ radius: 1, progress: 0 }).orientation);
    assert.ok(angle(a2.pose.quaternion, expected) < 1e-6, 'alternative arrives at its own opening pose ' + angle(a2.pose.quaternion, expected));
    // C3: reloading a pinned cruise under a channel that now selects the other revision changes nothing.
    const reload = (pinned, otherChoices, tag) => {
      const r = run(pinned);
      toPhase(r, ['cruise']);
      advance(r, capture(r).phase.duration * 0.6, 1e9);
      const saved = capture(r);
      const parsed = parse(saved, r);
      assert.ok(parsed, tag + ' pinned cruise parses');
      const restored = make(parsed, select, timer('accepted', undefined, otherChoices));
      assert.deepEqual(pinOf(capture(restored)), pinOf(saved), tag + ' restore keeps the pin');
      advance(r, 1, 1); advance(restored, 1, 1);
      const mid = poseDelta(relativePose(r, SUBJECT), relativePose(restored, SUBJECT));
      assert.ok(mid.positionRel < 1e-9 && mid.orientationDeg < 1e-6, tag + ' cruise continues identically ' + JSON.stringify(mid));
      return { saved, ...arrive(restored) };
    };
    const reloadOne = reload({}, { [SUBJECT]: SYNTHETIC }, direction + ' revision 1');
    const reloadAlt = reload({ [SUBJECT]: SYNTHETIC }, {}, direction + ' alternative');
    assert.deepEqual(pinOf(reloadOne.state), { recipeId: SUBJECT, revision: 1 });
    assert.deepEqual(pinOf(reloadAlt.state), { recipeId: SUBJECT, revision: SYNTHETIC });
    for (const [x, y, tag] of [[reloadOne, a1, 'revision 1'], [reloadAlt, a2, 'alternative']]) {
      const d = poseDelta(x.pose, y.pose);
      assert.ok(d.positionRel < 1e-9 && d.orientationDeg < 1e-6, direction + ' reloaded ' + tag + ' arrives identically ' + JSON.stringify(d));
    }
    // C4: changing the channel during the active leg affects the next visit, not the pinned one.
    const choices = {};
    const live = run(choices);
    toPhase(live, ['cruise']);
    advance(live, capture(live).phase.duration * 0.5, 1e9);
    choices[SUBJECT] = SYNTHETIC; choices[NEIGHBOURS[direction]] = SYNTHETIC;
    const liveArrival = arrive(live);
    assert.deepEqual(pinOf(liveArrival.state), { recipeId: SUBJECT, revision: 1 }, 'active pinned visit unaffected by the channel change');
    const d = poseDelta(liveArrival.pose, a1.pose);
    assert.ok(d.positionRel < 1e-9 && d.orientationDeg < 1e-6, 'and opens exactly as revision 1');
    toPhase(live, ['departure']);
    assert.deepEqual(pinOf(capture(live)), { recipeId: NEIGHBOURS[direction], revision: SYNTHETIC }, 'the next visit takes the new channel');
    // C5: legacy unpinned cruise (no recipe recorded) selects at arrival on the current channel (historical).
    const legacy = structuredClone(reloadOne.saved);
    delete legacy.timing.recipe;
    const legacyParsed = parse(legacy, one);
    assert.ok(legacyParsed, 'legacy unpinned cruise parses');
    const legacyAlt = make(legacyParsed, select, timer('accepted', undefined, { [SUBJECT]: SYNTHETIC }));
    assert.equal(pinOf(capture(legacyAlt)), null, 'no recipe provenance is fabricated for a legacy leg');
    assert.equal(arrive(legacyAlt).state.timing.recipe.revision, SYNTHETIC, 'legacy leg selects at arrival');
    const legacyOne = make(legacyParsed, select, timer('accepted'));
    const legacyArrival = arrive(legacyOne);
    assert.equal(legacyArrival.state.timing.recipe.revision, 1);
    const ld = poseDelta(legacyArrival.pose, a1.pose);
    assert.ok(ld.positionRel < 1e-9 && ld.orientationDeg < 1e-6, 'legacy accepted-channel arrival is the historical one');
    // C6: invalid and mismatched references fail closed through the parser.
    const forged = (mutate, phase = reloadOne.saved) => { const s = structuredClone(phase); mutate(s); return parse(s, one); };
    const bad = {
      otherDestination: forged(s => { s.timing.recipe = { recipeId: NEIGHBOURS.outbound, revision: 1 }; }),
      unknownRevision: forged(s => { s.timing.recipe.revision = 77; }),
      stringRevision: forged(s => { s.timing.recipe.revision = '1'; }),
      extraField: forged(s => { s.timing.recipe.note = 'x'; }),
      notRecord: forged(s => { s.timing.recipe = 'l-v13-boomerang@1'; }),
      departureNamesSource: forged(s => { s.timing.recipe = { recipeId: source, revision: 1 }; }, depOne),
      departureUnknown: forged(s => { s.timing.recipe.revision = 4; }, depOne),
    };
    for (const [k, v] of Object.entries(bad)) assert.equal(v, null, direction + ' ' + k + ' rejected');
    assert.ok(parse(depOne, one) && parse(depAlt, alt), 'valid pinned departures parse');
    // C7: a pinned revision that is no longer executable fails closed (parser and director).
    const pinnedAlt = reloadAlt.saved;
    const parsedAlt = parse(pinnedAlt, alt);
    registry.get(SUBJECT).delete(SYNTHETIC);
    try {
      assert.equal(parse(pinnedAlt, alt), null, 'unavailable pinned revision rejected');
      assert.throws(() => make(parsedAlt, select, timer('accepted')), /Unavailable recipe revision/, 'director refuses an unavailable pin');
    } finally { registry.get(SUBJECT).set(SYNTHETIC, synthetic[0]); }
    pin[direction] = { openingDifference: opening, rejected: Object.keys(bad), departurePin: pinOf(depOne),
      futureVisitPin: { recipeId: NEIGHBOURS[direction], revision: SYNTHETIC } };
  }
} finally {
  for (const def of synthetic) registry.get(def.recipeId).delete(SYNTHETIC);
}
assert.equal(snapshot(), registryBefore, 'registry restored: no synthetic revision remains');
report.pinning = pin;

// A pin on a non-authored target, and a cruise to an unauthored stop, carry no recipe.
{
  const r = make(null, select, timer('accepted'));
  r.director.startAstronomicalApproach('comet-67p', 'outbound');
  toPhase(r, ['demonstration']);
  toPhase(r, ['departure']);
  const dep = capture(r);
  assert.equal(dep.phase.nextId, 'saturn');
  assert.equal(pinOf(dep), null, 'no pin toward an unauthored stop');
  const forged = structuredClone(dep);
  forged.timing.recipe = { recipeId: 'comet-67p', revision: 1 };
  assert.equal(parse(forged, r), null, 'a pin on an unauthored target is rejected');
}

// --------------------------------------- D. 67P revision 3: observation, departure and early cruise
const sun = new Vector3();
const asFrame = t => !t ? {} : t.bodyId === undefined ? { observationTurn: t.degrees } : { observationTurn: t.degrees, observationTurnBodyId: t.bodyId };
function bodyQ(r, follower = false, none = false) {
  const body = r.world.get('comet-67p');
  if (!body) return null;
  const own = none ? null : r.director.bodyPresentationTurn;
  const frame = asFrame(own);
  const turn = follower ? (frame.observationTurn ? { degrees: frame.observationTurn, bodyId: frame.observationTurnBodyId } : null) : own;
  const q = new Quaternion();
  v17s3.turnReachV17Body('comet-67p', r.director.cameraTargetId, r.director.encounterProgress ?? 0,
    sun.copy(body.position).sub(r.world.star.position), q, turn?.degrees ?? 0, turn?.bodyId);
  return q;
}
// The presentation turn actually applied: the body's orientation against the same frame without any turn.
// (The demonstration's sunlit reference frame itself drifts a little as the comet moves; that is unchanged.)
const appliedTurn = r => angle(bodyQ(r, false, true), bodyQ(r));
const comet = {};
const R3 = 'comet-67p@3';
for (const direction of ['outbound', 'inbound']) for (const budget of [60, 360, 1800]) {
  approvals.add(R3);
  try {
    const t = () => timer('candidate-04a-r', { 'comet-67p': budget });
    const r = make(null, select, t());
    r.director.startAstronomicalApproach('comet-67p', direction);
    toPhase(r, ['demonstration']);
    assert.equal(capture(r).timing.recipe.revision, 3);
    // Demonstration end -> dwell join.
    const demo = capture(r).phase;
    advance(r, demo.duration - demo.elapsed - 0.25, 1);
    const qDemoLate = bodyQ(r);
    advance(r, 0.25 - 1e-4, 0.05);
    const qDemoEnd = bodyQ(r);
    advance(r, 2e-4, 1);
    const entry = capture(r);
    assert.equal(entry.phase.kind, 'dwell');
    const dwell = entry.phase.duration;
    assert.ok(Math.abs(dwell - (budget - 52)) < 1e-9);
    const qEntry = bodyQ(r);
    const demoJoinDeg = angle(qDemoEnd, qEntry);
    assert.ok(demoJoinDeg < 1e-3, 'demonstration-to-observation body join ' + demoJoinDeg);
    // Walk the dwell; measure the body's own turn rate and restore at representative times.
    const restores = [];
    const restoreAt = [0.1, 0.5, 0.9].map(f => f * dwell);
    let clock = entry.phase.elapsed, last = qEntry, maxRate = 0, plateau = [];
    const step_ = Math.min(0.25, dwell / 40);
    while (clock < dwell - 2 * step_) {
      advance(r, step_, step_);
      clock += step_;
      const q = bodyQ(r);
      const rate = angle(last, q) / step_;
      maxRate = Math.max(maxRate, rate);
      if (clock > r67[2].observation.rampSeconds + 1 && clock < dwell - r67[2].observation.rampSeconds - 1) plateau.push(rate);
      last = q;
      assert.ok(angle(q, bodyQ(r, true)) < 1e-9, 'follower agrees during the dwell');
      if (restoreAt.length && clock >= restoreAt[0]) {
        restoreAt.shift();
        const restored = make(parse(capture(r), r), select, t());
        assert.ok(angle(q, bodyQ(restored)) < 1e-6, 'mid-observation restore keeps the body angle');
        advance(r, 1, 1); advance(restored, 1, 1); clock += 1;
        assert.ok(angle(bodyQ(r), bodyQ(restored)) < 1e-6, 'and continues identically');
        last = bodyQ(r);
        restores.push(Math.round(clock));
      }
    }
    assert.ok(maxRate <= 2.2715 * (1 + 1e-3), 'never faster than nominal ' + maxRate);
    if (plateau.length) assert.ok(plateau.every(v => Math.abs(v - 2.2715) < 2e-3), 'held at the nominal rate');
    // Observation end -> departure: the final angle is held.
    toPhase(r, ['departure']);
    const dep = capture(r);
    const final = recipes.observationDegrees(r67[2].observation, dwell, dwell);
    const held = directorModule.reachNormalizedTurn(final);
    assert.ok(Math.abs(dep.phase.bodyTurn - held) < 1e-9, 'departure records the final angle');
    assert.ok(angle(last, bodyQ(r)) < 0.5 * 2.2715 * step_ + 1e-6, 'observation-to-departure body continuity');
    const qDep = bodyQ(r);
    assert.ok(angle(qDep, bodyQ(r, true)) < 1e-9, 'follower agrees during the departure');
    assert.ok(Math.abs(appliedTurn(r) - Math.abs(held)) < 1e-6, 'departure applies the held angle ' + appliedTurn(r));
    advance(r, dep.phase.duration * 0.4, 0.5);
    assert.ok(Math.abs(appliedTurn(r) - Math.abs(held)) < 1e-6, 'held through the departure');
    const departureDriftDeg = angle(qDep, bodyQ(r));
    const midDep = capture(r);
    const restoredDep = make(parse(midDep, r), select, t());
    assert.equal(capture(restoredDep).phase.bodyTurn, midDep.phase.bodyTurn, 'mid-departure restore keeps bodyTurn');
    assert.ok(angle(bodyQ(r), bodyQ(restoredDep)) < 1e-9, 'mid-departure restore keeps the angle');
    // Departure -> cruise: still held while the nucleus could be visible, then released unseen.
    advance(r, capture(r).phase.duration - capture(r).phase.elapsed - 0.01, 0.5);
    const qDepEnd = bodyQ(r);
    toPhase(r, ['cruise']);
    const cruiseJoinDeg = angle(qDepEnd, bodyQ(r));
    assert.ok(cruiseJoinDeg < 1e-3, 'departure-to-cruise body continuity ' + cruiseJoinDeg);
    assert.ok(angle(bodyQ(r), bodyQ(r, true)) < 1e-9, 'follower agrees in early cruise');
    const cruise0 = capture(r);
    let released = null, previousVisibleRad = null;
    if (cruise0.camera.flight.bodyTurn !== undefined) {
      assert.equal(cruise0.camera.flight.bodyTurn, dep.phase.bodyTurn, 'early cruise records the held angle');
      const restoredCruise = make(parse(cruise0, r), select, t());
      assert.equal(capture(restoredCruise).camera.flight.bodyTurn, dep.phase.bodyTurn, 'early-cruise restore keeps bodyTurn');
      for (let i = 0; i < 4000 && r.director.bodyPresentationTurn; i++) {
        const body = r.world.get('comet-67p');
        previousVisibleRad = directorModule.REACH_BODY_TURN_EXTENT * body.radius / r.camera.position.distanceTo(body.position);
        step(r, 0.05);
      }
      const body = r.world.get('comet-67p');
      released = { cruiseSeconds: capture(r).phase.elapsed,
        apparentRadiusRad: body ? directorModule.REACH_BODY_TURN_EXTENT * body.radius / r.camera.position.distanceTo(body.position) : 0 };
      assert.ok(released.apparentRadiusRad < directorModule.REACH_BODY_TURN_RESET_RADIANS, 'released only when invisible');
      assert.equal(capture(r).camera.flight.bodyTurn, undefined, 'released turn is no longer saved');
    }
    comet[direction + '|' + budget] = { dwell, totalTurnDeg: final, heldBodyTurnDeg: held, maxRateDegPerS: maxRate,
      plateauSamples: plateau.length, demoJoinDeg, departureDriftDeg, cruiseJoinDeg, restores, release: released,
      lastVisibleApparentRadiusRad: previousVisibleRad };
  } finally { approvals.delete(R3); }
}
report.comet67pR3 = comet;

// Revision 2 is unchanged: no bodyTurn is ever written, and departure keeps the demonstration's final angle.
{
  approvals.add('comet-67p@2');
  try {
    const r = make(null, select, timer('candidate-04a', { 'comet-67p': 360 }));
    r.director.startAstronomicalApproach('comet-67p', 'outbound');
    toPhase(r, ['departure']);
    const dep = capture(r);
    assert.equal(dep.phase.bodyTurn, undefined, 'revision 2 departure carries no bodyTurn');
    assert.equal(r.director.bodyPresentationTurn, null);
    toPhase(r, ['cruise']);
    assert.equal(capture(r).camera.flight.bodyTurn, undefined);
  } finally { approvals.delete('comet-67p@2'); }
}

// bodyTurn validation.
{
  approvals.add(R3);
  try {
    const r = make(null, select, timer('candidate-04a-r', { 'comet-67p': 360 }));
    r.director.startAstronomicalApproach('comet-67p', 'outbound');
    // Depart from 67P after its revision 3 visit, so the forged values reach the range checks
    // (startAstronomicalApproach itself begins on the departure toward 67P).
    toPhase(r, ['demonstration']); toPhase(r, ['departure']);
    const dep = capture(r);
    assert.ok(dep.phase.sourceId === 'comet-67p' && dep.phase.bodyTurn !== undefined, 'validation departs from a turning 67P');
    advance(r, dep.phase.duration - dep.phase.elapsed - 0.01, 0.5);
    toPhase(r, ['cruise']);
    assert.notEqual(capture(r).camera.flight.bodyTurn, undefined, 'validation cruise carries the held angle');
    const cruise = capture(r);
    const forged = (base, mutate) => { const s = structuredClone(base); mutate(s); return parse(s, r); };
    const bad = {
      zero: forged(dep, s => { s.phase.bodyTurn = 0; }),
      outOfRange: forged(dep, s => { s.phase.bodyTurn = 181; }),
      notNumber: forged(dep, s => { s.phase.bodyTurn = '12'; }),
      nonFinite: forged(dep, s => { s.phase.bodyTurn = null; }),
      cruiseOutOfRange: forged(cruise, s => { s.camera.flight.bodyTurn = -180; }),
    };
    for (const [k, v] of Object.entries(bad)) assert.equal(v, null, 'bodyTurn ' + k + ' rejected');
    // A bodyTurn on a departure from a body without a presentation turn.
    const s = make(null, select, timer('accepted'));
    s.director.startAstronomicalApproach(SUBJECT, 'outbound');
    toPhase(s, ['demonstration']); toPhase(s, ['departure']);
    const other = capture(s);
    other.phase.bodyTurn = 10;
    assert.equal(parse(other, s), null, 'bodyTurn on a non-turning body rejected');
    // Legacy departures and cruises without the field are unchanged (checked throughout C).
    assert.ok(parse(dep, r) && parse(cruise, r), 'valid bodyTurn checkpoints parse');
    report.bodyTurnRejected = [...Object.keys(bad), 'nonTurningSource'];
  } finally { approvals.delete(R3); }
}
// ------------------------------------------------ E. Closeout persistence assertions (absent, cruise, threshold)
{
  approvals.add(R3);
  try {
    const t = () => timer('candidate-04a-r', { 'comet-67p': 360 });
    const r = make(null, select, t());
    r.director.startAstronomicalApproach('comet-67p', 'outbound');
    toPhase(r, ['demonstration']);
    assert.equal(capture(r).timing.recipe.revision, 3, 'visit runs revision 3');
    toPhase(r, ['departure']);
    const dep = capture(r);
    assert.equal(dep.phase.sourceId, 'comet-67p', 'departure from 67P');
    assert.ok(Number.isFinite(dep.phase.bodyTurn) && dep.phase.bodyTurn !== 0, 'departure carries the held angle');
    // Absent: a departure without bodyTurn parses (legacy semantics) and applies no presentation turn.
    const absent = structuredClone(dep);
    delete absent.phase.bodyTurn;
    const absentState = parse(absent, r);
    assert.ok(absentState, 'absent departure bodyTurn parses');
    assert.equal(make(absentState, select, t()).director.bodyPresentationTurn, null, 'absent bodyTurn applies no turn');
    advance(r, dep.phase.duration - dep.phase.elapsed - 0.01, 0.5);
    toPhase(r, ['cruise']);
    const cruise = capture(r);
    assert.notEqual(cruise.camera.flight.bodyTurn, undefined, 'early cruise carries the held angle');
    for (const value of [0, '12', null, 180.5, -200]) {
      const s = structuredClone(cruise);
      s.camera.flight.bodyTurn = value;
      assert.equal(parse(s, r), null, 'cruise bodyTurn ' + JSON.stringify(value) + ' rejected');
    }
    const noTurn = structuredClone(cruise);
    delete noTurn.camera.flight.bodyTurn;
    assert.ok(parse(noTurn, r), 'absent cruise bodyTurn parses');
    // Exact restoration immediately before and after the geometric release threshold.
    let before = null, qBefore = null;
    for (let i = 0; i < 4000 && r.director.bodyPresentationTurn; i++) { before = capture(r); qBefore = bodyQ(r); step(r, 0.05); }
    const after = capture(r);
    assert.notEqual(before.camera.flight.bodyTurn, undefined, 'last held sample still saves the turn');
    assert.equal(after.camera.flight.bodyTurn, undefined, 'first released sample saves no turn');
    const rb = make(parse(before, r), select, t());
    assert.ok(rb.director.bodyPresentationTurn, 'restore before the threshold keeps the turn');
    assert.ok(angle(qBefore, bodyQ(rb)) < 1e-6, 'restore before the threshold keeps the angle');
    step(rb, 0.05);
    assert.equal(rb.director.bodyPresentationTurn, null, 'restored run releases at the same step');
    assert.ok(angle(bodyQ(r), bodyQ(rb)) < 1e-6, 'and agrees after the release');
    const ra = make(parse(after, r), select, t());
    assert.equal(ra.director.bodyPresentationTurn, null, 'restore after the threshold applies no turn');
    assert.ok(angle(bodyQ(r), bodyQ(ra)) < 1e-6, 'restore after the threshold keeps the released angle');
    report.closeoutThreshold = { beforeCruiseSeconds: before.phase.elapsed, afterCruiseSeconds: after.phase.elapsed };
  } finally { approvals.delete(R3); }
  // A forged cruise bodyTurn whose source encounter has no presentation turn.
  const s = make(null, select, timer('accepted'));
  s.director.startAstronomicalApproach(SUBJECT, 'outbound');
  toPhase(s, ['demonstration']); toPhase(s, ['departure']); toPhase(s, ['cruise']);
  const forged = capture(s);
  assert.equal(forged.camera.flight.bodyTurn, undefined, 'non-turning source writes no bodyTurn');
  forged.camera.flight.bodyTurn = 10;
  assert.equal(parse(forged, s), null, 'cruise bodyTurn from a non-turning source rejected');
  // Revision 1 (accepted channel) writes no bodyTurn anywhere and pins revision 1.
  const r1 = make(null, select, timer('accepted'));
  r1.director.startAstronomicalApproach('comet-67p', 'outbound');
  toPhase(r1, ['demonstration']);
  assert.equal(capture(r1).timing.recipe.revision, 1, 'accepted channel visits revision 1');
  toPhase(r1, ['departure']);
  assert.equal(capture(r1).phase.bodyTurn, undefined, 'revision 1 departure carries no bodyTurn');
  assert.equal(r1.director.bodyPresentationTurn, null);
  toPhase(r1, ['cruise']);
  assert.equal(capture(r1).camera.flight.bodyTurn, undefined, 'revision 1 cruise carries no bodyTurn');
  report.closeoutPersistence = 'pass';
}
assert.equal(approvals.size, 0, 'no synthetic approval remains');

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(report, null, 1));
console.log('test-reach-stage04a-r: pass ->', outPath);
