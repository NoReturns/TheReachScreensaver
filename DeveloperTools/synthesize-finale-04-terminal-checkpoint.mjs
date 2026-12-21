// Build schema-valid near-terminal checkpoints via shortened full-route playback (no outbound generator).
// Usage: node DeveloperTools/synthesize-finale-04-terminal-checkpoint.mjs [--out <dir>]
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { execFileSync } from 'node:child_process';
import { directorFixture, web, read, parseReachCheckpoint } from './reach-timing-fixture.mjs';

const { values: options } = parseArgs({ options: { out: { type: 'string' } } });
const out = resolve(options.out ?? join(import.meta.dirname, '..', 'development/v18-finale-04/evidence'));
const hostRepo = resolve(import.meta.dirname, '..');
const timingDefaults = read(resolve(web, 'src/reach/ReachTimingDefaults.json'));

const successorRoster = JSON.parse(execFileSync(process.execPath, [
  resolve(hostRepo, 'DeveloperTools/list-destination-jumps.mjs'), web, '--production-successor', '--validate'],
  { encoding: 'utf8', cwd: web, maxBuffer: 1 << 28 }));
const terminalStopId = successorRoster.stops.at(-1).id;

// The V18 production build switches, as installed.
const { make, step, modules } = await directorFixture(true);
const { timing, journey, pilot, solar, kernel, nav } = modules;
const { productionSuccessorPlannerTiming } = timing;
const { reachAstronomicalPilotRoute } = pilot;
const { ReachSolarEphemeris } = solar;
const { ReachKernelEphemeris } = kernel;
const { REACH_LOCAL_ROUTE_ID } = nav;

// The kernel V18 packages ship; the V17 kernel lacks the V18 bodies.
const kernelDir = resolve(hostRepo, 'artifacts/v18-batch03/kernel');
const kernelBin = readFileSync(resolve(kernelDir, 'positions.bin'));
const ephemeris = new ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await ReachKernelEphemeris.open(JSON.parse(readFileSync(resolve(kernelDir, 'index.json'), 'utf8')),
    kernelBin.buffer.slice(kernelBin.byteOffset, kernelBin.byteOffset + kernelBin.byteLength)));
const wall = Date.parse('2026-12-18T12:00:00Z');

function makeExpedition() {
  const raw = structuredClone(timingDefaults);
  raw.profiles['screensaver-power'].travel.boundsSeconds = [2, 4];
  raw.ruleSets.expedition.observationSeconds = [5, 8];
  raw.ruleSets.expedition.directedLegOverrides[`${terminalStopId}|earth`] = {
    kind: 'local', travelSeconds: 40, reason: 'FINALE-04 synthetic return leg',
  };
  raw.ruleSets.expedition.cosmicScaleFinale = {
    enabled: true, outwardSeconds: 20, horizonSeconds: 5, returnSeconds: 20,
    allowSkipOnError: true, expeditionFinaleLifecycle: true,
  };
  const expedition = productionSuccessorPlannerTiming();
  expedition.replace(JSON.stringify(raw));
  return expedition;
}

function selectFull(world) {
  return { ...reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id: REACH_LOCAL_ROUTE_ID };
}

function capture(run) { return run.director.capture(); }

const expedition = makeExpedition();
const run = make(null, selectFull, expedition);
let guard = 0;
for (;;) {
  const state = capture(run);
  if (state.destinationId === terminalStopId && state.direction === 'outbound'
    && ['dwell', 'demonstration'].includes(state.phase.kind)
    && state.phase.elapsed / state.phase.duration >= 0.88) break;
  if (guard++ > 80_000) {
    throw new Error(`Synthetic advance timed out at ${state.destinationId} (${state.phase.kind})`);
  }
  step(run, 8);
}
const atTerminal = capture(run);
if (atTerminal.destinationId !== terminalStopId) {
  throw new Error(`Synthetic advance stopped at ${atTerminal.destinationId} (${atTerminal.phase.kind})`);
}
if (!['dwell', 'demonstration'].includes(atTerminal.phase.kind)) {
  throw new Error(`Expected terminal observation phase, saw ${atTerminal.phase.kind}`);
}

const fullRoute = selectFull(run.world);
const terminalIndex = fullRoute.stops.findIndex((stop) => stop.id === terminalStopId);
if (terminalIndex < 0) throw new Error('Terminal stop missing from production-aligned route');

const parsed = parseReachCheckpoint(journey, run, fullRoute, atTerminal);
if (!parsed) throw new Error('Synthetic terminal checkpoint failed schema validation');

const near = structuredClone(parsed);
near.phase.elapsed = Math.min(near.phase.duration * 0.92, near.phase.duration - 0.5);

mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'pre-terminal-observation.json'), JSON.stringify(parsed, null, 2) + '\n');
writeFileSync(join(out, 'pre-terminal-observation-near-complete.json'), JSON.stringify(near, null, 2) + '\n');
writeFileSync(join(out, 'synthetic-terminal-checkpoint-manifest.json'), JSON.stringify({
  generatedAt: new Date().toISOString(),
  terminalStopId,
  terminalIndex,
  itineraryStopCount: fullRoute.stops.length,
  method: 'shortened-full-route-to-terminal-observation',
  expeditionFinaleLifecycleDuringCapture: true,
}, null, 2) + '\n');
console.log('Wrote synthetic terminal checkpoints:', out);