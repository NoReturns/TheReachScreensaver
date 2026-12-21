// REACH-V18-INTEGRATION-STAGE-02B: persistence recovery (synthetic store; not owner data).
import assert from 'node:assert/strict';
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { directorFixture, host, read, web } from './reach-timing-fixture.mjs';
import { load as loadV18 } from './v18-batch03/load.mjs';

const outPath = resolve(process.argv[2] || resolve(host,
  'development/v18-consolidation-audit01/REACH-V18-INTEGRATION-STAGE-02C-persistence-recovery.json'));
mkdirSync(dirname(outPath), { recursive: true });
const report = { taskId: 'REACH-V18-INTEGRATION-STAGE-02C', cases: [], summary: { pass: 0, fail: 0 } };
const record = (id, ok, detail = {}) => {
  report.cases.push({ id, verdict: ok ? 'pass' : 'fail', ...detail });
  ok ? report.summary.pass++ : report.summary.fail++;
};

const { make, step, hasTarget, modules } = await directorFixture();
let draw = 1;
Math.random = () => (draw = draw * 16807 % 2147483647) / 2147483647;
const { pilot, solar, kernel, journey, timing } = modules;
const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
    new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const wall = Date.parse('2026-12-10T12:00:00Z');
const selectRoute = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id: 'local:v17-1' });
const live = make(null, selectRoute, timing.localProductionTiming());
const batchModules = await loadV18([['reach/ReachPilotRoute.ts', '* as pilot']], 3);
const expandedRoute = { ...batchModules.pilot.reachAstronomicalPilotRoute(live.world, 'D-H', ephemeris, () => wall), id: 'local:v17-1' };
const baseline = read(resolve(web, 'src/reach/ReachAudit02Order.json'));

function memoryStore(initial = null) {
  let raw = initial;
  let recovery = null;
  let writes = 0;
  const journeyKey = 'the-reach:journey:local:v17-1:v10:reach-comoving-chord-v1';
  return {
    journeyKey,
    read: () => raw,
    write: json => { writes++; raw = json; },
    readRecovery: () => recovery,
    writeRecovery: json => { recovery = json; },
    readRejected: () => null,
    writeRejected: () => {},
    writes,
    snapshot: () => raw,
    recovery: () => recovery,
  };
}

// Pre-migration bytes preserved when expanded parse fails.
{
  const earth = JSON.stringify(live.director.capture());
  const corrupt = earth.replace('"earth"', '"earth-corrupt"');
  const store = memoryStore(corrupt);
  const inspect = journey.inspectReachJourneyStore(store, expandedRoute, hasTarget(live));
  record('pre_migration_reject_preserves_bytes', inspect.state === null && inspect.canWrite === false
    && store.snapshot() === corrupt);
}

// Successful migration may write; simulate host gating on a control-route checkpoint.
{
  draw = 1;
  const run = make(null, selectRoute, timing.localProductionTiming());
  run.director.startAstronomicalApproach('halley', 'outbound');
  let saved = null;
  for (let g = 0; g < 200; g++) {
    const s = JSON.parse(JSON.stringify(run.director.capture()));
    if (s.destinationId === 'halley' && s.phase.kind === 'dwell') { saved = s; break; }
    step(run, Math.max(1e-3, s.phase.duration - s.phase.elapsed));
  }
  assert.ok(saved);
  const migrated = journey.parseReachJourney(JSON.stringify(saved), expandedRoute, hasTarget(live));
  assert.ok(migrated);
  const store = memoryStore(JSON.stringify(saved));
  const inspect = journey.inspectReachJourneyStore(store, expandedRoute, hasTarget(live));
  const ok = inspect.state !== null && inspect.canWrite
    && journey.saveReachJourneyCheckpoint(store, expandedRoute, migrated, hasTarget(live))
    && journey.parseReachJourney(store.read(), expandedRoute, hasTarget(live))?.routeIndex === migrated.routeIndex
    && store.recovery() !== null && JSON.parse(store.recovery()).checkpointBytes === JSON.stringify(saved);
  record('post_parse_save_restart', ok);
}

// Simulated persistence throw does not clear prior raw.
{
  const snap = JSON.stringify(live.director.capture());
  const store = memoryStore(snap);
  const failing = {
    read: () => store.read(),
    write: () => { throw new Error('write rejected'); },
  };
  const state = journey.parseReachJourney(snap, expandedRoute, hasTarget(live));
  let threw = false;
  try { journey.saveReachJourney(failing, state); } catch { threw = true; }
  record('interrupted_write_preserves_read', failing.read() === snap && !threw);
}

// Downgrade: active transitional checkpoint does not reload on the 250-stop route object alone.
{
  draw = 1;
  const run = make(null, selectRoute, timing.localProductionTiming());
  run.director.startAstronomicalApproach('iapetus', 'outbound');
  let raw = null;
  for (let g = 0; g < 320; g++) {
    const s = run.director.capture();
    if (s.destinationId === 'iapetus' && s.phase.kind === 'departure' && s.phase.nextId === 'halley') {
      raw = JSON.stringify(s);
      break;
    }
    step(run, Math.max(1e-3, s.phase.duration - s.phase.elapsed));
  }
  assert.ok(raw);
  const transitional = journey.parseReachJourney(raw, expandedRoute, hasTarget(live));
  assert.ok(transitional?.transitionFromRouteLength);
  const controlOnly = { ...pilot.reachAstronomicalPilotRoute(live.world, 'D-H', ephemeris, () => wall), id: 'local:v17-1' };
  assert.equal(controlOnly.stops.length, baseline.length);
  const downgraded = journey.parseReachJourney(JSON.stringify(transitional), controlOnly, hasTarget(live));
  record('downgrade_rejects_active_transition_on_baseline_route', downgraded === null);
}

// Recovery must not be replaced on subsequent checkpoints.
{
  draw = 1;
  const run = make(null, selectRoute, timing.localProductionTiming());
  run.director.startAstronomicalApproach('halley', 'outbound');
  let saved = null;
  for (let g = 0; g < 200; g++) {
    const s = JSON.parse(JSON.stringify(run.director.capture()));
    if (s.destinationId === 'halley' && s.phase.kind === 'dwell') { saved = s; break; }
    step(run, Math.max(1e-3, s.phase.duration - s.phase.elapsed));
  }
  const migrated = journey.parseReachJourney(JSON.stringify(saved), expandedRoute, hasTarget(live));
  const store = memoryStore(JSON.stringify(saved));
  journey.saveReachJourneyCheckpoint(store, expandedRoute, migrated, hasTarget(live));
  const firstRecovery = store.recovery();
  journey.saveReachJourneyCheckpoint(store, expandedRoute, migrated, hasTarget(live));
  record('recovery_not_overwritten_by_routine_checkpoint', store.recovery() === firstRecovery);
}

// Backup failure blocks migrated write.
{
  draw = 1;
  const run = make(null, selectRoute, timing.localProductionTiming());
  run.director.startAstronomicalApproach('halley', 'outbound');
  let saved = null;
  for (let g = 0; g < 200; g++) {
    const s = JSON.parse(JSON.stringify(run.director.capture()));
    if (s.destinationId === 'halley' && s.phase.kind === 'dwell') { saved = s; break; }
    step(run, Math.max(1e-3, s.phase.duration - s.phase.elapsed));
  }
  const migrated = journey.parseReachJourney(JSON.stringify(saved), expandedRoute, hasTarget(live));
  const store = memoryStore(JSON.stringify(saved));
  store.writeRecovery = () => { throw new Error('recovery write failed'); };
  const blocked = !journey.saveReachJourneyCheckpoint(store, expandedRoute, migrated, hasTarget(live))
    && store.snapshot() === JSON.stringify(saved);
  record('backup_failure_blocks_migrated_write', blocked);
}

// Explicit restore returns exact archived bytes.
{
  draw = 1;
  const run = make(null, selectRoute, timing.localProductionTiming());
  run.director.startAstronomicalApproach('halley', 'outbound');
  let saved = null;
  for (let g = 0; g < 200; g++) {
    const s = JSON.parse(JSON.stringify(run.director.capture()));
    if (s.destinationId === 'halley' && s.phase.kind === 'dwell') { saved = s; break; }
    step(run, Math.max(1e-3, s.phase.duration - s.phase.elapsed));
  }
  const migrated = journey.parseReachJourney(JSON.stringify(saved), expandedRoute, hasTarget(live));
  const store = memoryStore(JSON.stringify(saved));
  journey.saveReachJourneyCheckpoint(store, expandedRoute, migrated, hasTarget(live));
  const ok = journey.restorePreExpansionRecoveryCheckpoint(store)
    && store.snapshot() === JSON.stringify(saved);
  record('explicit_recovery_restore_original_bytes', ok);
}

report.verdict = report.summary.fail === 0 ? 'pass' : 'fail';
writeFileSync(outPath, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report.summary), report.verdict);
assert.equal(report.summary.fail, 0);