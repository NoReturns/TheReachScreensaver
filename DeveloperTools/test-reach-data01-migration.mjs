// DATA-01: journeys saved before the moon orbit direction correction continue after it.
// Usage:
//   REACH_WEB_ROOT=<Universe tree before DATA-01> node DeveloperTools/test-reach-data01-migration.mjs --emit <dir>
//   node DeveloperTools/test-reach-data01-migration.mjs --restore <dir>
// Emit drives the voyage director from Earth and saves, for each moon whose orbit DATA-01 reverses, one checkpoint
// while cruising towards it and one halfway through its flyby. Restore parses each with the current Universe,
// checks that the saved phase is kept, and runs on until the voyage has left that moon.
// All journeys stay in memory; no browser, WebView profile or owner state is used.
import assert from 'node:assert/strict';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { directorFixture, read, web } from './reach-timing-fixture.mjs';

const { values } = parseArgs({ options: { emit: { type: 'string' }, restore: { type: 'string' } } });
const cwd = process.cwd(); // directorFixture changes directory to the Universe tree.
if (!values.emit === !values.restore) throw new Error('Use --emit <dir> or --restore <dir>.');
const MOONS = ['miranda', 'ariel', 'umbriel', 'titania', 'oberon', 'charon'];
const hostRepo = resolve(import.meta.dirname, '..');

const { make, step, modules } = await directorFixture();
const { journey, pilot, solar, kernel, nav } = modules;
const { parseReachJourney, reachCheckpointHasBody } = journey;
const kernelDir = resolve(hostRepo, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const kernelBin = readFileSync(resolve(kernelDir, 'positions.bin'));
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(JSON.parse(readFileSync(resolve(kernelDir, 'index.json'), 'utf8')),
    kernelBin.buffer.slice(kernelBin.byteOffset, kernelBin.byteOffset + kernelBin.byteLength)));
const wall = Date.parse('2026-12-20T12:00:00Z');
const select = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id: nav.REACH_LOCAL_ROUTE_ID });
const capture = run => run.director.capture();

function boundary(run) {
  const start = capture(run);
  for (let steps = 0; steps < 3100; steps++) {
    step(run, Math.min(30, start.phase.duration - capture(run).phase.elapsed));
    const next = capture(run);
    if (next.phase.kind !== start.phase.kind || next.phase.shot !== start.phase.shot
      || next.destinationId !== start.destinationId) return next;
  }
  throw new Error(`No phase boundary from ${JSON.stringify(start.phase)}`);
}

if (values.emit) {
  const out = resolve(cwd, values.emit);
  mkdirSync(out, { recursive: true });
  const run = make(null, select);
  const pending = new Set(MOONS.flatMap(id => [`${id}-cruise`, `${id}-flyby`]));
  for (let i = 0; pending.size && i < 4000; i++) {
    const state = capture(run);
    const id = state.destinationId;
    if (MOONS.includes(id) && state.direction === 'outbound') {
      if (state.phase.kind === 'cruise' && pending.has(`${id}-cruise`)) {
        step(run, state.phase.duration * 0.5);
        writeFileSync(resolve(out, `${id}-cruise.json`), JSON.stringify(capture(run)));
        pending.delete(`${id}-cruise`);
      } else if (state.phase.kind === 'flyby' && pending.has(`${id}-flyby`)) {
        step(run, state.phase.duration * 0.5);
        writeFileSync(resolve(out, `${id}-flyby.json`), JSON.stringify(capture(run)));
        pending.delete(`${id}-flyby`);
      }
    }
    boundary(run);
  }
  assert.equal(pending.size, 0, 'missing checkpoints: ' + [...pending].join(', '));
  console.log(`PASS emitted ${MOONS.length * 2} checkpoints from ${web}`);
} else {
  const dir = resolve(cwd, values.restore);
  const files = readdirSync(dir).filter(name => name.endsWith('.json')).sort();
  assert.equal(files.length, MOONS.length * 2, 'expected one cruise and one flyby checkpoint per moon');
  for (const name of files) {
    const saved = JSON.parse(readFileSync(resolve(dir, name), 'utf8'));
    const seed = make(null, select);
    const route = select(seed.world);
    const parsed = parseReachJourney(JSON.stringify(saved), route, reachCheckpointHasBody(seed.world, route.stops));
    assert.ok(parsed, `${name}: checkpoint parses`);
    const run = make(parsed, select);
    const restored = capture(run);
    assert.equal(restored.destinationId, saved.destinationId, `${name}: destination kept`);
    assert.equal(restored.phase.kind, saved.phase.kind, `${name}: phase kept`);
    assert.ok(Math.abs(restored.phase.elapsed - saved.phase.elapsed) < 1e-6, `${name}: elapsed kept`);
    assert.equal(restored.phase.duration, saved.phase.duration, `${name}: duration kept`);
    // Run until the voyage is past this moon: the flyby ends and the next leg begins.
    let left = false;
    for (let i = 0; i < 12 && !left; i++) {
      const next = boundary(run);
      for (const value of next.camera.position) assert.ok(Number.isFinite(value), `${name}: finite camera`);
      left = next.destinationId !== saved.destinationId;
    }
    assert.ok(left, `${name}: voyage continues past ${saved.destinationId}`);
    console.log('PASS', name, saved.phase.kind, '->', capture(run).destinationId);
  }
  console.log(`PASS ${files.length} pre-DATA-01 checkpoints restore and continue with ${web}`);
}
