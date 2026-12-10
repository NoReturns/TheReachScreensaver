// Remediation 04 Stage 04A-R closeout: initial-scene readiness promise semantics.
// Usage: node DeveloperTools/test-reach-stage04a-r-readiness.mjs [out.json]
// Deterministic and logical, no browser and no GPU. Bundles the real IrregularBody and Engine sources and drives
// the branches the startup gate depends on with stubbed Worker and compile hosts:
//   - worker adoption, worker error, missing worker (synchronous fallback) and disposal of IrregularBody.whenReady;
//   - success, failure and supersession of Engine.lensingReady.
// A resource is reported ready (true) only when it can actually be drawn. Disposal, failure and supersession settle
// false, so the gate is released without reporting readiness. Nothing here touches timing, journeys or the host.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { host, web } from './reach-timing-fixture.mjs';

const outPath = resolve(process.argv[2] || resolve(host, 'artifacts/v17-remediation04-stage04a-r/stage04a-r-readiness.json'));
const requireWeb = createRequire(resolve(web, 'package.json'));
const { rolldown } = await import(pathToFileURL(requireWeb.resolve('rolldown')));
const THREE = await import(pathToFileURL(resolve(web, 'node_modules/three/build/three.module.js')));

// Browser globals the two modules read. Readiness recording is enabled so milestones can be asserted.
const timers = new Set();
globalThis.window = globalThis;
globalThis.location = { search: '?reachReadiness=1' };
const nativeSetTimeout = setTimeout, nativeClearTimeout = clearTimeout;
globalThis.setTimeout = (fn, ms) => { const id = nativeSetTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
globalThis.clearTimeout = id => { timers.delete(id); nativeClearTimeout(id); };

let workerMode = 'missing';
const workers = [];
class StubWorker {
  constructor() {
    if (workerMode === 'missing') throw new Error('no worker');
    this.terminated = false;
    workers.push(this);
  }
  postMessage() {}
  terminate() { this.terminated = true; }
}
globalThis.Worker = StubWorker;

const entry = `
  export { IrregularBody } from './src/render/irregular/IrregularBody.ts';
  export { meshIrregularShape } from './src/render/irregular/mesh.ts';
  export { IRREGULAR_SHAPES } from './src/render/irregular/shapes.ts';
  export { IRREGULAR_SKINS } from './src/render/irregular/skins.ts';
  export { Engine } from './src/core/Engine.ts';
  export { renderReadiness } from './src/render/RenderReadiness.ts';
`;
process.chdir(web);
const bundle = await rolldown({
  input: '\0readiness', transform: { define: { 'import.meta.env.DEV': 'false', 'import.meta.url': '"file:///reach/"' } },
  external: id => id === 'three' || id.includes('i18n'),
  onLog(level, log, handler) { if (log.code !== 'EMPTY_IMPORT_META') handler(level, log); },
  plugins: [{
    name: 'readiness',
    resolveId(id, importer) {
      if (id === '\0readiness') return id;
      if (id.endsWith('?raw') && importer) return `${resolve(dirname(importer), id.slice(0, -4))}?raw`;
    },
    load(id) {
      if (id === '\0readiness') return entry;
      if (id.endsWith('?raw')) return `export default ${JSON.stringify(readFileSync(id.slice(0, -4), 'utf8'))};`;
    },
  }],
});
const output = await bundle.generate({ format: 'cjs' });
await bundle.close();
const module = { exports: {} };
new Function('require', 'module', 'exports', output.output[0].code)(
  id => id === 'three' ? THREE : { _: text => text, fixed: String, fmtNum: String, localeTag: () => 'en' },
  module, module.exports);
const { IrregularBody, meshIrregularShape, IRREGULAR_SHAPES, IRREGULAR_SKINS, Engine, renderReadiness } = module.exports;
assert.ok(renderReadiness.enabled, 'readiness recording enabled for the test');

const SHAPE = 'comet67p';
assert.ok(IRREGULAR_SHAPES[SHAPE] && IRREGULAR_SKINS[SHAPE], '67P shape and skin exist');
const lit = { uAlpha: { value: 1 } };
const subject = `irregular:${SHAPE}`;
/** A compile host. `mode`: 'none' (no parallel compile), 'pending' (never settles), or a deferred to settle later. */
function hostFor(mode) {
  let resolveWork;
  const work = new Promise(r => { resolveWork = r; });
  return { renderer: {}, resolveWork, prepareEncounterProgram: () => mode === 'none' ? null : work };
}
const settledWithin = async (promise, ms = 50) => {
  let value = 'pending';
  promise.then(v => { value = v; });
  await new Promise(r => nativeSetTimeout(r, ms));
  return value;
};
const meshData = meshIrregularShape(IRREGULAR_SHAPES[SHAPE]);
const report = {};

// 1. Worker adoption, then program compile: ready (true) only after the compile.
{
  workerMode = 'present';
  const h = hostFor('deferred');
  const body = new IrregularBody(SHAPE, IRREGULAR_SKINS[SHAPE], lit, h);
  assert.equal(await settledWithin(body.whenReady), 'pending', 'not ready before adoption');
  workers.at(-1).onmessage({ data: meshData });
  assert.equal(await settledWithin(body.whenReady), 'pending', 'not ready while the program compiles');
  h.resolveWork();
  assert.equal(await settledWithin(body.whenReady), true, 'worker adoption + compile reports ready');
  assert.ok(body.visible && body.mesh);
  body.dispose();
  assert.equal(await body.whenReady, true, 'later disposal does not change a settled readiness');
  report.workerAdoption = 'ready';
}

// 2. Worker adoption without parallel compile support: synchronous settle, ready.
{
  workerMode = 'present';
  const body = new IrregularBody(SHAPE, IRREGULAR_SKINS[SHAPE], lit, hostFor('none'));
  workers.at(-1).onmessage({ data: meshData });
  assert.equal(await settledWithin(body.whenReady), true, 'synchronous program settle reports ready');
  body.dispose();
  report.workerSynchronous = 'ready';
}

// 3. Missing worker: the synchronous fallback is drawable (true) and now marks program-ready (visible chain).
{
  workerMode = 'missing';
  renderReadiness.reset(subject);
  const body = new IrregularBody(SHAPE, IRREGULAR_SKINS[SHAPE], lit, hostFor('pending'));
  assert.equal(await settledWithin(body.whenReady), true, 'missing-worker fallback reports ready');
  assert.ok(body.visible && body.mesh, 'fallback mesh exists');
  const record = renderReadiness.snapshot().find(r => r.subject === subject);
  assert.ok(record.milestones['cpu-ready'] !== undefined, 'fallback marks cpu-ready');
  assert.ok(record.milestones['program-ready'] !== undefined, 'fallback marks program-ready (observation resource-ready can follow)');
  assert.equal(record.notes.programReason, 'finish');
  report.missingWorkerMilestones = Object.keys(record.milestones);
  report.missingWorkerReason = record.notes.programReason;
  body.dispose();
}

// 4. Worker error: finish() builds the shape synchronously, so the resource is genuinely drawable (true).
{
  workerMode = 'present';
  const body = new IrregularBody(SHAPE, IRREGULAR_SKINS[SHAPE], lit, hostFor('pending'));
  workers.at(-1).onerror();
  assert.equal(await settledWithin(body.whenReady), true, 'worker error falls back to a drawable shape');
  assert.ok(body.mesh);
  body.dispose();
  report.workerError = 'ready (synchronous fallback)';
}

// 5. Disposal before readiness: released (false), never reported ready, no shape built afterwards.
{
  workerMode = 'present';
  renderReadiness.reset(subject);
  const body = new IrregularBody(SHAPE, IRREGULAR_SKINS[SHAPE], lit, hostFor('pending'));
  const worker = workers.at(-1);
  body.dispose();
  assert.equal(await settledWithin(body.whenReady), false, 'disposal settles false');
  assert.ok(worker.terminated, 'worker terminated');
  body.finish();
  assert.equal(body.mesh, null, 'finish after disposal builds nothing');
  assert.equal(await body.whenReady, false, 'finish after disposal does not report ready');
  assert.equal(renderReadiness.has(subject, 'program-ready'), false, 'disposed body never marks program-ready');
  report.disposedBeforeReady = 'released, not ready';
}

// 6. Disposal while the program compiles after adoption: false.
{
  workerMode = 'present';
  const h = hostFor('deferred');
  const body = new IrregularBody(SHAPE, IRREGULAR_SKINS[SHAPE], lit, h);
  workers.at(-1).onmessage({ data: meshData });
  body.dispose();
  h.resolveWork();
  assert.equal(await settledWithin(body.whenReady), false, 'disposal during compile settles false');
  report.disposedDuringCompile = 'released, not ready';
}

// 7. Engine.lensingReady: success true; failure false; superseded generation false; nothing pending -> null.
{
  const lensingReady = Object.getOwnPropertyDescriptor(Engine.prototype, 'lensingReady').get;
  const fake = (job) => ({
    lensingState: 'idle', projectionMode: 'rectilinear', composer: { writeBuffer: null }, lensingProbe: null,
    lensingGeneration: 0, lensingSettled: null, blackHole: { material: new THREE.ShaderMaterial() },
    compileProgramsAsync: () => job,
  });
  const run = async (job, after) => {
    const e = fake(job);
    Engine.prototype.prepareLensing.call(e, 'sgra');
    const ready = lensingReady.call(e);
    assert.ok(ready instanceof Promise, 'pending lensing exposes a promise');
    after?.(e);
    return [await ready, e];
  };
  const [ok, eOk] = await run(Promise.resolve());
  assert.equal(ok, true, 'compiled lensing reports ready');
  assert.equal(lensingReady.call(eOk), null, 'nothing pending once ready');
  const [failed, eFailed] = await run(Promise.reject(new Error('link')));
  assert.equal(failed, false, 'failed lensing compile does not report ready');
  assert.equal(eFailed.lensingState, 'unsupported');
  const [superseded] = await run(Promise.resolve(), e => { e.lensingGeneration++; });
  assert.equal(superseded, false, 'superseded lensing compile does not report ready');
  const unsupported = fake(null);
  Engine.prototype.prepareLensing.call(unsupported, 'sgra');
  assert.equal(lensingReady.call(unsupported), null, 'unsupported lensing is not an essential');
  report.lensing = { compiled: ok, failed, superseded };
}

for (const id of timers) nativeClearTimeout(id);
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(report, null, 1));
console.log('test-reach-stage04a-r-readiness: pass ->', outPath);
