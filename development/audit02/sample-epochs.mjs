// Sample the accepted Stage 4G navigation using the production replay fixture.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const host = resolve(import.meta.dirname, '../..');
const web = resolve(host, '../Universe');
const require = createRequire(resolve(web, 'package.json'));
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const test = readFileSync(resolve(web, 'scripts/test-reach-production-cycle.mjs'), 'utf8');
const dhTiming = process.argv.slice(2).includes('--dh-timing');
const cutoff = test.indexOf('const run = make(null);');
if (cutoff < 0) throw Error('Replay fixture boundary changed');
const setup = test.slice(0, cutoff)
  .replace('parseArgs({ options:', 'parseArgs({ args: [], options:')
  .replace("from 'rolldown'", "from '" + pathToFileURL(require.resolve('rolldown')) + "'")
  .replace("from 'three'", "from '" + pathToFileURL(resolve(web, 'node_modules/three/build/three.module.js')) + "'")
  .replace("process.chdir(fileURLToPath(new URL('../', import.meta.url)));", 'process.chdir(' + JSON.stringify(web) + ');')
  .replace('  export * as director', [
    "  export * as pilot from './src/reach/ReachPilotRoute.ts';",
    "  export * as solar from './src/reach/ReachSolarEphemeris.ts';",
    "  export * as kernels from './src/reach/ReachKernelEphemeris.ts';",
    "  export * as timing from './src/reach/ReachTiming.ts';",
    "  export { isReachV17Body } from './src/reach/ReachV17Stage3.ts';",
    "  export { isReachV17Encounter, reachV17Visibility } from './src/reach/ReachV17.ts';",
    "  export { PARSEC_KM } from './src/core/constants.ts';",
    '  export * as director',
  ].join('\n'));
const { route, make, modules } = await import(
  'data:text/javascript;base64,' + Buffer.from(setup + '\nexport { route, make }; export const modules = module.exports;').toString('base64')
);
const { pilot, solar, kernels } = modules;
const baselineDirectory = resolve(host, 'artifacts/v17-audit01-consolidation');
const frozen = readFileSync(resolve(baselineDirectory, 'audit02-frozen-route.json'));
if (createHash('sha256').update(frozen).digest('hex') !==
    'ef678e77e918a5365c65615a26ce450547a2273d522df859f5415ab29591fee7') {
  throw Error('Frozen Audit 02 route SHA-256 does not match Audit 01');
}
const baseline = JSON.parse(frozen);
const kernelDirectory = resolve(baselineDirectory, 'final-rebuilt-kernel');
const index = read(resolve(kernelDirectory, 'index.json'));
const data = read(resolve(web, 'src/reach/ReachSolarEphemerisData.json'));
const bytes = new Uint8Array(readFileSync(resolve(kernelDirectory, 'positions.bin'))).buffer;
const ephemeris = new solar.ReachSolarEphemeris(data, await kernels.ReachKernelEphemeris.open(index, bytes));
let wall = Date.parse('2026-12-09T23:59:59Z');
const select = world => pilot.reachAstronomicalPilotRoute(world, '4G', ephemeris, () => wall);
const navigation = select(make(null).world).navigation;
const moving = baseline.destinations.map(d => d.identity).filter(id => ephemeris.has(id));
const reference = baseline.referenceEpoch.jd;
if (dhTiming) {
  const accepted = read(resolve(host, 'development/audit02/dh-integration-receipt.json'));
  const previous = read(resolve(host, 'artifacts/v17-audit02-integration/checkpoints-dh.json'));
  const shots = new Map();
  let sagittarius;
  for (const { destinationId, phase } of Object.values(previous)) {
    if (destinationId === 'alpha-centauri-ab' && phase.kind === 'binary') shots.set(phase.shot, phase.duration);
    if (destinationId === 'sgra' && phase.kind === 'observe') sagittarius = phase.duration;
  }
  const alpha = [...shots.values()].reduce((sum, seconds) => sum + seconds, 0);
  assert.equal(alpha, 88);
  assert.equal(sagittarius, 136);
  const world = make(null).world;
  const selected = pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris);
  const ids = selected.stops.map(stop => stop.id);
  const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
  assert.equal(hash(ids), accepted.routeSha256);
  const trip = ids.concat(ids.slice(0, -1).reverse());
  const { ReachTiming, reachTravelKind } = modules.timing;
  const { reachSpatialObservationSeconds } = modules.director;
  const timing = {};
  for (const stop of selected.stops) {
    const durations = [0, .5, 1].map(draw => {
      const timer = new ReachTiming('production', () => draw);
      const authored = stop.developerEncounter && stop.developerEncounter !== 'whirlpool-companion';
      const hold = stop.id === 'alpha-centauri-ab' ? alpha : stop.id === 'sgra' ? sagittarius
        : authored ? reachSpatialObservationSeconds(stop.developerEncounter) : timer.observe(stop);
      return { hold, travel: timer.travel(stop), departure: timer.departure(stop) };
    });
    const landmark = world.landmark(stop.id);
    const visibilityGateKm = landmark && stop.developerEncounter && modules.isReachV17Encounter(stop.developerEncounter)
      ? (modules.reachV17Visibility(stop.developerEncounter) + 3) * landmark.def.radiusPc * modules.PARSEC_KM : null;
    timing[stop.id] = { hold: durations.map(row => row.hold), cruise: durations.map(row => row.travel),
      departure: durations[0].departure, travelKind: reachTravelKind(stop), profile: stop.profile,
      encounter: stop.developerEncounter ?? null, image: stop.encounterImage ?? null,
      flightArrival: stop.flightArrival ?? null, binaryOverview: stop.binaryOverview ?? null,
      pointPreparationEligible: !!stop.developerEncounter && !modules.isReachV17Body(stop.developerEncounter),
      visibilityGateKm };
  }
  const legs = trip.slice(1).map((to, i) => {
    const from = trip[i];
    const { basis } = selected.navigation.snapshotLeg(from, to, reference);
    return { from, to, basis, distanceKm: selected.navigation.legKm(from, to, reference) };
  });
  process.stdout.write(JSON.stringify({ epochJdTdb: reference, routeSha256: hash(ids), timing, legs }) + '\n');
  process.exit(0);
}
const expiry = baseline.expirationExampleEpoch.jd;
const epochs = [
  { label: 'Frozen 2026-12-03', jd: reference },
  { label: '2026-12-14 UTC', jd: solar.reachUtcMsToJdTdb(Date.parse('2026-12-14T12:00:00Z'), true) },
  { label: '2027-06-01 UTC', jd: solar.reachUtcMsToJdTdb(Date.parse('2027-06-01T12:00:00Z'), true) },
  { label: '2040 leap day UTC', jd: solar.reachUtcMsToJdTdb(Date.parse('2040-02-29T12:00:00Z'), true) },
  { label: 'After natural expiry 2050', jd: expiry },
];
const epochRows = epochs.map(({label, jd}) => ({
  label, jd, points: Object.fromEntries(moving.map(id => [id, ephemeris.point(id, jd) ?? null])),
  control: baseline.legs.slice(0, 249).map(({from,to}) => navigation.snapshotLeg(from, to, jd)),
}));
const fallback = Object.fromEntries(moving.map(id => [id, navigation.snapshotLeg('earth', id, expiry).to]));
const profiles = Object.fromEntries(route.stops.map(({id,profile,hostGalaxyId,flightArrival,binaryOverview,approachDirection}) =>
  [id, { profile, hostGalaxyId, flightArrival, binaryOverview, approachDirection }]));
process.stdout.write(JSON.stringify({kernelSha256: index.sha256, moving, fallback, epochs: epochRows, profiles})+'\n');
