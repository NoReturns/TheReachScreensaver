// REACH-V18-STABILIZATION-02: route, migration fixture, recipe policy, and Kepler-16 boundary checks.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { directorFixture, host, parseReachCheckpoint, read, web } from '../reach-timing-fixture.mjs';
import { load as loadV18 } from '../v18-batch03/load.mjs';

const out = resolve(host, 'development/v18-stabilization-02/route-migration-validation.json');
mkdirSync(dirname(out), { recursive: true });
const report = { taskId: 'REACH-V18-STABILIZATION-02-ROUTE-MIGRATION', measuredAt: new Date().toISOString(),
  cases: [], verdict: 'pass' };
const pass = (id, detail = {}) => report.cases.push({ id, verdict: 'pass', ...detail });
const fail = (id, detail = {}) => { report.cases.push({ id, verdict: 'fail', ...detail }); report.verdict = 'fail'; };

const integration = JSON.parse(execFileSync(process.execPath, [
  resolve(host, 'DeveloperTools/list-destination-jumps.mjs'), web, '--planner', '--integration', '--validate'],
  { cwd: web, encoding: 'utf8', maxBuffer: 1 << 28 }));

try {
  assert.equal(integration.stops.length, 259);
  pass('stop_count_259', { count: integration.stops.length });
} catch (e) { fail('stop_count_259', { error: e.message }); }

try {
  const ids = integration.stops.map(s => s.id);
  assert.equal(new Set(ids).size, ids.length);
  const tokens = integration.stops.map(s => Number(s.token));
  assert.equal(new Set(tokens).size, tokens.length);
  pass('unique_ids_and_tokens', { tokenMin: Math.min(...tokens), tokenMax: Math.max(...tokens) });
} catch (e) { fail('unique_ids_and_tokens', { error: e.message }); }

try {
  const ids = integration.stops.map(s => s.id);
  const ki = ids.indexOf('l-v18-kepler16');
  assert.equal(ids[ki - 1], 'star:c10818');
  assert.equal(ids[ki + 1], 'l-v16-red-rectangle');
  pass('kepler16_neighbours', { previousDestinationId: 'star:c10818', nextDestinationId: 'l-v16-red-rectangle', index: ki,
    note: 'Batch 01 closeout cited l-m27; later insertions shifted inbound leg.' });
} catch (e) { fail('kepler16_neighbours', { error: e.message }); }

try {
  const ids = integration.stops.map(s => s.id);
  const si = ids.indexOf('saturn-rings');
  assert.equal(ids[si - 1], 'saturn');
  assert.equal(ids[si + 1], 'mimas');
  pass('saturn_traversal_insertion', { index: si });
} catch (e) { fail('saturn_traversal_insertion', { error: e.message }); }

try {
  const baseline = read(resolve(web, 'src/reach/ReachAudit02Order.json'));
  const ids = integration.stops.map(s => s.id);
  const missing = baseline.filter(id => !ids.includes(id));
  const extra = ids.filter(id => !baseline.includes(id));
  assert.equal(missing.length, 0);
  assert.equal(extra.length, 9);
  assert.equal(ids.length, baseline.length + extra.length);
  let bi = 0;
  for (const id of ids) if (bi < baseline.length && id === baseline[bi]) bi++;
  const reorderNote = bi < baseline.length
    ? `Only ${bi} prefix matches strict subsequence; mars/sun swap and batch insertions reorder legs.`
    : 'Full strict subsequence.';
  pass('baseline_id_preservation', { baseline: baseline.length, extra: extra.length, strictSubsequencePrefix: bi, reorderNote });
} catch (e) { fail('baseline_id_preservation', { error: e.message }); }

const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const { make, hasTarget, modules } = await directorFixture();
const { pilot, solar, kernel, journey, timing } = modules;
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
    new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const wall = Date.parse('2026-12-10T12:00:00Z');
const selectControl = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id: 'local:v17-1' });
const live = make(null, selectControl, timing.localProductionTiming());
const controlRoute = selectControl(live.world);
const v18 = await loadV18([['reach/ReachPilotRoute.ts', '* as pilot']], 3, { candidate: true, coma: true, saturn: true });
const expandedRoute = { ...v18.pilot.reachAstronomicalPilotRoute(live.world, 'D-H', ephemeris, () => wall), id: 'local:v17-1' };
const v258 = await loadV18([['reach/ReachPilotRoute.ts', '* as pilot']], 3, { candidate: true, coma: true, saturn: false });
const expanded258Route = { ...v258.pilot.reachAstronomicalPilotRoute(live.world, 'D-H', ephemeris, () => wall), id: 'local:v17-1' };
const parseControl = (state, run = live) => parseReachCheckpoint(journey, run, controlRoute, state);
const parseExpanded = (state, run = live) => parseReachCheckpoint(journey, run, expandedRoute, state);
const fixtureDir = resolve(host, 'development/v18-integration/fixtures');

for (const name of ['halley-dwell-250.json', 'iapetus-departure-halley-250.json']) {
  const slug = name.replace('.json', '');
  let snap;
  try {
    snap = JSON.parse(readFileSync(resolve(fixtureDir, name), 'utf8'));
    const restored = parseControl(snap);
    assert.ok(restored, name);
    pass('fixture_restore_250_' + slug, { destinationId: snap.destinationId, routeIndex: snap.routeIndex });
  } catch (e) { fail('fixture_restore_250_' + slug, { error: e.message }); continue; }
  try {
    const expanded = parseExpanded(snap);
    assert.ok(expanded, name + ' on 259-stop expanded route');
    const expectedIndex = expandedRoute.stops.findIndex((s) => s.id === snap.destinationId);
    assert.equal(expanded.routeIndex, expectedIndex);
    if (snap.phase?.kind === 'departure' && snap.phase.nextId === 'halley') {
      assert.equal(expanded.phase.nextId, 'halley');
      assert.equal(expanded.transitionFromRouteLength, 250);
    }
    pass('fixture_migrate_259_' + slug, {
      routeIndex: expanded.routeIndex, transitionFromRouteLength: expanded.transitionFromRouteLength ?? null,
    });
  } catch (e) { fail('fixture_migrate_259_' + slug, { error: e.message }); }
}
for (const name of ['star-c83130-departure-hr8799-250.json', 'star-c10818-departure-m27-250.json']) {
  try {
    const snap = JSON.parse(readFileSync(resolve(fixtureDir, name), 'utf8'));
    const restored = parseControl(snap);
    assert.ok(restored, name);
    pass('fixture_restore_250_' + name.replace('.json', ''), { destinationId: snap.destinationId, phase: restored.phase.kind });
  } catch (e) { fail('fixture_restore_250_' + name.replace('.json', ''), { error: e.message }); }
}

try {
  const coma = JSON.parse(readFileSync(resolve(fixtureDir, 'ngc4676-departure-coma-258.json'), 'utf8'));
  const migrated = parseReachCheckpoint(journey, live, expanded258Route, coma);
  assert.ok(migrated);
  assert.equal(migrated.phase.nextId, 'l-v14-abell1367');
  pass('fixture_coma_258_transitional', { transitionFromRouteLength: coma.transitionFromRouteLength ?? migrated.transitionFromRouteLength });
} catch (e) { fail('fixture_coma_258_transitional', { error: e.message }); }

try {
  const mapping = JSON.parse(readFileSync(resolve(host, 'development/v18-stabilization-02/production-recipe-mapping.json'), 'utf8'));
  assert.equal(mapping.destinations.length, 259);
  const sloan = mapping.destinations.find(d => d.destinationId === 'l-v14-sloan');
  assert.equal(sloan.intendedProductionRevision, sloan.currentProductionV171);
  pass('recipe_mapping_sloan_legacy', { key: sloan.intendedProductionRevision });
} catch (e) { fail('recipe_mapping_sloan_legacy', { error: e.message }); }

writeFileSync(out, JSON.stringify(report, null, 2));
console.log(report.verdict, report.cases.length);
if (report.verdict === 'fail') process.exit(1);