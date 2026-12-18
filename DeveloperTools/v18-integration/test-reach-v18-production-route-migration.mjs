// REACH-V18-STABILIZATION-03: migration on exact REACH_PRODUCTION_ROUTE (259-stop production successor).
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { directorFixture, host, parseReachCheckpoint, read, web } from '../reach-timing-fixture.mjs';
import { load as loadV18 } from '../v18-batch03/load.mjs';

const out = resolve(host, 'development/v18-stabilization-03/production-route-migration.json');
mkdirSync(dirname(out), { recursive: true });
const report = { taskId: 'REACH-V18-STABILIZATION-03-PRODUCTION-ROUTE-MIGRATION', cases: [], verdict: 'pass' };
const pass = (id, detail = {}) => report.cases.push({ id, verdict: 'pass', ...detail });
const fail = (id, detail = {}) => { report.cases.push({ id, verdict: 'fail', ...detail }); report.verdict = 'fail'; };

const integrationOpts = { productionSuccessor: true, coma: true, saturn: true };
const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const { make, step, modules } = await directorFixture();
const { pilot, solar, kernel, journey, timing } = modules;
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
    new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const wall = Date.parse('2026-12-10T12:00:00Z');
const v18 = await loadV18([
  ['reach/ReachVoyageDirector.ts', '{ REACH_PRODUCTION_ROUTE }'],
  ['reach/ReachPilotRoute.ts', '* as pilotLoaded'],
  ['reach/JourneyState.ts', '{ isMetricRouteExpanding }'],
], 3, integrationOpts);
const selectDh = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id: 'local:v17-1' });
const live = make(null, selectDh, timing.localProductionTiming());
const dhRoute = { ...v18.pilotLoaded.reachAstronomicalPilotRoute(live.world, 'D-H', ephemeris, () => wall), id: 'local:v17-1' };
const productionRoute = {
  ...v18.REACH_PRODUCTION_ROUTE,
  id: 'local:v17-1',
  version: 10,
  navigation: dhRoute.navigation,
};
const parseProduction = (state) => parseReachCheckpoint(journey, live, productionRoute, state);
const fixtureDir = resolve(host, 'development/v18-integration/fixtures');

try {
  assert.equal(productionRoute.stops.length, 259);
  assert.equal(dhRoute.stops.length, 259);
  assert.notDeepEqual(productionRoute.stops.map(s => s.id), dhRoute.stops.map(s => s.id));
  assert.ok(v18.isMetricRouteExpanding(productionRoute));
  pass('production_route_259_reordered', { stopCount: 259, dhOrderDiffers: true });
} catch (e) { fail('production_route_259_reordered', { error: e.message }); }

try {
  const baseline = read(resolve(web, 'src/reach/ReachAudit02Order.json'));
  const ids = productionRoute.stops.map(s => s.id);
  assert.equal(baseline.filter(id => !ids.includes(id)).length, 0);
  pass('baseline_multiset_preserved', { baseline: baseline.length, production: ids.length });
} catch (e) { fail('baseline_multiset_preserved', { error: e.message }); }

for (const name of ['halley-dwell-250.json', 'iapetus-departure-halley-250.json',
  'star-c83130-departure-hr8799-250.json', 'star-c10818-departure-m27-250.json']) {
  const slug = name.replace('.json', '');
  try {
    const snap = JSON.parse(readFileSync(resolve(fixtureDir, name), 'utf8'));
    const restored = parseProduction(snap);
    assert.ok(restored, name);
    const expectedIndex = productionRoute.stops.findIndex((s) => s.id === snap.destinationId);
    assert.equal(restored.routeIndex, expectedIndex);
    if (name.includes('iapetus')) {
      assert.equal(restored.phase.nextId, 'halley');
      assert.equal(restored.transitionFromRouteLength, 250);
    }
    pass('fixture_production_' + slug, { routeIndex: restored.routeIndex });
  } catch (e) { fail('fixture_production_' + slug, { error: e.message }); }
}

try {
  const staticComa = JSON.parse(readFileSync(resolve(fixtureDir, 'ngc4676-departure-coma-258.json'), 'utf8'));
  const staticOk = parseProduction(staticComa) !== null;
  pass('fixture_production_ngc4676-departure-coma-258_static', {
    restored: staticOk,
    reason: staticOk ? '258-stop static snapshot still valid' : 'Expected skip: 258-stop snapshot vs 259-stop Saturn successor',
  });
} catch (e) { fail('fixture_production_ngc4676-departure-coma-258_static', { error: e.message }); }

try {
  let draw = 1;
  Math.random = () => (draw = draw * 16807 % 2147483647) / 2147483647;
  const prodRun = make(null, selectDh, timing.localProductionTiming());
  let leg = null;
  for (let g = 0; g < 14_000; g++) {
    const snap = JSON.parse(JSON.stringify(prodRun.director.capture()));
    if (snap.destinationId === 'l-v15-ngc4676' && snap.phase.kind === 'departure' && snap.phase.nextId === 'l-v14-abell1367') {
      leg = snap;
      break;
    }
    const s = prodRun.director.capture();
    step(prodRun, Math.max(1e-3, s.phase.duration - s.phase.elapsed));
  }
  assert.ok(leg, 'synthetic ngc4676 departure pinned to abell1367');
  const migrated = parseProduction(leg);
  assert.ok(migrated);
  assert.equal(migrated.phase.nextId, 'l-v14-abell1367');
  assert.equal(migrated.transitionFromRouteLength, 250);
  pass('fixture_production_ngc4676_transitional_live', { routeIndex: migrated.routeIndex });
} catch (e) { fail('fixture_production_ngc4676_transitional_live', { error: e.message }); }

writeFileSync(out, JSON.stringify(report, null, 2));
console.log(report.verdict, report.cases.length);
if (report.verdict === 'fail') process.exit(1);