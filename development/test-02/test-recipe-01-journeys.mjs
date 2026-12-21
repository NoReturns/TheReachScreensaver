// RECIPE-01: journeys saved by V18 Local RC3 in the middle of an encounter continue after the repair at the revision they
// started with, new visits use the V17.1 revision, and RC3 can still open a journey saved after the repair (rollback).
// Usage: REACH_WEB_ROOT=<tree> node development/test-02/test-recipe-01-journeys.mjs --emit <dir>
//        REACH_WEB_ROOT=<tree> node development/test-02/test-recipe-01-journeys.mjs --restore <dir> --visits <expected revision>
// Emit once per tree, then restore each folder with the other tree. Synthetic journeys only.
import assert from 'node:assert/strict';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { directorFixture, host, parseReachCheckpoint, read, web } from '../../DeveloperTools/reach-timing-fixture.mjs';

const { values } = parseArgs({ options: { emit: { type: 'string' }, restore: { type: 'string' }, visits: { type: 'string' } } });
const dir = resolve(values.emit ?? values.restore);
const STOPS = ['comet-67p', 'l-sgr-stream', 'l-v17-ss433', 'l-v16-taffy', 'l-v14-herculesa'];
const { make, step, modules } = await directorFixture(true);
const { timing, journey, pilot, solar, kernel, nav, recipes } = modules;
const pack = join(host, 'artifacts/v18-local-rc3/package/dist/reach-kernel');
const bin = readFileSync(join(pack, 'positions.bin'));
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(join(pack, 'index.json')), bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength)));
const wall = Date.parse('2026-12-21T03:00:00Z');
const select = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id: nav.REACH_LOCAL_ROUTE_ID });
const state = run => JSON.parse(JSON.stringify(run.director.capture()));

if (values.emit) {
  mkdirSync(dir, { recursive: true });
  for (const id of STOPS) {
    const run = make(null, select, timing.localProductionTiming());
    run.director.startAstronomicalApproach(id, 'outbound');
    const wanted = new Set(['cruise', 'opening', 'observation']);
    const keep = (name, now) => wanted.delete(name) && writeFileSync(join(dir, `${id}.${name}.json`), JSON.stringify(now));
    for (let i = 0; i < 20000 && wanted.size; i++) {
      step(run, 0.5);
      const now = state(run), { kind, elapsed, duration } = now.phase;
      if (now.destinationId !== id || kind === 'departure') continue;
      if (kind === 'cruise') { if (elapsed > duration / 2) keep('cruise', now); }
      else if (kind === 'dwell') { if (elapsed > duration / 2) keep('observation', now); }
      else if (elapsed > 5) keep('opening', now);
    }
    assert.equal(wanted.size, 0, id + ' was not saved during ' + [...wanted]);
  }
  console.log('saved', readdirSync(dir).join(' '));
} else {
  const rows = [];
  for (const file of readdirSync(dir).sort()) {
    const saved = JSON.parse(readFileSync(join(dir, file), 'utf8'));
    const world = make(null, select, timing.localProductionTiming());
    const parsed = parseReachCheckpoint(journey, world, select(world.world), saved);
    assert.ok(parsed, file + ' is accepted');
    const run = make(parsed, select, timing.localProductionTiming());
    const key = () => run.director.activeRecipeKey, before = key(), saw = new Set();
    let seconds = 0;
    while (run.director.capture().destinationId === saved.destinationId && seconds < 6000) {
      step(run, 0.5); seconds += 0.5;
      const now = run.director.capture();
      if (now.destinationId !== saved.destinationId) break;
      if (now.phase.kind !== 'cruise' && now.phase.kind !== 'departure') saw.add(key());
    }
    assert.ok(seconds < 6000, file + ' leaves the encounter');
    assert.equal(saw.size, 1, file + ' never changes revision during a visit: ' + [...saw]);
    const [used] = saw, pinned = saved.timing?.recipe && recipes.recipeKey(saved.timing.recipe);
    if (pinned) assert.equal(used, pinned, file + ' keeps the revision it was saved with');
    rows.push(`${file}: saved ${pinned ?? 'none'}, used ${used}, left after ${seconds} s`);
  }
  const timer = timing.localProductionTiming();
  if (values.visits) for (const id of STOPS) {
    const { revision } = timer.selectRecipe(id);
    assert.equal(revision > 1, values.visits !== '1', id + ' new visit revision ' + revision);
  }
  console.log(rows.join('\n') + `\nPASS ${rows.length} journeys`);
}
