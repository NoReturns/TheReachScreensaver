import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
const universeRoot = process.argv[2] ? resolve(process.argv[2])
  : resolve(dirname(fileURLToPath(import.meta.url)), '../../Universe');
process.chdir(universeRoot);
const { rolldown } = await import(pathToFileURL(resolve(universeRoot, 'node_modules/rolldown/dist/index.mjs')));
const THREE = await import(pathToFileURL(resolve(universeRoot, 'node_modules/three/build/three.module.js')));

const entry = `
  export { ReachVoyageDirector, REACH_ITINERARY, REACH_PRODUCTION_ROUTE, REACH_V16_ROUTE, REACH_V15_ROUTE, REACH_V13_ROUTE, REACH_V10_ROUTE, REACH_V11_ROUTE, REACH_DESTINATION_JUMP_STOPS, reachDestinationQueueRoute,
    reachDestinationTestRoute, reachPreviewRoute, REACH_SCOPED_PREVIEW_STOPS }
    from './src/reach/ReachVoyageDirector.ts';
  export { destinationRef, destinationSystem } from './src/reach/ReachDestinations.ts';
  export { parseReachJourney } from './src/reach/JourneyState.ts';
  export { CameraController } from './src/camera/CameraController.ts';
  export { TimeSystem } from './src/core/TimeSystem.ts';
  export { Universe } from './src/core/Universe.ts';
  export { StarCatalog } from './src/data/StarCatalog.ts';
  export { ReachTiming } from './src/reach/ReachTiming.ts';
  export { createAlphaCentauriPreviewSystem } from './src/reach/ReachAlphaCentauri.ts';
  export { REACH_V15_LANDMARKS } from './src/reach/ReachV15Preview.ts';
  export { REACH_V16_LANDMARKS } from './src/reach/ReachV16Stage1.ts';
  export { REACH_V16_STAGE2_LANDMARKS } from './src/reach/ReachV16Stage2.ts';
  export { REACH_V16_STAGE3_LANDMARKS } from './src/reach/ReachV16Stage3.ts';
  export { REACH_V16_STAGE4_LANDMARKS } from './src/reach/ReachV16Stage4.ts';
  export { REACH_V17_LANDMARKS } from './src/reach/ReachV17.ts';
  export { ReachPanoramaSync } from './src/reach/ReachPanorama.ts';
  export { REACH_STAGE1_LANDMARKS } from './src/reach/ReachStage1.ts';
  export { REACH_STAGE2_LANDMARKS } from './src/reach/ReachStage2.ts';
  export { REACH_STAGE3_LANDMARKS } from './src/reach/ReachStage3.ts';
  export { REACH_V12_STAGE1_LANDMARKS } from './src/reach/ReachV12Stage1.ts';
  export { REACH_V12_STAGE2_LANDMARKS } from './src/reach/ReachV12Stage2.ts';
  export { REACH_V12_STAGE3_LANDMARKS } from './src/reach/ReachV12Stage3.ts';
  export { REACH_V12_STAGE4_LANDMARKS } from './src/reach/ReachV12Stage4.ts';
  export { REACH_V13_STAGE1_LANDMARKS } from './src/reach/ReachV13Stage1.ts';
  export { REACH_V14_STAGE1_LANDMARKS } from './src/reach/ReachV14Stage1.ts';
  export { REACH_V13_STAGE2_LANDMARKS } from './src/reach/ReachV13Stage2.ts';
  export { REACH_V14_STAGE2_LANDMARKS } from './src/reach/ReachV14Stage2.ts';
  export { REACH_V13_STAGE3_LANDMARKS } from './src/reach/ReachV13Stage3.ts';
  export { REACH_V14_STAGE3_LANDMARKS } from './src/reach/ReachV14Stage3.ts';
  export { REACH_V13_STAGE4_LANDMARKS } from './src/reach/ReachV13Stage4.ts';
  export { REACH_V14_STAGE4_LANDMARKS } from './src/reach/ReachV14Stage4.ts';
`;
const bundle = await rolldown({
  input: '\0reach-dev-path-test',
  external: (id) => id === 'three' || id.includes('i18n'),
  plugins: [{
    name: 'reach-dev-path-test',
    resolveId(id, importer) {
      if (id === '\0reach-dev-path-test') return id;
      if (id.endsWith('?raw') && importer) return `${resolve(dirname(importer), id.slice(0, -4))}?raw`;
    },
    load(id) {
      if (id === '\0reach-dev-path-test') return entry;
      if (id.endsWith('?raw')) return `export default ${JSON.stringify(readFileSync(id.slice(0, -4), 'utf8'))};`;
    },
  }],
});
const output = await bundle.generate({ format: 'cjs' });
const module = { exports: {} };
new Function('require', 'module', 'exports', output.output[0].code)(
  (id) => id === 'three' ? THREE : { _: (text) => text, fixed: String, fmtNum: String, localeTag: () => 'en' },
  module, module.exports,
);
const { ReachVoyageDirector, REACH_ITINERARY, REACH_PRODUCTION_ROUTE, REACH_V16_ROUTE, REACH_V15_ROUTE, REACH_V13_ROUTE, REACH_V10_ROUTE, REACH_V11_ROUTE, REACH_DESTINATION_JUMP_STOPS, reachDestinationQueueRoute,
  reachDestinationTestRoute, reachPreviewRoute, REACH_SCOPED_PREVIEW_STOPS,
  destinationRef, destinationSystem, parseReachJourney, CameraController,
  TimeSystem, Universe, StarCatalog, ReachTiming, createAlphaCentauriPreviewSystem,
  ReachPanoramaSync, REACH_STAGE1_LANDMARKS, REACH_STAGE2_LANDMARKS, REACH_STAGE3_LANDMARKS,
  REACH_V12_STAGE1_LANDMARKS, REACH_V12_STAGE2_LANDMARKS, REACH_V12_STAGE3_LANDMARKS,
  REACH_V12_STAGE4_LANDMARKS, REACH_V13_STAGE1_LANDMARKS, REACH_V13_STAGE2_LANDMARKS, REACH_V13_STAGE3_LANDMARKS, REACH_V13_STAGE4_LANDMARKS, REACH_V14_STAGE1_LANDMARKS, REACH_V14_STAGE2_LANDMARKS,
  REACH_V14_STAGE3_LANDMARKS, REACH_V14_STAGE4_LANDMARKS, REACH_V15_LANDMARKS,
  REACH_V16_LANDMARKS, REACH_V16_STAGE2_LANDMARKS, REACH_V16_STAGE3_LANDMARKS, REACH_V16_STAGE4_LANDMARKS,
  REACH_V17_LANDMARKS } = module.exports;
const landmarks = [REACH_STAGE1_LANDMARKS, REACH_STAGE2_LANDMARKS, REACH_STAGE3_LANDMARKS,
  REACH_V12_STAGE1_LANDMARKS, REACH_V12_STAGE2_LANDMARKS, REACH_V12_STAGE3_LANDMARKS,
  REACH_V12_STAGE4_LANDMARKS, REACH_V13_STAGE1_LANDMARKS, REACH_V13_STAGE2_LANDMARKS, REACH_V13_STAGE3_LANDMARKS, REACH_V13_STAGE4_LANDMARKS, REACH_V14_STAGE1_LANDMARKS, REACH_V14_STAGE2_LANDMARKS,
  REACH_V14_STAGE3_LANDMARKS, REACH_V14_STAGE4_LANDMARKS, REACH_V15_LANDMARKS,
  REACH_V16_LANDMARKS, REACH_V16_STAGE2_LANDMARKS, REACH_V16_STAGE3_LANDMARKS, REACH_V16_STAGE4_LANDMARKS,
  REACH_V17_LANDMARKS].flat();
const bin = readFileSync('public/data/stars.bin');
const names = JSON.parse(readFileSync('public/data/star-names.json', 'utf8'));
const catalog = new StarCatalog(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength), names);
const input = { flush: () => ({ dx: 0, dy: 0, wheel: 0, pinch: 0, panX: 0, panY: 0 }), down: () => false };
function run(route, cruiseSeconds, checkCheckpoint = true) {
  const time = new TimeSystem(new Date('2026-10-10T00:00:00Z'));
  const universe = new Universe(catalog, createAlphaCentauriPreviewSystem(catalog),
    route.stops.some(stop => stop.id === 'galaxy:g55'),
    route.stops.some(stop => stop.id === 'galaxy:g56' || stop.id === 'galaxy:g57'),
    landmarks
      .filter(landmark => route.stops.some(stop => stop.id === landmark.id)));
  universe.switchTo(destinationSystem(route.stops[0]), time.jd, time.t);
  universe.update(time.jd, time.t);
  const camera = new CameraController(universe);
  const director = new ReachVoyageDirector(universe, camera, time,
    new ReachTiming('preview', () => 0.5, cruiseSeconds), null, undefined, route);
  director.startDeveloperDeparture();
  assert.equal(director.capture().phase.kind, 'departure');
  const seen = new Set(['departure']);
  for (let i = 0; i < (cruiseSeconds + 5) * 10; i++) {
    const dt = 0.1;
    time.advance(dt);
    universe.update(time.jd, time.t);
    if (director.directing) director.update(dt, false);
    else {
      camera.update(dt, input, 1920, 1080, Math.PI / 3);
      director.update(dt, false);
    }
    const state = director.capture();
    seen.add(state.phase.kind);
    assert.ok(camera.position.toArray().every(Number.isFinite));
    if (state.phase.kind === 'cruise') assert.equal(state.phase.duration, cruiseSeconds);
    if (state.destinationId === route.stops[1].id
      && (state.phase.kind === 'observe' || state.phase.kind === 'flyby')) {
      assert.deepEqual([...seen], ['departure', 'cruise', state.phase.kind]);
      assert.equal(state.frame.starId, destinationSystem(route.stops[1]));
      assert.equal(state.odometer.leg, null);
      if (checkCheckpoint) assert.ok(parseReachJourney(JSON.stringify(state), route, (id) => {
        const stop = route.stops.find((candidate) => candidate.id === id);
        if (stop) {
          const ref = destinationRef(stop);
          if (ref.kind === 'landmark') return !!universe.landmark(id);
          if (ref.kind === 'galaxy') return !!universe.galaxies.model(Number(ref.galaxyId.slice(1)));
          const system = universe.system(ref.kind === 'star' ? ref.starId : ref.systemId);
          return !!(ref.kind === 'star' ? system.star : system.get(ref.bodyId));
        }
        return !!universe.get(id) || !!universe.system('c0').get(id) || !!universe.landmark(id);
      }));
      return;
    }
  }
  throw new Error(`Developer route did not reach ${route.stops[1].id}`);
}

const oldRoute = reachPreviewRoute('pluto-to-sgra');
assert.deepEqual(oldRoute.stops.map((stop) => stop.id), ['pluto', 'sgra']);
run(oldRoute, 8);
assert.equal(reachDestinationTestRoute(0, 0), null);
assert.equal(reachDestinationTestRoute(-1, 5), null);
assert.equal(reachDestinationTestRoute(59, 70), null);
assert.equal(reachDestinationTestRoute(0, REACH_PRODUCTION_ROUTE.stops.length), null);
const byId = (id) => REACH_ITINERARY.findIndex((stop) => stop.id === id);
run(reachDestinationTestRoute(byId('earth'), byId('mars')), 8);
run(reachDestinationTestRoute(byId('star:c83130'), byId('star:l17')), 12);
run(reachDestinationTestRoute(byId('earth'), byId('l-pleiades')), 8);
assert.deepEqual(reachDestinationQueueRoute(0, ['sgra', ...['star:l17', 'l-30dor', 'jwst'].map((id) => String(byId(id)))]).stops.map((stop) => stop.id),
  ['earth', 'sgra', 'star:l17', 'l-30dor', 'jwst']);
assert.throws(() => reachDestinationQueueRoute(0, []), /empty/);
assert.throws(() => reachDestinationQueueRoute(59, ['4']), /source/);
assert.throws(() => reachDestinationQueueRoute(0, ['bogus']), /destination 1.*unavailable/);
assert.throws(() => reachDestinationQueueRoute(0, [String(REACH_PRODUCTION_ROUTE.stops.length)]), /destination 1.*unavailable/);
assert.throws(() => reachDestinationQueueRoute(0, ['0']), /destination 1.*repeats/);
// Every V16 stage destination keeps its Earth, encounter, Moon preview.
const v16StageIds = { 1: REACH_V16_LANDMARKS, 2: REACH_V16_STAGE2_LANDMARKS,
  3: REACH_V16_STAGE3_LANDMARKS, 4: REACH_V16_STAGE4_LANDMARKS };
let scopedPreviews = 0;
for (const [stage, definitions] of Object.entries(v16StageIds)) for (const { id } of definitions) {
  const token = `v16-stage${stage}:${id}`;
  const preview = reachDestinationQueueRoute(0, [token, '2']);
  assert.equal(preview.id, `preview:${token}`);
  assert.equal(preview.roundTrip && preview.repeat, true);
  assert.deepEqual(preview.stops.map(stop => stop.id), ['earth', id, 'moon']);
  for (const invalid of [[token], [token, '3'], [token, '2', '2']])
    assert.throws(() => reachDestinationQueueRoute(0, invalid), /scoped V16/);
  assert.throws(() => reachDestinationQueueRoute(2, [token, '2']), /scoped V16/);
  scopedPreviews++;
}
// V17 stage previews stay scoped to Earth / encounter / Moon after integration.
assert.equal(REACH_PRODUCTION_ROUTE.version, 17);
let v17Previews = 0;
for (const stage of [1, 2, 3, 4]) {
  const stops = REACH_SCOPED_PREVIEW_STOPS.get(`v17-stage${stage}`);
  assert.equal(stops.length, 5);
  for (const { id } of stops) {
    const token = `v17-stage${stage}:${id}`;
    assert.deepEqual(reachDestinationQueueRoute(0, [token, '2']).stops.map(stop => stop.id), ['earth', id, 'moon']);
    assert.throws(() => reachDestinationQueueRoute(0, [token]), /scoped V17/);
    assert.throws(() => reachDestinationQueueRoute(2, [token, '2']), /scoped V17/);
    v17Previews++;
  }
  for (const id of ['l-v17-unknown', 'l-v16-3c236', 'moon'])
    assert.throws(() => reachDestinationQueueRoute(0, [`v17-stage${stage}:${id}`, '2']), /scoped V17/);
}
assert.equal(v17Previews, 20);
for (const token of ['v17-stage5:moon', 'v17:moon', 'v18-stage1:moon', 'v16-stage1'])
  assert.throws(() => reachDestinationQueueRoute(0, [token, '2']), /unavailable|scoped V16/);
console.log('PASS', scopedPreviews, 'V16 and', v17Previews, 'V17 stage previews');
assert.ok(REACH_ITINERARY.some((stop) => stop.id === 'sgra'));

function runQueue(tokens, cruiseSeconds) {
  const route = reachDestinationQueueRoute(0, tokens);
  const time = new TimeSystem(new Date('2026-10-10T00:00:00Z'));
  const universe = new Universe(catalog, createAlphaCentauriPreviewSystem(catalog),
    route.stops.some(stop => stop.id === 'galaxy:g55'),
    route.stops.some(stop => stop.id === 'galaxy:g56' || stop.id === 'galaxy:g57'),
    landmarks
      .filter(landmark => route.stops.some(stop => stop.id === landmark.id)));
  universe.switchTo(destinationSystem(route.stops[0]), time.jd, time.t);
  universe.update(time.jd, time.t);
  const camera = new CameraController(universe);
  const director = new ReachVoyageDirector(universe, camera, time,
    new ReachTiming('preview', () => 0.5, cruiseSeconds), null, undefined, route);
  director.startDeveloperDeparture();
  const arrivals = [];
  const cruises = [];
  let lastPhase = '';
  let observationStart = -1;
  for (let i = 0; i < 3000; i++) {
    const dt = 0.1;
    time.advance(dt);
    universe.update(time.jd, time.t);
    if (director.directing) director.update(dt, false);
    else {
      camera.update(dt, input, 1920, 1080, Math.PI / 3);
      director.update(dt, false);
    }
    const state = director.capture();
    assert.ok(camera.position.toArray().every(Number.isFinite));
    assert.ok(camera.quaternion.toArray().every(Number.isFinite));
    const phase = state.phase.kind;
    if (phase !== lastPhase) {
      if (phase === 'cruise') cruises.push(state.phase.duration);
      if (phase === 'observe' || phase === 'flyby') {
        arrivals.push(state.destinationId);
        observationStart = i;
      }
      if (phase === 'departure' && lastPhase !== '') {
        assert.ok(observationStart >= 0);
        const previous = route.stops[arrivals.length];
        const required = previous.id === 'alpha-centauri-ab' ? 87.9
          : previous.developerEncounter ? 23.9
          : previous.profile === 'landmark' ? 89.9 : 5.9;
        assert.ok((i - observationStart) * dt >= required,
          `Departed ${arrivals.at(-1)} before its observation completed`);
      }
      lastPhase = phase;
    }
    assert.equal(director.queueStatus.count, tokens.length);
    if (director.queueStatus.complete) {
      assert.deepEqual(arrivals, route.stops.slice(1).map((stop) => stop.id));
      assert.deepEqual(cruises, tokens.map(() => cruiseSeconds));
      for (let j = 0; j < 30; j++) director.update(dt, false);
      assert.equal(director.queueStatus.complete, true);
      assert.equal(director.capture().phase.kind, phase);
      return;
    }
  }
  throw new Error(`Queue did not complete: ${tokens.join(',')}`);
}
runQueue(['5'], 8);
runQueue(['sgra', '70', '4'], 8);
runQueue(['2'], 8);
runQueue(['69'], 8);
runQueue(['48', '5'], 8);
const channels = new Map();
const pagehide = [];
globalThis.window = { addEventListener(event, callback) { if (event === 'pagehide') pagehide.push(callback); } };
globalThis.BroadcastChannel = class {
  constructor(name) { this.name = name; channels.set(name, [...(channels.get(name) ?? []), this]); }
  postMessage(frame) {
    assert.ok(!this.closed, 'BroadcastChannel already closed');
    for (const peer of channels.get(this.name)) if (peer !== this) peer.onmessage?.({ data: frame });
  }
  close() { this.closed = true; }
};
const sessionId = 'a'.repeat(32);
const primary = new ReachPanoramaSync({ sessionId, isPrimaryDisplay: true });
const left = new ReachPanoramaSync({ sessionId, isPrimaryDisplay: false });
const right = new ReachPanoramaSync({ sessionId, isPrimaryDisplay: false });
for (const [destinationId, phase] of [['sgra', 'CRUISE'], ['sgra', 'NEXT'],
  ['star:l17', 'DEPART'], ['star:l17', 'NEXT']]) {
  primary.publish({ jd: 2460000, rate: 1, paused: false, starId: 'b0',
    position: [1, 2, 3], orientation: [0, 0, 0, 1], referenceId: 'b0', targetId: destinationId,
    destinationId, phase, secondsLeft: 4, compositionShiftX: 12, encounterProgress: 0.4 });
  assert.equal(left.latest.destinationId, destinationId);
  assert.equal(right.latest.phase, phase);
  assert.equal(right.latest.encounterProgress, 0.4);
  left.publish({ ...left.latest, destinationId: 'independent' });
  assert.equal(right.latest.destinationId, destinationId);
}
assert.equal(primary.latest, null);
const lastSequence = primary.sentSequence;
pagehide.forEach(close => close());
primary.publish(left.latest);
assert.equal(primary.sentSequence, lastSequence);
console.log('PASS single and ordered queues, shared cruise, observation gate, terminal cases, invalid destinations, panorama sync');

for (const preview of ['v9-stage1', 'v9-stage2', 'v9-stage3', 'v9-stage4', 'v10-stage1', 'v10-stage2', 'v10-stage3',
  'v11-stage1', 'v11-stage2', 'v11-stage3']) {
  for (const stop of reachPreviewRoute(preview).stops.slice(1)) {
    if (preview.startsWith('v11-') && !stop.developerEncounter) continue;
    const token = `${preview}:${stop.id}`;
    const direct = reachDestinationQueueRoute(0, [token, '0']);
    assert.equal(direct.stops[1], stop);
    runQueue([token, '0'], 8);
    runQueue([token, '0'], 2);
    console.log(`PASS direct ${token}: exact authored entry, 8s/2s cruise, observation, departure, return and fresh repeat`);
  }
}
for (const token of ['v9-stage4:missing', 'v9-stage1:lmcx1', 'v9-stage5:lmcx1', 'v9-stage4:earth',
  'v10-stage1:galaxy:g24', 'v10-stage2:galaxy:g48', 'v10-stage3:galaxy:g55', 'v10-stage4:galaxy:g56',
  'v11-stage1:m87star', 'v11-stage1:l-m42', 'v11-stage1:l-sgr-stream',
  'v11-stage2:m87star', 'v11-stage2:l-v838-echo', 'v11-stage3:m87star', 'v11-stage3:l-ngc4650a'])
  assert.throws(() => reachDestinationQueueRoute(0, [token]), /unavailable/);
assert.throws(() => reachDestinationQueueRoute(0, ['v9-stage2:galaxy:g1', 'v9-stage3:galaxy:g1']), /repeats/);
assert.equal(reachPreviewRoute('v9'), null);

const production = REACH_DESTINATION_JUMP_STOPS;
assert.equal(production.length, 250);
assert.equal(production[176].id, 'l-v14-herculesa');
const retainedIds = new Set(production.slice(0, 207).map(stop => stop.id));
assert.deepEqual(REACH_PRODUCTION_ROUTE.stops.filter(stop => retainedIds.has(stop.id)).map(stop => stop.id),
  REACH_V15_ROUTE.stops.map(stop => stop.id));
assert.equal(REACH_PRODUCTION_ROUTE.stops.at(-1).id, 'l-v14-herculesa');
assert.equal(production[217].id, 'galaxy:g0');
const v16Ids = new Set(production.slice(0, 230).map(stop => stop.id));
assert.deepEqual(REACH_PRODUCTION_ROUTE.stops.filter(stop => v16Ids.has(stop.id)).map(stop => stop.id),
  REACH_V16_ROUTE.stops.map(stop => stop.id));
assert.deepEqual(production.slice(230).map(stop => stop.id), ['comet-67p', 'arrokoth', ...['luhman16', 'hr8799', 'gworionis',
  'barnard68', 'pds70', 'wasp121', 'hh211', 'radcliffe', 'epsaur', 'wr140', 'pa30', 'llpegasi', 'ss433', 'radioarc', 'africa',
  'threec75', 'slug', 'j1531'].map(id => `l-v17-${id}`)]);
assert.ok(production.slice(185, 207).every(stop => stop.id.startsWith('l-v15-')));
assert.deepEqual(new Set(production.slice(0, 164).map(stop => stop.id)), new Set(REACH_V13_ROUTE.stops.map(stop => stop.id)));
assert.deepEqual(production.slice(0, 119).map(stop => stop.id), REACH_V10_ROUTE.stops.map(stop => stop.id));
assert.deepEqual(production.slice(119, 129), REACH_V11_ROUTE.stops.filter(stop => !REACH_V10_ROUTE.stops.some(old => old.id === stop.id)));
assert.ok(production.slice(129, 144).every(stop => stop.id.startsWith('l-v12-')));
assert.ok(production.slice(144, 164).every(stop => stop.id.startsWith('l-v13-')));
assert.ok(production.slice(164, 185).every(stop => stop.id.startsWith('l-v14-')));
assert.throws(() => reachDestinationQueueRoute(0, ['v13-stage4:l-v13-fermi']), /unavailable/);
assert.deepEqual(new Set(production), new Set(REACH_PRODUCTION_ROUTE.stops));
for (const [index, stop] of production.entries()) {
  if (index === 0) {
    assert.equal(reachDestinationQueueRoute(1, ['0']).stops[1], stop);
    continue;
  }
  const trip = reachDestinationTestRoute(0, index);
  assert.equal(trip.stops[1], stop);
  assert.equal(reachDestinationQueueRoute(0, [String(index)]).stops[1], stop);
  if (index >= REACH_ITINERARY.length || stop.developerEncounter) run(trip, 2, false);
  if (index >= 129) runQueue([String(index), '0'], 2);
}
const horseshoe = production.findIndex(stop => stop.id === 'galaxy:g57');
run(reachDestinationTestRoute(horseshoe, 0), 2, false);
console.log('PASS all 250 production indices, 121 V12-V17 direct and return queues, and retained direct trips');
