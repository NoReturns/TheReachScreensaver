// Stage 04B-2 rollback fixture: execute the Stage 04B-1 checkpoint's reader, director and writer (Universe f6963b2)
// directly from Git objects against checkpoints written by the 04B-2 candidate, as the 04B-1 closeout did for 04A-R
// (remediation04-stage04b-1/closeout-rollback.mjs, unchanged). In-memory stores only.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { directorFixture, host, read, web } from '../reach-timing-fixture.mjs';

const previous = 'f6963b2d7e4c6161d8a8aa8f7e38708603409459';
const requireWeb = createRequire(resolve(web, 'package.json'));
const { rolldown } = await import(pathToFileURL(requireWeb.resolve('rolldown')));
const three = await import(pathToFileURL(resolve(web, 'node_modules/three/build/three.module.js')));
const previousSource = path => execFileSync('git', ['-C', web, 'show', previous + ':' + path],
  { encoding: 'utf8', maxBuffer: 1 << 28 });
const bundle = await rolldown({
  input: '\0rollback', transform: { define: { 'import.meta.env.DEV': 'false' } },
  external: id => id === 'three' || id.includes('i18n'),
  plugins: [{
    name: 'rollback-sources',
    resolveId(id, importer) {
      if (id === '\0rollback') return id;
      if (id.endsWith('?raw') && importer) return resolve(dirname(importer), id.slice(0, -4)) + '?raw';
    },
    load(id) {
      if (id === '\0rollback') return `
        export * as journey from './src/reach/JourneyState.ts';
        export * as timing from './src/reach/ReachExpeditionTiming.ts';
        export { ReachVoyageDirector } from './src/reach/ReachVoyageDirector.ts';
        export { ReachTiming } from './src/reach/ReachTiming.ts';`;
      const path = id.replace(/\?raw$/, '');
      if (!path.startsWith(resolve(web, 'src') + sep)) return null;
      const source = previousSource(relative(web, path).replaceAll(sep, '/'));
      return path === id ? source : 'export default ' + JSON.stringify(source);
    },
  }],
});
process.chdir(web);
const { output } = await bundle.generate({ format: 'cjs' });
await bundle.close();
const module = { exports: {} };
new Function('require', 'module', 'exports', output[0].code)(
  id => id === 'three' ? three : { _: text => text, fixed: String, fmtNum: String }, module, module.exports);
const old = module.exports;
const { make, step, hasTarget, modules: { pilot, solar, kernel, journey, timing } } = await directorFixture();
const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
    new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const wall = Date.parse('2026-12-11T12:00:00Z');
const select = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall),
  id: timing.REACH_TIMING_REVIEW_ROUTE_ID });
const results = {};
const store = raw => ({ raw, writes: 0, read() { return this.raw; }, write(value) { this.writes++; this.raw = value; } });
const timer = () => new timing.ReachExpeditionTiming('screensaver', 'screensaver-power', 'candidate-04b-2');
for (const e of ['hr8799', 'wr140', 'radcliffe', 'threec75', 'africa']) {
  const id = 'l-v17-' + e;
  timing.enableSyntheticEndpointReview([id + '@2']);
  assert.equal(timing.REACH_TIMING_APPROVED_ENDPOINTS.size, 0);
  // 1. A departure from the candidate visit, carrying encounterMotion for a revision 04B-1 does not have.
  const run = make(null, select, timer());
  run.director.startAstronomicalApproach(id, 'inbound');
  let state;
  for (let count = 0; count < 20; count++) {
    state = run.director.capture();
    if (state.phase.kind === 'departure' && state.phase.encounterMotion) break;
    step(run, state.phase.duration - state.phase.elapsed || 0.001);
  }
  assert.deepEqual(state.phase.encounterMotion?.revision, 2);
  const route = select(run.world);
  const departing = store(JSON.stringify(state)), departingBytes = departing.raw;
  assert.ok(journey.inspectReachJourneyStore(departing, route, hasTarget(run)).state, 'current reader accepts');
  const oldDeparture = old.journey.inspectReachJourneyStore(departing, route, hasTarget(run));
  // 2. The incoming cruise toward the candidate, pinning a revision 04B-1 does not have.
  const incoming = make(null, select, timer());
  incoming.director.startAstronomicalApproach(id, 'inbound');
  const departure = incoming.director.capture().phase;
  step(incoming, departure.duration - departure.elapsed);
  assert.equal(incoming.director.capture().phase.kind, 'cruise');
  const pinned = store(JSON.stringify(incoming.director.capture())), pinnedBytes = pinned.raw;
  assert.deepEqual(JSON.parse(pinned.raw).timing.recipe, { recipeId: id, revision: 2 });
  assert.ok(journey.inspectReachJourneyStore(pinned, route, hasTarget(incoming)).state, 'current reader accepts');
  const oldCruise = old.journey.inspectReachJourneyStore(pinned, route, hasTarget(incoming));
  // Neither may be rewritten by the older build: either it refuses with the write guard closed, or it keeps
  // the checkpoint readable. The bytes must be intact after inspection either way.
  for (const [name, inspected, s, bytes] of [['departure', oldDeparture, departing, departingBytes], ['cruise', oldCruise, pinned, pinnedBytes]]) {
    assert.equal(s.raw, bytes, e + ' ' + name + ' bytes intact');
    assert.equal(s.writes, 0, e + ' ' + name + ' not written');
    assert.ok(inspected.state === null ? inspected.canWrite === false : true, e + ' ' + name + ' refusal closes the write guard');
  }
  results[e] = { departure: { oldReaderState: oldDeparture.state ? 'parsed' : 'refused', canWrite: oldDeparture.canWrite },
    cruise: { oldReaderState: oldCruise.state ? 'parsed' : 'refused', canWrite: oldCruise.canWrite } };
}
// 3. A 04B-1 candidate's departure written by 04B-2 still opens in 04B-1 (shared encounter-motion contract).
timing.enableSyntheticEndpointReview(['l-v17-hh211@2']);
{
  const run = make(null, select, timer());
  run.director.startAstronomicalApproach('l-v17-hh211', 'outbound');
  let state;
  for (let count = 0; count < 20; count++) {
    state = run.director.capture();
    if (state.phase.kind === 'departure' && state.phase.encounterMotion) break;
    step(run, state.phase.duration - state.phase.elapsed || 0.001);
  }
  const s = store(JSON.stringify(state));
  const inspected = old.journey.inspectReachJourneyStore(s, select(run.world), hasTarget(run));
  results.hh211From04B2 = { oldReaderState: inspected.state ? 'parsed' : 'refused', canWrite: inspected.canWrite,
    pin: state.timing.recipe };
  if (state.timing.recipe && !(state.timing.recipe.recipeId.startsWith('l-v17-') && ['hr8799', 'wr140', 'radcliffe', 'threec75', 'africa']
    .some(x => state.timing.recipe.recipeId === 'l-v17-' + x))) assert.ok(inspected.state && inspected.canWrite, '04B-1 departure opens in 04B-1');
}
console.log(JSON.stringify(results));
console.log('PASS 04B-1 reader against 04B-2 checkpoints: no destructive rewrite');
