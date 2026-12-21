// Stage 03 Gate A: historical recipe output, computed from any Universe tree with the same public API.
// Usage: REACH_WEB_ROOT=<universe tree> node recipe-golden.mjs <out.json>
// Records, for the accepted channel (revision 1 of every recipe):
//   - every spatial encounter's demonstration pose path (137 recipes, both directions, 41 samples);
//   - the Alpha Centauri cinematic and Sagittarius A* sequence poses from their executable classes;
//   - the real director's camera and body orientation through each pilot's demonstration on the
//     isolated D-H timing route, both directions, ending in the first departure frames.
// Run it on the accepted checkpoint and on the candidate tree; test-reach-recipes.mjs compares them.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { directorFixture, host, read, web } from '../reach-timing-fixture.mjs';

const out = resolve(process.argv[2] ?? 'recipe-golden.json');
const { make, step, modules } = await directorFixture();
const { pilot, solar, kernel, timing, director: directorModule } = modules;
const stage1 = modules.landmarksReachStage1;
const v17s3 = modules.landmarksReachV17Stage3;
const THREE = await import(pathToFileURL(resolve(web, 'node_modules/three/build/three.module.js')));
const { Vector3, Quaternion } = THREE;
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const round = v => Number(v.toPrecision(12));
const catalogue = read(resolve(web, 'src/reach/ReachTimingCatalogue.json'));

// 1. Spatial encounter pose functions (pure; fixed synthetic centre so only code changes register).
const spatial = {};
const center = new Vector3(812.5, -233.25, 1406.75);
for (const [destinationId, encounter] of Object.entries(catalogue.authoredEncounters)) {
  const samples = [];
  for (const inbound of [false, true]) for (let i = 0; i <= 40; i++) {
    const pose = stage1.reachDeveloperPose(encounter, center.clone(), 1e6, 50 * Math.PI / 180, i / 40, inbound);
    samples.push([...pose.offset.toArray(), ...pose.orientation.elements, ...(pose.aim?.toArray() ?? [])].map(round));
  }
  spatial[destinationId] = { encounter, seconds: catalogue.destinations[destinationId][2], sha256: hash(samples) };
}

// 2. Executable classes with stub bodies and camera.
const stubCamera = () => ({ position: new Vector3(3e8, 1e8, -2e8), quaternion: new Quaternion(), autoOrbit: 0,
  autopilot: null, mode: 'orbit', target: null, setReference() {}, placeAt(body, offset) { this.position.copy(body.position).add(offset); } });
const body = (id, x, radius) => ({ id, position: new Vector3(x, 0, 0), radius, pole: new Vector3(0.2, 0.9, 0.1).normalize() });
const alphaModule = modules.alphaModule;
const alphaPath = [];
{
  const camera = stubCamera();
  const cinematic = new alphaModule.ReachAlphaCinematic(camera, body('bary', 0, 1), body('a', -1.2e9, 8.5e5), body('b', 1.4e9, 6e5), 12);
  for (let guard = 0; guard < 2000 && !cinematic.terminal; guard++) {
    cinematic.update(Math.min(0.5, cinematic.secondsLeft));
    alphaPath.push([cinematic.stage, ...camera.position.toArray(), ...camera.quaternion.toArray()].map(v => typeof v === 'number' ? round(v) : v));
  }
}
const sagModule = modules.sagittariusModule;
const sgraPath = [];
{
  const camera = stubCamera();
  const preview = new sagModule.ReachSagittariusPreview(body('sgra', 5e9, 1.2e7), camera);
  preview.start(0);
  for (let t = 0; t <= preview.duration + 1e-9; t += 0.5) {
    preview.elapsed = t;
    preview.update(0);
    sgraPath.push([preview.shot, ...camera.position.toArray(), ...camera.quaternion.toArray()].map(v => typeof v === 'number' ? round(v) : v));
  }
}
const executable = {
  alphaShotSeconds: ['establish', 'approach-a', 'observe-a', 'retract-a', 'cross-to-b', 'approach-b', 'observe-b',
    'retract-b', 'final-overview'].map(stage => alphaModule.alphaShotSeconds(stage)),
  alpha: { samples: alphaPath.length, sha256: hash(alphaPath) },
  sagittarius: { samples: sgraPath.length, duration: sgraPath.length && (sgraPath.length - 1) / 2, sha256: hash(sgraPath) },
};

// 3. Real director on the isolated D-H timing route (accepted channel).
const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
    new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const wall = Date.parse('2026-12-03T12:00:00Z');
const select = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall),
  id: timing.REACH_TIMING_ROUTE_ID });
const capture = r => JSON.parse(JSON.stringify(r.director.capture()));
const sun = new Vector3();
function bodyTurn(r, id) {
  const target = r.world.get(id);
  const q = new Quaternion();
  v17s3.turnReachV17Body(id, r.director.cameraTargetId, r.director.encounterProgress ?? 0,
    sun.copy(target.position).sub(r.world.star.position), q, r.director.encounterObservationTurn ?? 0);
  return q.toArray().map(round);
}
// REACH_RECIPE_CHANNEL=candidate walks the Stage 03 candidate revisions (ignored by older trees).
const channel = process.env.REACH_RECIPE_CHANNEL ?? 'accepted';
export function walk(id, direction, timer = new timing.ReachExpeditionTiming('screensaver', undefined, channel)) {
  const r = make(null, select, timer);
  r.director.startAstronomicalApproach(id, direction);
  let state = capture(r);
  for (let guard = 0; guard < 50 && !['demonstration', 'binary'].includes(state.phase.kind); guard++) {
    step(r, Math.max(1e-3, state.phase.duration - state.phase.elapsed));
    state = capture(r);
  }
  const samples = [];
  let clock = 0, departure = 0;
  for (let guard = 0; guard < 400 && departure < 3; guard++) {
    const target = r.world.get(state.camera.targetId) ?? r.world.get(id);
    const relative = r.camera.position.clone().sub(target.position);
    samples.push({ t: round(clock), kind: state.phase.kind, shot: state.phase.shot ?? null,
      recipe: state.timing?.recipe ?? null, offset: relative.toArray().map(round),
      quaternion: r.camera.quaternion.toArray().map(round), body: id === 'comet-67p' ? bodyTurn(r, id) : null });
    if (state.phase.kind === 'departure') departure++;
    const dt = Math.min(2, Math.max(1e-3, state.phase.duration - state.phase.elapsed));
    step(r, dt);
    clock += dt;
    state = capture(r);
  }
  return samples;
}
const director = {};
for (const id of ['comet-67p', 'alpha-centauri-ab', 'sgra']) for (const direction of ['outbound', 'inbound']) {
  const samples = walk(id, direction);
  director[id + '|' + direction] = { samples, sha256: hash(samples.map(({ t, kind, shot, offset, quaternion, body }) =>
    [t, kind, shot, offset, quaternion, body])) };
}

const result = { web, spatialRecipes: Object.keys(spatial).length, spatial, executable, director };
writeFileSync(out, JSON.stringify(result, null, 1));
console.log(JSON.stringify({ out, spatialRecipes: result.spatialRecipes, executable,
  director: Object.fromEntries(Object.entries(director).map(([k, v]) => [k, { samples: v.samples.length, sha256: v.sha256 }])) }, null, 1));
