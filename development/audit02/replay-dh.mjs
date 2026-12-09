// Usage: node development/audit02/replay-dh.mjs <isolated Universe checkout> [--control]
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '../..');
const web = resolve(process.argv[2]);
const out = resolve(root, 'artifacts/v17-audit02-integration');
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const write = (name, value) => writeFileSync(resolve(out, name), JSON.stringify(value, null, 2) + '\n');
const label = process.argv.includes('--control') ? 'A' : 'D-H';
const suffix = label === 'A' ? '4g' : 'dh';
const audit = read(resolve(root, `artifacts/v17-audit02-route-analysis/route-${label}.json`));
const receipt = read(resolve(import.meta.dirname, 'dh-verification.json'));
const kernelDir = resolve(root, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const require = createRequire(resolve(web, 'package.json'));

// Reuse the production replay's world, clock, camera and phase restore checks.
const test = readFileSync(resolve(web, 'scripts/test-reach-production-cycle.mjs'), 'utf8');
const cutoff = test.indexOf('const run = make(null);');
assert.ok(cutoff > 0);
const setup = test.slice(0, cutoff)
  .replace('parseArgs({ options:', 'parseArgs({ args: [], options:')
  .replace("from 'rolldown'", "from '" + pathToFileURL(require.resolve('rolldown')) + "'")
  .replace("from 'three'", "from '" + pathToFileURL(resolve(web, 'node_modules/three/build/three.module.js')) + "'")
  .replace("process.chdir(fileURLToPath(new URL('../', import.meta.url)));", 'process.chdir(' + JSON.stringify(web) + ');')
  .replace('  export * as director', [
    "  export * as pilot from './src/reach/ReachPilotRoute.ts';",
    "  export * as solar from './src/reach/ReachSolarEphemeris.ts';",
    "  export * as kernels from './src/reach/ReachKernelEphemeris.ts';",
    "  export * as navigation from './src/reach/ReachNavigation.ts';",
    "  export * as mileage from './src/reach/ReachDistanceAccumulator.ts';",
    '  export * as director',
  ].join('\n'))
  .replace('selected.stops.some(stop => stop.id === def.id)', 'route.stops.some(stop => stop.id === def.id)')
  .replace('assert.deepEqual(a.director.capture().odometer, b.director.capture().odometer, tag);',
    'assert.deepEqual(JSON.parse(JSON.stringify(a.director.capture().odometer)), JSON.parse(JSON.stringify(b.director.capture().odometer)), tag);')
  .replace('  if (saved) {', "  if (typeof selected === 'function') selected = selected(world);\n  if (saved) {");
const {
  route: v17, make, step, same, hasTarget, jumpIds, checkpointFractions, reachSpatialObservationSeconds,
  modules: { pilot, solar, kernels, navigation, mileage, journey, ReachTiming },
} = await import('data:text/javascript;base64,' + Buffer.from(setup + `
  export { route, make, step, same, hasTarget, jumpIds, checkpointFractions, reachSpatialObservationSeconds };
  export const modules = module.exports;
  //# sourceURL=audit02-replay-fixture`).toString('base64'));
const hash = ids => createHash('sha256').update(JSON.stringify(ids)).digest('hex');
const data = read(resolve(web, 'src/reach/ReachSolarEphemerisData.json'));
const index = read(resolve(kernelDir, 'index.json'));
const bytes = new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer;
const ephemeris = new solar.ReachSolarEphemeris(data, await kernels.ReachKernelEphemeris.open(index, bytes));
let wall = Date.parse('2026-12-03T12:00:00Z');
const select = (world, provider = ephemeris) => pilot.reachAstronomicalPilotRoute(
  world, label === 'A' ? '4G' : 'D-H', provider, () => wall);
const run = make(null, select);
const route = select(run.world);
const control = pilot.reachAstronomicalPilotRoute(run.world, '4G', ephemeris);
const ids = route.stops.map(stop => stop.id);
const key = navigation.reachDevelopmentJourneyKey(route);
const controlKey = navigation.reachDevelopmentJourneyKey(control);
assert.equal(hash(ids), audit.outboundIdentitySha256);
if (label === 'D-H') assert.equal(hash(ids), receipt.routeSha256[label]);
assert.equal(hash(jumpIds), receipt.jumpTokenSha256);
assert.equal(jumpIds[176], ids.at(-1));
assert.equal(ids.at(-2), 'l-hoag');
assert.equal(ids.length, 250);
assert.deepEqual(ids, audit.outbound.map(stop => stop.identity));
assert.deepEqual(ids.slice().reverse(), audit.inbound.map(stop => stop.identity));
for (const stop of route.stops) assert.equal(stop, control.stops.find(other => other.id === stop.id));
const jd = solar.REACH_SOLAR_REFERENCE_JD_TDB;
const frozen = audit.directedLegs.map(leg => {
  const actual = route.navigation.legKm(leg.from, leg.to, jd);
  assert.ok(Math.abs(actual - leg.distanceKm) <= Math.max(1e-9, actual * 3e-14), leg.leg);
  return actual;
});
assert.deepEqual(frozen.flatMap((distance, index) => distance === 0 ? [index + 1] : []),
  audit.directedLegs.filter(leg => leg.distanceKm === 0).map(leg => leg.leg));
const frozenKm = frozen.reduce((sum, value) => sum + value, 0);
const frozenReference = label === 'D-H' ? receipt.independentRoundTripKm[label] : 2.91249301120355e24;
assert.ok(Math.abs(frozenKm / frozenReference - 1) < 1e-14);

const seen = new Set();
const phases = {};
const legs = [];
const samples = {};
const alphaShots = new Map();
let sagittariusSeconds;
let active;
let priorCruise = false;
let distanceParts = mileage.REACH_ZERO_DISTANCE;
let estimatedLegs = 0;
let arrivals = 0;
let steps = 0;
let continuations = [];
const fresh = run.director.capture();
while (run.director.roundTrips === 0 && steps++ < 200_000) {
  step(run);
  for (const [rebuilt, tag] of continuations) {
    step(rebuilt);
    same(run, rebuilt, tag + ' continuation');
  }
  continuations = [];
  const state = run.director.capture();
  const { phase, direction, destinationId, routeIndex, odometer } = state;
  const cruise = phase.kind === 'cruise';
  if (cruise && !priorCruise) {
    const expected = audit.directedLegs[legs.length];
    assert.deepEqual([odometer.leg.fromId, odometer.leg.toId, direction],
      [expected.from, expected.to, expected.direction]);
    assert.equal(odometer.leg.distanceKm === 0, expected.distanceKm === 0);
    legs.push(odometer.leg);
    assert.equal(legs.length, arrivals + 1);
    active ??= state;
    if (legs.length % 50 === 0) console.log(label, 'legs', legs.length, destinationId);
  }
  if (priorCruise && !cruise) {
    const leg = legs[arrivals++];
    assert.equal(destinationId, leg.toId);
    distanceParts = mileage.addReachDistance(distanceParts, leg.distanceKm);
    if (leg.snapshot.basis !== 'evaluated') estimatedLegs++;
  }
  assert.deepEqual(odometer.completedDistanceParts, distanceParts);
  assert.equal(odometer.completedKm, mileage.reachDistanceKm(distanceParts));
  assert.equal(odometer.completedEstimatedLegs, estimatedLegs);
  priorCruise = cruise;
  if (phase.kind === 'binary') alphaShots.set(phase.shot, phase.duration);
  if (destinationId === 'sgra' && phase.kind === 'observe') sagittariusSeconds = phase.duration;
  const spatial = route.stops[routeIndex].developerEncounter;
  for (const fraction of checkpointFractions(destinationId, phase.kind, spatial)) {
    const tag = [direction, destinationId, phase.kind, fraction,
      ...(phase.kind === 'binary' ? [phase.shot] : [])].join('|');
    if (phase.elapsed < phase.duration * fraction || seen.has(tag)) continue;
    seen.add(tag);
    const restored = journey.parseReachJourney(JSON.stringify(state), route, hasTarget(run));
    assert.ok(restored, 'Checkpoint ' + tag);
    const rebuilt = make(restored, select);
    same(run, rebuilt, tag);
    continuations.push([rebuilt, tag]);
    phases[phase.kind] = (phases[phase.kind] ?? 0) + 1;
    samples[tag] = state;
  }
}
const final = run.director.capture();
assert.equal(arrivals, 498);
assert.equal(final.destinationId, 'earth');
assert.equal(final.direction, 'outbound');
assert.equal(final.odometer.roundTrips, 1);
assert.ok(Math.abs(final.odometer.completedKm / legs.reduce((sum, leg) => sum + leg.distanceKm, 0) - 1) < 1e-14);
while (run.director.capture().phase.kind !== 'cruise' && steps++ < 200_000) step(run);
assert.deepEqual([run.director.capture().odometer.leg.fromId, run.director.capture().odometer.leg.toId],
  [audit.directedLegs[0].from, audit.directedLegs[0].to]);

const history = new Map([[journey.REACH_JOURNEY_KEY, JSON.stringify(make(null, v17).director.capture())]]);
if (label === 'D-H') history.set(controlKey, JSON.stringify(make(null, control).director.capture()));
const storage = new Map(history);
globalThis.window = { localStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, raw) => storage.set(key, raw) } };
const store = journey.LocalStorageReachJourneyStore.forDevelopmentRoute(route);
for (const raw of history.values()) assert.equal(journey.parseReachJourney(raw, route, () => true), null);
if (label === 'D-H') assert.equal(journey.parseReachJourney(JSON.stringify(fresh), control, () => true), null);
assert.equal(journey.parseReachJourney(JSON.stringify(fresh), v17, () => true), null);
assert.equal(journey.saveReachJourney(store, final), true);
assert.ok(journey.inspectReachJourneyStore(store, route, () => true).canWrite);
assert.equal(storage.get(key), JSON.stringify(final));
for (const [key, raw] of history) assert.equal(storage.get(key), raw);

wall = Date.parse('2050-01-02T12:00:00Z');
const expired = 2469807.6;
assert.equal(route.navigation.snapshotLeg('earth', 'moon', expired).basis, 'compatibility');
assert.equal(route.navigation.snapshotLeg('earth', 'moon', jd).basis, 'evaluated');
const shorterIndex = { ...index, end: (2461200 - 2451545) * 86400 };
const refreshedProvider = new solar.ReachSolarEphemeris(data, await kernels.ReachKernelEphemeris.open(shorterIndex, bytes));
const refreshedRoute = select(run.world, refreshedProvider);
const restoredActive = journey.parseReachJourney(JSON.stringify(active), refreshedRoute, () => true);
assert.deepEqual(restoredActive?.odometer, active.odometer);
const afterRefresh = make(restoredActive, world => select(world, refreshedProvider));
while (afterRefresh.director.capture().phase.kind === 'cruise') step(afterRefresh);
assert.equal(afterRefresh.director.capture().odometer.completedKm, active.odometer.leg.distanceKm);

const byId = new Map(route.stops.map(stop => [stop.id, stop]));
const alphaSeconds = [...alphaShots.values()].reduce((sum, duration) => sum + duration, 0);
const timing = Object.fromEntries([['min', 0], ['expected', .5], ['max', 1]].map(([label, draw]) => {
  const timer = new ReachTiming('production', () => draw);
  const observe = stop => stop.developerEncounter && stop.developerEncounter !== 'whirlpool-companion'
    ? reachSpatialObservationSeconds(stop.developerEncounter) : stop.id === 'alpha-centauri-ab' ? alphaSeconds
      : stop.id === 'sgra' ? sagittariusSeconds : timer.observe(stop);
  const total = { travel: 0, observation: 0, departure: 0, outbound: 0 };
  for (const leg of audit.directedLegs) {
    const travel = timer.travel(byId.get(leg.to));
    const observation = observe(byId.get(leg.from));
    const departure = timer.departure(byId.get(leg.from));
    total.travel += travel;
    total.observation += observation;
    total.departure += departure;
    if (leg.direction === 'outbound') total.outbound += travel + observation + departure;
  }
  return [label, { ...total, roundTrip: total.travel + total.observation + total.departure }];
}));
write(`replay-${suffix}.json`, { routeId: route.id, version: route.version, key, routeSha256: hash(ids),
  jumpSha256: hash(jumpIds), frozenKm: frozenReference, frozenKmFromPlaybackProvider: frozenKm,
  legs, phases, arrivals, steps, final, timing, preservedKeys: [...history.keys()], providerRefresh: 'passed' });
write(`checkpoints-${suffix}.json`, samples);
console.log('PASS', label, arrivals, 'arrivals,', seen.size, 'checkpoint restorations', timing);
