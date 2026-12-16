// Coma insertion boundary on 258-stop integration successor (synthetic voyage only).
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { directorFixture, host, read, web } from '../reach-timing-fixture.mjs';
import { load as loadV18 } from '../v18-batch03/load.mjs';

const coma = process.env.REACH_INTEGRATION_COMA === '1' || process.argv.includes('--coma');
if (!coma) {
  console.log(JSON.stringify({ taskId: 'REACH-V18-INTEGRATION-STAGE-03B-coma-boundary', verdict: 'skip', reason: 'no --coma' }));
  process.exit(0);
}

const outPath = resolve(host, 'development/v18-consolidation-audit01/REACH-V18-INTEGRATION-STAGE-03B-coma-insertion-boundary.json');
mkdirSync(dirname(outPath), { recursive: true });
const report = { taskId: 'REACH-V18-INTEGRATION-STAGE-03B-coma-boundary', cases: [], verdict: 'pass' };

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

const batch = await loadV18([
  ['reach/ReachV18Registry.ts', '* as registry'],
  ['reach/ReachPilotRoute.ts', '* as pilot'],
  ['reach/ReachV18IntegrationGate.ts', '* as gate'],
], 3, { candidate: true, coma: true });
const baseline = read(resolve(web, 'src/reach/ReachAudit02Order.json'));
const live = make(null, selectControl, timer);
const expandedRoute = { ...batch.pilot.reachAstronomicalPilotRoute(live.world, 'D-H', ephemeris, () => wall), id: routeId };
const ids = expandedRoute.stops.map(s => s.id);
assert.equal(ids.length, 258);
assert.equal(batch.gate.REACH_V18_SUCCESSOR_STOP_COUNT, 258);
const comaIdx = ids.indexOf('l-v18-coma');
assert.ok(comaIdx > 0);
assert.equal(ids[comaIdx - 1], 'l-v15-ngc4676');
assert.equal(ids[comaIdx + 1], 'l-v14-abell1367');

const parse = (state, route = expandedRoute, run = live) =>
  journey.parseReachJourney(JSON.stringify(state), route, hasTarget(run));
const capture = run => JSON.parse(JSON.stringify(run.director.capture()));

function seekDeparture(before, after, limit = 14_000) {
  draw = 1;
  const run = make(null, selectControl, timer);
  for (let g = 0; g < limit; g++) {
    const s = capture(run);
    if (s.destinationId === before && s.phase.kind === 'departure' && s.phase.nextId === after) return { leg: s, run };
    step(run, Math.max(1e-3, s.phase.duration - s.phase.elapsed));
  }
  throw new Error(`departure ${before} -> ${after} not reached`);
}

const { leg, run } = seekDeparture('l-v15-ngc4676', 'l-v14-abell1367');
assert.equal(leg.phase.nextId, 'l-v14-abell1367');
const migrated = parse(leg, expandedRoute, run);
assert.ok(migrated);
assert.equal(migrated.phase.nextId, 'l-v14-abell1367');
assert.equal(migrated.transitionFromRouteLength, baseline.length);
report.cases.push({ id: 'transitional_departure_ngc4676_pinned_abell1367', verdict: 'pass',
  transitionFromRouteLength: migrated.transitionFromRouteLength, nextId: migrated.phase.nextId,
  note: 'inserted l-v18-coma visited during continued transitional departure' });

{
  draw = 1;
  const run = make(null, selectControl, timer);
  run.director.startAstronomicalApproach('l-v14-abell1367', 'outbound');
  let saved = null;
  for (let g = 0; g < 400; g++) {
    const s = capture(run);
    if (s.destinationId === 'l-v14-abell1367' && s.phase.kind !== 'cruise' && s.phase.kind !== 'departure') { saved = s; break; }
    step(run, Math.max(1e-3, s.phase.duration - s.phase.elapsed));
  }
  assert.ok(saved);
  const remapped = parse(saved, expandedRoute, run);
  assert.ok(remapped);
  assert.equal(remapped.routeIndex, comaIdx + 1);
  report.cases.push({ id: 'rest_after_insertion_coma', verdict: 'pass', routeIndex: remapped.routeIndex });
}

writeFileSync(outPath, JSON.stringify(report, null, 2));
console.log(report.verdict, JSON.stringify(report.cases.map(c => c.id)));