// Write isolated V18 migration checkpoint fixtures (never owner data).
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { directorFixture, host, read, web } from '../reach-timing-fixture.mjs';
import { load as loadV18 } from '../v18-batch03/load.mjs';

const outDir = resolve(host, 'development/v18-integration/fixtures');
mkdirSync(outDir, { recursive: true });
const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const { make, step, hasTarget, modules } = await directorFixture();
const { pilot, solar, kernel, timing, journey } = modules;
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
    new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const wall = Date.parse('2026-12-10T12:00:00Z');
const select = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id: 'local:v17-1' });
const baseline = read(resolve(web, 'src/reach/ReachAudit02Order.json'));
let draw = 1;
Math.random = () => (draw = draw * 16807 % 2147483647) / 2147483647;

async function seekDeparture(before, after) {
  draw = 1;
  const run = make(null, select, timing.localProductionTiming());
  for (let g = 0; g < 12_000; g++) {
    const s = run.director.capture();
    if (s.destinationId === before && s.phase.kind === 'departure' && s.phase.nextId === after) return s;
    step(run, Math.max(1e-3, s.phase.duration - s.phase.elapsed));
  }
  throw new Error(`departure ${before} -> ${after} not reached`);
}

async function seekObservation(destinationId) {
  draw = 1;
  const run = make(null, select, timing.localProductionTiming());
  for (let g = 0; g < 12_000; g++) {
    const s = run.director.capture();
    if (s.destinationId === destinationId && s.phase.kind !== 'cruise' && s.phase.kind !== 'departure') return s;
    step(run, Math.max(1e-3, s.phase.duration - s.phase.elapsed));
  }
  throw new Error(`observation at ${destinationId} not reached`);
}

const halley = await seekObservation('halley');
assert.equal(halley.routeIndex, baseline.indexOf('halley'));
writeFileSync(resolve(outDir, 'halley-dwell-250.json'), JSON.stringify(halley));
writeFileSync(resolve(outDir, 'iapetus-departure-halley-250.json'),
  JSON.stringify(await seekDeparture('iapetus', 'halley')));
writeFileSync(resolve(outDir, 'star-c83130-departure-hr8799-250.json'),
  JSON.stringify(await seekDeparture('star:c83130', 'l-v17-hr8799')));
writeFileSync(resolve(outDir, 'star-c10818-departure-m27-250.json'),
  JSON.stringify(await seekDeparture('star:c10818', 'l-m27')));
if (process.env.REACH_INTEGRATION_COMA === '1' || process.argv.includes('--coma')) {
  const batch = await loadV18([['reach/ReachPilotRoute.ts', '* as pilot']], 3, { candidate: true, coma: true });
  const controlRun = make(null, select, timing.localProductionTiming());
  const expandedRoute = { ...batch.pilot.reachAstronomicalPilotRoute(controlRun.world, 'D-H', ephemeris, () => wall),
    id: 'local:v17-1' };
  const leg250 = await seekDeparture('l-v15-ngc4676', 'l-v14-abell1367');
  const migrated = journey.parseReachJourney(JSON.stringify(leg250), expandedRoute, hasTarget(controlRun));
  assert.ok(migrated);
  assert.equal(migrated.phase.nextId, 'l-v14-abell1367');
  assert.equal(migrated.transitionFromRouteLength, baseline.length);
  writeFileSync(resolve(outDir, 'ngc4676-departure-coma-258.json'), JSON.stringify(migrated));
}
console.log('Wrote migration fixtures to', outDir);