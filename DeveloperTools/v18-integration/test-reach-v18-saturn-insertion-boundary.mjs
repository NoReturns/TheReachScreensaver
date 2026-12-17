// Stage 03D: the Saturn ring-plane traversal stop on the 259-stop integration successor (synthetic voyages and pure pose
// functions only; never the owner's journey). Checks the itinerary insertion, saved-journey migration across it, and the
// encounter's camera path: continuity, distance from Saturn, mirroring to the lit face, and continuous clearance (SAT-06).
//   node test-reach-v18-saturn-insertion-boundary.mjs
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { directorFixture, host, read, web } from '../reach-timing-fixture.mjs';
import { load as loadV18, THREE } from '../v18-batch03/load.mjs';

const outPath = resolve(host, 'development/v18-integration/REACH-V18-INTEGRATION-STAGE-03D-saturn-insertion-boundary.json');
mkdirSync(dirname(outPath), { recursive: true });
const report = { taskId: 'REACH-V18-INTEGRATION-STAGE-03D-saturn-boundary', evidence: 'Node, real Universe modules, synthetic voyages',
  cases: [], verdict: 'pass' };
const pass = (id, detail = {}) => report.cases.push({ id, verdict: 'pass', ...detail });

const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const wall = Date.parse('2026-12-10T12:00:00Z');
let draw = 1;
Math.random = () => (draw = draw * 16807 % 2147483647) / 2147483647;

const { make, step, hasTarget, modules } = await directorFixture();
const { pilot, solar, kernel, journey, timing } = modules;
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
    new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const routeId = 'local:v17-1';
const selectControl = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id: routeId });
const timer = timing.localProductionTiming();

const v18 = await loadV18([
  ['reach/ReachV18Registry.ts', '* as registry'],
  ['reach/ReachPilotRoute.ts', '* as pilot'],
  ['reach/ReachV18IntegrationGate.ts', '* as gate'],
  ['reach/ReachV18Saturn.ts', '* as saturn'],
  ['reach/ReachV18Batch2.ts', '* as batch2'],
  ['render/saturn/near/treatments.ts', '* as treatments'],
], 3, { candidate: true, coma: true, saturn: true });
const S = v18.saturn;

// 1. Itinerary: one stop more than 03C, between Saturn and Mimas, sharing Saturn's navigation anchor.
const baseline = read(resolve(web, 'src/reach/ReachAudit02Order.json'));
const live = make(null, selectControl, timer);
const expandedRoute = { ...v18.pilot.reachAstronomicalPilotRoute(live.world, 'D-H', ephemeris, () => wall), id: routeId };
const ids = expandedRoute.stops.map(s => s.id);
assert.equal(ids.length, 259);
assert.equal(v18.gate.REACH_V18_SUCCESSOR_STOP_COUNT, 259);
const at = ids.indexOf('saturn-rings');
assert.equal(ids[at - 1], 'saturn');
assert.equal(ids[at + 1], 'mimas');
assert.ok(ids.includes('l-v18-coma'));
assert.equal(S.reachNavigationAnchorId('saturn-rings'), 'saturn');
assert.equal(S.reachNavigationAnchorId('mimas'), 'mimas');
const stop = expandedRoute.stops[at];
assert.equal(stop.developerEncounter, 'saturn-rings');
assert.equal(v18.batch2.v18BodyLeaves('saturn-rings'), S.SATURN_RINGS_LEAVES);
pass('itinerary_saturn_rings_between_saturn_and_mimas', { index: at, stops: ids.length });

// 2. Saved journeys: a departure saved on the 250-stop baseline from Saturn to Mimas continues, and rests remap past it.
const parse = (state, route = expandedRoute, run = live) => journey.parseReachJourney(JSON.stringify(state), route, hasTarget(run));
const capture = run => JSON.parse(JSON.stringify(run.director.capture()));
function seekDeparture(before, after, limit = 14_000) {
  draw = 1;
  const run = make(null, selectControl, timer);
  run.director.startAstronomicalApproach(before, 'outbound');
  for (let g = 0; g < limit; g++) {
    const s = capture(run);
    if (s.destinationId === before && s.phase.kind === 'departure' && s.phase.nextId === after) return { leg: s, run };
    step(run, Math.max(1e-3, s.phase.duration - s.phase.elapsed));
  }
  throw new Error(`departure ${before} -> ${after} not reached`);
}
{
  const { leg, run } = seekDeparture('saturn', 'mimas');
  const migrated = parse(leg, expandedRoute, run);
  assert.ok(migrated);
  assert.equal(migrated.phase.nextId, 'mimas');
  assert.equal(migrated.transitionFromRouteLength, baseline.length);
  pass('transitional_departure_saturn_pinned_mimas', { transitionFromRouteLength: migrated.transitionFromRouteLength });
}
{
  draw = 1;
  const run = make(null, selectControl, timer);
  run.director.startAstronomicalApproach('mimas', 'outbound');
  let saved = null;
  for (let g = 0; g < 400 && !saved; g++) {
    const s = capture(run);
    if (s.destinationId === 'mimas' && s.phase.kind !== 'cruise' && s.phase.kind !== 'departure') saved = s;
    else step(run, Math.max(1e-3, s.phase.duration - s.phase.elapsed));
  }
  assert.ok(saved);
  const remapped = parse(saved, expandedRoute, run);
  assert.ok(remapped);
  assert.equal(remapped.routeIndex, at + 1);
  pass('rest_after_insertion_mimas', { routeIndex: remapped.routeIndex });
}

// 3. The camera path, for the Sun in both hemispheres of the ring frame.
const { Vector3, Matrix3 } = THREE;
const T = S.SATURN_RINGS_TREATMENT, plan = S.SATURN_RINGS_PLAN, H = T.thickness;
const poleBasis = S.saturnPoleBasis(), toRingFrame = poleBasis.clone().transpose();
const SATURN_EQ_KM = 60_268;
const sunAt = (elevationDeg, azimuthDeg) => {
  const e = elevationDeg * Math.PI / 180, a = azimuthDeg * Math.PI / 180;
  return new Vector3(Math.cos(e) * Math.cos(a), Math.sin(e), -Math.cos(e) * Math.sin(a)).multiplyScalar(1.4e9).applyMatrix3(poleBasis);
};
// The corridor's local frame exactly as RingTraversal.update builds it (outward, prograde, north).
const localOf = (offset, frame, seconds) => {
  const phi = frame.anchorAzimuth0 + v18.treatments.CORRIDOR_OMEGA * seconds, c = Math.cos(phi), s = Math.sin(phi);
  const r = offset.clone().applyMatrix3(toRingFrame);
  const d = [r.x - v18.treatments.CORRIDOR.r0 * c, r.y, r.z + v18.treatments.CORRIDOR.r0 * s];
  return [d[0] * c - d[2] * s, -d[0] * s - d[2] * c, d[1]];
};
const g = T.glide, yaw = 18 * Math.PI / 180;
for (const [label, elevation, side] of [['sun_south_2026', -5.6, -1], ['sun_north', 5.6, 1]]) {
  const toSun = sunAt(elevation, 123.4);
  const frame = S.saturnRingsFrame(toSun);
  assert.equal(frame.side, side);
  const line = [Math.cos(g) * Math.cos(yaw), -Math.cos(g) * Math.sin(yaw), side * Math.sin(g)];
  let prev = null, maxStep = 0, maxStepAt = 0, minRadius = Infinity, maxOffLine = 0, inLayer = 0, firstZ = null;
  const dt = 0.01;
  // Stage 03D-R1: past the 240 s sequence the camera drifts about the pole (saturnRingsDriftAngle); cover two minutes of it.
  for (let t = 0; t <= plan.total + 120; t += dt) {
    const pose = S.saturnRingsPose(toSun, t);
    for (const v of [pose.offset, pose.aim, pose.up]) assert.ok(Number.isFinite(v.x + v.y + v.z), `finite pose at ${t}`);
    const radius = pose.offset.length();
    minRadius = Math.min(minRadius, radius);
    if (prev) {
      const stepKm = pose.offset.distanceTo(prev);
      // Path speed is at most 40,000 km over the approach; allow its exponential ease plus orbital co-motion of the anchor.
      const drift = (S.saturnRingsDriftAngle(t) - S.saturnRingsDriftAngle(t - dt)) / dt;
      const allowed = (pose.path.speed + (v18.treatments.CORRIDOR_OMEGA + drift) * radius) * dt * 1.05 + 1e-9;
      if (stepKm / allowed > maxStep) { maxStep = stepKm / allowed; maxStepAt = t; }
    }
    prev = pose.offset;
    const local = localOf(pose.offset, frame, t);
    if (firstZ === null) firstZ = local[2];
    // Everything a particle can reach: half the layer, plus the largest bounding radius and its clearance-tube reach.
    if (Math.abs(local[2]) < H / 2 + 3 * (T.clearance + 1.3 * T.aMax * 1.6)) {
      inLayer++;
      const along = local[0] * line[0] + local[1] * line[1] + local[2] * line[2];
      const off = Math.hypot(local[0] - along * line[0], local[1] - along * line[1], local[2] - along * line[2]);
      maxOffLine = Math.max(maxOffLine, off);
    }
  }
  assert.ok(maxStep <= 1, `${label}: discontinuity ${maxStep} at ${maxStepAt}`);
  assert.ok(minRadius > 1.5 * SATURN_EQ_KM, `${label}: closest to Saturn ${minRadius}`);
  assert.ok(Math.sign(firstZ) === side, `${label}: descent starts on the lit face`);
  assert.ok(inLayer > 1000, `${label}: path crosses the layer`);
  // Continuous clearance: inside the reach of any particle the camera stays on the clearance line, so every particle's bounding
  // sphere stays at least the clearance radius away at every instant (the tube remap holds them out of radius need, GLSL).
  assert.ok(maxOffLine < 1e-6, `${label}: camera ${maxOffLine} km off the clearance line`);
  // Stage 03D-R1 observation continuity: the retreat ends at rest, the drift starts from rest and the camera's velocity and view
  // turn rate are continuous across the end of the sequence (central differences on both sides of it).
  const velocity = t => S.saturnRingsPose(toSun, t + 0.005).offset.sub(S.saturnRingsPose(toSun, t - 0.005).offset).divideScalar(0.01);
  const view = p => p.aim.clone().sub(p.offset).normalize();
  const turn = t => view(S.saturnRingsPose(toSun, t - 0.005)).angleTo(view(S.saturnRingsPose(toSun, t + 0.005))) / 0.01;
  const end = plan.total, coorbit = v18.treatments.CORRIDOR_OMEGA * S.saturnRingsPose(toSun, end).offset.length();
  assert.ok(S.saturnRingsPath(end - 0.01).speed < 0.01 * S.saturnRingsPath(end - 14).speed, `${label}: the retreat eases to rest`);
  assert.ok(velocity(end - 0.02).length() < 1.05 * coorbit && velocity(end + 0.02).length() < 1.05 * coorbit, `${label}: rest at the end`);
  assert.ok(Math.abs(turn(end - 0.02) - turn(end + 0.02)) < 1e-4, `${label}: view turn rate continuous`);
  const steady = S.saturnRingsTurnRate(toSun, end + 100);
  assert.ok(Math.abs(Math.abs(steady) - (S.SATURN_RINGS_DRIFT.rate + v18.treatments.CORRIDOR_OMEGA)) < 1e-6, `${label}: steady drift rate`);
  pass('path_' + label, { side, minRadiusKm: Math.round(minRadius), maxStepRatio: +maxStep.toFixed(4),
    samplesWithinParticleReach: inLayer, maxOffClearanceLineKm: maxOffLine });
}

// 4. The bounding radius the clearance tube uses covers the L3 fragments' real displacement (SAT-06).
{
  const glsl = readFileSync(resolve(web, 'src/render/saturn/near/glsl.ts'), 'utf8');
  const body = glsl.match(/float irregular\(vec3 s, vec2 seed\) \{([\s\S]*?)\n\}/)[1];
  const coeffs = [...body.matchAll(/([0-9.]+) \* \(n3\(/g)].map(m => Number(m[1]));
  assert.equal(coeffs.length, 3);
  // n3 lies in [0, 1]: the displacement factor is 1 + sum(c * (n3 - 0.5)) <= 1 + sum(c) / 2 along the largest semi-axis.
  const extent = 1 + coeffs.reduce((a, c) => a + c, 0) / 2;
  const bound = Number(glsl.match(/P\.bound = ([0-9.]+) \* max\(axes\.x/)[1]);
  assert.ok(extent <= bound, `L3 extent ${extent} exceeds bound ${bound}`);
  pass('l3_displacement_within_bound', { maxExtentFactor: extent, boundFactor: bound });
}

// 5. The corridor placement is continuous in the Sun direction (no quantization steps).
{
  const a = S.saturnRingsFrame(sunAt(-5.6, 123.4999)), b = S.saturnRingsFrame(sunAt(-5.6, 123.5001));
  assert.ok(Math.abs(a.anchorAzimuth0 - b.anchorAzimuth0) < 1e-5);
  pass('frame_continuous_in_sun_direction', { deltaRad: Math.abs(a.anchorAzimuth0 - b.anchorAzimuth0) });
}

writeFileSync(outPath, JSON.stringify(report, null, 2));
console.log(report.verdict, JSON.stringify(report.cases.map(c => c.id)));
