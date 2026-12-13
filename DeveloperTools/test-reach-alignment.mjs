// Run with a private development reach-kernel directory. All journeys stay in memory.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { directorFixture, read, web } from './reach-timing-fixture.mjs';

const dir = resolve(process.argv[2]);
const { make, step, hasTarget, modules } = await directorFixture();
const { pilot, solar, kernel, journey, timing, CameraController } = modules;
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(dir, 'index.json')),
    new Uint8Array(readFileSync(resolve(dir, 'positions.bin'))).buffer));
const select = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris,
  () => Date.parse('2026-12-12T12:00:00Z')), id: 'local:v17-1' });
const timer = timing.localProductionTiming();
const close = (a, b) => assert.ok(a.angleTo(b) < 1e-6);
function resume(run, legacy) {
  const state = run.director.capture();
  assert.equal(state.camera.alignmentVersion, legacy ? undefined : 1);
  const parsed = journey.parseReachJourney(JSON.stringify(state), select(run.world), hasTarget(run));
  assert.ok(parsed);
  const copy = make(parsed, select, timer);
  close(run.camera.quaternion, copy.camera.quaternion);
  return copy;
}

// An unmarked departure must keep both old curves, even across repeated resumes.
for (const id of ['iss', 'venus', 'star:c64548', 'l-crabpsr', 'galaxy:g0']) {
  const run = make(null, select, timer);
  run.director.startAstronomicalApproach(id, 'outbound');
  const seed = run.director.capture();
  delete seed.camera.alignmentVersion;
  let legacy = make(seed, select, timer);
  let copy = resume(run, false);
  function advance(dt) {
    for (const r of [run, copy, legacy]) step(r, dt);
    close(run.camera.quaternion, copy.camera.quaternion);
    for (const r of [copy, legacy]) {
      assert.deepEqual(r.camera.position.toArray(), run.camera.position.toArray());
      assert.deepEqual(r.director.capture().odometer, run.director.capture().odometer);
    }
  }
  advance(0.125);
  if (id === 'venus') assert.ok(run.camera.quaternion.angleTo(legacy.camera.quaternion) > 1e-5);
  legacy = resume(legacy, true);
  copy = resume(run, false);
  advance(seed.phase.duration - 0.125);
  close(run.camera.quaternion, legacy.camera.quaternion);
  const flight = run.camera.autopilot;
  const window = Math.min(12, 0.2 * flight.duration);
  assert.equal(flight.alignmentSeconds, window);
  assert.equal(legacy.camera.autopilot.alignmentSeconds, undefined);
  advance(window / 2);
  copy = resume(run, false);
  legacy = resume(legacy, true);
  assert.equal(legacy.camera.autopilot.alignmentSeconds, undefined);
  advance(window / 2);
  advance(flight.duration - flight.t);
  close(run.camera.quaternion, legacy.camera.quaternion);
  advance(0.05);
  close(run.camera.quaternion, legacy.camera.quaternion);
}

// Pure yaw fixture isolates easing from drift, authored roll and changing aim.
const { world } = make(null, select, timer);
const input = { flush: () => ({ dx: 0, dy: 0, wheel: 0, pinch: 0, panX: 0, panY: 0 }), down: () => false };
const smooth = t => t * t * (3 - 2 * t);
for (const point of [true, false]) for (const duration of [30, 2700]) {
  for (const angle of [0, 30, 90, 135, 179, 180]) for (const fps of [24, 60]) {
    const body = world.star;
    const axis = body.position.clone().set(0, 1, 0);
    const direction = axis.clone().set(0, 0, 1);
    const window = Math.min(12, duration * 0.2);
    const camera = new CameraController(world);
    camera.position.copy(body.position).addScaledVector(direction, 1e9);
    camera.quaternion.setFromAxisAngle(axis, angle * Math.PI / 180);
    const start = camera.quaternion.clone();
    if (point) camera.goToPoint(body.position, 1e7, direction, undefined, duration);
    else camera.goToVantage(body, direction, 1e7, duration);
    // Explorer callers must retain the original nested progress easing.
    const update = dt => camera.update(dt, input, 1280, 720, Math.PI / 3);
    update(duration / 4);
    close(camera.quaternion, start.clone().slerp(start.clone().identity(), smooth(1.6 * smooth(0.25))));
    camera.autopilot.t = 0;
    camera.autopilot.alignmentSeconds = window;
    for (let i = 0; i <= window * fps; i++) {
      update(i ? 1 / fps : 0);
      close(camera.quaternion, start.clone().slerp(start.clone().identity(), smooth(i / (window * fps))));
    }
  }
}
console.log('Passed 5 paired legs and 48 orientation and explorer cases.');
