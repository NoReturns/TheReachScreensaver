// Stage 04A-R closeout: rollback checkpoint preservation (deterministic, in-memory, no browser).
// Usage: node DeveloperTools/remediation04-stage04a-r/rollback-fixture.mjs [out.json] [gate-a-commit]
// Writes isolated timing checkpoints with the current (Stage 04A-R) director, then hands their exact bytes to the
// Gate A parser and store inspection (Universe `ed3f4b1`, read from Git objects, never checked out). It confirms
// that the older build refuses them, reports the store as not writable, and leaves the bytes untouched, and that
// the current build restores the same bytes. Stores are in-memory objects: no localStorage, profile or owner journey
// is read or written. Synthetic approvals are added in-process and removed afterwards. The outcome is deterministic;
// the checkpoint bytes are not, because each timing instance draws its own random seed (recorded in each checkpoint).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { directorFixture, host, read, web } from '../reach-timing-fixture.mjs';

const outPath = resolve(process.argv[2] || resolve(host, 'artifacts/v17-remediation04-stage04a-r-closeout/rollback-fixture.json'));
const gateA = process.argv[3] || 'ed3f4b19f34244decc21ea9ae0a240388ffe0af8';
const sha = text => createHash('sha256').update(text).digest('hex');

// ------------------------------------------------------------------------ Current build (Stage 04A-R tree)
const { make, step, hasTarget, modules } = await directorFixture();
const { pilot, solar, kernel, journey, timing, recipes } = modules;
const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
    new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const wall = Date.parse('2026-12-03T12:00:00Z');
const select = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id: timing.REACH_TIMING_ROUTE_ID });
const capture = r => JSON.stringify(r.director.capture());
const toPhase = (r, kinds) => {
  for (let i = 0; i < 60; i++) {
    const { phase } = r.director.capture();
    if (kinds.includes(phase.kind)) return;
    step(r, Math.max(1e-3, phase.duration - phase.elapsed));
  }
  throw new Error('phase not reached: ' + kinds);
};
const approvals = timing.REACH_TIMING_APPROVED_ENDPOINTS;
assert.equal(approvals.size, 0, 'production approved-endpoint registry is empty');

// A fixed 67P observation budget, so the fixture bytes are reproducible.
const defaults = JSON.parse(readFileSync(resolve(web, 'src/reach/ReachTimingDefaults.json'), 'utf8'));
defaults.revision = 'stage04a-r-rollback-360';
for (const ruleSet of Object.values(defaults.ruleSets))
  (ruleSet.destinationOverrides ??= {})['comet-67p'] = { observationSeconds: [360, 360] };
const budgetConfig = JSON.stringify(defaults);
const fixtures = {};
let world = null, hasBody = null;
// The synthetic approval stays in force while checkpoints are written and parsed (as a candidate review host
// would have it) and is removed at the end.
approvals.add('comet-67p@3');
for (const channel of ['accepted', 'candidate-04a-r']) {
  {
    const t = new timing.ReachExpeditionTiming('screensaver', undefined, channel);
    t.replace(budgetConfig);
    const r = make(null, select, t);
    world ??= r.world; hasBody ??= hasTarget(r);
    r.director.startAstronomicalApproach('comet-67p', 'outbound');
    fixtures[channel + ':departure-toward-67p'] = capture(r);
    toPhase(r, ['cruise']);
    fixtures[channel + ':cruise-toward-67p'] = capture(r);
    toPhase(r, ['dwell']);
    fixtures[channel + ':dwell-at-67p'] = capture(r);
    toPhase(r, ['departure']);
    fixtures[channel + ':departure-from-67p'] = capture(r);
    const { phase } = r.director.capture();
    for (let left = phase.duration - phase.elapsed - 0.01; left > 1e-9; left -= 0.5) step(r, Math.min(0.5, left));
    toPhase(r, ['cruise']);
    fixtures[channel + ':early-cruise-from-67p'] = capture(r);
  }
}
const route = select(world);

// ------------------------------------------------------------- Gate A build, read from Git objects only
const requireWeb = createRequire(resolve(web, 'package.json'));
const { rolldown } = await import(pathToFileURL(requireWeb.resolve('rolldown')));
const THREE = await import(pathToFileURL(resolve(web, 'node_modules/three/build/three.module.js')));
const src = resolve(web, 'src') + sep;
const gitShow = path => execFileSync('git', ['-C', web, 'show', `${gateA}:${path}`], { encoding: 'utf8', maxBuffer: 1 << 28 });
const sourcesRead = new Set();
const bundle = await rolldown({
  input: '\0gate-a', transform: { define: { 'import.meta.env.DEV': 'false' } },
  external: id => id === 'three' || id.includes('i18n'),
  onLog(level, log, handler) { if (log.code !== 'EMPTY_IMPORT_META') handler(level, log); },
  plugins: [{
    name: 'gate-a-sources',
    resolveId(id, importer) {
      if (id === '\0gate-a') return id;
      if (id.endsWith('?raw') && importer) return `${resolve(dirname(importer), id.slice(0, -4))}?raw`;
    },
    load(id) {
      if (id === '\0gate-a') return `
        export * as journey from './src/reach/JourneyState.ts';
        export * as pilot from './src/reach/ReachPilotRoute.ts';
        export * as timing from './src/reach/ReachExpeditionTiming.ts';`;
      const path = id.endsWith('?raw') ? id.slice(0, -4) : id;
      if (!path.startsWith(src)) return null;
      const rel = relative(web, path).split(sep).join('/');
      sourcesRead.add(rel);
      const text = gitShow(rel);
      return id.endsWith('?raw') ? `export default ${JSON.stringify(text)};` : text;
    },
  }],
});
process.chdir(web);
const output = await bundle.generate({ format: 'cjs' });
await bundle.close();
const gate = { exports: {} };
new Function('require', 'module', 'exports', output.output[0].code)(
  id => id === 'three' ? THREE : { _: text => text, fixed: String, fmtNum: String, localeTag: () => 'en' }, gate, gate.exports);
const old = gate.exports;
const oldRoute = { ...old.pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id: old.timing.REACH_TIMING_ROUTE_ID };
assert.equal(oldRoute.id, route.id, 'same isolated timing route id in both builds');

// In-memory store that records every write attempt.
const memoryStore = raw => ({ raw, writes: 0, read() { return this.raw; }, write(json) { this.writes++; this.raw = json; } });

const results = {};
for (const [name, raw] of Object.entries(fixtures)) {
  const state = JSON.parse(raw);
  const fields = {
    phase: state.phase.kind, schema: state.schema,
    pin: state.timing?.recipe ? `${state.timing.recipe.recipeId}@${state.timing.recipe.revision}` : null,
    bodyTurn: state.phase.bodyTurn ?? state.camera?.flight?.bodyTurn ?? null,
  };
  // Older executable: inspect, then do exactly what Gate A main.ts does with the result.
  const store = memoryStore(raw);
  const before = sha(store.raw);
  const inspected = old.journey.inspectReachJourneyStore(store, oldRoute, hasBody);
  // Gate A main.ts: reachCheckpointWritable = canWrite and checkpointReach() returns early when it is false;
  // savedJourney = state (null -> a fresh voyage starts in memory only). Only a refused checkpoint is emulated
  // further: a fresh in-memory voyage would try to save, and the guard must stop it. A restored checkpoint is
  // legitimately continued and later re-saved by that build, as today.
  if (!inspected.state && inspected.canWrite) old.journey.saveReachJourney(store, state);
  const after = sha(store.raw);
  // Newer executable: the same, untouched bytes.
  const current = journey.inspectReachJourneyStore(memoryStore(store.raw), route, hasBody);
  results[name] = { ...fields, gateA: { restored: inspected.state !== null, canWrite: inspected.canWrite, writes: store.writes,
    bytesPreserved: before === after }, current: { restored: current.state !== null, canWrite: current.canWrite }, sha256: before };
  assert.ok(current.state, name + ': the current build restores its own checkpoint');
  assert.equal(before, after, name + ': checkpoint bytes preserved');
  if (!inspected.state) {
    assert.equal(inspected.canWrite, false, name + ': a refused checkpoint is not writable');
    assert.equal(store.writes, 0, name + ': no overwrite of a refused checkpoint');
  }
}
// Gate A refuses any checkpoint pinning an incoming recipe (departure or cruise) and any revision 3 visit. It restores a
// departure or early cruise that carries only bodyTurn: the unknown field is ignored, so the journey continues and only
// the held presentation angle is lost (the absent-bodyTurn semantics). Accepted-channel dwells keep the legacy shape.
for (const [name, r] of Object.entries(results)) {
  const refused = r.pin !== null && (r.phase === 'departure' || r.phase === 'cruise' || r.pin.endsWith('@3'));
  assert.equal(r.gateA.restored, !refused, name + (refused ? ': refused by Gate A' : ': restored by Gate A'));
}
assert.ok(Object.values(results).some(r => r.bodyTurn !== null && r.gateA.restored), 'bodyTurn-only checkpoints restore in Gate A');
// Empty store: both builds may write (a fresh voyage on a clean key).
const empty = old.journey.inspectReachJourneyStore(memoryStore(null), oldRoute, hasBody);
assert.deepEqual([empty.state, empty.canWrite], [null, true]);
// Malformed bytes: refused, not writable.
const junk = old.journey.inspectReachJourneyStore(memoryStore('{"schema":2'), oldRoute, hasBody);
assert.deepEqual([junk.state, junk.canWrite], [null, false]);

approvals.delete('comet-67p@3');
assert.equal(approvals.size, 0, 'no synthetic approval remains');
const report = { gateA, gateASources: sourcesRead.size, routeId: route.id, results,
  emptyStore: { canWrite: empty.canWrite }, malformed: { canWrite: junk.canWrite } };
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(report, null, 1));
console.log('rollback-fixture: pass ->', outPath);
for (const [name, r] of Object.entries(results))
  console.log(name.padEnd(36), 'pin', String(r.pin).padEnd(14), 'turn', String(r.bodyTurn === null ? '-' : r.bodyTurn.toFixed(2)).padEnd(8),
    'gateA', r.gateA.restored ? 'restores' : 'refuses ', 'canWrite', r.gateA.canWrite, 'writes', r.gateA.writes, 'preserved', r.gateA.bytesPreserved);
