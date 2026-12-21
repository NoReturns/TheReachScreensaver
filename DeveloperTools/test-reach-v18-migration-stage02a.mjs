// REACH-V18-INTEGRATION-STAGE-02A: metric route expansion migration fixtures.
// Synthetic only — never reads owner journey storage.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { directorFixture, host, read, web } from './reach-timing-fixture.mjs';
import { load as loadV18 } from './v18-batch03/load.mjs';

const outPath = resolve(process.argv[2] || resolve(host,
  'development/v18-consolidation-audit01/REACH-V18-INTEGRATION-STAGE-02A-stage-tests.json'));
mkdirSync(dirname(outPath), { recursive: true });

const report = {
  taskId: 'REACH-V18-INTEGRATION-STAGE-02A',
  measuredAt: new Date().toISOString().slice(0, 10),
  cases: [],
  summary: { pass: 0, fail: 0 },
};

function record(id, ok, detail = {}) {
  report.cases.push({ id, verdict: ok ? 'pass' : 'fail', ...detail });
  if (ok) report.summary.pass++;
  else report.summary.fail++;
}

const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const wall = Date.parse('2026-12-10T12:00:00Z');
Object.defineProperty(globalThis, 'crypto', {
  value: { subtle: globalThis.crypto.subtle, randomUUID: () => '00000000-0000-4004-8000-00000000202a' },
  configurable: true,
});
let draw = 1;
Math.random = () => (draw = draw * 16807 % 2147483647) / 2147483647;

const { make, step, hasTarget, modules } = await directorFixture();
const { pilot, solar, kernel, journey, timing } = modules;
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
    new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const routeId = 'local:v17-1';
const selectRoute = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id: routeId });
const timer = timing.localProductionTiming();
const live = make(null, selectRoute, timer);
const controlRoute = selectRoute(live.world);
const parse = (state, route = controlRoute, run = live) =>
  journey.parseReachJourney(JSON.stringify(state), route, hasTarget(run));
const capture = run => JSON.parse(JSON.stringify(run.director.capture()));
const auditOrder = read(resolve(web, 'src/reach/ReachAudit02Order.json'));

const batchModules = await loadV18([
  ['reach/ReachV18Batch2.ts', '* as batch'], ['reach/ReachV18Registry.ts', '* as registry'],
  ['reach/ReachRecipeRevisions.ts', '* as batchRecipes'], ['reach/ReachPilotRoute.ts', '* as pilot'],
  ['reach/ReachSolarEphemeris.ts', '* as solar'], ['reach/ReachKernelEphemeris.ts', '* as kernel'],
  ['data/solarSystem.ts', '* as catalogue'],
], 3);
const expandedOrder = [...auditOrder];
for (const { before, ids } of batchModules.registry.V18_PLACEMENTS)
  expandedOrder.splice(expandedOrder.indexOf(before) + 1, 0, ...ids);
const expandedRoute = { ...batchModules.pilot.reachAstronomicalPilotRoute(live.world, 'D-H', ephemeris, () => wall), id: routeId };

assert.equal(controlRoute.stops.length, 250);
assert.equal(expandedRoute.stops.length, 257);

function until(run, match, guard = 240) {
  for (let i = 0; i < guard; i++) {
    const snap = capture(run);
    if (match(snap)) return snap;
    step(run, Math.max(1e-3, snap.phase.duration - snap.phase.elapsed));
  }
  throw new Error('phase not reached');
}

// 1. Unchanged itinerary (250-stop) still reloads on 250-stop route
{
  draw = 1;
  const run = make(null, selectRoute, timer);
  run.director.startAstronomicalApproach('mars', 'outbound');
  const saved = until(run, s => s.destinationId === 'mars' && s.phase.kind === 'dwell');
  const restored = parse(saved, controlRoute);
  record('unchanged_itinerary_compatibility', restored !== null && restored.routeIndex === saved.routeIndex,
    { destinationId: saved.destinationId });
}

// 2. Expansion before current destination (insertions upstream of halley; rest at halley)
{
  draw = 1;
  const run = make(null, selectRoute, timer);
  run.director.startAstronomicalApproach('halley', 'outbound');
  const saved = until(run, s => s.destinationId === 'halley' && s.phase.kind === 'dwell');
  const baselineIndex = saved.routeIndex;
  const migrated = parse(saved, expandedRoute);
  record('route_expansion_before_current', migrated !== null
    && migrated.destinationId === 'halley'
    && migrated.routeIndex === expandedOrder.indexOf('halley')
    && migrated.routeIndex !== baselineIndex,
    { baselineIndex, expandedIndex: migrated?.routeIndex });
}

// 3. Expansion after current destination (at iapetus, next on expanded route is atlas3i)
{
  draw = 1;
  const run = make(null, selectRoute, timer);
  run.director.startAstronomicalApproach('iapetus', 'outbound');
  const saved = until(run, s => s.destinationId === 'iapetus'
    && s.phase.kind !== 'cruise' && s.phase.kind !== 'departure', 320);
  const migrated = parse(saved, expandedRoute);
  const nextOnExpanded = expandedOrder[expandedOrder.indexOf('iapetus') + 1];
  record('route_expansion_after_current', migrated !== null && nextOnExpanded === 'atlas3i',
    { nextOnExpanded, routeIndex: migrated?.routeIndex });
}

// 4. Migration during observation (dwell at mars on control, reload expanded)
{
  draw = 1;
  const run = make(null, selectRoute, timer);
  run.director.startAstronomicalApproach('mars', 'outbound');
  const saved = until(run, s => s.destinationId === 'mars' && s.phase.kind === 'dwell');
  const migrated = parse(saved, expandedRoute);
  const resumed = make(migrated, selectRoute, timer);
  record('migration_during_observation', migrated !== null
    && resumed.director.capture().destinationId === 'mars',
    { schema: saved.schema });
}

// 5. Migration during cruise
{
  draw = 1;
  const run = make(null, selectRoute, timer);
  run.director.startAstronomicalApproach('mars', 'outbound');
  let saved = null;
  for (let guard = 0; guard < 40; guard++) {
    const snap = capture(run);
    if (snap.destinationId === 'phobos' && snap.phase.kind === 'cruise') { saved = snap; break; }
    step(run, Math.max(1e-3, snap.phase.duration - snap.phase.elapsed));
  }
  assert.ok(saved, 'phobos cruise captured');
  step(run, Math.max(1e-3, saved.phase.duration / 4));
  saved = capture(run);
  const migrated = parse(saved, expandedRoute);
  const resumed = make(migrated, selectRoute, timer);
  record('migration_during_cruise', migrated !== null
    && resumed.director.capture().phase.kind === 'cruise',
    { destinationId: saved.destinationId });
}

// 6. Encounter transition (iapetus departure pinned to halley across insertion)
{
  draw = 1;
  const run = make(null, selectRoute, timer);
  run.director.startAstronomicalApproach('iapetus', 'outbound');
  const saved = until(run, s => s.destinationId === 'iapetus' && s.phase.kind === 'departure' && s.phase.nextId === 'halley');
  const migrated = parse(saved, expandedRoute);
  record('migration_encounter_transition', migrated !== null
    && migrated.phase.nextId === 'halley'
    && migrated.transitionFromRouteLength === auditOrder.length,
    { transitionFromRouteLength: migrated?.transitionFromRouteLength });
}

// 7. Restart following successful migration (director capture round-trip)
{
  draw = 1;
  const run = make(null, selectRoute, timer);
  run.director.startAstronomicalApproach('halley', 'outbound');
  const saved = until(run, s => s.destinationId === 'halley' && s.phase.kind === 'dwell');
  const migrated = parse(saved, expandedRoute);
  const resumed = make(migrated, selectRoute, timer);
  const captured = capture(resumed);
  const reloaded = parse(captured, expandedRoute);
  record('restart_after_migration', reloaded !== null && reloaded.routeIndex === migrated.routeIndex,
    { routeIndex: reloaded?.routeIndex });
}

// 8. Repeated migration attempts (idempotent parse)
{
  draw = 1;
  const run = make(null, selectRoute, timer);
  run.director.startAstronomicalApproach('halley', 'outbound');
  const saved = until(run, s => s.destinationId === 'halley' && s.phase.kind === 'dwell');
  const first = parse(saved, expandedRoute);
  const second = parse({ ...saved, routeIndex: first.routeIndex }, expandedRoute);
  const third = parse(JSON.parse(JSON.stringify(first)), expandedRoute);
  record('repeated_migration_idempotent', first !== null && second !== null && third !== null
    && first.routeIndex === second.routeIndex && second.routeIndex === third.routeIndex);
}

// 9. Missing destination identity
{
  const earth = capture(live);
  record('missing_destination_identity', parse({ ...earth, destinationId: 'not-a-real-stop' }, expandedRoute) === null);
}

// 10. Duplicate destination identity in synthetic route payload
{
  const dupStops = expandedRoute.stops.slice();
  dupStops.splice(40, 0, { ...dupStops[40] });
  const dupRoute = { ...expandedRoute, stops: dupStops };
  const earth = capture(live);
  let rejected = true;
  try { rejected = parse(earth, dupRoute) === null; } catch { rejected = true; }
  record('duplicate_destination_identity', rejected);
}

// 11. Corrupted persistence input
record('corrupted_persistence_input', parse('{not-json', expandedRoute) === null);

// 12. Unsupported schema (schema 2 on non-expedition id)
{
  const earth = capture(live);
  record('unsupported_schema_handling', parse({ ...earth, schema: 2, itinerary: { id: 'solar-system-41', version: 10 } },
    expandedRoute) === null);
}

// 13. Interrupted migration / rejected write safety (inspectReachJourneyStore)
{
  const raw = JSON.stringify(capture(live));
  const store = { read: () => raw, write() { throw new Error('disk full'); } };
  const inspect = journey.inspectReachJourneyStore(store, controlRoute, hasTarget(live));
  record('interrupted_migration_persistence', inspect.state !== null && inspect.canWrite === true,
    { canWrite: inspect.canWrite });
}

// 14. Preservation of timing, history, deterministic fields
{
  draw = 1;
  const run = make(null, selectRoute, timer);
  run.director.startAstronomicalApproach('l-v14-bootes', 'outbound');
  const saved = until(run, s => s.destinationId === 'l-v14-bootes' && s.phase.kind === 'dwell');
  const before = { timing: saved.timing, odometer: saved.odometer, simulation: saved.simulation, direction: saved.direction };
  const migrated = parse(saved, expandedRoute);
  record('preserve_timing_history', migrated !== null
    && JSON.stringify(migrated.timing) === JSON.stringify(before.timing)
    && migrated.odometer.roundTrips === before.odometer.roundTrips
    && migrated.simulation.jd === before.simulation.jd
    && migrated.direction === before.direction);
}

// 15. Recipe validation gate retained on expanded route
{
  const bad = capture(live);
  bad.destinationId = 'comet-67p';
  bad.timing.recipe = { recipeId: 'comet-67p', revision: 999 };
  bad.phase = { kind: 'dwell', completedDemonstration: 52, elapsed: 0, duration: 100 };
  record('recipe_validation_fail_closed', parse(bad, expandedRoute) === null);
}

report.verdict = report.summary.fail === 0 ? 'pass' : 'fail';
writeFileSync(outPath, JSON.stringify(report, null, 2));
console.log('Wrote', outPath);
console.log(JSON.stringify(report.summary), report.verdict);
assert.equal(report.summary.fail, 0);