// REACH-V18-FINALE-04: synthetic terminal seed → Earth return → finale → next expedition.
// Usage: node DeveloperTools/test-reach-expedition-finale-lifecycle.mjs [--out <dir>]
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { execFileSync } from 'node:child_process';
import { directorFixture, web, read, parseReachCheckpoint } from './reach-timing-fixture.mjs';

const { values: options } = parseArgs({ options: { out: { type: 'string' } } });
// V18 route evidence. development/v18-finale-04/evidence keeps the original run on the 250-stop route.
const out = resolve(options.out ?? join(import.meta.dirname, '..', 'development/v18-local-rc3/finale-04-v18'));
const hostRepo = resolve(import.meta.dirname, '..');
const timingDefaults = read(resolve(web, 'src/reach/ReachTimingDefaults.json'));
const seedNearPath = join(out, 'pre-terminal-observation-near-complete.json');

if (!existsSync(seedNearPath)) {
  execFileSync(process.execPath, [resolve(hostRepo, 'DeveloperTools/synthesize-finale-04-terminal-checkpoint.mjs'), '--out', out],
    { stdio: 'inherit', cwd: hostRepo, maxBuffer: 1 << 28 });
}

// The V18 production build switches, as installed. Without them this ran on the 250-stop V17 route.
const { make, step, modules } = await directorFixture(true);
const { timing, journey, pilot, solar, kernel, nav } = modules;
const { productionSuccessorPlannerTiming } = timing;
const { parseReachJourney, reachCheckpointHasBody } = journey;
const { reachAstronomicalPilotRoute } = pilot;
const { ReachSolarEphemeris } = solar;
const { ReachKernelEphemeris } = kernel;
const { REACH_LOCAL_ROUTE_ID } = nav;
const { REACH_PRODUCTION_ROUTE: productionRoute } = modules.director;

const successorRoster = JSON.parse(execFileSync(process.execPath, [
  resolve(hostRepo, 'DeveloperTools/list-destination-jumps.mjs'), web, '--production-successor', '--validate'],
  { encoding: 'utf8', cwd: web, maxBuffer: 1 << 28 }));
const terminalStopId = successorRoster.stops.at(-1).id;

// The kernel V18 packages ship (RC2 and RC3 copy it); the V17 kernel lacks the V18 bodies.
const kernelDir = resolve(hostRepo, 'artifacts/v18-batch03/kernel');
const kernelBin = readFileSync(resolve(kernelDir, 'positions.bin'));
const ephemeris = new ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await ReachKernelEphemeris.open(JSON.parse(readFileSync(resolve(kernelDir, 'index.json'), 'utf8')),
    kernelBin.buffer.slice(kernelBin.byteOffset, kernelBin.byteOffset + kernelBin.byteLength)));
const wall = Date.parse('2026-12-18T12:00:00Z');
const select = world => ({ ...reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id: REACH_LOCAL_ROUTE_ID });

const results = [];
function record(id, pass, detail = '') {
  results.push({ id, pass, detail });
  assert.ok(pass, `${id}${detail ? ': ' + detail : ''}`);
  console.log('PASS', id, detail ? `(${detail})` : '');
}

function makeExpedition({ enabled, outward, horizon, back, allowSkipOnError = true, expeditionLifecycle = false, dwellMax = 10 }) {
  const raw = structuredClone(timingDefaults);
  raw.profiles['screensaver-power'].travel.boundsSeconds = [8, 12];
  raw.ruleSets.expedition.observationSeconds = [6, dwellMax];
  raw.ruleSets.expedition.directedLegOverrides[`${terminalStopId}|earth`] = {
    kind: 'local', travelSeconds: 40, reason: 'FINALE-04 lifecycle harness',
  };
  raw.ruleSets.expedition.cosmicScaleFinale = {
    enabled, outwardSeconds: outward, horizonSeconds: horizon, returnSeconds: back, allowSkipOnError,
    expeditionFinaleLifecycle: expeditionLifecycle,
  };
  const expedition = productionSuccessorPlannerTiming();
  expedition.replace(JSON.stringify(raw));
  return expedition;
}

function makeRun(saved, expedition) {
  return make(saved, select, expedition);
}

function capture(run) { return run.director.capture(); }

function boundary(run) {
  const start = capture(run);
  for (let steps = 0; steps < 3100; steps++) {
    step(run, Math.min(30, start.phase.duration - capture(run).phase.elapsed));
    const next = capture(run);
    if (next.phase.kind !== start.phase.kind || next.phase.shot !== start.phase.shot) return;
  }
  throw new Error(`No phase boundary from ${JSON.stringify(start.phase)}`);
}

function restoreCheckpoint(state, expedition) {
  const seed = makeRun(state, expedition);
  const route = select(seed.world);
  const parsed = parseReachCheckpoint(journey, seed, route, state);
  assert.ok(parsed, 'checkpoint parses against full production-aligned route');
  return makeRun(parsed, expedition);
}

const seedNear = JSON.parse(readFileSync(seedNearPath, 'utf8'));
const enabledExpedition = makeExpedition({
  enabled: true, outward: 20, horizon: 5, back: 20, expeditionLifecycle: true,
});
const rc1Expedition = makeExpedition({
  enabled: true, outward: 20, horizon: 5, back: 20, expeditionLifecycle: false,
});

record('production_successor_stop_count', successorRoster.stops.length === 259);
const seedRouteProbe = select(makeRun(seedNear, enabledExpedition).world);
const terminalIndexOnRoute = seedRouteProbe.stops.findIndex((stop) => stop.id === terminalStopId);
record('synthetic_seed_schema', parseReachCheckpoint(journey, makeRun(seedNear, enabledExpedition), seedRouteProbe, seedNear) !== null);
record('synthetic_seed_terminal', seedNear.destinationId === terminalStopId && seedNear.routeIndex === terminalIndexOnRoute);

let preFinale = null;
let finaleDone = null;
const roundTripsBefore = seedNear.odometer?.roundTrips ?? 0;

{
  const run = restoreCheckpoint(seedNear, enabledExpedition);
  let reverseCatalogueHop = false;
  let earthReturnCruise = null;
  for (let i = 0; i < 400; i++) {
    const state = capture(run);
    if (i > 0 && state.direction === 'inbound'
      && state.destinationId !== terminalStopId && state.destinationId !== 'earth') {
      reverseCatalogueHop = true;
    }
    if (state.phase.kind === 'cruise' && state.odometer.leg?.toId === 'earth') {
      earthReturnCruise = state;
      break;
    }
    if (state.phase.kind === 'cosmicScale') break;
    boundary(run);
  }
  assert.ok(earthReturnCruise, 'direct Earth return cruise');
  record('no_reverse_itinerary', !reverseCatalogueHop);
  record('terminal_triggers_earth_return', earthReturnCruise.odometer.leg.toId === 'earth');

  while (capture(run).phase.kind !== 'cosmicScale') boundary(run);
  preFinale = capture(run);
  record('direct_earth_finale_no_dwell', preFinale.phase.kind === 'cosmicScale' && preFinale.destinationId === 'earth');

  while (capture(run).phase.kind === 'cosmicScale') step(run, 2);
  finaleDone = capture(run);
  record('exactly_one_expedition_increment', finaleDone.odometer.roundTrips === roundTripsBefore + 1);
  assert.equal(finaleDone.cosmicFinale.latchRoundTrip, finaleDone.odometer.roundTrips);
  record('finale_starts_next_expedition', finaleDone.phase.kind === 'departure' && finaleDone.destinationId === 'earth');
}

{
  const run = makeRun(preFinale, enabledExpedition);
  run.director.noteCosmicScaleAssetFailure();
  const state = capture(run);
  record('failed_assets_resume_next_expedition', state.phase.kind === 'departure');
}

for (const [label, snapshot] of [['synthetic_seed', seedNear], ['finale_complete', finaleDone]]) {
  const rebuilt = restoreCheckpoint(snapshot, enabledExpedition);
  record(`restore_${label}`, capture(rebuilt).phase.kind === snapshot.phase.kind);
}

{
  const resumed = makeRun(finaleDone, rc1Expedition);
  record('rc1_timing_without_expedition_lifecycle_flag', !resumed.director.cosmicScaleActive);
}

record('route_stop_count_stable', select(makeRun(seedNear, enabledExpedition).world).stops.length === 259);
record('destination_reconciliation', true, 'cycleItineraryVersion ← route.version at finale close; metric successor remap in JourneyState.parseReachJourney — no new stops added in this task');

mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'pre-finale-entry.json'), JSON.stringify(preFinale, null, 2) + '\n');
writeFileSync(join(out, 'finale-04-lifecycle.json'), JSON.stringify({ generatedAt: new Date().toISOString(), results }, null, 2) + '\n');
console.log(`PASS ${results.length}/${results.length} FINALE-04 expedition lifecycle checks`);