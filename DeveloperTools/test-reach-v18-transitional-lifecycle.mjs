// REACH-V18-INTEGRATION-STAGE-02B: transitionFromRouteLength lifecycle and insertion boundaries.
import assert from 'node:assert/strict';
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { directorFixture, host, read, web } from './reach-timing-fixture.mjs';
import { load as loadV18 } from './v18-batch03/load.mjs';

const outPath = resolve(process.argv[2] || resolve(host,
  'development/v18-consolidation-audit01/REACH-V18-INTEGRATION-STAGE-02C-transitional-lifecycle.json'));
mkdirSync(dirname(outPath), { recursive: true });
const report = { taskId: 'REACH-V18-INTEGRATION-STAGE-02C', cases: [], summary: { pass: 0, fail: 0, blocked: 0 } };
const record = (id, ok, detail = {}) => {
  report.cases.push({ id, verdict: ok ? 'pass' : 'fail', ...detail });
  ok ? report.summary.pass++ : report.summary.fail++;
};
const blocked = (id, reason, detail = {}) => {
  report.cases.push({ id, verdict: 'BLOCKED', reason, ...detail });
  report.summary.blocked++;
};

const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const wall = Date.parse('2026-12-10T12:00:00Z');
Object.defineProperty(globalThis, 'crypto', {
  value: { subtle: globalThis.crypto.subtle, randomUUID: () => '00000000-0000-4004-8000-0000000202b' },
  configurable: true,
});
let draw = 1;
Math.random = () => (draw = draw * 16807 % 2147483647) / 2147483647;

const { make, step, hasTarget, modules } = await directorFixture();
const { pilot, solar, kernel, journey, timing, director: directorModule } = modules;
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
    new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const routeId = 'local:v17-1';
const selectControl = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id: routeId });
const timer = timing.localProductionTiming();
const live = make(null, selectControl, timer);
const batchModules = await loadV18([
  ['reach/ReachV18Registry.ts', '* as registry'], ['reach/ReachPilotRoute.ts', '* as pilot'],
], 3);
const baseline = read(resolve(web, 'src/reach/ReachAudit02Order.json'));
const expandedOrder = [...baseline];
for (const { before, ids } of batchModules.registry.V18_PLACEMENTS)
  expandedOrder.splice(expandedOrder.indexOf(before) + 1, 0, ...ids);
const expandedRoute = { ...batchModules.pilot.reachAstronomicalPilotRoute(live.world, 'D-H', ephemeris, () => wall), id: routeId };
const parse = (state, route = expandedRoute, run = live) =>
  journey.parseReachJourney(JSON.stringify(state), route, hasTarget(run));
const capture = run => JSON.parse(JSON.stringify(run.director.capture()));

function seekDeparture(before, after, limit = 12_000) {
  draw = 1;
  const run = make(null, selectControl, timer);
  for (let g = 0; g < limit; g++) {
    const s = capture(run);
    if (s.destinationId === before && s.phase.kind === 'departure' && s.phase.nextId === after) return { leg: s, run };
    step(run, Math.max(1e-3, s.phase.duration - s.phase.elapsed));
  }
  throw new Error('departure ' + before + ' -> ' + after);
}

const placements = batchModules.registry.V18_PLACEMENTS;
assert.equal(placements.length, 6);
assert.equal(expandedOrder.length, 257);

for (const { before, ids, after } of placements) {
  const inserted = ids.join('+');
  draw = 1;
  const run = make(null, selectControl, timer);
  run.director.startAstronomicalApproach(after, 'outbound');
  let saved = null;
  for (let g = 0; g < 400; g++) {
    const s = capture(run);
    if (s.destinationId === after && s.phase.kind !== 'cruise' && s.phase.kind !== 'departure') { saved = s; break; }
    step(run, Math.max(1e-3, s.phase.duration - s.phase.elapsed));
  }
  assert.ok(saved, 'reach observation at ' + after);
  const migrated = parse(saved, expandedRoute);
  const idx = expandedOrder.indexOf(after);
  record('rest_after_insertion_' + inserted, migrated !== null && migrated.routeIndex === idx,
    { before, after, routeIndex: migrated?.routeIndex });

  if (before.startsWith('star:') || before.startsWith('l-v')) {
    draw = 1;
    const { leg, run: departureRun } = seekDeparture(before, after);
    const migratedLeg = parse(leg, expandedRoute, departureRun);
    const needsTransition = expandedOrder[expandedOrder.indexOf(before) + 1] !== after;
    record('transitional_departure_' + inserted, migratedLeg !== null
      && migratedLeg.phase.nextId === after
      && (!needsTransition || migratedLeg.transitionFromRouteLength === baseline.length),
      { needsTransition, transitionFromRouteLength: migratedLeg?.transitionFromRouteLength, method: 'full_voyage_director' });
  } else {
    draw = 1;
    const run2 = make(null, selectControl, timer);
    run2.director.startAstronomicalApproach(before, 'outbound');
    let leg = null;
    for (let g = 0; g < 320; g++) {
      const s = capture(run2);
      if (s.destinationId === before && s.phase.kind === 'departure' && s.phase.nextId === after) { leg = s; break; }
      step(run2, Math.max(1e-3, s.phase.duration - s.phase.elapsed));
    }
    assert.ok(leg, 'departure ' + before + ' -> ' + after);
    const migratedLeg = parse(leg, expandedRoute, run2);
    const needsTransition = expandedOrder[expandedOrder.indexOf(before) + 1] !== after;
    record('transitional_departure_' + inserted, migratedLeg !== null
      && migratedLeg.phase.nextId === after
      && (!needsTransition || migratedLeg.transitionFromRouteLength === baseline.length),
      { needsTransition, transitionFromRouteLength: migratedLeg?.transitionFromRouteLength });
  }
}

// Full lifecycle: iapetus -> halley transitional departure completes on expanded route.
{
  draw = 1;
  const run = make(null, selectControl, timer);
  run.director.startAstronomicalApproach('iapetus', 'outbound');
  let saved = null;
  for (let g = 0; g < 320; g++) {
    const s = capture(run);
    if (s.destinationId === 'iapetus' && s.phase.kind === 'departure' && s.phase.nextId === 'halley') { saved = s; break; }
    step(run, Math.max(1e-3, s.phase.duration - s.phase.elapsed));
  }
  const migrated = parse(saved, expandedRoute);
  const resumed = make(migrated, selectControl, timer);
  let arrived = false;
  for (let g = 0; g < 400; g++) {
    const s = capture(resumed);
    if (s.destinationId === 'halley' && s.phase.kind !== 'cruise' && s.phase.kind !== 'departure') { arrived = true; break; }
    step(resumed, Math.max(1e-3, s.phase.duration - s.phase.elapsed));
  }
  const final = capture(resumed);
  record('transitional_lifecycle_halley_arrival', arrived
    && final.transitionFromRouteLength === undefined
    && final.destinationId === 'halley',
    { phase: final.phase.kind });
}

report.verdict = report.summary.fail === 0 ? 'pass' : 'fail';
writeFileSync(outPath, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report.summary), report.verdict);
assert.equal(report.summary.fail, 0);