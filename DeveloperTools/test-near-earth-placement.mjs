// V17.1 near-Earth placement: clearance, lifecycle, restoration, planner and control comparison.
// Usage: node DeveloperTools/test-near-earth-placement.mjs <kernel folder> <control Universe tree> <output folder>
// Each tree runs in its own process (REACH_WEB_ROOT). No journey store, browser or real-time playback is involved.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { directorFixture, read, web } from './reach-timing-fixture.mjs';

const [kernelDir, controlRoot, output, worker] = process.argv.slice(2);
const CLAMP_ALTITUDE = 6371 * 0.005;
/**
 * VISUAL-02 Pass 06A moved JWST from the Sun-Earth line to its real orbit and reframed it. These turn the control's
 * records into what that change alone should give. Expected values are stated here, not read from Reach code, and
 * everything else must still match the control exactly.
 */
const JWST = { arrivalKm: 4.5 * 0.011 * 0.75 * 8, sweepRad: 1.8 * Math.PI / 180, fitKm: 120_000,
  /** Distance from Earth, JPL Horizons target -170: [JD TDB, km]. */
  horizons: [[2461377.5, 1699776], [2461379.5, 1698936]] };
function expectJwst(control, candidate) {
  assert.equal(candidate.length, control.length);
  let label, extraKm = 0, legExtraKm = 0, legs = 0, arrivals = 0;
  const expected = control.map((old, i) => {
    const now = candidate[i], want = structuredClone(old);
    // Planner records restart the distance for each labelled route.
    if (old.label !== label) { label = old.label; extraKm = legExtraKm = 0; }
    if (old.destinationId === 'jwst' && old.kind === 'cruise') {
      arrivals++;
      assert.ok(Math.abs(now.endDistance / JWST.arrivalKm - 1) < 1e-9, 'JWST framing distance');
      want.endDistance = now.endDistance;
      delete want.rollDelta; // Its view sets its own up direction.
    }
    const leg = old.odometer.leg;
    if (!leg) { extraKm += legExtraKm; legExtraKm = 0; } // The leg has been completed.
    // Voyage legs use the astronomical snapshot, which was already right and must not change. Planner legs use the model.
    if (leg?.distanceKm !== undefined && !leg.snapshot && (leg.fromId === 'jwst' || leg.toId === 'jwst')) {
      legs++;
      const km = now.odometer.leg.distanceKm, [before, after] = [0, 1].map(k =>
        JWST.horizons[JWST.horizons.findIndex(([jd]) => jd > leg.departureJd) - 1 + k]);
      const truth = before[1] + (after[1] - before[1]) * (leg.departureJd - before[0]) / (after[0] - before[0]);
      assert.ok(Math.abs(km - truth) < JWST.fitKm, `JWST leg is ${km} km; Horizons gives ${truth}`);
      want.odometer.leg.distanceKm = km;
      legExtraKm = km - leg.distanceKm;
    }
    if (extraKm) {
      assert.ok(Math.abs(now.odometer.completedKm - old.odometer.completedKm - extraKm) < 1e-3, 'distance total ' + old.label);
      want.odometer.completedKm = now.odometer.completedKm;
    }
    return want;
  });
  assert.ok(arrivals > 0, 'JWST was visited');
  if (control[0].label) assert.ok(legs > 0, 'JWST legs were compared');
  return expected;
}
function expectArrival(old, now) {
  // Added to every checkpoint after the control, by the cosmic finale.
  const want = { ...structuredClone(old), cosmicFinale: { latchRoundTrip: 0 } };
  if (old.destinationId !== 'jwst') return want;
  assert.equal(now.camera.rollQuarterTurns, 0);
  assert.ok(Math.abs(now.camera.autoOrbit * now.phase.duration / JWST.sweepRad - 1) < 1e-9, 'JWST sweep');
  // The worker checks the pose itself beside the craft.
  for (const key of ['position', 'orientation', 'autoOrbit', 'rollQuarterTurns']) want.camera[key] = now.camera[key];
  return want;
}

if (!worker) {
  mkdirSync(output, { recursive: true });
  const run = (name, root) => {
    execFileSync(process.execPath, ['--max-old-space-size=6000', fileURLToPath(import.meta.url), resolve(kernelDir), controlRoot, resolve(output), name],
      { stdio: 'inherit', env: { ...process.env, ...(root ? { REACH_WEB_ROOT: resolve(root) } : {}) } });
    return read(resolve(output, name + '.json'));
  };
  const control = run('control', controlRoot);
  const candidate = run('candidate');
  // Navigation, odometer, epochs, seeds, timing selections and phase order must match the control exactly.
  // Only JWST's own corrected geometry is expected to differ; see expectJwst.
  assert.deepEqual(candidate.science, expectJwst(control.science, candidate.science));
  assert.deepEqual(candidate.plannerScience, expectJwst(control.plannerScience, candidate.plannerScience));
  assert.deepEqual(candidate.unaffected, control.unaffected.map((old, i) => expectArrival(old, candidate.unaffected[i])));
  const rows = candidate.approaches.map((c, i) => {
    const b = control.approaches[i];
    assert.deepEqual([c.leg, c.config, c.cruiseSeconds], [b.leg, b.config, b.cruiseSeconds]);
    // Epochs are searched for a wanted geometry, so leaving JWST they may move: within the same Hubble orbit, or for
    // its highest latitude, within the year searched.
    if (c.leg.startsWith('jwst>')) assert.ok(Math.abs(c.jd - b.jd) < (c.config === 'high-latitude' ? 366 : 0.0661), 'epoch ' + c.config);
    else assert.equal(c.jd, b.jd);
    assert.equal(c.clampFrames, 0, c.leg + ' ' + c.config);
    assert.ok(c.minUnclampedKm >= c.orbitAltitudeKm - 1, 'below orbit ' + c.leg);
    return { leg: c.leg, config: c.config, separationDeg: c.separationDeg, latitudeDeg: c.latitudeDeg, jd: c.jd,
      selectedRadiusKm: c.radiusKm, clearanceMargin: c.clearance, controlClampFrames: b.clampFrames, controlFrames: b.frames,
      controlMinUnclampedKm: b.minUnclampedKm, controlMinActualKm: b.minActualKm,
      candidateClampFrames: c.clampFrames, candidateMinUnclampedKm: c.minUnclampedKm, candidateMinActualKm: c.minActualKm };
  });
  assert.ok(rows.some(r => r.controlClampFrames > 0), 'the control must reproduce the fault');
  writeFileSync(resolve(output, 'clearance.json'), JSON.stringify(rows, null, 1));
  writeFileSync(resolve(output, 'clearance.csv'), [Object.keys(rows[0]).join(','), ...rows.map(r => Object.values(r).join(','))].join('\n') + '\n');
  const summary = Object.values(Object.groupBy(rows, r => r.leg)).map(g => ({ leg: g[0].leg, runs: g.length,
    controlRunsClamped: g.filter(r => r.controlClampFrames).length, controlMinUnclampedKm: Math.min(...g.map(r => r.controlMinUnclampedKm)),
    controlMinActualKm: Math.min(...g.map(r => r.controlMinActualKm)), candidateClampFrames: g.reduce((n, r) => n + r.candidateClampFrames, 0),
    candidateMinUnclampedKm: Math.min(...g.map(r => r.candidateMinUnclampedKm)), candidateMinActualKm: Math.min(...g.map(r => r.candidateMinActualKm)) }));
  const outgoing = candidate.outgoing.map((c, i) => ({ leg: c.leg, controlMinKm: control.outgoing[i].minKm, candidateMinKm: c.minKm }));
  // Matched outgoing runs: same leg and epoch in both trees. The candidate may not add an Earth crossing.
  const inside = r => r.minKm < 0;
  const crossings = candidate.departures.map((c, i) => {
    const b = control.departures[i];
    assert.deepEqual([c.leg, c.day], [b.leg, b.day]);
    const change = inside(b) ? (inside(c) ? 'unchanged' : 'eliminated') : inside(c) ? 'introduced' : 'clear';
    return { leg: c.leg, day: c.day, change, controlDepthKm: Math.max(0, -b.minKm), controlSeconds: b.insideSeconds,
      candidateDepthKm: Math.max(0, -c.minKm), candidateSeconds: c.insideSeconds, controlMinKm: b.minKm, candidateMinKm: c.minKm,
      nextAngleDeg: c.nextAngleDeg, controlNextAngleDeg: b.nextAngleDeg };
  });
  const departures = Object.values(Object.groupBy(crossings, r => r.leg)).map(g => ({ leg: g[0].leg, runs: g.length,
    control: g.filter(r => r.controlDepthKm > 0).length, candidate: g.filter(r => r.candidateDepthKm > 0).length,
    ...Object.fromEntries(['introduced', 'eliminated', 'unchanged'].map(k => [k, g.filter(r => r.change === k).length])),
    controlMaxDepthKm: Math.max(...g.map(r => r.controlDepthKm)), controlMaxSeconds: Math.max(...g.map(r => r.controlSeconds)),
    candidateMinKm: Math.min(...g.map(r => r.candidateMinKm)) }));
  console.table(departures); console.table(crossings.filter(r => r.change !== 'clear'));
  const mean = (g, key) => +(g.reduce((n, r) => n + r.view[key], 0) / g.length).toFixed(3);
  const composition = (name, list) => Object.values(Object.groupBy(list, r => r.approach)).map(g => ({ tree: name, approach: g[0].approach,
    ...Object.fromEntries(Object.keys(g[0].view).map(k => [k, mean(g, k)])) }));
  const views = [...composition('control', control.departures), ...composition('candidate', candidate.departures)];
  console.table(views);
  writeFileSync(resolve(output, 'crossings.csv'), [Object.keys(crossings[0]).join(','), ...crossings.map(r => Object.values(r).join(','))].join('\n'));
  // Rolling back: the unchanged parser and director accept a checkpoint that carries placements.
  run('rollback', controlRoot);
  const report = { departures, crossings, views, summary, outgoing, transitions: candidate.transitions, planner: candidate.planner.map((c, i) =>
    ({ ...c, controlClampFrames: control.planner[i].clampFrames })), checks: candidate.checks };
  writeFileSync(resolve(output, 'report.json'), JSON.stringify(report, null, 1));
  assert.ok(crossings.every(r => r.candidateDepthKm === 0), 'candidate flies through Earth');
  console.table(summary); console.table(outgoing); console.table(report.transitions); console.table(report.planner); console.log(report.checks);
  process.exit();
}

Object.defineProperty(globalThis.crypto, 'randomUUID', { value: () => '00000000-0000-4000-8000-000000000171' });
const { make, step, hasTarget, modules, jumpIds } = await directorFixture();
const { pilot, solar, kernel, journey, timing, director: dm, nearEarth, panorama } = modules;
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')), new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const select = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => Date.parse('2026-12-13T12:00:00Z')), id: 'local:v17-1' });
const timer = () => timing.localProductionTiming();
const start = (saved = null) => make(saved, select, timer());
const capture = run => JSON.parse(JSON.stringify(run.director.capture()));
const EARTH = 6371, CLAMP = EARTH * 1.005, DT = 0.25, PX = 2160 / 2 / Math.tan(25 * Math.PI / 180);
const sol = run => run.world.system('c0');
const V = run => run.camera.position.clone();
const smooth = t => { t = Math.min(Math.max(t, 0), 1); return t * t * (3 - 2 * t); };
const evaluated = (run, id) => { const b = sol(run).get(id); return b.parent.position.clone().add(b.localPosition); };

/** The camera's interpolated cruise position before CameraController's surface clamp. */
function unclamped(run, ap, t) {
  const raw = Math.min(1, t / ap.duration);
  const s = smooth(ap.gentleStart && raw < 0.25 ? raw * smooth(raw / 0.25) : raw);
  const d0 = Math.max(ap.r0.length(), 1e-3), dist = Math.exp((1 - s) * Math.log(d0) + s * Math.log(ap.dist1));
  const from = ap.r0.clone().normalize(), ang = Math.acos(Math.min(1, Math.max(-1, from.dot(ap.dir1))));
  const dir = ang < 1e-4 ? from : from.multiplyScalar(Math.sin((1 - s) * ang) / Math.sin(ang)).addScaledVector(ap.dir1, Math.sin(s * ang) / Math.sin(ang));
  return ap.target.position.clone().addScaledVector(dir, dist);
}
const altitude = (run, p) => p.distanceTo(sol(run).get('earth').position) - EARTH;

/** Step a departure and cruise to arrival, measuring the incoming spacecraft leg. */
function approach(run, id, dt = DT) {
  const m = { frames: 0, clampFrames: 0, minUnclampedKm: Infinity, minActualKm: Infinity };
  while (run.director.capture().phase.kind === 'departure') {
    step(run, dt); m.minActualKm = Math.min(m.minActualKm, altitude(run, run.camera.position));
  }
  const first = run.camera.autopilot;
  assert.equal(first.target.id, id);
  const C = V(run).sub(sol(run).get('earth').position), P = first.target.position.clone().sub(sol(run).get('earth').position);
  m.cruiseSeconds = first.duration; m.radiusKm = P.length(); m.orbitAltitudeKm = P.length() - EARTH;
  m.clearance = C.dot(P) / P.lengthSq(); // audit condition: at least 1
  while (run.camera.autopilot) {
    const ap = run.camera.autopilot;
    step(run, dt);
    const alt = altitude(run, unclamped(run, ap, ap.t));
    m.frames++; m.minUnclampedKm = Math.min(m.minUnclampedKm, alt);
    if (alt + EARTH < CLAMP) m.clampFrames++;
    m.minActualKm = Math.min(m.minActualKm, altitude(run, run.camera.position));
  }
  return m;
}

if (worker === 'rollback') {
  const control = start(), saved = read(resolve(output, 'checkpoints.json'));
  const route = select(control.world);
  for (const s of saved) {
    const parsed = journey.parseReachJourney(JSON.stringify(s), route, hasTarget(control));
    assert.ok(parsed); const run = start(parsed);
    for (let i = 0; i < 20; i++) step(run, 0.25);
  }
  writeFileSync(resolve(output, 'rollback.json'), JSON.stringify({ accepted: saved.length }));
  console.log('control accepts', saved.length, 'candidate checkpoints'); process.exit();
}
const scanRun = start();
// 1. Clearance: four production approaches, each at several spacecraft phases and epochs.
const approaches = [];
const D = 86400, base = 2461387.5;
const legs = [['earth', 'iss', 'outbound'], ['moon', 'hubble', 'outbound'], ['jwst', 'hubble', 'inbound'], ['moon', 'iss', 'inbound']];
function measure([from, id, direction], config, jd, viewLatitude) {
  const run = start();
  run.time.jd = jd;
  if (viewLatitude === undefined) run.director.startAstronomicalApproach(id, direction);
  else {
    // Fresh Earth observation, moved over the requested latitude before its departure begins.
    run.world.update(run.time.jd, run.time.t);
    const earth = run.world.get('earth'), r = earth.radius * 4, lat = viewLatitude * Math.PI / 180;
    const side = earth.pole.clone().set(1, 0, 0).addScaledVector(earth.pole, -earth.pole.x).normalize();
    run.camera.placeAt(earth, side.multiplyScalar(Math.cos(lat)).addScaledVector(earth.pole, Math.sin(lat)).multiplyScalar(r));
    run.director.observeLeft = 0; run.director.update(0, false);
  }
  const E = sol(run).get('earth');
  const toCamera = V(run).sub(E.position).normalize();
  const separationDeg = +(toCamera.angleTo(evaluated(run, id).sub(E.position)) * 180 / Math.PI).toFixed(1);
  const latitudeDeg = +(90 - toCamera.angleTo(E.pole) * 180 / Math.PI).toFixed(1);
  approaches.push({ leg: from + '>' + id, config, jd, separationDeg, latitudeDeg, ...approach(run, id) });
}
for (const leg of legs) {
  const period = leg[1] === 'iss' ? 0.0645 : 0.0661;
  // Find the epoch within one orbit whose spacecraft phase best matches each wanted geometry.
  for (const day of [0, 97, 190]) {
    const scan = Array.from({ length: 48 }, (_, i) => base + day + i * period / 48).map(jd => {
      const run = scanRun; run.time.jd = jd; run.world.update(jd, run.time.t);
      const E = run.world.get('earth'), src = run.world.get(leg[0]);
      const dir = leg[0] === 'earth' ? run.world.star.position.clone().sub(E.position).normalize().addScaledVector(E.pole, .25) : src.position.clone().sub(E.position);
      return { jd, deg: dir.angleTo(run.world.get(leg[1]).position.clone().sub(E.position)) * 180 / Math.PI };
    });
    for (const [config, want] of [['near-side', 0], ['limb', 90], ['far-side', 180]])
      measure(leg, config, scan.reduce((a, b) => Math.abs(b.deg - want) < Math.abs(a.deg - want) ? b : a).jd);
  }
  // Highest geocentric latitude of the source in a month; for Earth, an explicit polar viewpoint.
  if (leg[0] === 'earth') for (const lat of [80, -80]) for (const k of [0, .25, .5, .75]) measure(leg, 'high-latitude', base + k * period, lat);
  else {
    const high = Array.from({ length: 366 * (leg[0] === 'moon' ? 1 : 1) }, (_, i) => base + i).map(jd => {
      scanRun.time.jd = jd; scanRun.world.update(jd, scanRun.time.t);
      const E = scanRun.world.get('earth');
      return { jd, lat: Math.abs(90 - scanRun.world.get(leg[0]).position.clone().sub(E.position).angleTo(E.pole) * 180 / Math.PI) };
    }).reduce((a, b) => b.lat > a.lat ? b : a).jd;
    for (const k of [0, .25, .5, .75]) measure(leg, 'high-latitude', high + k * period);
  }
}

// 2. Production sequence, both directions: lifecycle, accounting and restoration.
const science = [], outgoing = [], transitions = [], checks = {};
const isCandidate = !!nearEarth;
const ids = ['iss', 'hubble'];
const offsetOf = (run, id) => isCandidate ? nearEarth.nearEarthOffset(run.world, id) : null;
const account = s => ({ destinationId: s.destinationId, direction: s.direction, kind: s.phase.kind, duration: s.phase.duration, elapsed: s.phase.elapsed,
  odometer: s.odometer, simulation: s.simulation, timing: s.timing, roll: s.camera.rollQuarterTurns,
  endDistance: s.camera.flight?.endDistance, rollDelta: s.camera.flight?.rollDelta });
const resumed = [];
let restored = 0, legacyRestored = 0, maxRestoreKm = 0, maxRestoreRad = 0;
const route = select(start().world);
const parse = (s, run) => journey.parseReachJourney(JSON.stringify(s), route, hasTarget(run));
function restoreCheck(run) {
  const saved = capture(run);
  const parsed = parse(saved, run);
  assert.ok(parsed, 'restorable ' + saved.phase.kind + ' ' + saved.destinationId);
  const again = start(parsed);
  assert.deepEqual(capture(again), saved);
  // Both continue from here; sequence() steps the restored run beside the uninterrupted one and compares.
  resumed.push({ run: again, left: 8 });
  restored++;
  return saved;
}
function sequence(id, direction, jd, stops, tag) {
  const run = start();
  run.time.jd = jd;
  run.director.startAstronomicalApproach(id, direction);
  let previous = {}, kind = '', lastDestination = '', arrivals = 0, minKm = Infinity, leg = '', fractions = new Set();
  let rel = null;
  for (let guard = 0; guard < 400000; guard++) {
    const s = run.director.capture();
    const key = s.phase.kind + s.destinationId;
    if (key !== kind + lastDestination) {
      if (leg && kind === 'cruise') { outgoing.push({ leg: tag + ' ' + leg, minKm }); arrivals++; }
      if (arrivals >= stops) break;
      kind = s.phase.kind; lastDestination = s.destinationId; minKm = Infinity; leg = s.odometer.leg ? s.odometer.leg.fromId + '>' + s.odometer.leg.toId : '';
      fractions = new Set(); science.push(JSON.parse(JSON.stringify(account(s))));
    }
    if (isCandidate) {
      const u = s.phase.elapsed / s.phase.duration;
      for (const f of [0.02, 0.5, 0.97]) if (u >= f && !fractions.has(f)) { fractions.add(f); restoreCheck(run); }
    }
    const beforeBody = Object.fromEntries(ids.map(i => [i, sol(run).get(i).position.clone().sub(sol(run).get('earth').position)]));
    step(run, DT);
    const current = run.director.capture();
    for (let i = resumed.length - 1; i >= 0; i--) {
      const twin = resumed[i];
      step(twin.run, DT);
      // Relative to the camera's own reference body, so Earth's solar motion does not mask an error.
      const near = r => V(r).sub(r.camera.reference.position);
      assert.equal(twin.run.camera.reference.id, run.camera.reference.id);
      maxRestoreKm = Math.max(maxRestoreKm, near(twin.run).distanceTo(near(run)));
      maxRestoreRad = Math.max(maxRestoreRad, twin.run.camera.quaternion.angleTo(run.camera.quaternion));
      assert.deepEqual(capture(twin.run).nearEarthPlacements, capture(run).nearEarthPlacements);
      assert.deepEqual(capture(twin.run).odometer, capture(run).odometer);
      if (--twin.left === 0) resumed.splice(i, 1);
    }
    if (current.phase.kind === 'cruise') minKm = Math.min(minKm, altitude(run, run.camera.position));
    for (const body of ids) {
      const o = offsetOf(run, body), was = previous[body] ?? null;
      if (!o !== !was || (o && was && o.distanceTo(was) > 0)) {
        // The offset may change only when selected for a new leg or when released.
        const b = sol(run).get(body), E = sol(run).get('earth').position;
        const px = p => b.radius * PX / run.camera.position.distanceTo(p);
        const entry = { run: tag, event: !o ? 'release' : was ? 'reselect' : 'select', body, phase: current.phase.kind, leg: current.odometer.leg.fromId + '>' + current.odometer.leg.toId,
          radiusPxBefore: +px(beforeBody[body].clone().add(E)).toExponential(2), radiusPxAfter: +px(b.position).toExponential(2) };
        transitions.push(entry);
        if (o) { assert.equal(current.phase.kind, 'departure'); assert.equal(current.phase.nextId, body); }
        assert.ok(Math.max(entry.radiusPxBefore, entry.radiusPxAfter) < 0.35, 'visible placement change ' + JSON.stringify(entry));
        // Never clears or moves during approach, observation or departure of that spacecraft.
        if (!o) assert.ok(current.destinationId !== body);
      }
      previous[body] = o;
      if (o) assert.ok(sol(run).get(body).position.distanceTo(sol(run).get('earth').position.clone().add(o)) === 0);
    }
    // Camera pose relative to the visited spacecraft stays continuous through arrival, observation and departure.
    if (ids.includes(current.destinationId) && isCandidate) {
      assert.ok(offsetOf(run, current.destinationId), 'placement lost at ' + current.phase.kind);
      const now = V(run).sub(sol(run).get(current.destinationId).position);
      if (rel && current.phase.kind === 'dwell') assert.ok(now.distanceTo(rel) < now.length() * 0.01, 'observation discontinuity');
      rel = now;
    } else rel = null;
    assert.ok(Number.isFinite(run.camera.position.x));
  }
  return run;
}
sequence('iss', 'outbound', base + 0.013, 5, 'outbound');
sequence('hubble', 'inbound', base + 120.04, 5, 'inbound');

// Outgoing legs across two lunar months: these flights have no surface clamp, in the control or the candidate.
// The same runs measure the real composition through each observation, on one 16:9 display.
const departures = [];
function frame(run, body) {
  const E = sol(run).get('earth').position, origin = V(run).sub(E), tan = Math.tan(25 * Math.PI / 180), sun = run.world.star.position.clone().sub(E).normalize();
  let earth = 0, lit = 0, rays = 0;
  for (let y = -4; y <= 4; y++) for (let x = -7; x <= 7; x++) {
    const ray = origin.clone().set(tan * 16 / 9 * x / 7, tan * y / 4, -1).applyQuaternion(run.camera.quaternion).normalize();
    const along = -origin.dot(ray), root = along * along - origin.lengthSq() + EARTH * EARTH;
    rays++;
    if (along <= 0 || root < 0) continue;
    earth++; if (ray.multiplyScalar(along - Math.sqrt(root)).add(origin).dot(sun) > 0) lit++;
  }
  return { earth: earth / rays, lit: lit / rays, limb: earth > 0 && earth < rays ? 1 : 0,
    cameraSideLit: V(run).sub(body.position).normalize().dot(sun) };
}
for (const [from, id, direction] of legs)
  for (let day = 0; day < 59; day += 1.23) {
    const run = start();
    run.time.jd = base + day + 0.011 + day * 0.0137; // also walks the spacecraft phase
    run.director.startAstronomicalApproach(id, direction);
    let minKm = Infinity, leg = '', insideSeconds = 0, nextAngleDeg;
    const frames = [];
    for (;;) {
      const s = run.director.capture();
      if (s.destinationId !== id && s.phase.kind !== 'cruise' && leg) break;
      if (s.phase.kind === 'cruise' && s.odometer.leg.fromId === id) leg = s.destinationId;
      if (s.phase.kind === 'dwell' && s.destinationId === id) frames.push(frame(run, sol(run).get(id)));
      const past = s.odometer.leg?.fromId === id;
      if (past && nextAngleDeg === undefined) {
        const E = sol(run).get('earth').position, next = s.phase.nextId;
        nextAngleDeg = next === 'earth' ? 0 : +(V(run).sub(E).angleTo(sol(run).get(next).position.clone().sub(E)) * 180 / Math.PI).toFixed(1);
      }
      step(run, s.phase.kind === 'dwell' ? 2 : DT);
      if (past) { const alt = altitude(run, run.camera.position); minKm = Math.min(minKm, alt); if (alt < 0) insideSeconds += DT; }
    }
    const mean = f => frames.reduce((n, r) => n + f(r), 0) / frames.length;
    departures.push({ approach: from + '>' + id, leg: id + '>' + leg, day: +day.toFixed(2), minKm, insideSeconds, nextAngleDeg, view: {
      dwellSeconds: frames.length * 2, limbShare: mean(r => r.limb), earthOnly: mean(r => r.earth === 1 ? 1 : 0), noEarth: mean(r => r.earth ? 0 : 1),
      earthCover: mean(r => r.earth), sunlitEarthCover: mean(r => r.lit), startEarthCover: frames[0].earth, startCameraSideLit: frames[0].cameraSideLit,
      endCameraSideLit: frames.at(-1).cameraSideLit, cameraSideLitShare: mean(r => r.cameraSideLit > 0 ? 1 : 0) } });
  }

// 3. Planner routes: direct and queued jumps, including other systems and repeat visits.
const planner = [], plannerScience = [];
const token = id => jumpIds.indexOf(id);
function planned(label, selected) {
  const run = make(null, selected);
  run.world.switchTo(modules.director.ReachVoyageDirector ? run.world.current.starId : 'c0', run.time.jd, run.time.t);
  const origin = selected.stops[0];
  run.director.startDeveloperDeparture();
  const row = { label, clampFrames: 0, minKm: Infinity, selections: 0 };
  const chosen = [];
  for (let i = 0, last = ''; i < 200000; i++) {
    const s = run.director.capture();
    const key = s.phase.kind + s.routeIndex;
    if (key !== last) {
      last = key; plannerScience.push({ label, ...JSON.parse(JSON.stringify(account(s))) });
      if (s.phase.kind === 'departure' && ids.includes(s.phase.nextId) && isCandidate) chosen.push(offsetOf(run, s.phase.nextId).toArray());
    }
    if (s.routeIndex === selected.stops.length - 1 && s.phase.kind !== 'cruise') break;
    const ap = run.camera.autopilot;
    step(run, 0.05);
    if (ap?.target && ids.includes(ap.target.id)) {
      const alt = altitude(run, unclamped(run, ap, ap.t));
      row.minKm = Math.min(row.minKm, alt); if (alt + EARTH < CLAMP) row.clampFrames++;
    }
  }
  row.selections = chosen.length;
  if (isCandidate) {
    assert.equal(row.clampFrames, 0, label);
    const expected = selected.stops.slice(1).filter(s => ids.includes(s.id)).length;
    assert.equal(chosen.length, expected, label);
    assert.equal(new Set(chosen.map(String)).size, expected, 'each visit selects a fresh placement: ' + label);
  }
  planner.push(row);
}
const from = ['earth', 'moon', 'jwst', 'mars', 'sun', 'neptune', 'star:c30365', 'sgra'].filter(id => token(id) >= 0);
for (const id of ids) for (const source of [...from, ids.find(x => x !== id)]) {
  const r = dm.reachDestinationTestRoute(token(source), token(id));
  if (r) planned(source + '>' + id, r);
}
for (const q of [['earth', 'iss', 'moon', 'hubble', 'jwst', 'hubble', 'moon', 'iss', 'earth'], ['mars', 'hubble', 'iss', 'hubble', 'earth', 'iss', 'jupiter']])
  planned(q.join('>'), dm.reachDestinationQueueRoute(token(q[0]), q.slice(1).map(id => String(token(id)))));

// 4. Destinations that must not change at all: full camera state against the control.
const unaffected = [];
for (const [id, direction] of [['jwst', 'outbound'], ['mars', 'outbound'], ['jwst', 'inbound'], ['jupiter', 'outbound']]) {
  const run = start();
  run.time.jd = base + 3.3;
  run.director.startAstronomicalApproach(id, direction);
  if (run.director.capture().odometer.leg.fromId === 'hubble') assert.ok(!offsetOf(run, 'hubble'));
  while (run.director.capture().destinationId !== id || run.camera.autopilot) step(run, DT);
  for (let i = 0; i < 40; i++) step(run, DT);
  if (id === 'jwst' && isCandidate) {
    const craft = sol(run).get('jwst'), away = craft.position.clone().sub(V(run));
    assert.ok(Math.abs(away.length() / JWST.arrivalKm - 1) < 1e-4, 'JWST observing distance');
    const ahead = away.clone().set(0, 0, -1).applyQuaternion(run.camera.quaternion);
    assert.ok(ahead.angleTo(away) < 1e-4, 'JWST is centred');
  }
  const { nearEarthPlacements, ...rest } = capture(run);
  assert.equal(nearEarthPlacements, undefined);
  unaffected.push(rest);
}

// 5. Checkpoint contract and panorama.
if (isCandidate) {
  const fresh = capture(start());
  assert.ok(!('nearEarthPlacements' in fresh));
  const run = start();
  run.time.jd = base + 0.02;
  run.director.startAstronomicalApproach('iss', 'outbound');
  const samples = [];
  const advance = (kind, u) => { for (;;) { const p = run.director.capture().phase; if (p.kind === kind && p.elapsed / p.duration >= u) return samples.push(capture(run)); step(run, DT); } };
  for (const [kind, u] of [['departure', 0], ['departure', .9], ['cruise', .05], ['cruise', .5], ['cruise', .95], ['dwell', 0], ['dwell', .5], ['departure', .3], ['cruise', .02]]) advance(kind, u);
  for (const s of samples) {
    const { nearEarthPlacements: p, ...legacy } = s;
    assert.equal(p.length, 1); assert.equal(p[0].version, 1);
    // Earlier checkpoints: same leg and visit completed on the evaluated orbit, fresh placement next time.
    const parsed = parse(legacy, run); assert.ok(parsed);
    const old = start(parsed);
    assert.equal(capture(old).nearEarthPlacements, undefined);
    assert.ok(sol(old).get('iss').position.distanceTo(evaluated(old, 'iss')) === 0);
    for (let i = 0; i < 200000; i++) { const c = old.director.capture(); if (c.phase.kind === 'departure' && c.phase.nextId === 'hubble') break; step(old, 1); }
    assert.equal(capture(old).nearEarthPlacements.at(-1).bodyId, 'hubble');
    legacyRestored++;
    const q = p[0], bad = value => assert.equal(parse({ ...s, nearEarthPlacements: value }, run), null, JSON.stringify(value));
    for (const value of [null, {}, [], [q, q], [{ ...q, version: 2 }], [{ ...q, bodyId: 'jwst' }], [{ ...q, bodyId: 'hubble' }], [{ ...q, extra: 1 }],
      [{ ...q, offsetKm: q.offsetKm.slice(1) }], [{ ...q, offsetKm: q.offsetKm.map(n => n * 1.01) }], [{ ...q, offsetKm: [null, 0, 6789] }]]) bad(value);
    // Three displays: one primary frame, followers apply it and evaluate their own universe.
    const c = run.world, frame = { sequence: 1, jd: s.simulation.jd, rate: 1, paused: false, starId: 'c0', position: s.camera.position, orientation: s.camera.orientation,
      referenceId: s.camera.referenceId, targetId: s.camera.targetId, destinationId: s.destinationId, phase: 'CRUISE', secondsLeft: 1, compositionShiftX: 0, nearEarthPlacements: p };
    const sent = structuredClone(frame); assert.ok(panorama.validFrame(sent));
    assert.ok(!panorama.validFrame({ ...sent, nearEarthPlacements: [{ ...q, version: 2 }] }));
    const primary = start(parse(s, run));
    for (let i = 0; i < 2; i++) {
      const follower = make(null, select, timer());
      follower.time.jd = sent.jd; nearEarth.applyNearEarth(follower.world, sent.nearEarthPlacements); follower.world.update(follower.time.jd, follower.time.t);
      for (const id of ids) assert.equal(follower.world.get(id).position.distanceTo(primary.world.get(id).position), 0);
      nearEarth.applyNearEarth(follower.world, undefined);
      assert.equal(follower.world.get('iss').position.distanceTo(evaluated(follower, 'iss')), 0);
    }
  }
  writeFileSync(resolve(output, 'checkpoints.json'), JSON.stringify(samples));
  Object.assign(checks, { restored, legacyRestored, maxRestoreKm, maxRestoreRad, followerFrames: samples.length * 2 });
}
writeFileSync(resolve(output, worker + '.json'), JSON.stringify({ approaches, science, outgoing, transitions, planner, plannerScience, unaffected, checks, departures }));
console.log(worker, 'complete', checks);
