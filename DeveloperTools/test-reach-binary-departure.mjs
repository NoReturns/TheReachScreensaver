// Pass a private reach-kernel directory. All checkpoint data stays in memory.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { directorFixture, read, web } from './reach-timing-fixture.mjs';

const dir = resolve(process.argv[2]);
const { make, step, hasTarget, modules } = await directorFixture();
const { pilot, solar, kernel, journey, timing, alphaModule } = modules;
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(dir, 'index.json')),
    new Uint8Array(readFileSync(resolve(dir, 'positions.bin'))).buffer));
const select = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris,
  () => Date.parse('2026-12-12T12:00:00Z')), id: 'local:v17-1' });
const timer = timing.localProductionTiming();
const alpha = 'alpha-centauri-ab';
const capture = run => run.director.capture();
const parse = (run, state) => journey.parseReachJourney(JSON.stringify(state), select(run.world), hasTarget(run));

function compare(run, copy) {
  assert.ok(run.camera.position.distanceTo(copy.camera.position) < 1);
  assert.ok(run.camera.quaternion.angleTo(copy.camera.quaternion) < 1e-6);
  assert.deepEqual(capture(run).phase, capture(copy).phase);
  assert.deepEqual(capture(run).odometer, capture(copy).odometer);
}

function resume(run) {
  const saved = parse(run, capture(run));
  assert.ok(saved, capture(run).phase.kind);
  const copy = make(saved, select, timer);
  compare(run, copy);
  return copy;
}

for (const [direction, target] of [['outbound', 'l-v17-luhman16'], ['inbound', 'star:c64548']]) {
  for (const synthetic of [false, true]) {
    const run = make(null, select, timer);
    run.director.startAstronomicalApproach(synthetic ? target : alpha, direction);
    if (!synthetic) {
      // Enter through normal cruise, binary observation and dwell before leaving.
      const seen = new Set();
      for (let i = 0; i < 32; i++) {
        const { destinationId, phase } = capture(run);
        if (destinationId === alpha && phase.kind === 'departure') break;
        if (destinationId === alpha) seen.add(phase.kind);
        assert.ok(parse(run, capture(run)));
        step(run, Math.max(0.01, phase.duration - phase.elapsed));
      }
      assert.ok(seen.has('cruise') && seen.has('binary') && seen.has('dwell'));
    }
    const state = capture(run);
    const { phase } = state;
    assert.equal(state.destinationId, alpha);
    assert.equal(phase.kind, 'departure');
    assert.equal(phase.nextId, target);
    assert.equal(phase.sourceId, alphaModule.ALPHA_BARY_ID);
    assert.equal(run.world.get(phase.sourceId).radius, 0);
    assert.ok(Math.hypot(...phase.offset) > 0 && phase.endRadius > 0);
    if (synthetic) {
      const star = index => run.world.get('s' + index + '-star').position;
      const axis = star(alphaModule.ALPHA_B_INDEX).clone().sub(star(alphaModule.ALPHA_A_INDEX));
      const offset = run.camera.position.clone().fromArray(phase.offset);
      assert.ok(Math.abs(offset.length() / axis.length() - 1.6) < 1e-12);
      assert.ok(Math.abs(offset.normalize().dot(axis.normalize())) < 1e-12);
    }
    for (const invalid of [{ offset: [0, 0, 0] }, { endRadius: 0 }]) {
      assert.equal(parse(run, { ...state, phase: { ...phase, ...invalid } }), null);
    }
    let copy = resume(run);
    for (const dt of [phase.duration / 2, phase.duration / 2, 0.25]) {
      step(run, dt);
      step(copy, dt);
      compare(run, copy);
      copy = resume(run);
    }
    assert.equal(capture(run).phase.kind, 'cruise');
    assert.equal(capture(run).destinationId, target);
    assert.ok(capture(run).phase.elapsed > 0);
    console.log('PASS', synthetic ? 'synthetic' : 'ordinary', direction, target);
  }
}
