// Parser-only downgrade compatibility (not older-host binary unless available).
import assert from 'node:assert/strict';
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { directorFixture, host, read, web } from './reach-timing-fixture.mjs';
import { load as loadV18 } from './v18-batch03/load.mjs';

const out = resolve(host, 'development/v18-consolidation-audit01/REACH-V18-INTEGRATION-STAGE-02C-downgrade.json');
mkdirSync(resolve(out, '..'), { recursive: true });
const report = { taskId: 'REACH-V18-INTEGRATION-STAGE-02C', method: 'parser_only', cases: [] };
const record = (id, pass, detail = {}) => report.cases.push({ id, classification: pass ? 'PASS' : 'FAIL', ...detail });

const { make, step, hasTarget, modules } = await directorFixture();
const { pilot, solar, kernel, journey, timing } = modules;
const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
    new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const wall = Date.parse('2026-12-10T12:00:00Z');
const select = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id: 'local:v17-1' });
const live = make(null, select, timing.localProductionTiming());
const batch = await loadV18([['reach/ReachPilotRoute.ts', '* as pilot']], 3);
const expanded = { ...batch.pilot.reachAstronomicalPilotRoute(live.world, 'D-H', ephemeris, () => wall), id: 'local:v17-1' };
const baseline = { ...select(live.world) };
assert.equal(baseline.stops.length, 250);
assert.equal(expanded.stops.length, 257);

let draw = 1;
Math.random = () => (draw = draw * 16807 % 2147483647) / 2147483647;
const run = make(null, select, timing.localProductionTiming());
run.director.startAstronomicalApproach('halley', 'outbound');
let saved = null;
for (let g = 0; g < 200; g++) {
  const s = run.director.capture();
  if (s.destinationId === 'halley' && s.phase.kind === 'dwell') { saved = s; break; }
  step(run, Math.max(1e-3, s.phase.duration - s.phase.elapsed));
}
const migrated = journey.parseReachJourney(JSON.stringify(saved), expanded, hasTarget(run));
record('original_unmigrated_on_expanded', migrated !== null && migrated.routeIndex !== saved.routeIndex);

let raw = JSON.stringify(saved);
let recovery = null;
const store = {
  journeyKey: 'the-reach:journey:local:v17-1:v10:reach-comoving-chord-v1',
  read: () => raw,
  write: v => { raw = v; },
  readRecovery: () => recovery,
  writeRecovery: v => { recovery = v; },
};
journey.saveReachJourneyCheckpoint(store, expanded, migrated, hasTarget(run));
record('migrated_at_rest_on_expanded', journey.parseReachJourney(store.read(), expanded, hasTarget(run)) !== null);

const legRun = make(null, select, timing.localProductionTiming());
legRun.director.startAstronomicalApproach('iapetus', 'outbound');
let leg = null;
for (let g = 0; g < 320; g++) {
  const s = legRun.director.capture();
  if (s.destinationId === 'iapetus' && s.phase.kind === 'departure' && s.phase.nextId === 'halley') { leg = s; break; }
  step(legRun, Math.max(1e-3, s.phase.duration - s.phase.elapsed));
}
const transitional = journey.parseReachJourney(JSON.stringify(leg), expanded, hasTarget(legRun));
record('migrated_transitional_on_expanded', transitional?.transitionFromRouteLength === 250);
record('parser_downgrade_active_transition_on_baseline', journey.parseReachJourney(JSON.stringify(transitional), baseline, hasTarget(run)) === null);

journey.restorePreExpansionRecoveryCheckpoint(store);
record('explicit_recovery_restores_original', journey.restorePreExpansionRecoveryCheckpoint(store) && raw === JSON.stringify(saved));

report.verdict = report.cases.every(c => c.classification === 'PASS') ? 'pass' : 'fail';
writeFileSync(out, JSON.stringify(report, null, 2));
console.log(report.verdict);
assert.equal(report.verdict, 'pass');