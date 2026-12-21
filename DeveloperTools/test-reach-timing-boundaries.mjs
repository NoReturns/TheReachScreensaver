// Focused exact-boundary restore fixtures (Timing implementation 01 closeout):
//   1. an ordinary directed cruise resolved at the 2,700 s ceiling by the power curve;
//   2. every Alpha Centauri binary cinematic shot boundary, including the final shot.
// Each restore at elapsed = duration is compared with an uninterrupted twin run (same seed and
// configuration) and checked for exactly-once advancement: one arrival, one departure, one
// observation allocation and one odometer increment.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { directorFixture, host, read, web } from './reach-timing-fixture.mjs';

const { make, step, hasTarget, modules } = await directorFixture();
const { pilot, solar, kernel, journey, timing } = modules;
const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
    new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const wall = Date.parse('2026-12-03T12:00:00Z');
const select = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall),
  id: timing.REACH_TIMING_ROUTE_ID });
const timer = () => new timing.ReachExpeditionTiming('screensaver');
assert.equal(timing.REACH_TIMING_APPROVED_ENDPOINTS.size, 0);
const capture = r => JSON.parse(JSON.stringify(r.director.capture()));
const parse = (state, r) => journey.parseReachJourney(JSON.stringify(state), select(r.world), hasTarget(r));
// The restored run takes one extra 1 ms step; departure dates may differ by that step only.
function sameOdometer(a, b, tag) {
  const strip = o => o.leg ? { ...o, leg: { ...o.leg, departureJd: 0 } } : o;
  assert.deepEqual(strip(a), strip(b), tag);
  if (a.leg) assert.ok(Math.abs(a.leg.departureJd - b.leg.departureJd) * 86400 < 0.01, tag + ' departure date');
}
const key = s => [s.destinationId, s.direction, s.phase.kind, s.phase.shot ?? ''].join('|');

function boundary(r) {
  const start = capture(r);
  for (let i = 0; i < 3100; i++) {
    const state = capture(r);
    step(r, Math.min(30, state.phase.duration - state.phase.elapsed));
    const next = capture(r);
    if (key(next) !== key(start)) return next;
  }
  throw new Error('No boundary after ' + key(start));
}
const atEnd = state => {
  const end = structuredClone(state);
  // Move the saved simulation date with the phase clock, as a real checkpoint at the boundary would.
  end.simulation.jd += (end.phase.duration - end.phase.elapsed) * end.simulation.rate / 86400;
  end.phase.elapsed = end.phase.duration;
  if (end.camera.flight?.duration === end.phase.duration) end.camera.flight.elapsed = end.camera.flight.duration;
  return end;
};
// Restore at the exact end, take one tiny step, then follow `count` further boundaries on both the
// restored run and an uninterrupted twin. Phase sequences, clocks and odometer must agree.
function exactBoundary(state, live, count, tag) {
  const parsed = parse(atEnd(state), live);
  assert.ok(parsed, tag + ' parses at boundary');
  const restored = make(parsed, select, timer());
  assert.deepEqual(capture(restored).phase, atEnd(state).phase, tag + ' clock restored verbatim');
  step(restored, 1e-3);
  const first = capture(restored);
  assert.notEqual(key(first), key(state), tag + ' advances');
  assert.ok(first.phase.elapsed <= 1e-3 + 1e-9, tag + ' advances exactly once');
  const twin = make(parse(state, live), select, timer());
  const twinFirst = boundary(twin);
  assert.equal(key(first), key(twinFirst), tag + ' same next phase as uninterrupted run');
  assert.equal(first.phase.duration, twinFirst.phase.duration, tag + ' same next allocation');
  sameOdometer(first.odometer, twinFirst.odometer, tag + ' same odometer');
  const sequence = [key(first)];
  let a = first, b = twinFirst;
  for (let i = 0; i < count; i++) {
    a = boundary(restored); b = boundary(twin);
    assert.equal(key(a), key(b), tag + ' sequence ' + i);
    assert.equal(a.phase.duration, b.phase.duration, tag + ' allocation ' + i);
    sameOdometer(a.odometer, b.odometer, tag + ' odometer ' + i);
    sequence.push(key(a));
  }
  assert.equal(new Set(sequence).size, sequence.length, tag + ' no repeated phase');
  return { first, sequence, final: a };
}

const run = make(null, select, timer());
const report = {};
for (let i = 0; i < 2200 && Object.keys(report).length < 2; i++) {
  const state = boundary(run);
  const resolved = run.director.resolvedTiming;
  if (!report.cruise && state.phase.kind === 'cruise' && state.phase.duration === 2700
    && resolved.rule === 'profile curve') {
    const { fromId, toId, distanceKm } = state.odometer.leg;
    const before = state.odometer.completedKm;
    const { first, sequence, final } = exactBoundary(state, run, 2, 'ordinary 2700 s cruise ' + fromId + '|' + toId);
    assert.equal(first.destinationId, toId, 'one arrival at the target');
    assert.equal(first.odometer.completedKm, before + distanceKm, 'leg distance counted once at arrival');
    assert.equal(first.odometer.leg, null);
    const arrivals = sequence.filter(s => s.startsWith(toId + '|') && !s.includes('|departure|') && !s.includes('|cruise|'));
    const departures = sequence.filter(s => s.includes('|departure|'));
    assert.equal(departures.length, 1, 'one departure');
    assert.ok(arrivals.length >= 1 && new Set(arrivals).size === arrivals.length, 'one observation allocation per phase');
    assert.equal(final.phase.kind, 'cruise', 'continues into the next cruise');
    assert.equal(final.odometer.completedKm, first.odometer.completedKm, 'no further mileage before next arrival');
    report.cruise = { leg: fromId + '|' + toId, durationSeconds: 2700, scientificKm: distanceKm, rule: resolved.rule, sequence };
  }
  if (!report.alpha && state.destinationId === 'alpha-centauri-ab' && state.phase.kind === 'binary') {
    const shots = [];
    let shot = state;
    const km = shot.odometer.completedKm;
    while (shot.phase.kind === 'binary') {
      assert.equal(shot.timing.recipe.recipeId, 'alpha-binary');
      const { first } = exactBoundary(shot, run, 1, 'alpha shot ' + shot.phase.shot);
      assert.equal(first.odometer.completedKm, km, 'no mileage during the cinematic');
      shots.push({ shot: shot.phase.shot, seconds: shot.phase.duration, next: key(first) });
      shot = boundary(run);
    }
    assert.equal(shot.phase.kind, 'departure', 'sequence-only: cinematic ends in one departure');
    assert.equal(shots.at(-1).next, key(shot), 'final shot boundary restores into the same departure');
    assert.equal(shots.reduce((n, s) => n + s.seconds, 0), timing.timingRecipe('alpha-centauri-ab').seconds);
    report.alpha = { shots, totalSeconds: 88, after: key(shot) };
  }
}
assert.ok(report.cruise && report.alpha, 'both fixtures reached');
console.log(JSON.stringify(report, null, 2));
