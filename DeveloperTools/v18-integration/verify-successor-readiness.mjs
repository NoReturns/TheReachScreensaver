// Validates isolated 257-stop successor bindings without production activation.
import assert from 'node:assert/strict';
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { load as loadV18 } from '../v18-batch03/load.mjs';
import { directorFixture, host, read, web } from '../reach-timing-fixture.mjs';

const out = resolve(host, 'development/v18-consolidation-audit01/REACH-V18-INTEGRATION-STAGE-03B-successor-readiness.json');
mkdirSync(resolve(out, '..'), { recursive: true });
const coma = process.env.REACH_INTEGRATION_COMA === '1' || process.argv.includes('--coma');
const batch = await loadV18([
  ['reach/ReachV18Registry.ts', '* as registry'],
  ['reach/ReachPilotRoute.ts', '* as pilot'],
  ['reach/ReachV18IntegrationGate.ts', '* as gate'],
], 3, { candidate: true, coma });
const { make, modules } = await directorFixture();
const { pilot, solar, kernel, timing } = modules;
const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
    new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const wall = Date.parse('2026-12-10T12:00:00Z');
const select = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id: 'local:v17-1' });
const live = make(null, select, timing.localProductionTiming());
const route = { ...batch.pilot.reachAstronomicalPilotRoute(live.world, 'D-H', ephemeris, () => wall), id: 'local:v17-1', version: 10 };
const ids = route.stops.map(stop => stop.id);
const placements = batch.registry.V18_PLACEMENTS;
const cases = [];
for (const { before, ids: added, after } of placements) {
  const at = ids.indexOf(before);
  assert.ok(at >= 0);
  assert.deepEqual(ids.slice(at + 1, at + 1 + added.length), [...added]);
  assert.equal(ids[at + added.length + 1], after);
  cases.push({ placement: `${before}+${added.join('+')}`, pass: true });
}
const baseline = read(resolve(web, 'src/reach/ReachAudit02Order.json'));
assert.equal(ids.length, batch.gate.REACH_V18_SUCCESSOR_STOP_COUNT);
assert.equal(batch.gate.REACH_V18_INTEGRATION_ITINERARY_VERSION, 10);
assert.equal(batch.gate.reachV18ProductionItineraryLocked(baseline.length), true);
const report = { taskId: 'REACH-V18-INTEGRATION-STAGE-03B', stopCount: ids.length, expected: batch.gate.REACH_V18_SUCCESSOR_STOP_COUNT,
  placements: cases.length, cases, verdict: 'pass' };
writeFileSync(out, JSON.stringify(report, null, 2));
console.log(report.verdict, ids.length);