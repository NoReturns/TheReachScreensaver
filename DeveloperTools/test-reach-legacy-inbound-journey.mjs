// JOURNEY-01: a journey saved on its way home by a build from before one-way expeditions must finish that return,
// close its trip once and only then follow the new lifecycle. Synthetic saves only; never reads a real journey.
// Usage: node DeveloperTools/test-reach-legacy-inbound-journey.mjs   (REACH_WEB_ROOT selects another Universe tree)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { directorFixture, host, read, web } from './reach-timing-fixture.mjs';

process.on('uncaughtException', error => {
  console.error('FAIL', String(error.message).slice(0, 600));
  process.exit(1);
});
const warn = console.warn;
console.warn = () => undefined;
const { make, step, modules: m } = await directorFixture(true);
const kernel = host + '/artifacts/reach-soak-01/package/dist/reach-kernel/';
const bin = readFileSync(kernel + 'positions.bin');
const solar = new m.solar.ReachSolarEphemeris(read(web + '/src/reach/ReachSolarEphemerisData.json'),
  await m.kernel.ReachKernelEphemeris.open(read(kernel + 'index.json'), bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length)));
const select = world => ({ ...m.pilot.reachAstronomicalPilotRoute(world, 'D-H', solar,
  () => Date.parse('2026-12-20T06:06:53.133Z')), id: m.nav.REACH_LOCAL_ROUTE_ID });
const baseline = read(web + '/src/reach/ReachAudit02Order.json');
const selectV171 = world => { const r = select(world); return { ...r, stops: baseline.map(id => r.stops.find(s => s.id === id)) }; };
const j = m.journey;
const now = m.timing.localProductionTiming();
// The lifecycle before FINALE-04: out along the route and back again, with no finale.
const before = m.timing.localProductionTiming();
const config = read(web + '/src/reach/ReachTimingDefaults.json');
Object.assign(config.ruleSets.expedition.cosmicScaleFinale, { enabled: false, expeditionFinaleLifecycle: false });
before.replace(JSON.stringify(config));
assert.equal(before.cosmicScaleFinale()?.enabled ?? false, false);

const world = make(null, select, now).world;
const route = select(world), ids = route.stops.map(s => s.id), last = ids.length - 1;
const has = j.reachCheckpointHasBody(world, route.stops);
const durations = now.cosmicScaleFinale().durations;
const clone = value => JSON.parse(JSON.stringify(value));
const capture = run => clone(run.director.capture());
const memory = (raw = null) => { let recovery = null;
  return { read: () => raw, write: x => { raw = x; }, readRecovery: () => recovery, writeRecovery: x => { recovery = x; } }; };
const inspect = store => j.inspectReachJourneyStore(store, route, has, durations);
const name = s => [s.odometer.roundTrips, s.direction, s.destinationId, s.phase.kind, s.phase.elapsed.toFixed(1)].join('/');
/** Advance to a fraction of the current phase, or over its end. */
const to = (run, fraction) => { const p = capture(run).phase;
  step(run, Math.max(1e-6, p.duration * fraction - p.elapsed)); };
const end = run => { const p = capture(run).phase, dest = capture(run).destinationId;
  for (let i = 0; i < 400; i++) { const c = capture(run); if (c.phase.kind !== p.kind || c.destinationId !== dest) return;
    step(run, Math.max(1e-3, c.phase.duration - c.phase.elapsed)); }
  throw new Error('phase does not end: ' + dest + '/' + p.kind); };
/** Finish the whole visit, which may be a demonstration and then a dwell. */
const leave = run => { while (capture(run).phase.kind !== 'departure') end(run); };
/** Save, read back and resume with the current build. Everything the owner would notice must be unchanged. */
function reopen(state, label = name(state)) {
  const store = memory();
  assert.ok(j.saveReachJourneyCheckpoint(store, route, state, has, durations), 'saves ' + label);
  const result = inspect(store);
  assert.ok(result.canWrite && result.state, 'opens ' + label);
  const run = make(result.state, select, now), after = capture(run);
  for (const key of ['destinationId', 'direction', 'routeIndex', 'cosmicFinale', 'odometer'])
    assert.deepEqual(after[key], state[key], label + ' ' + key);
  assert.equal(after.phase.kind, state.phase.kind, label);
  assert.ok(Math.abs(after.phase.elapsed - state.phase.elapsed) < 1e-6 && after.phase.duration === state.phase.duration, label);
  return run;
}
/** Same save checks without rebuilding the universe, for every other point. */
function saved(state) {
  const store = memory();
  assert.ok(j.saveReachJourneyCheckpoint(store, route, state, has, durations), 'saves ' + name(state));
  assert.ok(inspect(store).state, 'opens ' + name(state));
}
/** Open raw legacy bytes with the current build. */
function open(state, label) {
  const result = inspect(memory(JSON.stringify(state)));
  assert.ok(result.canWrite && result.state, label + ' opens: ' + name(state));
  assert.equal(result.state.direction, state.direction);
  assert.deepEqual(result.state.odometer.completedDistanceParts, state.odometer.completedDistanceParts, label + ' distance');
  return make(result.state, select, now);
}
const asLegacy = state => { const s = clone(state); delete s.cosmicFinale; return s; };

// ---- 1. Write older saves with the older lifecycle, all the way out and back.
function voyage(selected) {
  const run = make(null, selected, before), saves = [], order = [];
  for (let guard = 0; guard < 2000; guard++) {
    const s = capture(run);
    if (s.direction === 'inbound' && order.at(-1) !== s.destinationId) order.push(s.destinationId);
    if (s.direction === 'inbound') for (const f of [0, 0.5, 0.99]) { to(run, f); saves.push(asLegacy(capture(run))); }
    end(run);
    if (s.direction === 'inbound' && capture(run).direction === 'outbound') return { saves, order, home: capture(run) };
  }
  throw new Error('older voyage did not come home');
}
const old = voyage(select);
assert.deepEqual(old.order, [...ids].reverse(), 'older return visits every stop in reverse');
assert.equal(old.home.odometer.roundTrips, 1);

// ---- 2. Every older save opens, and its next stop is the next one towards home.
const kinds = new Set(), homeward = id => ids[ids.indexOf(id) - 1];
let resumed = 0;
for (const [i, save] of old.saves.entries()) {
  assert.ok(inspect(memory(JSON.stringify(save))).state, 'older save opens: ' + name(save));
  if (kinds.has(save.phase.kind) && i % 40) continue;
  kinds.add(save.phase.kind); resumed++;
  const run = open(save, 'older save'); end(run);
  const s = capture(run);
  if (s.phase.kind === 'departure') assert.equal(s.phase.nextId, homeward(s.destinationId), 'next stop from ' + s.destinationId);
}
for (const kind of ['departure', 'cruise', 'flyby', 'dwell', 'demonstration', 'binary']) assert.ok(kinds.has(kind), 'covers ' + kind);
console.log('PASS', old.saves.length, 'older return saves open,', resumed, 'resumed:', [...kinds].join(', '));

// ---- 3. The whole return on the current build, saved and reopened in every phase.
let run = open(old.saves[0], 'turnaround'), reopened = 0, distance = old.saves[0].odometer.completedKm;
const visited = [];
for (let guard = 0; guard < 2000; guard++) {
  const s = capture(run);
  assert.notEqual(s.phase.kind, 'cosmicScale', 'an older return has no finale');
  if (s.direction === 'outbound') break;
  assert.equal(s.odometer.roundTrips, 0, 'trip stays open until Earth');
  assert.ok(s.odometer.completedKm >= distance, 'distance never drops'); distance = s.odometer.completedKm;
  if (visited.at(-1) !== s.destinationId) visited.push(s.destinationId);
  for (const f of [0, 0.5, 0.99]) {
    to(run, f); saved(capture(run));
    if (guard % 25 === 0 || s.destinationId === 'earth') { run = reopen(capture(run)); reopened++; }
  }
  end(run);
}
assert.deepEqual(visited, [...ids].reverse(), 'each remaining stop is visited once, in order');
let home = capture(run);
assert.equal(home.destinationId, 'earth');
assert.equal(home.phase.kind, 'dwell');
assert.equal(home.odometer.roundTrips, 1);
assert.deepEqual(home.cosmicFinale, { latchRoundTrip: 1 });
assert.ok(Math.abs(home.odometer.completedKm / old.home.odometer.completedKm - 1) < 1e-12, 'same distance as the older build');
console.log('PASS full return:', visited.length, 'stops,', reopened, 'save and reopen cycles, one trip closed at Earth, no finale');

// ---- 4. Closing at Earth again and again never counts twice, and the next voyage goes outward.
for (let i = 0; i < 5; i++) { to(run, i / 5); run = reopen(capture(run)); assert.equal(capture(run).odometer.roundTrips, 1); }
end(run); run = reopen(capture(run));
assert.equal(capture(run).phase.nextId, ids[1]);
assert.equal(capture(run).direction, 'outbound');
for (let i = 0; i < 6; i++) { end(run); run = reopen(capture(run)); assert.equal(capture(run).odometer.roundTrips, 1); }
// A cruise saved a moment before Earth closes the trip once each time it is resumed.
const approach = old.saves.filter(s => s.destinationId === 'earth' && s.phase.kind === 'cruise').at(-1);
for (let i = 0; i < 2; i++) { const again = open(approach, 'Earth approach'); end(again);
  assert.equal(capture(again).odometer.roundTrips, 1); assert.equal(capture(again).cosmicFinale.latchRoundTrip, 1); }
console.log('PASS Earth arrival counts once; the next voyage is outbound');

// ---- 5. The next expedition has exactly one finale, also after a closed older trip and a stale latch.
for (const [trips, latch] of [[0, 0], [1, 1], [1, 0]]) {
  const seed = clone(old.saves[0]);       // terminal stop, observed, every outbound leg completed
  Object.assign(seed, { direction: 'outbound', cosmicFinale: { latchRoundTrip: latch } });
  seed.odometer.roundTrips = trips;
  let next = open(seed, 'terminal stop'), finales = 0, previous = '';
  for (let i = 0; i < 12; i++) {
    const s = capture(next);
    if (s.phase.kind === 'cosmicScale' && previous !== 'cosmicScale') finales++;
    previous = s.phase.kind;
    if (s.destinationId === 'earth' && s.phase.kind === 'departure') break;
    to(next, 0.5); next = reopen(capture(next)); end(next);
  }
  const s = capture(next);
  assert.equal(finales, 1); assert.equal(s.odometer.roundTrips, trips + 1); assert.equal(s.cosmicFinale.latchRoundTrip, trips + 1);
  assert.equal(s.phase.nextId, ids[1]);
}
console.log('PASS next expedition: one finale and one trip, from latch equal or stale');

// ---- 6. V17.1 saves from the 250-stop route open on the current route and head home.
const v171 = voyage(selectV171);
let moved = 0;
for (const save of v171.saves) {
  const state = inspect(memory(JSON.stringify(save))).state;
  assert.ok(state, 'V17.1 save opens: ' + name(save)); moved++;
  assert.equal(state.destinationId, save.destinationId); assert.equal(state.direction, 'inbound');
}
for (const at of [0.02, 0.35, 0.7, 0.97]) {
  let trip = open(v171.saves[Math.floor(v171.saves.length * at)], 'V17.1 return'), steps = 0;
  for (; steps < 2000 && capture(trip).direction === 'inbound'; steps++) {
    saved(capture(trip)); if (steps % 60 === 0) trip = reopen(capture(trip)); end(trip); }
  const s = reopen(capture(trip)).director.capture();
  assert.equal(s.destinationId, 'earth'); assert.equal(s.odometer.roundTrips, 1);
}
console.log('PASS', moved, 'V17.1 return saves open; four complete returns reach Earth and count once');

// ---- 6b. V17.1 held its own recipe revisions after their demonstrations. Those saves open, finish that hold and go on.
const timingSource = readFileSync(web + '/src/reach/ReachExpeditionTiming.ts', 'utf8');
const held = /const localEndpoints = new Set<string>\(\[([\s\S]*?)\n\]\);/.exec(timingSource)[1].match(/'[^']+@\d+'/g).map(k => k.slice(1, -1));
assert.equal(held.length, 139);
let holds = 0;
for (const save of v171.saves.filter(s => s.phase.kind === 'dwell' && s.phase.completedDemonstration > 0)) {
  const { recipeId } = save.timing.recipe, key = held.find(k => k.startsWith(recipeId + '@'));
  const revision = Number(key.split('@')[1]), seconds = m.recipes.recipeRevision({ recipeId, revision }, save.destinationId).demonstrationSeconds;
  const pinned = clone(save); pinned.timing.recipe.revision = revision; pinned.phase.completedDemonstration = seconds;
  for (const direction of ['inbound', 'outbound']) {
    if (direction === 'outbound' && save.destinationId === baseline.at(-1)) continue;
    const state = { ...pinned, direction };
    if (direction === 'outbound') state.odometer = { ...pinned.odometer, roundTrips: 1 };
    assert.ok(inspect(memory(JSON.stringify(state))).state, 'V17.1 hold opens: ' + key + ' ' + direction); holds++;
  }
  if (save.phase.elapsed === 0 && holds % 50 < 2) { const r = open(pinned, 'V17.1 hold'); end(r);
    assert.equal(capture(r).phase.kind, 'departure'); }
}
assert.ok(holds > 500);
console.log('PASS', holds, 'V17.1 holds with that release\'s recipe revisions open, outbound and inbound');

// ---- 7. Saves the faulty build wrote while going the wrong way open, finish that leg and turn for home.
for (const id of ['juno', 'pluto', ids[Math.floor(last / 2)], ids[last - 1], ids[last]]) {
  const from = old.saves.find(s => s.destinationId === id && !['departure', 'cruise'].includes(s.phase.kind));
  let lost = open(from, 'before the fault');
  for (let hops = 0; hops < 3; hops++) {
    const index = ids.indexOf(capture(lost).destinationId);
    lost.director.nextDestinationId = () => ids[(index + 1) % ids.length];
    leave(lost);
    delete lost.director.nextDestinationId;
    const departing = capture(lost);
    assert.equal(departing.phase.nextId, ids[(index + 1) % ids.length]);
    to(lost, 0.5); let back = reopen(capture(lost)); end(back);
    to(back, 0.5); back = reopen(capture(back)); end(back);
    const there = capture(back);
    back = reopen(there);
    if (there.destinationId === 'earth') { assert.equal(there.odometer.roundTrips, 1); assert.equal(there.direction, 'outbound'); break; }
    leave(back);
    assert.equal(capture(back).phase.nextId, homeward(there.destinationId), 'turns for home at ' + there.destinationId);
    lost = open(there, 'next wrong hop');
  }
}
console.log('PASS wrong-way saves recover and turn for home');

// ---- 8. Failure keeps the save, and a bad save never replaces a good one.
const good = old.saves.find(s => s.destinationId === 'juno' && s.phase.kind === 'departure');
for (const spoil of [c => { c.phase.nextId = 'sun'; }, c => { c.odometer.completedKm *= 2; }, c => { c.direction = 'sideways'; },
  c => { c.odometer.completedEstimatedLegs = 99999; }, c => { c.cosmicFinale = { latchRoundTrip: 0, awaitingEarthFinale: true }; }]) {
  const bad = clone(good); spoil(bad);
  const raw = JSON.stringify(bad), store = memory(raw);
  const opened = inspect(store);
  assert.ok(opened.state === null && opened.canWrite === false, 'rejects ' + spoil);
  assert.equal(store.read(), raw);
  const kept = memory(JSON.stringify(good));
  assert.equal(j.saveReachJourneyCheckpoint(kept, route, bad, has, durations), false);
  assert.equal(kept.read(), JSON.stringify(good));
}
// Release limitation: the faulty build could wrap round from the last stop and save at Earth while still marked
// inbound. That save is refused, and must be kept, never discarded or overwritten.
const arriving = open(old.saves.find(s => s.destinationId === 'earth' && s.phase.kind === 'cruise'), 'Earth arrival');
end(arriving);
const atEarth = capture(arriving);
assert.ok(atEarth.destinationId === 'earth' && inspect(memory(JSON.stringify(atEarth))).state, 'the visit itself is valid');
const wrapped = { ...atEarth, direction: 'inbound', odometer: { ...atEarth.odometer, roundTrips: 0 }, cosmicFinale: { latchRoundTrip: 0 } };
const stranded = JSON.stringify(wrapped), strandedStore = memory(stranded), strandedOpen = inspect(strandedStore);
assert.ok(strandedOpen.state === null && strandedOpen.canWrite === false);
assert.equal(strandedStore.read(), stranded);
const main = readFileSync(web + '/src/main.ts', 'utf8');
assert.match(main, /if \(this\.reachStore && !this\.reachCheckpointWritable\) \{[\s\S]{0,700}Your saved journey could not be opened/);
console.warn = warn;
console.log('PASS rejected saves stay byte-identical, good saves are never replaced, and the failure is shown on screen');
