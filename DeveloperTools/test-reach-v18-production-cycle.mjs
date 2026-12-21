// V18 production cycle: one complete expedition of the 259-stop route as the installed build runs it, with checkpoint
// restores, followed by the direct Earth return, the cosmic-scale finale and the start of the next expedition.
// The 250-stop V17 regression stays in Universe scripts/test-reach-production-cycle.mjs.
// Usage: node DeveloperTools/test-reach-v18-production-cycle.mjs [--package <dir>] [--out <dir>]
// Synthetic journeys only; never reads an owner journey.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { V18_PRODUCTION_FLAGS, directorFixture, read, web } from './reach-timing-fixture.mjs';

const host = resolve(import.meta.dirname, '..');
const { values: options } = parseArgs({ options: { package: { type: 'string' }, out: { type: 'string' } } });
const packageDir = resolve(options.package ?? join(host, 'artifacts/v18-local-rc3/package'));
const out = resolve(options.out ?? join(host, 'development/v18-local-rc3'));
const started = Date.now();

// 1. The same build switches as the RC3 production build and the public build.
for (const script of ['v18-integration/build-local-v18-rc3.mjs', 'release/build-public-web.mjs']) {
  const source = readFileSync(join(host, 'DeveloperTools', script), 'utf8');
  const buildFlags = [...source.matchAll(/__REACH_(\w+)__: 'true'/g)].map(match => match[1]).sort();
  assert.deepEqual(buildFlags, [...V18_PRODUCTION_FLAGS].sort(), 'fixture switches equal those of ' + script);
  assert.match(source, /VITE_REACH_LOCAL_171: '1'/, script + ' builds the V17.1 journey');
}

const v17 = await directorFixture(false);
const { make, step, modules } = await directorFixture(true);
const { timing, journey, pilot, solar, kernel, nav, batch2 } = modules;

// As the V17 cycle's same(), except that saved state is compared as a save stores it: JSON keeps no -0, so a
// restored journey has 0 where the live one may hold -0 (the Sun's origin in a leg snapshot).
const saved = value => JSON.parse(JSON.stringify(value));
function same(a, b, tag) {
  assert.ok(a.camera.position.distanceTo(b.camera.position) <= Math.max(1, a.camera.position.length() * 1e-14), tag);
  assert.ok(a.camera.quaternion.angleTo(b.camera.quaternion) < 1e-6, tag);
  const { elapsed, ...phase } = a.director.capture().phase;
  const { elapsed: replayedElapsed, ...replayedPhase } = b.director.capture().phase;
  assert.ok(Math.abs(elapsed - replayedElapsed) < 1e-9, tag);
  assert.deepEqual(saved(phase), saved(replayedPhase), tag);
  assert.deepEqual(saved(a.director.capture().odometer), saved(b.director.capture().odometer), tag);
  assert.ok(Math.abs((a.director.encounterProgress ?? -1) - (b.director.encounterProgress ?? -1)) < 1e-12, tag);
}

// 2. Production setup as in main.ts for a local 17.1 build with the production successor:
// kernel ephemeris from the package, Batch 2 orbits renewed from it, D-H route under the local route id,
// localProductionTiming(), finale durations passed to every restore.
const kernelDir = join(packageDir, 'dist/reach-kernel');
const kernelBin = readFileSync(join(kernelDir, 'positions.bin'));
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(JSON.parse(readFileSync(join(kernelDir, 'index.json'), 'utf8')),
    kernelBin.buffer.slice(kernelBin.byteOffset, kernelBin.byteOffset + kernelBin.byteLength)));
const wall = Date.parse('2026-12-21T03:00:00Z');
batch2.renewV18Orbits((id, centre, jd) => ephemeris.kernel.position(id, centre, jd), solar.reachUtcMsToJdTdb(wall, true));
const select = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id: nav.REACH_LOCAL_ROUTE_ID });

const defaults = read(resolve(web, 'src/reach/ReachTimingDefaults.json'));
const shipped = defaults.ruleSets.expedition.cosmicScaleFinale;
assert.deepEqual([shipped.enabled, shipped.outwardSeconds, shipped.horizonSeconds, shipped.returnSeconds,
  shipped.expeditionFinaleLifecycle], [true, 2700, 20, 2700, true], 'shipped finale settings');
// Only cruise and observation lengths are shortened, so one expedition fits in a test run. Every route, rule,
// recipe, override and the finale keep their shipped values.
const raw = structuredClone(defaults);
raw.profiles['screensaver-power'].travel.boundsSeconds = [8, 12];
raw.ruleSets.expedition.observationSeconds = [6, 10];
const expedition = timing.localProductionTiming();
assert.equal(expedition.constructor, timing.productionSuccessorPlannerTiming().constructor);
expedition.replace(JSON.stringify(raw));
const durations = expedition.cosmicScaleFinale()?.durations;
assert.deepEqual(durations, { outward: 2700, observation: 20, back: 2700 }, 'finale keeps its shipped durations');

const run = make(null, select, expedition);
const route = select(run.world);
const ids = route.stops.map(stop => stop.id);
const v17Ids = v17.route.stops.map(stop => stop.id);
const added = ids.filter(id => !v17Ids.includes(id));
assert.equal(ids.length, 259, 'production destinations');
assert.equal(new Set(ids).size, 259);
assert.ok(v17Ids.every(id => ids.includes(id)), 'every V17 destination is kept');
assert.equal(added.length, 9, 'V18 adds nine destinations');
assert.deepEqual(modules.director.REACH_PRODUCTION_ROUTE.stops.map(stop => stop.id).slice().sort(), ids.slice().sort(),
  'the route the build counts is the route production flies');
assert.equal(ids[0], 'earth');
const terminal = ids.at(-1);

// 3. Expected legs from the V18 lifecycle: outward stop by stop to the terminal stop, one direct leg home,
// the finale at Earth, then the next expedition's first leg.
const expectedLegs = [...ids.slice(1).map((id, index) => [ids[index], id]), [terminal, 'earth'], ['earth', ids[1]]];

const addedSet = new Set(added);
const touchesAdded = state => addedSet.has(state.destinationId) || addedSet.has(state.odometer.leg?.fromId);
function fractions(state) {
  const { kind } = state.phase;
  if (kind === 'cosmicScale') return [0.05, 0.3, 0.49, 0.51, 0.7, 0.97];
  if (touchesAdded(state) || state.odometer.leg?.toId === 'earth' && state.destinationId === 'earth') return [0.12, 0.48, 0.83];
  return [0.48];
}
function restore(state) {
  const raw = JSON.stringify(state);
  const seed = make(null, select, expedition);
  journey.primeUniverseForReachCheckpoint(seed.world, raw, 0);
  const seedRoute = select(seed.world);
  let stored = raw;
  const opened = journey.inspectReachJourneyStore({ read: () => stored, write: value => { stored = value; } }, seedRoute,
    journey.reachCheckpointHasBody(seed.world, seedRoute.stops), durations);
  return opened.state && opened.canWrite ? make(opened.state, select, expedition) : null;
}

const legs = [], restored = [], phasesSeen = new Map(), recorded = new Set();
let continuations = [], priorCruise = false, steps = 0, finale = null, finaleSeen = false, closed = null;
const roundTrips = run.director.capture().odometer.roundTrips;
for (; steps < 2_000_000; steps++) {
  const before = run.director.capture();
  const dt = before.phase.kind === 'cosmicScale' ? 2 : 0.5;
  step(run, dt);
  continuations = continuations.filter(entry => {
    step(entry.run, dt);
    same(run, entry.run, entry.tag + ' continuation');
    return --entry.remaining > 0;
  });
  const state = run.director.capture();
  const { phase, destinationId } = state;
  const isCruise = phase.kind === 'cruise';
  if (isCruise && !priorCruise) {
    legs.push(state.odometer.leg);
    if (legs.length % 50 === 0) console.log('Legs', legs.length, destinationId, Math.round((Date.now() - started) / 1000) + ' s');
    if (legs.length === expectedLegs.length) break;
  }
  priorCruise = isCruise;
  const kinds = phasesSeen.get(destinationId) ?? new Set();
  phasesSeen.set(destinationId, kinds.add(phase.kind));
  if (phase.kind === 'cosmicScale') {
    finaleSeen = true;
    finale ??= state;
  } else if (finaleSeen && !closed) closed = state;
  for (const fraction of fractions(state)) {
    const tag = [legs.length, destinationId, phase.kind, fraction, ...(phase.shot !== undefined ? [phase.shot] : [])].join('|');
    if (phase.elapsed < phase.duration * fraction || recorded.has(tag)) continue;
    recorded.add(tag);
    const rebuilt = restore(state);
    assert.ok(rebuilt, 'checkpoint restores: ' + tag);
    same(run, rebuilt, tag);
    restored.push({ tag, added: touchesAdded(state) });
    // Checkpoints on the nine V18 stops, the Earth return and the finale run on beside the original for 20 s.
    continuations.push({ run: rebuilt, tag,
      remaining: touchesAdded(state) || phase.kind === 'cosmicScale' || destinationId === 'earth' ? 40 : 1 });
  }
}
assert.ok(steps < 2_000_000, 'expedition completes');

// 4. Results.
assert.deepEqual(legs.map(leg => [leg.fromId, leg.toId]), expectedLegs, 'legs follow the V18 lifecycle');
assert.ok(finale, 'the finale ran');
assert.equal(finale.destinationId, 'earth', 'finale at Earth');
assert.equal(finale.odometer.roundTrips, roundTrips, 'finale belongs to the first expedition');
assert.ok(closed, 'finale closed');
assert.equal(closed.odometer.roundTrips, roundTrips + 1, 'the expedition counts once');
assert.equal(closed.cosmicFinale?.latchRoundTrip, closed.odometer.roundTrips, 'finale latch moves with the count');
assert.equal(closed.destinationId, 'earth');
for (const id of added) {
  const kinds = phasesSeen.get(id);
  assert.ok(kinds?.has('cruise'), id + ' reached by cruise');
  assert.ok(restored.some(entry => entry.tag.includes('|' + id + '|')), id + ' restored from a checkpoint');
}
const addedRestores = restored.filter(entry => entry.added).length;
const finaleRestores = restored.filter(entry => entry.tag.includes('|cosmicScale|')).length;
assert.ok(finaleRestores >= 6, 'finale restores');
const outwardKm = legs.slice(0, ids.length - 1).reduce((sum, leg) => sum + leg.distanceKm, 0);
const result = {
  task: 'REACH-V18-LOCAL-RC3 validation gap: 259-stop production cycle',
  universeHead: execFileSync('git', ['-C', web, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  package: packageDir, flags: [...V18_PRODUCTION_FLAGS].sort(),
  destinations: ids.length, addedDestinations: added, terminal,
  routeSha256: createHash('sha256').update(JSON.stringify(ids)).digest('hex'),
  legs: { outward: ids.length - 1, earthReturn: 1, nextExpedition: 1, total: legs.length },
  restores: { total: restored.length, onAddedDestinations: addedRestores, finale: finaleRestores },
  outwardKm, steps, seconds: Math.round((Date.now() - started) / 1000),
  addedPhases: Object.fromEntries(added.map(id => [id, [...phasesSeen.get(id)]])),
};
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'v18-production-cycle.json'), JSON.stringify(result, null, 2) + '\n');
console.log('PASS', ids.length, 'destinations,', legs.length, 'legs (', ids.length - 1, 'outward, 1 Earth return, 1 next expedition),',
  restored.length, 'restorations,', addedRestores, 'on the nine V18 destinations,', finaleRestores, 'in the finale');
