// Execute the Stage 04A-R reader, director and writer directly from Git objects.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { directorFixture, host, read, web } from '../reach-timing-fixture.mjs';

const previous = '88f6971';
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
const wall = Date.parse('2026-12-03T12:00:00Z');
const select = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall),
  id: timing.REACH_TIMING_REVIEW_ROUTE_ID });
timing.enableSyntheticEndpointReview(['l-v17-luhman16@2']);
assert.equal(timing.REACH_TIMING_APPROVED_ENDPOINTS.size, 0);
const timer = () => new timing.ReachExpeditionTiming('screensaver', 'screensaver-power', 'candidate-04b-1');
const run = make(null, select, timer());
run.director.startAstronomicalApproach('l-v17-luhman16', 'inbound');
let state;
for (let count = 0; count < 20; count++) {
  state = run.director.capture();
  if (state.phase.kind === 'departure' && state.phase.encounterMotion) break;
  step(run, state.phase.duration - state.phase.elapsed || 0.001);
}
assert.ok(state.phase.encounterMotion);
assert.ok(state.phase.encounterMotion.seconds > 0);
assert.deepEqual(state.timing.recipe, { recipeId: 'alpha-binary', revision: 3 });
const store = raw => ({ raw, writes: 0, read() { return this.raw; }, write(value) { this.writes++; this.raw = value; } });
const route = select(run.world);
const checkpoint = store(JSON.stringify(state));
const inspected = old.journey.inspectReachJourneyStore(checkpoint, route, hasTarget(run));
assert.ok(inspected.canWrite && inspected.state);
assert.deepEqual(inspected.state.phase.encounterMotion, state.phase.encounterMotion, 'old parser retains the unknown JSON field');
const resumed = make(inspected.state, select, timer());
const oldDirector = new old.ReachVoyageDirector(resumed.world, resumed.camera, resumed.time,
  new old.ReachTiming('production', () => 0.5), inspected.state, undefined, select(resumed.world), 50 * Math.PI / 180,
  new old.timing.ReachExpeditionTiming('screensaver', 'screensaver-power', 'accepted'));
const recaptured = JSON.parse(JSON.stringify(oldDirector.capture()));
const expected = JSON.parse(checkpoint.raw);
delete expected.phase.encounterMotion;
assert.deepEqual(recaptured, expected, 'old recapture drops only the outgoing presentation record');
assert.ok(old.journey.saveReachJourney(checkpoint, recaptured));
assert.equal(checkpoint.writes, 1);
const restored = journey.inspectReachJourneyStore(checkpoint, route, hasTarget(run));
assert.ok(restored.state && restored.canWrite && !restored.state.phase.encounterMotion);

// On the incoming leg to Luhman 16 the candidate revision is unavailable to Stage 04A-R.
const incoming = make(null, select, timer());
incoming.director.startAstronomicalApproach('l-v17-luhman16', 'inbound');
const departure = incoming.director.capture().phase;
step(incoming, departure.duration - departure.elapsed);
assert.equal(incoming.director.capture().phase.kind, 'cruise');
const pinned = store(JSON.stringify(incoming.director.capture()));
const bytes = pinned.raw;
assert.ok(journey.inspectReachJourneyStore(pinned, route, hasTarget(incoming)).state);
assert.deepEqual(old.journey.inspectReachJourneyStore(pinned, route, hasTarget(incoming)), { state: null, canWrite: false });
assert.equal(pinned.raw, bytes);
assert.equal(pinned.writes, 0);

// Undo only the uniform substitution and compare the entire historical shader/layer file.
const path = 'src/reach/ReachV17Stage3Layers.ts';
const currentSource = readFileSync(resolve(web, path), 'utf8').replaceAll('\r\n', '\n');
const normalized = currentSource
  .replace(/^\/\/ Advance of the large bow shocks[^\n]*\n\/\/ separate so a Stage 04B-1[^\n]*\nuniform float shock;\n/m, '')
  .replace('float drift = shock * SHIFT', 'float drift = clock * SHIFT')
  .replace('uniforms: () => ({ shock: { value: 0 } })', 'uniforms: () => ({})')
  .replace("  if (id === 'hh211') uniforms.shock.value = progress;\n", '');
assert.equal(normalized, previousSource(path).replaceAll('\r\n', '\n'));
console.log('PASS old checkpoint recapture and write, unknown pin write lock, and HH 211 historical shader equivalence');
