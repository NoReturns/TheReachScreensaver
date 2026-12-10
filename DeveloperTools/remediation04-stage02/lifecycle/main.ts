// Stage 02 closeout: deterministic lifecycle checks on the real Engine and encounter-layer view in
// headless Edge. fault.js (injected first) holds program completion on demand, hides parallel
// compilation (?s2fault=noparallel) and exposes WEBGL_lose_context. Development evidence only.
import { Scene } from 'three';
import { Engine, LENSING_DEFER_LIMIT_MS } from '@universe/core/Engine';
import { ReachDeveloperEncounterView } from '@universe/reach/ReachStage1View';

type Fault = { hold(on: boolean): void };
type Results = { checks: { name: string; pass: boolean; detail?: unknown }[]; errors: string[]; done: boolean };
const results: Results = { checks: [], errors: [], done: false };
(window as unknown as { __lifecycle: Results }).__lifecycle = results;
window.addEventListener('error', (event) => results.errors.push(String(event.message)));
window.addEventListener('unhandledrejection', (event) => results.errors.push('rejection: ' + String(event.reason)));

const fault = (window as unknown as { __s2fault: Fault }).__s2fault;
// Like the app, keep an animation-frame loop running (Chrome dispatches a requested context restore from it).
const tick = (): void => { requestAnimationFrame(tick); };
requestAnimationFrame(tick);
const check = (name: string, pass: boolean, detail?: unknown): void => { results.checks.push({ name, pass, detail }); };
const sleep = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
async function until(predicate: () => boolean, ms: number): Promise<boolean> {
  const end = performance.now() + ms;
  while (performance.now() < end) { if (predicate()) return true; await sleep(10); }
  return predicate();
}
function makeEngine(): Engine {
  const canvas = document.createElement('canvas');
  canvas.width = 320; canvas.height = 180;
  document.body.append(canvas);
  return new Engine(canvas);
}
// Private state is read for verification only (TypeScript privacy, not runtime privacy).
type Prepared = { encounter: string; material: { addEventListener(type: 'dispose', fn: () => void): void }; ready: boolean } | null;
const prepared = (view: ReachDeveloperEncounterView): Prepared => (view as unknown as { prepared: Prepared }).prepared;
function watchDispose(view: ReachDeveloperEncounterView): { disposed: boolean } {
  const flag = { disposed: false };
  prepared(view)?.material.addEventListener('dispose', () => { flag.disposed = true; });
  return flag;
}

async function parallelUnavailable(): Promise<void> {
  const engine = makeEngine();
  const view = new ReachDeveloperEncounterView(new Scene(), engine);
  check('noparallel: scene preparation returns null (startup does not wait)', engine.prepareScenePrograms() === null);
  engine.prepareLensing('test');
  check('noparallel: lensing state is unsupported', engine.lensingPreparation === 'unsupported', engine.lensingPreparation);
  check('noparallel: lensing usable immediately (no deferral)', engine.lensingUsable(performance.now()));
  view.prepareUpcoming('dest', 'einstein-cross', true);
  check('noparallel: no layer preparation attempt', prepared(view) === null && view.preparation === null);
}

async function lifecycle(): Promise<void> {
  const engine = makeEngine();
  const scene = new Scene();
  const view = new ReachDeveloperEncounterView(scene, engine);

  // Layer preparation completes and is retained for adoption.
  view.prepareUpcoming('dest-a', 'einstein-cross', true);
  const first = view.preparation;
  check('layer: preparation promise while pending', first !== null);
  await first;
  check('layer: prepared attempt ready after compile', prepared(view)?.ready === true && view.preparation === null);

  // Destination change while pending: the pending attempt is cancelled and disposed; the new one proceeds.
  fault.hold(true);
  view.prepareUpcoming('dest-b', 'zigzag', true);
  const zigzag = watchDispose(view);
  const zigzagSettled = view.preparation;
  check('destination change: zigzag pending', prepared(view)?.encounter === 'zigzag' && prepared(view)?.ready === false);
  view.prepareUpcoming('dest-c', 'africa', true);
  check('destination change: pending zigzag material disposed', zigzag.disposed);
  check('destination change: new attempt is africa', prepared(view)?.encounter === 'africa');
  fault.hold(false);
  await zigzagSettled;
  await until(() => prepared(view)?.ready === true, 3000);
  check('destination change: stale zigzag completion did not replace africa', prepared(view)?.encounter === 'africa' && prepared(view)?.ready === true);

  // Preparation timeout: a compile still pending after 2 s is cancelled (first use then links as before).
  fault.hold(true);
  view.prepareUpcoming('dest-d', 'zigzag', true);
  const timed = watchDispose(view);
  const started = performance.now();
  await until(() => prepared(view) === null, 3000);
  check('timeout: pending attempt cancelled at about 2 s', prepared(view) === null && timed.disposed,
    { cancelledAfterMs: Math.round(performance.now() - started) });

  // Disposal while pending.
  view.prepareUpcoming('dest-e', 'einstein-cross', true);
  const disposing = watchDispose(view);
  const disposingSettled = view.preparation;
  view.dispose();
  check('dispose: pending attempt cancelled and material disposed', prepared(view) === null && disposing.disposed);
  fault.hold(false);
  await Promise.race([disposingSettled, sleep(1000)]);
  check('dispose: late completion after disposal is harmless', prepared(view) === null);

  // Lensing: dedupe, bounded deferral, fallback.
  fault.hold(true);
  engine.prepareLensing('one');
  const pendingState = engine.lensingPreparation;
  engine.prepareLensing('two');
  check('lensing: pending while compiling; second request collapses', pendingState === 'pending' && engine.lensingPreparation === 'pending');
  const t0 = performance.now();
  const deferred = [engine.lensingUsable(t0), engine.lensingUsable(t0 + 1000), engine.lensingUsable(t0 + LENSING_DEFER_LIMIT_MS)];
  const fallback = engine.lensingUsable(t0 + LENSING_DEFER_LIMIT_MS + 1);
  check('lensing: deferred up to the limit, then falls back to first use', deferred.every((value) => !value) && fallback,
    { deferred, fallback, limitMs: LENSING_DEFER_LIMIT_MS });

  // Context loss while lensing and a layer are pending; stale completion after generation invalidation.
  view.prepareUpcoming('dest-f', 'africa', true);
  const lostLayer = watchDispose(view);
  const lose = engine.renderer.getContext().getExtension('WEBGL_lose_context')!;
  let lostEvent: Event | null = null;
  const lost = new Promise<void>((done) => engine.renderer.domElement.addEventListener('webglcontextlost', (event) => { lostEvent = event; setTimeout(done, 0); }, { once: true }));
  lose.loseContext();
  await lost;
  check('context loss: lensing returns to idle', engine.lensingPreparation === 'idle', engine.lensingPreparation);
  check('context loss: pending layer attempt cancelled and disposed', prepared(view) === null && lostLayer.disposed);
  check('context loss: frames during loss neither wait nor throw', engine.lensingUsable(performance.now()));
  const restored = new Promise<void>((done) => engine.renderer.domElement.addEventListener('webglcontextrestored', () => done(), { once: true }));
  lose.restoreContext();
  const restoredInTime = await Promise.race([restored.then(() => true), sleep(5000).then(() => false)]);
  const gl = engine.renderer.getContext();
  check('context restore: restored event received', restoredInTime,
    { defaultPrevented: (lostEvent as Event | null)?.defaultPrevented, contextLost: gl.isContextLost(), error: gl.getError() });
  if (!restoredInTime) return;
  check('context restore: lensing idle and re-preparable', engine.lensingPreparation === 'idle', engine.lensingPreparation);
  fault.hold(false);
  await sleep(300);
  check('stale completion: pre-loss lensing compile did not mark ready', engine.lensingPreparation === 'idle', engine.lensingPreparation);
  engine.prepareLensing('after-restore');
  await until(() => engine.lensingPreparation === 'ready', 5000);
  check('context restore: lensing prepared again and ready', engine.lensingPreparation === 'ready', engine.lensingPreparation);
  view.prepareUpcoming('dest-g', 'zigzag', true);
  await until(() => prepared(view)?.ready === true, 5000);
  check('context restore: layer prepared again and ready', prepared(view)?.ready === true);

  // Engine disposal while lensing is pending.
  const second = makeEngine();
  fault.hold(true);
  second.prepareLensing('dispose');
  const beforeDispose = second.lensingPreparation;
  second.dispose();
  fault.hold(false);
  await sleep(300);
  check('engine dispose while lensing pending: no error', beforeDispose === 'pending' && results.errors.length === 0, second.lensingPreparation);
}

const run = new URLSearchParams(location.search).get('case') === 'noparallel' ? parallelUnavailable : lifecycle;
run().catch((error) => results.errors.push('test: ' + String(error?.stack ?? error))).finally(() => { results.done = true; });
