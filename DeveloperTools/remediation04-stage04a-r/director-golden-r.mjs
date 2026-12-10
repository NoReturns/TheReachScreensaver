// Stage 04A-R historical protection: the Stage 04A real-director golden (remediation04-stage04a/director-golden.mjs),
// unchanged except that it also reports a behaviour hash in which a cruise or departure sample's recipe
// field is omitted. Stage 04A-R records the pinned incoming recipe on those samples, so the Stage 04A hash
// changes by design while every pose, phase and shot must stay bit-identical. The pinned revisions are
// reported separately and must all be the accepted revision 1.
// Usage: REACH_WEB_ROOT=<universe tree> node director-golden-r.mjs <out.json> [--only id,id]
//
// Original description:
// The Stage 03 golden pins the 137 spatial pose functions directly and walks only the three pilots
// through the real director. This walks all 139 authored recipes through the real director on the
// isolated D-H timing route, both directions, on the accepted channel (revision 1): the last part of
// the approach cruise (which aims at the selected revision's progress-0 pose), the demonstration, and
// the first departure frames. Run it on the accepted checkpoint tree and on the working tree; the
// hashes must be identical. Deterministic and logical: no browser, no real-time playback.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { directorFixture, host, read, web } from '../reach-timing-fixture.mjs';
const transit = sample => sample[1] === 'cruise' || sample[1] === 'departure';

const args = process.argv.slice(2);
const out = resolve(args[0] ?? 'director-golden.json');
const only = args.includes('--only') ? new Set(args[args.indexOf('--only') + 1].split(',')) : null;
const { make, step, modules } = await directorFixture();
const { pilot, solar, kernel, timing } = modules;
const { Vector3 } = await import(pathToFileURL(resolve(web, 'node_modules/three/build/three.module.js')));
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const round = v => Number(v.toPrecision(10));
const catalogue = read(resolve(web, 'src/reach/ReachTimingCatalogue.json'));
const authored = Object.entries(catalogue.destinations).filter(([, row]) => row[2] > 0).map(([id]) => id);

const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
    new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const wall = Date.parse('2026-12-03T12:00:00Z');
const select = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall),
  id: timing.REACH_TIMING_ROUTE_ID });
const capture = r => JSON.parse(JSON.stringify(r.director.capture()));

function sample(r, id, label) {
  const state = capture(r);
  // Bodies: offset from the target. Points (landmarks, galaxies): the camera position in its own frame.
  const target = r.world.get(state.camera.targetId) ?? r.world.get(id);
  const offset = target ? r.camera.position.clone().sub(target.position) : r.camera.position.clone();
  return [label, state.phase.kind, state.phase.shot ?? null, state.timing?.recipe?.revision ?? null, target ? 'body' : 'point',
    ...offset.toArray().map(round), ...r.camera.quaternion.toArray().map(round)];
}

function walk(id, direction) {
  const r = make(null, select, new timing.ReachExpeditionTiming('screensaver', undefined, 'accepted'));
  r.director.startAstronomicalApproach(id, direction);
  let state = capture(r);
  for (let guard = 0; guard < 50 && state.phase.kind !== 'cruise'; guard++) {
    step(r, Math.max(1e-3, state.phase.duration - state.phase.elapsed));
    state = capture(r);
  }
  const samples = [];
  // Approach: the cruise aims at the selected revision's progress-0 pose.
  for (const fraction of [0.9, 0.999]) {
    state = capture(r);
    if (state.phase.kind !== 'cruise') break;
    const dt = fraction * state.phase.duration - state.phase.elapsed;
    if (dt > 0) step(r, dt);
    samples.push(sample(r, id, 'cruise ' + fraction));
  }
  state = capture(r);
  for (let guard = 0; guard < 50 && !['demonstration', 'binary', 'observe', 'flyby'].includes(state.phase.kind); guard++) {
    step(r, Math.max(1e-3, state.phase.duration - state.phase.elapsed));
    state = capture(r);
  }
  let clock = 0, departure = 0;
  for (let guard = 0; guard < 600 && departure < 3; guard++) {
    samples.push(sample(r, id, round(clock)));
    if (state.phase.kind === 'departure') departure++;
    const dt = Math.min(2, Math.max(1e-3, state.phase.duration - state.phase.elapsed));
    step(r, dt);
    clock += dt;
    state = capture(r);
  }
  return samples;
}

const result = { web, recipes: {} };
const started = Date.now();
for (const id of authored) {
  if (only && !only.has(id)) continue;
  for (const direction of ['outbound', 'inbound']) {
    try {
      const samples = walk(id, direction);
      result.recipes[id + '|' + direction] = { samples: samples.length,
        kinds: [...new Set(samples.map(s => s[1]))].join(','), sha256: hash(samples),
        behaviourSha256: hash(samples.map(s => transit(s) ? [...s.slice(0, 3), ...s.slice(4)] : s)),
        transitRecipes: [...new Set(samples.filter(transit).map(s => s[0].toString().startsWith('cruise') ? 'cruise:' + s[3] : 'departure:' + s[3]))].join(',') };
    } catch (error) {
      result.recipes[id + '|' + direction] = { error: String(error?.message ?? error) };
    }
  }
}
result.walks = Object.keys(result.recipes).length;
result.errors = Object.values(result.recipes).filter(v => v.error).length;
result.seconds = (Date.now() - started) / 1000;
writeFileSync(out, JSON.stringify(result, null, 1));
console.log(JSON.stringify({ out, walks: result.walks, errors: result.errors, seconds: result.seconds }));
