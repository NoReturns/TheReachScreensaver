import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const universeRoot = new URL('../../../Universe/', import.meta.url);
const stage2 = process.argv.includes('--stage2');
const stage3 = process.argv.includes('--stage3');
const output = process.env.REACH_REVIEW_OUTPUT ? new URL(process.env.REACH_REVIEW_OUTPUT)
  : new URL(stage3 ? '../v11-stage3-evidence/' : stage2 ? '../v11-stage2-evidence/' : './', import.meta.url);
process.chdir(fileURLToPath(universeRoot));
// Reuse the catalogue, bundling and camera fixture from the integration suite.
const original = readFileSync(new URL('scripts/test-reach-v9-integration.mjs', universeRoot), 'utf8');
const fixture = original.split('const route = REACH_V9_ROUTE;')[0]
  .replace("from 'rolldown'", `from '${new URL('node_modules/rolldown/dist/index.mjs', universeRoot)}'`)
  .replace("from 'three'", `from '${new URL('node_modules/three/build/three.module.js', universeRoot)}'`)
  .replace('export { ReachVoyageDirector,', 'export { REACH_PRODUCTION_ROUTE, REACH_V10_ROUTE, reachPreviewRoute, reachDestinationTestRoute, ReachVoyageDirector,')
  .replace('  export { LANDMARKS }', "  export { REACH_STAGE1_LANDMARKS } from './src/reach/ReachStage1.ts';\n  export { REACH_STAGE2_LANDMARKS } from './src/reach/ReachStage2.ts';\n  export { REACH_STAGE3_LANDMARKS } from './src/reach/ReachStage3.ts';\n  export { LANDMARKS }")
  .replace('const { ReachVoyageDirector,', 'const { REACH_PRODUCTION_ROUTE, REACH_V10_ROUTE, reachPreviewRoute, reachDestinationTestRoute, REACH_STAGE1_LANDMARKS, REACH_STAGE2_LANDMARKS, REACH_STAGE3_LANDMARKS, ReachVoyageDirector,');

const result = await import('data:text/javascript;base64,' + Buffer.from(fixture + `
const stage2 = ${stage2};
const stage3 = ${stage3};
const route = reachPreviewRoute(stage3 ? 'v11-stage3' : stage2 ? 'v11-stage2' : 'v11-stage1');
const ids = route.stops.map(stop => stop.id);
const productionIds = REACH_V10_ROUTE.stops.map(stop => stop.id);
const checksum = createHash('sha256').update(JSON.stringify(productionIds)).digest('hex');
assert.equal(checksum, '6f1bbb345b7c7659792e78e41b1b225edad1239f799fd49ba7a38e683a8b334b');
assert.equal(productionIds.length, 119);
assert.ok(REACH_V10_ROUTE.stops.every(stop => !stop.developerEncounter));
assert.deepEqual(ids, stage3 ? ['earth', 'halley', 'star:l3', 'l-ngc602', 'm33x7', 'galaxy:g17', 'galaxy:g25',
  'galaxy:g51', 'galaxy:g54', 'l-tadpole', 'l-hoag', 'm87star'] : stage2 ? ['earth','l-sgr-stream','l-ngc4650a','m87star']
  : ['earth','l-v838-echo','l-sn1987a','galaxy:g20','l-markarian-chain','m87star']);
const fov = 50 * Math.PI / 180;
class BoundedTiming extends ReachTiming {
  travel() { return 3; }
  observe() { return 2; }
  departure() { return 2; }
}
function make(selected, saved) {
  const time = new TimeSystem(new Date('2026-11-24T12:00:00Z'));
  const definitions = [...REACH_STAGE1_LANDMARKS, ...REACH_STAGE2_LANDMARKS, ...REACH_STAGE3_LANDMARKS]
    .filter(l => selected.stops.some(stop => stop.id === l.id));
  const universe = new Universe(catalog, createAlphaCentauriPreviewSystem(catalog), false, false, definitions);
  if (saved) {
    time.jd = saved.simulation.jd;
    time.setRate(saved.simulation.rate);
    universe.switchTo(saved.frame.starId, time.jd, time.t);
  }
  universe.update(time.jd, time.t);
  const camera = new CameraController(universe);
  const director = new ReachVoyageDirector(universe, camera, time, new BoundedTiming('test'),
    saved, undefined, selected, fov);
  return { time, universe, camera, director };
}
function step(run) {
  run.time.advance(0.1);
  run.universe.update(run.time.jd, run.time.t);
  if (!run.director.directing) run.camera.update(0.1, input, 2560, 1440, fov);
  run.director.update(0.1, false);
}
function poseEqual(a, b, tag) {
  const tolerance = Math.max(1, a.camera.position.length() * 1e-14);
  assert.ok(a.camera.position.distanceTo(b.camera.position) <= tolerance, tag + ' position');
  assert.ok(a.camera.quaternion.angleTo(b.camera.quaternion) < 1e-6, tag + ' orientation');
  assert.ok(Math.abs((a.director.encounterProgress ?? -1) - (b.director.encounterProgress ?? -1)) < 1e-12,
    tag + ' progress');
}
const run = make(route);
const captures = {};
const legs = [];
const parallax = [];
let lastCruise = false;
for (let i = 0; run.director.roundTrips === 0 && i < (stage3 ? 7500 : 4000); i++) {
  step(run);
  const state = run.director.capture();
  const isCruise = state.phase.kind === 'cruise';
  if (isCruise && !lastCruise) legs.push([state.odometer.leg.fromId, state.odometer.leg.toId]);
  lastCruise = isCruise;
  if (!route.stops[state.routeIndex].developerEncounter) continue;
  const times = state.phase.kind === 'observe' ? [0.12, 0.48, 0.83] : [0.10, 0.84];
  for (const fraction of times) {
    if (state.phase.elapsed < state.phase.duration * fraction) continue;
    const tag = [state.direction, state.destinationId, state.phase.kind, fraction].join('|');
    if (captures[tag]) continue;
    const parsed = parseReachJourney(JSON.stringify(state), route, id =>
      ids.includes(id) || !!run.universe.get(id));
    assert.ok(parsed, tag);
    assert.equal(parseReachJourney(JSON.stringify(state), REACH_PRODUCTION_ROUTE, () => true), null);
    const rebuilt = make(route, parsed);
    poseEqual(run, rebuilt, tag);
    assert.ok(Math.abs(rebuilt.director.capture().phase.elapsed - state.phase.elapsed) < 1e-10, tag);
    if (state.phase.kind === 'observe' && (stage3 || stage2 || state.destinationId === 'l-markarian-chain'))
      parallax.push({ id: state.destinationId, direction: state.direction, fraction,
        position: state.camera.position, orientation: state.camera.orientation });
    captures[tag] = state;
    step(rebuilt);
    step(run);
    poseEqual(run, rebuilt, tag + ' continuation');
    const continued = run.director.capture();
    const replayed = rebuilt.director.capture();
    assert.equal(continued.phase.kind, replayed.phase.kind, tag);
    assert.ok(Math.abs(continued.phase.elapsed - replayed.phase.elapsed) < 1e-10, tag);
    assert.deepEqual(continued.odometer, replayed.odometer, tag);
  }
}
const expectedLegs = ids.slice(1).map((id, index) => [ids[index], id]);
expectedLegs.push(...expectedLegs.slice().reverse().map(([a,b]) => [b,a]));
assert.deepEqual(legs, expectedLegs);
assert.equal(run.director.roundTrips, 1);
assert.equal(run.director.capture().destinationId, 'earth');
assert.equal(Object.keys(captures).length, stage3 ? 140 : stage2 ? 28 : 56);
assert.equal(parallax.length, stage3 ? 60 : stage2 ? 12 : 6);
for (const id of new Set(parallax.map(sample => sample.id))) {
  const a = parallax.find(p => p.id === id && p.direction === 'outbound' && p.fraction === 0.12);
  const b = parallax.find(p => p.id === id && p.direction === 'outbound' && p.fraction === 0.83);
  const distance = (a, b) => new THREE.Vector3().fromArray(a.position)
    .distanceTo(new THREE.Vector3().fromArray(b.position)) / PARSEC_KM;
  assert.ok(distance(a, b) > (stage3 ? 0 : stage2 ? 20_000 : 300_000), id);
  const directional = parallax.filter(p => p.id === id && p.direction === 'outbound')
    .map(p => distance(p, parallax.find(q => q.id === id && q.direction === 'inbound' && q.fraction === p.fraction)));
  assert.ok(Math.max(...directional) > (stage3 ? 0 : 5_000), id + ' directional pose');
}
const comparisons = {};
for (const id of stage3 || stage2 ? [] : ['galaxy:g20','l-sn1987a']) {
  const standard = { ...reachDestinationTestRoute(0, productionIds.indexOf(id)),
    stops: [REACH_V10_ROUTE.stops[0], REACH_V10_ROUTE.stops.find(stop => stop.id === id)] };
  const baseline = make(standard);
  for (let i = 0; i < 300; i++) {
    step(baseline);
    const state = baseline.director.capture();
    if (state.destinationId === id && state.phase.kind === 'observe' && state.phase.elapsed > 0.3) {
      comparisons[id] = state;
      break;
    }
  }
  assert.ok(comparisons[id], id);
}
export default { checksum, captures, comparisons, legs, parallax };
`).toString('base64'));

const data = result.default;
writeFileSync(new URL('checkpoints.json', output), JSON.stringify(data) + '\n');
console.log(JSON.stringify({ productionChecksum: data.checksum, legs: data.legs.length,
  reconstructions: Object.keys(data.captures).length, parallaxSamples: data.parallax.length,
  comparisons: Object.keys(data.comparisons).length }));
