// REACH-V18-FINALE-03R: production voyage director cosmic-scale finale lifecycle.
// Usage: node DeveloperTools/test-reach-cosmic-scale-lifecycle.mjs [--out <dir>]
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { directorFixture, web, read } from './reach-timing-fixture.mjs';

const { values: options } = parseArgs({ options: { out: { type: 'string' } } });
const out = options.out && resolve(options.out);
const hostRepo = resolve(import.meta.dirname, '..');
const timingDefaults = read(resolve(web, 'src/reach/ReachTimingDefaults.json'));

const { make, step, modules } = await directorFixture();
const { timing, journey, pilot, solar, kernel, nav, ReachTiming, director: directorModule } = modules;
const { productionSuccessorPlannerTiming } = timing;
const { parseReachJourney, reachCheckpointHasBody } = journey;
const { reachAstronomicalPilotRoute } = pilot;
const { ReachSolarEphemeris } = solar;
const { ReachKernelEphemeris } = kernel;
const { REACH_LOCAL_ROUTE_ID } = nav;
const { REACH_PRODUCTION_ROUTE: productionRoute } = directorModule;

const kernelDir = resolve(hostRepo, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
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

function makeExpedition({ enabled, outward, horizon, back, allowSkipOnError = true }) {
  const raw = structuredClone(timingDefaults);
  raw.profiles['screensaver-power'].travel.boundsSeconds = [8, 12];
  raw.ruleSets.expedition.cosmicScaleFinale = {
    enabled, outwardSeconds: outward, horizonSeconds: horizon, returnSeconds: back, allowSkipOnError,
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
    if (next.phase.kind !== start.phase.kind || next.phase.shot !== start.phase.shot) return next;
  }
  throw new Error(`No phase boundary from ${JSON.stringify(start.phase)}`);
}

function until(run, predicate, limit = 4_000, label = 'phase') {
  for (let i = 0; i < limit; i++) {
    const state = capture(run);
    if (predicate(state, i)) return state;
    boundary(run);
  }
  throw new Error(`Timed out waiting for ${label} after ${limit} boundaries`);
}

function samePhase(run, rebuilt, tag) {
  const a = capture(run);
  const b = capture(rebuilt);
  assert.equal(a.destinationId, b.destinationId, tag);
  assert.equal(a.direction, b.direction, tag);
  assert.deepEqual(a.odometer.roundTrips, b.odometer.roundTrips, tag);
  assert.equal(a.cosmicFinale?.latchRoundTrip ?? null, b.cosmicFinale?.latchRoundTrip ?? null, tag);
  const { elapsed: ea, ...pa } = a.phase;
  const { elapsed: eb, ...pb } = b.phase;
  assert.ok(Math.abs(ea - eb) < 1e-9, tag);
  assert.deepEqual(pa, pb, tag);
}

function restoreCheckpoint(state, expedition) {
  const seed = makeRun(state, expedition);
  const route = select(seed.world);
  // Production passes the configured finale durations (main.ts, reachFinaleDurations); since SOAK-02 a finale
  // checkpoint whose length matches neither them nor a built-in profile is refused.
  const parsed = parseReachJourney(JSON.stringify(state), route, reachCheckpointHasBody(seed.world, route.stops),
    expedition.cosmicScaleFinale()?.durations);
  assert.ok(parsed, 'checkpoint parses');
  return makeRun(parsed, expedition);
}

const disabledExpedition = makeExpedition({ enabled: false, outward: 20, horizon: 5, back: 20 });
const enabledExpedition = makeExpedition({ enabled: true, outward: 20, horizon: 5, back: 20 });
const totalFinale = 45;

const successorRoster = JSON.parse(execFileSync(process.execPath, [
  resolve(hostRepo, 'DeveloperTools/list-destination-jumps.mjs'), web, '--production-successor', '--validate'],
  { encoding: 'utf8', cwd: web, maxBuffer: 1 << 28 }));
record('production_successor_stop_count', successorRoster.stops.length === 259, `${successorRoster.stops.length} stops`);
record('compiled_production_route_available', productionRoute.stops.length >= 250, `${productionRoute.stops.length} stops in default bundle`);

{
  const run = makeRun(null, enabledExpedition);
  let sawCosmic = false;
  for (let i = 0; capture(run).odometer.roundTrips === 0 && i < 12; i++) {
    if (capture(run).phase.kind === 'cosmicScale') sawCosmic = true;
    if (capture(run).phase.kind === 'cruise') break;
    boundary(run);
  }
  record('initial_earth_departure_no_finale', !sawCosmic && capture(run).phase.kind === 'cruise');
}

let homecomingObserve = null;
let inboundEarthCruise = null;
let preFinale = null;
let outwardMid = null;
let horizonMid = null;
let returnMid = null;
let finaleDone = null;
let postDepart = null;
{
  const run = makeRun(null, enabledExpedition);
  for (let i = 0; capture(run).odometer.roundTrips === 0 && i < 2200; i++) {
    const state = capture(run);
    if (!inboundEarthCruise && state.direction === 'inbound' && state.phase.kind === 'cruise'
      && state.odometer.leg?.toId === 'earth') {
      inboundEarthCruise = structuredClone(state);
    }
    if (state.phase.kind === 'cosmicScale' && state.odometer.roundTrips === 0) {
      throw new Error('Unexpected cosmicScale before first counted round trip');
    }
    boundary(run);
  }
  homecomingObserve = capture(run);
  assert.equal(homecomingObserve.odometer.roundTrips, 1);
  assert.equal(homecomingObserve.destinationId, 'earth');
  assert.equal(homecomingObserve.direction, 'outbound');
  assert.ok(inboundEarthCruise, 'inbound Earth cruise captured');
  if (homecomingObserve.phase.kind !== 'observe' && homecomingObserve.phase.kind !== 'dwell') {
    throw new Error(`Expected post-homecoming observation, got ${homecomingObserve.phase.kind}`);
  }
  while (['observe', 'dwell', 'demonstration'].includes(capture(run).phase.kind)) boundary(run);
  preFinale = capture(run);
  record('earth_observation_before_finale', preFinale.phase.kind === 'cosmicScale' && preFinale.phase.elapsed < 0.01);

  const outwardEnd = enabledExpedition.cosmicScaleFinale().durations.outward;
  const horizonEnd = outwardEnd + enabledExpedition.cosmicScaleFinale().durations.observation;
  step(run, outwardEnd * 0.5);
  outwardMid = capture(run);
  record('finale_outward_phase', outwardMid.phase.kind === 'cosmicScale' && outwardMid.phase.elapsed >= outwardEnd * 0.4);
  step(run, outwardEnd * 0.55);
  horizonMid = capture(run);
  record('finale_horizon_phase', horizonMid.phase.kind === 'cosmicScale' && horizonMid.phase.elapsed >= horizonEnd * 0.5);
  step(run, totalFinale - horizonMid.phase.elapsed - 2);
  returnMid = capture(run);
  record('finale_return_phase', returnMid.phase.kind === 'cosmicScale' && returnMid.phase.elapsed >= horizonEnd);
  while (capture(run).phase.kind === 'cosmicScale') step(run, 2);
  finaleDone = capture(run);
  assert.equal(finaleDone.phase.kind, 'departure');
  assert.equal(finaleDone.destinationId, 'earth');
  assert.equal(finaleDone.odometer.roundTrips, 1);
  assert.equal(finaleDone.cosmicFinale.latchRoundTrip, 1);
  record('finale_completion_latch', finaleDone.cosmicFinale.latchRoundTrip === 1);
  record('finale_resumes_departure', finaleDone.phase.kind === 'departure');
  postDepart = structuredClone(finaleDone);
  postDepart.phase.elapsed = Math.min(postDepart.phase.duration * 0.4, postDepart.phase.elapsed + 2);
}

record('no_finale_on_post_departure', postDepart.phase.kind === 'departure');

{
  const disabledRun = makeRun(homecomingObserve, disabledExpedition);
  while (['observe', 'dwell', 'demonstration'].includes(capture(disabledRun).phase.kind)) boundary(disabledRun);
  const after = capture(disabledRun);
  record('disabled_finale_ordinary_departure', after.phase.kind === 'departure' && !disabledRun.director.cosmicScaleActive);
}

{
  const rc1 = structuredClone(finaleDone);
  delete rc1.cosmicFinale;
  const resumed = makeRun(rc1, enabledExpedition);
  const state = capture(resumed);
  record('rc1_absent_latch_no_retroactive_finale',
    state.phase.kind === 'departure' && !resumed.director.cosmicScaleActive,
    'latch defaults to current roundTrips');
}

{
  const route = select(makeRun(preFinale, enabledExpedition).world);
  record('finale_restore_requires_configured_durations',
    parseReachJourney(JSON.stringify(preFinale), route, reachCheckpointHasBody(makeRun(preFinale, enabledExpedition).world, route.stops)) === null,
    `${totalFinale} s matches neither configuration nor a built-in profile`);
}

for (const [label, snapshot] of [
  ['pre_finale', preFinale], ['outward', outwardMid], ['horizon', horizonMid],
  ['return', returnMid], ['finale_complete', finaleDone], ['post_departure', postDepart],
]) {
  const rebuilt = restoreCheckpoint(snapshot, enabledExpedition);
  samePhase(makeRun(snapshot, enabledExpedition), rebuilt, label);
  for (let i = 0; i < 8; i++) step(rebuilt, 0.5);
  record(`restore_${label}`, true);
}

{
  const run = makeRun(preFinale, enabledExpedition);
  assert.ok(run.director.cosmicScaleActive);
  run.director.noteCosmicScaleAssetFailure();
  const state = capture(run);
  record('failed_assets_resume_voyage', state.phase.kind === 'departure' && !run.director.cosmicScaleActive);
}

{
  const secondHomecoming = structuredClone(homecomingObserve);
  secondHomecoming.odometer.roundTrips = 2;
  secondHomecoming.cosmicFinale = { latchRoundTrip: 1 };
  const resumed = makeRun(secondHomecoming, enabledExpedition);
  while (['observe', 'dwell', 'demonstration'].includes(capture(resumed).phase.kind)) boundary(resumed);
  record('second_homecoming_finale_entry', capture(resumed).phase.kind === 'cosmicScale');
  until(resumed, s => s.phase.kind === 'departure' && s.cosmicFinale.latchRoundTrip === 2, 4_000, 'second finale completion');
  record('second_finale_latch', capture(resumed).cosmicFinale.latchRoundTrip === 2);
}

record('r3_profile_contract', enabledExpedition.cosmicScaleFinale()?.durations.outward === 20);
record('seed_inbound_earth_cruise', inboundEarthCruise.odometer.roundTrips === 0);

if (out) {
  mkdirSync(out, { recursive: true });
  const inboundNearArrival = structuredClone(inboundEarthCruise);
  inboundNearArrival.phase.elapsed = inboundNearArrival.phase.duration * 0.92;
  writeFileSync(join(out, 'pre-earth-homecoming-cruise.json'), JSON.stringify(inboundEarthCruise, null, 2) + '\n');
  writeFileSync(join(out, 'pre-earth-homecoming-near-arrival.json'), JSON.stringify(inboundNearArrival, null, 2) + '\n');
  writeFileSync(join(out, 'pre-finale-entry.json'), JSON.stringify(preFinale, null, 2) + '\n');
  writeFileSync(join(out, 'finale-03-lifecycle.json'), JSON.stringify({
    generatedAt: new Date().toISOString(), results, finaleDuration: totalFinale,
    sha256: {
      preFinale: createHash('sha256').update(JSON.stringify(preFinale)).digest('hex'),
      finaleDone: createHash('sha256').update(JSON.stringify(finaleDone)).digest('hex'),
    },
  }, null, 2) + '\n');
}

console.log(`PASS ${results.length}/${results.length} FINALE-03 lifecycle checks`);