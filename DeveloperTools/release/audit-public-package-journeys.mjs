// What happens to a saved V18 journey if a public package replaces or omits the private ephemeris or finale assets.
// Synthetic journeys only, in memory; reads the package, never writes to it, never reads an owner journey.
// Usage: node DeveloperTools/release/audit-public-package-journeys.mjs [--package <dir>] [--out <file>] [--saves <file for the test journeys>]
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { directorFixture, read, web } from '../reach-timing-fixture.mjs';

const host = resolve(import.meta.dirname, '../..');
const { values: options } = parseArgs({ options: { package: { type: 'string' }, out: { type: 'string' }, saves: { type: 'string' } } });
const packageDir = resolve(options.package ?? join(host, 'artifacts/v18-local-rc3/package'));
const out = options.out && resolve(options.out), savesOut = options.saves && resolve(options.saves); // the fixture changes the working folder
const { make, step, modules } = await directorFixture(true);
const { timing, journey, pilot, solar, kernel, nav, batch2, director } = modules;
const wall = Date.parse('2026-12-21T03:00:00Z');
const data = read(resolve(web, 'src/reach/ReachSolarEphemerisData.json'));
const index = read(join(packageDir, 'dist/reach-kernel/index.json'));
const bin = readFileSync(join(packageDir, 'dist/reach-kernel/positions.bin'));
const bytes = () => bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength);
const digest = buffer => createHash('sha256').update(new Uint8Array(buffer)).digest('hex');

const accepted = await kernel.ReachKernelEphemeris.open(index, bytes());
batch2.renewV18Orbits((id, centre, jd) => accepted.position(id, centre, jd), solar.reachUtcMsToJdTdb(wall, true));
// Same coefficients, new source labels: a republished pack.
const relabelled = structuredClone(index);
for (const track of Object.values(relabelled.tracks)) track.source = 'reach-' + track.source;
// Constant term of every coordinate moved by 5 km: a rebuilt pack that agrees only to kilometres.
const shifted = bytes(), view = new DataView(shifted);
for (const track of Object.values(index.tracks)) for (let r = 0; r < track.count; r++) for (let axis = 0; axis < 3; axis++) {
  const at = track.offset + (r * track.terms * 3 + axis * track.terms) * 8;
  view.setFloat64(at, view.getFloat64(at, true) + 5, true);
}
const packs = { accepted,
  relabelled: await kernel.ReachKernelEphemeris.open(relabelled, bytes()),
  rebuilt: await kernel.ReachKernelEphemeris.open({ ...index, sha256: digest(shifted) }, shifted) };
const selectWith = pack => world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H',
  new solar.ReachSolarEphemeris(data, pack), () => wall), id: nav.REACH_LOCAL_ROUTE_ID });

const defaults = read(resolve(web, 'src/reach/ReachTimingDefaults.json'));
defaults.profiles['screensaver-power'].travel.boundsSeconds = [8, 12];
defaults.ruleSets.expedition.observationSeconds = [6, 10];
const timer = finale => {
  const raw = structuredClone(defaults);
  raw.ruleSets.expedition.cosmicScaleFinale.enabled = finale;
  const made = timing.localProductionTiming();
  made.replace(JSON.stringify(raw));
  return made;
};
const withFinale = timer(true), noFinale = timer(false);

const saves = {}, run = make(null, selectWith(accepted), withFinale), started = Date.now();
for (let i = 0; i < 2_000_000 && !saves.finale; i++) {
  step(run, 0.5);
  const state = run.director.capture(), leg = state.odometer.leg, { kind, elapsed, duration } = state.phase;
  if (elapsed < duration * 0.4) continue;
  if (kind === 'cruise' && state.destinationId === 'mars') saves.solarCruise ??= state;
  if (kind === 'cruise' && !leg.fromId.startsWith('earth') && /^(star|galaxy|bh|l-)/.test(state.destinationId)) saves.deepCruise ??= state;
  if (['observe', 'demonstration', 'dwell'].includes(kind) && state.destinationId === 'mars') saves.observation ??= state;
  if (state.cosmicFinale?.awaitingEarthFinale) saves.returnToEarth ??= state;
  if (kind === 'cosmicScale') saves.finale ??= state;
}

function reopen(state, select, expedition) {
  try {
    const world = make(null, select, expedition).world, raw = JSON.stringify(state);
    journey.primeUniverseForReachCheckpoint(world, raw, 0);
    const route = select(world), opened = journey.inspectReachJourneyStore({ read: () => raw, write() {} }, route,
      journey.reachCheckpointHasBody(world, route.stops), expedition.cosmicScaleFinale()?.durations);
    if (!opened.state || !opened.canWrite) return 'refused';
    const next = make(opened.state, select, expedition);
    for (let i = 0; i < 60; i++) step(next, 0.5);
    const after = next.director.capture();
    return `continues (${after.phase.kind}, ${after.destinationId})`;
  } catch (error) { return 'throws: ' + String(error.message ?? error).split('\n')[0].slice(0, 160); }
}
const plain = () => director.REACH_PRODUCTION_ROUTE;
const cases = {
  'unchanged package': [selectWith(accepted), withFinale],
  'ephemeris republished, same coefficients': [selectWith(packs.relabelled), withFinale],
  'ephemeris rebuilt, 5 km different': [selectWith(packs.rebuilt), withFinale],
  'ephemeris removed, D-H route kept': [selectWith(undefined), withFinale],
  'ephemeris removed, plain route used': [plain, withFinale],
  'finale switched off in timing': [selectWith(accepted), noFinale],
};
const results = Object.fromEntries(Object.entries(cases).map(([name, [select, expedition]]) =>
  [name, Object.fromEntries(Object.entries(saves).map(([save, state]) => [save, reopen(state, select, expedition)]))]));
const receipt = { package: packageDir.replaceAll('\\', '/').split('/').slice(-3).join('/'),
  kernelSha256: index.sha256, revisionsDiffer: new Set(Object.values(packs).map(p => p.revision)).size === 3,
  saves: Object.keys(saves), results, seconds: Math.round((Date.now() - started) / 1000) };
if (out) writeFileSync(out, JSON.stringify(receipt, null, 2) + '\n');
if (savesOut) writeFileSync(savesOut, JSON.stringify(saves));
console.log(JSON.stringify(receipt, null, 2));
