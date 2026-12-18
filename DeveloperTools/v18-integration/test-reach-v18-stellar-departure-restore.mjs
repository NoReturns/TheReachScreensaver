// REACH-V18-STABILIZATION-02R: stellar gateway departure checkpoint restore (250 control + 259 expanded).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { directorFixture, host, parseReachCheckpoint, read, web } from '../reach-timing-fixture.mjs';
import { load as loadV18 } from '../v18-batch03/load.mjs';

const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const fixtureDir = resolve(host, 'development/v18-integration/fixtures');
const { make, modules } = await directorFixture();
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

for (const name of ['star-c10818-departure-m27-250.json', 'star-c83130-departure-hr8799-250.json']) {
  const snap = JSON.parse(readFileSync(resolve(fixtureDir, name), 'utf8'));
  const restored = parseReachCheckpoint(journey, live, controlRoute, snap);
  assert.ok(restored, name + ' on 250-stop control');
  assert.equal(restored.destinationId, snap.destinationId);
  assert.equal(restored.phase.kind, 'departure');
}

const c10818 = JSON.parse(readFileSync(resolve(fixtureDir, 'star-c10818-departure-m27-250.json'), 'utf8'));
const expandedDeparture = parseReachCheckpoint(journey, live, expandedRoute, c10818);
assert.ok(expandedDeparture, 'c10818 departure transitional restore on 259-stop route');
assert.equal(expandedDeparture.phase.nextId, 'l-m27');
assert.equal(expandedDeparture.transitionFromRouteLength, 250);

const bogus = structuredClone(c10818);
bogus.timing.recipe = { recipeId: 'stellar-gateway', revision: 9_999_999 };
assert.equal(parseReachCheckpoint(journey, live, controlRoute, bogus), null, 'unknown recipe revision rejects');

console.log('PASS test-reach-v18-stellar-departure-restore');