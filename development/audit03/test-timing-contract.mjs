// Logical replay only. The coarse fixture step is not a performance measurement.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { addDirectedTiming, replaceOnce } from './directed-timing.mjs';

const root = resolve(import.meta.dirname, '../..');
const web = resolve(root, '../Universe');
const out = resolve(root, 'artifacts/v17-audit03-refinement');
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const receipt = read(resolve(import.meta.dirname, 'pacing-receipt.json'));
const legs = read(resolve(out, 'directed-legs.json'));
const tables = read(resolve(out, 'playback-timing-v1.json'));
const require = createRequire(resolve(web, 'package.json'));
const test = readFileSync(resolve(web, 'scripts/test-reach-production-cycle.mjs'), 'utf8');
const end = test.indexOf('const run = make(null);');
assert.ok(end > 0);
const source = test.slice(0, end)
  .replace('parseArgs({ options:', 'parseArgs({ args: [], options:')
  .replace("from 'rolldown'", `from '${pathToFileURL(require.resolve('rolldown'))}'`)
  .replace("from 'three'", `from '${pathToFileURL(resolve(web, 'node_modules/three/build/three.module.js'))}'`)
  .replace("process.chdir(fileURLToPath(new URL('../', import.meta.url)));", `process.chdir(${JSON.stringify(web)});`)
  .replace('  export * as director', `  export * as pilot from './src/reach/ReachPilotRoute.ts';
  export * as solar from './src/reach/ReachSolarEphemeris.ts';
  export * as kernel from './src/reach/ReachKernelEphemeris.ts';
  export * as nav from './src/reach/ReachNavigation.ts';
  export * as director`)
  .replace("    name: 'reach-production-cycle',", `    name: 'reach-audit03-contract',
    transform(code, id) {
      if (id.replaceAll('\\\\', '/').endsWith('/src/reach/ReachVoyageDirector.ts')) return (${addDirectedTiming.toString()})(code);
    },`)
  .replace('function make(saved, selected = route)', 'function make(saved, selected = route, timing)')
  .replace('selected.stops.some(stop => stop.id === def.id)', 'route.stops.some(stop => stop.id === def.id)')
  .replace('  if (saved) {', "  if (typeof selected === 'function') selected = selected(world);\n  if (saved) {")
  .replace("new BoundedTiming('production', () => 0.5)", 'timing')
  .replace('function step(run) {', 'function step(run, seconds = 1) {')
  .replaceAll('(0.5,', '(seconds,')
  .replace('advance(0.5)', 'advance(seconds)');
const fixture = `${replaceOnce.toString()}\n${source}\nexport { make, step, hasTarget, jumpIds, route }; export const modules = module.exports;`;
const { make, step, hasTarget, jumpIds, route: production, modules } = await import(
  'data:text/javascript;base64,' + Buffer.from(fixture).toString('base64'));
const { pilot, solar, kernel, nav, journey, ReachTiming } = modules;
const kernelDir = resolve(root, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const coefficients = new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer;
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')), coefficients));
const wall = Date.parse('2026-12-03T12:00:00Z');
const control = world => pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall);
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
assert.equal(hash(jumpIds), receipt.jumpIdentitySha256);
assert.equal(jumpIds[176], 'l-v14-herculesa');
const results = {};
for (const [profile, draws] of Object.entries(tables)) {
  const identity = `development:v17-audit03-${profile.toLowerCase()}-timing-v1`;
  const select = world => ({ ...control(world), id: identity });
  const timer = () => Object.assign(new ReachTiming('production', () => .5), {
    travelDirected(from, to) {
      const seconds = draws.cruise[`${from}|${to}`];
      assert.ok(seconds > 0, `${from}|${to}`);
      return seconds;
    },
    observe(stop) { return draws.hold[stop.id]; },
  });
  const run = make(null, select, timer());
  const route = select(run.world);
  assert.equal(hash(route.stops.map(stop => stop.id)), receipt.outboundIdentitySha256);
  const key = nav.reachDevelopmentJourneyKey(route);
  const byId = new Map(route.stops.map(stop => [stop.id, stop]));
  const zero = [];
  const validated = new Set();
  const checks = {};
  const alpha = new Map();
  let arrivals = 0;
  let lastCruise = false;
  let turnaround = false;
  let steps = 0;
  while (!run.director.roundTrips && steps++ < 500000) {
    step(run, 2);
    const state = run.director.capture();
    const { phase, odometer } = state;
    const leg = legs[Math.min(arrivals, 497)];
    const cruising = phase.kind === 'cruise';
    if (cruising && !lastCruise) {
      assert.deepEqual([odometer.leg.fromId, odometer.leg.toId, state.direction], [leg.from, leg.to, leg.direction]);
      assert.equal(phase.duration, leg.profiles[profile].cruise[1]);
      assert.equal(odometer.leg.distanceKm === 0, leg.frozenChordKm === 0);
      assert.equal(odometer.leg.snapshot.basis, leg.scientificBasis);
      if (odometer.leg.distanceKm === 0) zero.push(leg.leg);
    } else if (!cruising && lastCruise) {
      arrivals++;
      assert.equal(state.destinationId, leg.to);
      assert.equal(phase.kind === 'binary' ? state.destinationId === 'alpha-centauri-ab' :
        phase.duration === draws.hold[state.destinationId], true, `${profile} ${leg.leg} hold`);
      if (state.destinationId === 'l-v14-herculesa') {
        assert.equal(state.direction, 'inbound');
        assert.equal(phase.duration, 45);
        turnaround = true;
      }
    }
    if (phase.kind === 'binary') alpha.set(phase.shot, phase.duration);
    lastCruise = cruising;
    if (phase.elapsed < phase.duration / 2) continue;
    const tag = [state.destinationId, state.direction, phase.kind, phase.shot ?? ''].join('|');
    if (validated.has(tag)) continue;
    validated.add(tag);
    const raw = JSON.stringify(state);
    const restored = journey.parseReachJourney(raw, route, hasTarget(run));
    assert.ok(restored, tag);
    assert.deepEqual(restored.odometer, JSON.parse(raw).odometer, tag);
    assert.deepEqual(restored.phase, JSON.parse(raw).phase, tag);
    assert.equal(journey.parseReachJourney(raw, production, hasTarget(run)), null);
    assert.equal(journey.parseReachJourney(raw, control(run.world), hasTarget(run)), null);
    if (leg.frozenChordKm === 0 || turnaround && state.destinationId === 'l-v14-herculesa') {
      const rebuilt = make(restored, select, timer()).director.capture();
      assert.equal(rebuilt.phase.kind, phase.kind);
      assert.equal(rebuilt.phase.duration, phase.duration);
      assert.ok(Math.abs(rebuilt.phase.elapsed - phase.elapsed) < 1e-8);
      assert.deepEqual(JSON.parse(JSON.stringify(rebuilt.odometer)), restored.odometer);
    }
    checks[phase.kind] = (checks[phase.kind] ?? 0) + 1;
  }
  const final = run.director.capture();
  assert.equal(arrivals, 498);
  assert.deepEqual(zero, receipt.zeroDirectedLegs);
  assert.equal(final.destinationId, 'earth');
  assert.equal(final.odometer.roundTrips, 1);
  assert.equal(turnaround, true);
  assert.equal([...alpha.values()].reduce((a, b) => a + b), draws.hold['alpha-centauri-ab']);
  assert.equal(byId.size, 250);
  results[profile] = { key, arrivals, zero, checks, turnaround, steps, final: final.odometer, alphaShots: [...alpha] };
  writeFileSync(resolve(out, 'timing-contract.json'), JSON.stringify(results, null, 2) + '\n');
  console.log(profile, arrivals, 'directed arrivals,', validated.size, 'parsed checkpoints');
}
assert.equal(new Set(Object.values(results).map(row => row.key)).size, 3);
