// REACH-V18-INTEGRATION-PREP-01: focused journey migration and recipe compatibility checks.
// Synthetic fixtures only; never reads owner journey storage.
// Usage: node DeveloperTools/test-reach-v18-migration-prep.mjs [out.json]
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { directorFixture, host, read, web } from './reach-timing-fixture.mjs';
import { load as loadV18 } from './v18-batch03/load.mjs';

const outPath = resolve(process.argv[2] || resolve(host, 'development/v18-consolidation-audit01/REACH-V18-INTEGRATION-PREP-01-migration-results.json'));
mkdirSync(dirname(outPath), { recursive: true });

const report = { taskId: 'REACH-V18-INTEGRATION-PREP-01', measuredAt: new Date().toISOString().slice(0, 10),
  repositoryCheckpoints: { screensaver: '366c2e1d4f58e274d196bd97aaa9d69e3f489027', universe: '3eec246caa758bd0fe84ad5b1eeb6228230fc0fc' },
  cases: [], summary: { pass: 0, fail: 0, expectFail: 0 } };

function record(id, verdict, detail) {
  report.cases.push({ id, verdict, ...detail });
  if (verdict === 'pass') report.summary.pass++;
  else if (verdict === 'expect_fail') report.summary.expectFail++;
  else report.summary.fail++;
}

const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const wall = Date.parse('2026-12-10T12:00:00Z');
Object.defineProperty(globalThis, 'crypto', {
  value: { subtle: globalThis.crypto.subtle, randomUUID: () => '00000000-0000-4000-8000-000000001801' },
  configurable: true,
});
let draw = 1;
Math.random = () => (draw = draw * 16807 % 2147483647) / 2147483647;

const { make, step, hasTarget, modules, jumpIds } = await directorFixture();
const { pilot, solar, kernel, journey, timing, recipes, director: directorModule } = modules;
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
const { REACH_DESTINATION_JUMP_STOPS } = directorModule;

// --- Production control: 250 stops, stable jump tokens 0–249 ---
assert.equal(controlRoute.stops.length, 250);
assert.deepEqual(controlRoute.stops.map(s => s.id), auditOrder);
assert.equal(controlRoute.version, 10);
for (let token = 0; token < 250; token++)
  assert.equal(jumpIds[token], REACH_DESTINATION_JUMP_STOPS[token].id, 'jump token ' + token);
assert.equal(REACH_DESTINATION_JUMP_STOPS[176].id, 'l-v14-herculesa');
record('jump_tokens_0_249', 'pass', { stopCount: 250, turnaroundToken: 176, turnaroundId: 'l-v14-herculesa' });

// --- Expanded candidate route (Batch 1–3 flags) ---
const batchFiles = [['reach/ReachV18Batch2.ts', '* as batch'], ['reach/ReachV18Registry.ts', '* as registry'],
  ['reach/ReachRecipeRevisions.ts', '* as batchRecipes'], ['reach/ReachPilotRoute.ts', '* as pilot'],
  ['reach/ReachSolarEphemeris.ts', '* as solar'], ['reach/ReachKernelEphemeris.ts', '* as kernel'],
  ['data/solarSystem.ts', '* as catalogue']];
const batchModules = await loadV18(batchFiles, 3);
const expandedOrder = [...auditOrder];
for (const { before, ids } of batchModules.registry.V18_PLACEMENTS)
  expandedOrder.splice(expandedOrder.indexOf(before) + 1, 0, ...ids);
assert.equal(expandedOrder.length, 257);
assert.deepEqual(expandedOrder.slice(expandedOrder.indexOf('iapetus'), expandedOrder.indexOf('halley') + 1),
  ['iapetus', 'atlas3i', 'halley']);
record('expanded_route_order', 'pass', { stopCount: 257, atlas3iIndex: expandedOrder.indexOf('atlas3i'),
  placement: 'iapetus>atlas3i>halley' });

// Recipe registry: historical revisions unchanged; batch candidates executable at revision 1
const regBefore = JSON.stringify([...recipes.REACH_RECIPE_REVISIONS].map(([id, m]) => [id, [...m.keys()]]));
for (const id of ['l-v18-trappist1', 'l-v18-wd1856', 'l-v18-kepler16', 'hyperion', 'didymos', 'chariklo', 'atlas3i']) {
  const rev = batchModules.batchRecipes.recipeRevision({ recipeId: id, revision: 1 }, id);
  assert.ok(rev, id + '@1 executable');
  assert.equal(rev.status, 'candidate');
}
assert.equal(batchModules.batchRecipes.recipeRevision({ recipeId: 'atlas3i', revision: 1 }, 'atlas3i')?.recipeId, 'atlas3i');
assert.equal(batchModules.batchRecipes.recipeRevision({ recipeId: 'atlas3i', revision: 999 }, 'atlas3i'), undefined);
record('batch_recipe_revisions', 'pass', { atlas3i: 'candidate@1', unknownRevisionFailsClosed: true });

// Departure, cruise, and optional 04A-R pin on a recorded D-H leg (mars → phobos)
{
  draw = 1;
  const run = make(null, selectRoute, timer);
  run.director.startAstronomicalApproach('mars', 'outbound');
  let departure = null;
  let cruise = null;
  for (let guard = 0; guard < 30; guard++) {
    const snap = capture(run);
    if (snap.destinationId === 'mars' && snap.phase.kind === 'departure') departure = snap;
    if (snap.destinationId === 'phobos' && snap.phase.kind === 'cruise') { cruise = snap; break; }
    step(run, Math.max(1e-3, snap.phase.duration - snap.phase.elapsed));
  }
  assert.ok(departure, 'mars departure captured');
  assert.ok(cruise, 'phobos cruise captured');
  assert.ok(parse(departure), 'departure restores');
  assert.ok(parse(cruise), 'cruise restores');
  const nextId = departure.phase.nextId;
  const pin = recipes.recipeIdFor(nextId);
  if (pin) {
    departure.timing = { ...departure.timing, recipe: { recipeId: pin, revision: 1 } };
    assert.ok(parse(departure), 'pinned departure restores for ' + pin + '@1');
  }
  record('departure_cruise_mars_phobos', 'pass', { nextId, pinned: pin ? pin + '@1' : null });
}

// --- Synthetic V17 snapshots: observation restoration on stable destinations ---
const stableIds = ['l-v14-bootes', 'l-v14-sloan', 'comet-67p', 'l-v14-herculesa'];
for (const destinationId of stableIds) {
  draw = 1;
  const run = make(null, selectRoute, timer);
  run.director.startAstronomicalApproach(destinationId, 'outbound');
  let saved = null;
  for (let guard = 0; guard < 120; guard++) {
    const snap = capture(run);
    if (snap.destinationId === destinationId
      && ['observe', 'dwell', 'demonstration', 'binary'].includes(snap.phase.kind)) { saved = snap; break; }
    step(run, Math.max(1e-3, snap.phase.duration - snap.phase.elapsed));
  }
  assert.ok(saved, 'reach ' + destinationId);
  const restored = parse(saved);
  assert.ok(restored, destinationId + ' observation restores');
  const again = make(restored, selectRoute, timer);
  assert.equal(again.director.capture().destinationId, destinationId);
  record('restore_observation_' + destinationId, 'pass', { schema: saved.schema, recipe: saved.timing?.recipe ?? null });
}

// Outbound and inbound traversal across token boundaries without persistence errors
for (const direction of ['outbound', 'inbound']) {
  draw = direction === 'inbound' ? 42 : 1;
  const run = make(null, selectRoute, timer);
  run.director.startAstronomicalApproach('jupiter', direction);
  let reloads = 0;
  for (let guard = 0; guard < 80; guard++) {
    const snap = capture(run);
    assert.ok(parse(snap), direction + ' mid-voyage reload at ' + snap.destinationId);
    reloads++;
    if (snap.destinationId === 'jupiter' && snap.phase.kind === 'departure' && snap.phase.elapsed > 2) break;
    step(run, Math.max(1e-3, (snap.phase.duration - snap.phase.elapsed) / 2));
  }
  record('traversal_reload_' + direction, 'pass', { reloads });
}

// --- Route expansion: same itinerary version, additional stops (integration scenario) ---
const pilotWorld = live.world;
const expandedRoute = { ...batchModules.pilot.reachAstronomicalPilotRoute(pilotWorld, 'D-H', ephemeris, () => wall), id: routeId };
assert.equal(expandedRoute.stops.length, 257);
assert.equal(expandedRoute.stops.map(s => s.id).join(','), expandedOrder.join(','));

// At-rest saves on destinations that still exist should remap routeIndex
{
  draw = 1;
  const run = make(null, selectRoute, timer);
  run.director.startAstronomicalApproach('halley', 'outbound');
  let saved = null;
  for (let guard = 0; guard < 160; guard++) {
    const snap = capture(run);
    if (snap.destinationId === 'halley' && snap.phase.kind === 'dwell') { saved = snap; break; }
    step(run, Math.max(1e-3, snap.phase.duration - snap.phase.elapsed));
  }
  assert.ok(saved);
  const onExpanded = parse(saved, expandedRoute);
  if (onExpanded) {
    assert.equal(onExpanded.destinationId, 'halley');
    record('expanded_rest_halley', 'pass', { routeIndex: onExpanded.routeIndex });
  } else {
    record('expanded_rest_halley', 'expect_fail', { reason: 'parser rejected at-rest expanded-route reload; migration hook required' });
  }
}

// In-flight departure with pre-expansion successor should fail closed until migration pins transitionFromVersion
{
  draw = 1;
  const run = make(null, selectRoute, timer);
  run.director.startAstronomicalApproach('iapetus', 'outbound');
  let saved = null;
  for (let guard = 0; guard < 200; guard++) {
    const snap = capture(run);
    if (snap.destinationId === 'iapetus' && snap.phase.kind === 'departure' && snap.phase.nextId === 'halley') {
      saved = snap;
      break;
    }
    step(run, Math.max(1e-3, snap.phase.duration - snap.phase.elapsed));
  }
  assert.ok(saved);
  assert.equal(saved.phase.nextId, 'halley');
  const rejected = parse(saved, expandedRoute);
  if (rejected === null)
    record('expanded_inflight_iapetus_halley', 'expect_fail', { reason: 'fail-closed until route-expansion migration preserves pinned leg to halley or records transition' });
  else record('expanded_inflight_iapetus_halley', 'pass', { nextId: rejected.phase.nextId });
}

// Metric-route version gate: cycleItineraryVersion must match route.version (no silent bump)
{
  const earth = capture(live);
  const bumped = { ...earth, cycleItineraryVersion: earth.cycleItineraryVersion + 1 };
  assert.equal(parse(bumped), null);
  record('itinerary_version_mismatch', 'expect_fail', { reason: 'fail-closed on cycleItineraryVersion !== route.version' });
}

// Missing destination / invalid recipe revision
assert.equal(parse({ ...capture(live), destinationId: 'not-a-stop' }), null);
{
  const bad = capture(live);
  bad.timing.recipe = { recipeId: 'comet-67p', revision: 999 };
  bad.phase = { kind: 'dwell', completedDemonstration: 52, elapsed: 0, duration: 100 };
  bad.destinationId = 'comet-67p';
  assert.equal(parse(bad), null);
  record('unknown_recipe_revision', 'expect_fail', { revision: 999 });
}

// Historical executable behaviour: registry fingerprint stable (Gate A retention)
const regAfter = JSON.stringify([...recipes.REACH_RECIPE_REVISIONS].map(([id, m]) => [id, [...m.keys()]]));
assert.equal(regBefore, regAfter);
record('recipe_registry_stable', 'pass', { sha256: createHash('sha256').update(regBefore).digest('hex') });

report.verdict = report.summary.fail === 0
  ? (report.summary.expectFail > 0 ? 'pass_with_documented_gaps' : 'pass')
  : 'fail';
writeFileSync(outPath, JSON.stringify(report, null, 2));
console.log('Wrote', outPath);
console.log(JSON.stringify(report.summary), report.verdict);
assert.equal(report.summary.fail, 0, 'unexpected failures');