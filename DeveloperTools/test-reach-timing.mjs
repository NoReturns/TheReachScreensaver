import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { accepted, directorFixture, fixtures, host, legContext, read, resolverModules, web } from './reach-timing-fixture.mjs';

const { ReachExpeditionTiming, scaledCruiseSeconds, remainingObservationSeconds, timingRecipe,
  reachTimingDraw, REACH_TIMING_ROUTE_ID, REACH_TIMING_APPROVED_ENDPOINTS } = await resolverModules();
// Endpoint approval is code-owned and empty. Fixtures add clearly synthetic entries, then remove them.
assert.equal(REACH_TIMING_APPROVED_ENDPOINTS.size, 0, 'no endpoint is approved in shipped code');
const base = () => read(resolve(web, 'src/reach/ReachTimingDefaults.json'));
const inventory = accepted();
const destinations = read(resolve(fixtures, 'destinations.json'));
const stops = new Map(destinations.map(stop => [stop.identity, stop]));
const refinement = read(resolve(host, 'development/audit03/pacing-refinement-receipt.json'));
const report = { profiles: {}, model: {}, replay: {} };

for (const name of ['linear', 'logarithmic', 'power']) {
  const curve = { ...base().profiles['screensaver-power'].travel, curve: name, logKneeKm: 1e7 };
  const distances = [1, 1e7, ...Array.from({ length: 15 }, (_, index) => 10 ** (8 + index)), 1e23, 1e24];
  const seconds = distances.map(d => scaledCruiseSeconds(d, curve, 0.5));
  assert.deepEqual(seconds.slice(0, 2), [600, 600]);
  assert.deepEqual(seconds.slice(-2), [2700, 2700]);
  assert.ok(seconds.every((s, index) => index === 0 || s >= seconds[index - 1]));
}
for (const input of [['seed', 0, 'earth|iss', 'outbound', 'cruise'],
  ['café'.repeat(20), 57, 'l-v14-herculesa', 'inbound', 'dwell']]) {
  const expected = createHash('sha256').update(JSON.stringify([1, ...input])).digest().readUInt32BE(0) / 2 ** 32;
  assert.equal(reachTimingDraw(...input), expected);
}
const power = new ReachExpeditionTiming('screensaver');
const sgra = { phase: 'dwell', destinationId: 'sgra', pair: 'galaxy:g0|sgra', direction: 'inbound',
  event: 'arrival', seed: 'fixture', cycle: 0 };
const game = new ReachExpeditionTiming('game');
assert.equal(game.profileId, 'game-example');
assert.equal(power.profileId, 'screensaver-power');
{
  // Screensaver and game selections resolve independently from one bundle.
  const independent = base();
  independent.revision = 'game-only-edit';
  independent.ruleSets['game-example'].observationSeconds = [25, 25];
  independent.profiles['game-example'].travel.boundsSeconds = [31, 181];
  const leg = { ...legContext(inventory[149]), phase: 'cruise' };
  const earth = { phase: 'dwell', destinationId: 'earth', direction: 'outbound', seed: 'fixture', cycle: 0 };
  const screen = new ReachExpeditionTiming('screensaver'), play = new ReachExpeditionTiming('game');
  const before = [screen.resolve(leg, 0.5).seconds, screen.resolve(earth, 0.5).seconds];
  screen.replace(JSON.stringify(independent));
  play.replace(JSON.stringify(independent));
  assert.deepEqual([screen.resolve(leg, 0.5).seconds, screen.resolve(earth, 0.5).seconds], before);
  assert.equal(play.resolve(earth, 0.5).seconds, 25);
  assert.ok(play.resolve(leg, 0.5).seconds >= 31 && play.resolve(leg, 0.5).seconds <= 181);
  assert.throws(() => new ReachExpeditionTiming('game', 'screensaver-power').assertSelection(), /incompatible/);
}
const changed = base();
changed.revision = 'precedence-test';
const rules = changed.ruleSets.expedition;
rules.directedLegOverrides['galaxy:g0|sgra'].observationSeconds = [400, 400];
rules.destinationOverrides.sgra = { observationSeconds: [390, 390], departureSeconds: 19 };
rules.sequenceOverrides.sgra.observationSeconds = [440, 440];
rules.finaleOverrides.fixture = { enabled: true, routeId: REACH_TIMING_ROUTE_ID, destinationId: 'sgra',
  event: 'arrival', direction: 'inbound', recipeId: 'sagittarius-a', revision: 1, observationSeconds: [500, 500] };
power.replace(JSON.stringify(changed));
assert.equal(power.resolve(sgra, 0.5).seconds, 500);
assert.equal(power.resolve({ ...sgra, phase: 'departure' }).seconds, 19);
assert.equal(power.resolve({ ...sgra, phase: 'cruise', scientificKm: 0 }).seconds, 39.5);
delete rules.finaleOverrides.fixture;
power.replace(JSON.stringify(changed));
assert.equal(power.resolve(sgra, 0.5).seconds, 440);
delete rules.sequenceOverrides.sgra.observationSeconds;
power.replace(JSON.stringify(changed));
assert.equal(power.resolve(sgra, 0.5).seconds, 400);
delete rules.directedLegOverrides['galaxy:g0|sgra'].observationSeconds;
power.replace(JSON.stringify(changed));
assert.equal(power.resolve(sgra, 0.5).seconds, 390);
assert.equal(power.resolve(sgra, 0.5).rule, 'destination sgra');
assert.equal(power.resolve({ ...sgra, completedDemonstration: 136 }, 0.5).seconds, 0);
assert.match(power.resolve({ ...sgra, completedDemonstration: 136 }, 0.5).reason, /pending Audit 04/);
REACH_TIMING_APPROVED_ENDPOINTS.add('sagittarius-a@1');
assert.equal(power.resolve({ ...sgra, completedDemonstration: 136 }, 0.5).seconds, 390 - 136);
assert.equal(game.resolve({ ...sgra, completedDemonstration: 136 }, 0.5).seconds, 0, 'short budget skips dwell');
const sequenceOnly = structuredClone(changed);
sequenceOnly.ruleSets.expedition.sequenceOverrides.sgra.dwellPolicy = 'sequence-only';
const policy = new ReachExpeditionTiming('screensaver');
policy.replace(JSON.stringify(sequenceOnly));
assert.equal(policy.resolve({ ...sgra, completedDemonstration: 136 }, 0.5).seconds, 0, 'sequence-only policy');
REACH_TIMING_APPROVED_ENDPOINTS.delete('sagittarius-a@1');
assert.equal(power.resolve({ ...sgra, completedDemonstration: 136 }, 0.5).seconds, 0);
assert.equal(remainingObservationSeconds(500, 136), 364);
assert.equal(remainingObservationSeconds(20, 136), 0);
const jitter = base();
jitter.profiles['screensaver-power'].travel.variationFraction = 0.2;
power.replace(JSON.stringify(jitter));
const variationContext = { ...legContext(inventory[149]), phase: 'cruise' };
assert.equal(power.resolve(variationContext).seconds, power.resolve(variationContext).seconds);
assert.notEqual(power.resolve(variationContext).seconds, power.resolve({ ...variationContext, cycle: 1 }).seconds);

const bad = [
  v => { v.selection.screensaver = 'game-example'; },
  v => { v.profiles.A.legacyTable = 'Q'; },
  v => { v.profiles['screensaver-power'].travel.boundsSeconds = [2700, 600]; },
  v => { v.profiles['screensaver-power'].travel.curve = 'quadratic'; },
  v => { v.profiles['screensaver-power'].travel.powerExponent = 0; },
  v => { v.ruleSets.expedition.directedLegOverrides['earth|iss'].kind = 'ordinary'; },
  v => { v.ruleSets.expedition.sequenceOverrides.sgra.revision = 9; },
  v => { v.ruleSets.expedition.destinationOverrides['never-a-stop'] = {}; },
  v => { v.ruleSets.expedition.categoryObservationSeconds['not-a-category'] = [300, 600]; },
  v => { v.ruleSets.expedition.directedLegOverrides['earth|sgra'] = { kind: 'ordinary', travelSeconds: 900, reason: 'x' }; },
  // Since SOAK-02 a coincident leg without its own rule takes coincidentDefaultSeconds; with no
  // default it still needs one.
  v => { delete v.ruleSets.expedition.directedLegOverrides['l-m1|l-crabpsr']; delete v.ruleSets.expedition.coincidentDefaultSeconds; },
  v => { v.ruleSets.expedition.directedLegOverrides['earth|iss'].reason = ' '; },
  v => { v.ruleSets.expedition.observationSeconds = [300, 3601]; },
  v => { v.profiles['screensaver-power'].travel.boundsSeconds = [600, 86401]; },
  v => { v.profiles['screensaver-power'].travel.referenceKm = [1e23, 1e7]; },
  v => { v.profiles['screensaver-power'].travel.surprise = 1; },
  v => { v.configSchemaVersion = 2; },
  v => { const finale = { ...changed.ruleSets.expedition.finaleOverrides['future-homecoming'],
    enabled: true, routeId: REACH_TIMING_ROUTE_ID, event: 'arrival',
    destinationId: 'sgra', recipeId: 'sagittarius-a' };
    Object.assign(v.ruleSets.expedition.finaleOverrides, { first: finale, second: finale }); },
];
{
  const fallback = base();
  assert.equal(fallback.ruleSets.expedition.coincidentDefaultSeconds, 12, 'coincident legs default to 12 s');
  delete fallback.ruleSets.expedition.directedLegOverrides['l-m1|l-crabpsr'];
  assert.doesNotThrow(() => new ReachExpeditionTiming('screensaver').replace(JSON.stringify(fallback)),
    'a coincident leg may rely on the default');
}
power.replace(JSON.stringify(changed));
for (const mutate of bad) {
  const invalid = base();
  mutate(invalid);
  assert.throws(() => power.replace(JSON.stringify(invalid)), /Invalid timing configuration/);
  assert.equal(power.revision, 'precedence-test');
}
for (const raw of [JSON.stringify(changed).replace('"variationFraction":0', '"variationFraction":1e999'),
  '{"revision":"duplicate",' + JSON.stringify(changed).slice(1)]) {
  assert.throws(() => power.replace(raw), /Invalid timing configuration/);
}
assert.equal(power.revision, 'precedence-test');
report.configuration = { curves: 3, sha256Vectors: 2, invalidUpdates: bad.length + 2 };

const modelArg = process.argv.slice(2).find(argument => !argument.startsWith('--'));
const model = modelArg ? read(modelArg) : null;
for (const profile of ['A', 'B', 'C', 'D', 'screensaver-log', 'screensaver-power']) {
  const resolver = new ReachExpeditionTiming('screensaver', profile);
  const phases = { cruise: [0, 0, 0], departure: [0, 0, 0], authored: [0, 0, 0], dwell: [0, 0, 0], flyby: [0, 0, 0] };
  const kind = new Map();
  const audit = profile.length === 1;
  for (const leg of inventory) {
    const context = legContext(leg);
    const origin = { ...context, pair: undefined, event: undefined, destinationId: leg.from };
    const stop = stops.get(leg.from);
    for (const [index, draw] of [0, 0.5, 1].entries()) {
      const cruise = resolver.resolve({ ...context, phase: 'cruise' }, draw);
      if (index === 1) kind.set(cruise.rule, (kind.get(cruise.rule) ?? 0) + 1);
      const dep = resolver.resolve({ ...origin, phase: 'departure' }, draw).seconds;
      let authored = 0, dwell = 0, flyby = 0;
      if (stop.holdKind === 'flyby') flyby = resolver.resolve({ ...origin, phase: 'flyby' }, draw).seconds;
      else {
        const recipe = timingRecipe(leg.from);
        if (recipe) authored = resolver.resolve({ ...origin, phase: 'demonstration' }, draw).seconds;
        if (audit) {
          const hold = resolver.resolve({ ...origin, phase: 'dwell' }, draw).seconds;
          dwell = resolver.resolve({ ...origin, phase: 'dwell', completedDemonstration: authored }, draw).seconds;
          assert.equal(hold, leg.profiles[profile].observation[index]);
        } else dwell = resolver.resolve({ ...origin, phase: 'dwell', completedDemonstration: authored }, draw).seconds;
      }
      if (audit) {
        assert.deepEqual([cruise.seconds, dep, authored + dwell, flyby],
          ['cruise', 'departure', 'observation', 'flyby'].map(name => leg.profiles[profile][name][index]));
      } else {
        if (model) assert.ok(Math.abs(cruise.seconds - model[profile].directedLegs[leg.leg - 1].seconds.cruise[index]) < 1e-9, context.pair);
        if (leg.frozenChordKm === 0) assert.match(cruise.rule, /^directed leg/);
        if (index === 1 && cruise.rule.startsWith('directed leg')) assert.ok(cruise.reason);
      }
      for (const [name, value] of Object.entries({ cruise: cruise.seconds, departure: dep, authored, dwell, flyby }))
        phases[name][index] += value;
    }
  }
  const total = [0, 1, 2].map(i => Object.values(phases).reduce((n, values) => n + values[i], 0));
  if (audit) assert.deepEqual(total, refinement.modeledRoundTripSeconds[profile]);
  else {
    assert.equal(kind.get('profile curve'), 478);
    assert.equal([...kind.keys()].filter(k => k.startsWith('directed leg')).length, 20);
  }
  report.profiles[profile] = { total, phases, directedLegs: inventory.length };
  if (!audit && model) report.model[profile] = {
    totals: model[profile].totalSeconds,
    dwellDifferenceSeconds: model[profile].phaseSeconds.dwell.map((expected, i) => expected - phases.dwell[i]),
  };
}

if (!process.argv.includes('--resolver-only')) {
  const { make, step, hasTarget, jumpIds, route: production, modules } = await directorFixture();
  const { pilot, solar, kernel, nav, journey, timing } = modules;
  const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
  const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
    await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
      new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
  const wall = Date.parse('2026-12-03T12:00:00Z');
  const control = world => pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall);
  const select = world => ({ ...control(world), id: timing.REACH_TIMING_ROUTE_ID });
  const timer = () => new timing.ReachExpeditionTiming('screensaver');
  const run = make(null, select, timer());
  const route = select(run.world);
  const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
  const receipt = read(resolve(host, 'development/audit03/pacing-receipt.json'));
  assert.equal(hash(route.stops.map(s => s.id)), receipt.outboundIdentitySha256);
  assert.equal(hash(jumpIds), receipt.jumpIdentitySha256);
  assert.equal(jumpIds[176], 'l-v14-herculesa');

  const tight = base();
  tight.revision = 'reduced-bounds';
  tight.profiles['screensaver-power'].travel.boundsSeconds = [600, 650];
  const tighter = timer();
  tighter.replace(JSON.stringify(tight));
  const exercised = new Set(), zero = [], bases = {}, restorations = {}, boundaries = {};
  const catalogue = read(resolve(web, 'src/reach/ReachTimingCatalogue.json'));
  for (const [id, encounter] of Object.entries(catalogue.authoredEncounters))
    assert.equal(timing.timingRecipe(id).seconds, modules.director.reachSpatialObservationSeconds(encounter), id);
  const arrivalGeometry = { checked: 0, pointAnchors: 0, maxOffAxisDeg: 0, minDistanceRadii: Infinity, maxDistanceRadii: 0 };
  function checkArrival(r, state, tag) {
    // The director owns the camera during directed phases, so read the checkpoint's target body.
    // Landmark and galaxy destinations are navigation points without a body; count them separately.
    const stop = route.stops.find(candidate => candidate.id === state.destinationId);
    let target = r.world.get(state.camera.targetId);
    if (!target) try { target = r.director.destination(stop); } catch { arrivalGeometry.pointAnchors++; return; }
    assert.ok(target, tag + ' arrival target ' + state.camera.targetId);
    const toTarget = target.position.clone().sub(r.camera.position);
    const distance = toTarget.length();
    assert.ok(Number.isFinite(distance) && distance > 0, tag + ' arrival distance');
    const forward = toTarget.clone().set(0, 0, -1).applyQuaternion(r.camera.quaternion);
    const offAxis = forward.angleTo(toTarget) * 180 / Math.PI;
    // 2560x1440 at 50 degrees vertical has a 41.6 degree half-diagonal. Require the subject in view.
    assert.ok(offAxis < 41.6, tag + ' subject outside the arrival view: ' + offAxis.toFixed(2));
    arrivalGeometry.checked++;
    arrivalGeometry.maxOffAxisDeg = Math.max(arrivalGeometry.maxOffAxisDeg, offAxis);
    if (target.radius > 0) {
      const radii = distance / target.radius;
      arrivalGeometry.minDistanceRadii = Math.min(arrivalGeometry.minDistanceRadii, radii);
      arrivalGeometry.maxDistanceRadii = Math.max(arrivalGeometry.maxDistanceRadii, radii);
    }
  }
  function checkBoundary(source, saved, tag) {
    const atEnd = structuredClone(saved);
    atEnd.phase.elapsed = atEnd.phase.duration;
    const flight = atEnd.camera.flight;
    if (flight && flight.duration === atEnd.phase.duration) flight.elapsed = flight.duration;
    const parsed = parse(atEnd, route, source);
    assert.ok(parsed, tag + ' boundary parses');
    const restored = make(parsed, select, tighter);
    assert.deepEqual(capture(restored).phase, atEnd.phase, tag + ' boundary clock');
    step(restored, 1e-3);
    const after = capture(restored);
    assert.ok(after.phase.kind !== saved.phase.kind || after.destinationId !== saved.destinationId
      || after.phase.shot !== saved.phase.shot, tag + ' boundary completes');
    assert.ok(after.phase.elapsed <= 1e-3 + 1e-9, tag + ' boundary completes once');
    assert.deepEqual(after.odometer.completedKm, saved.odometer.completedKm, tag + ' boundary mileage');
    boundaries[saved.phase.kind] = (boundaries[saved.phase.kind] ?? 0) + 1;
  }
  const parse = (state, alternate = route, source = run) =>
    journey.parseReachJourney(JSON.stringify(state), alternate, hasTarget(source));
  const capture = r => JSON.parse(JSON.stringify(r.director.capture()));
  const compare = (a, b, tag) => {
    assert.ok(a.camera.position.distanceTo(b.camera.position) <= Math.max(1, a.camera.position.length() * 1e-14), tag + ' position');
    assert.ok(a.camera.quaternion.angleTo(b.camera.quaternion) < 1e-6, tag + ' orientation');
    assert.deepEqual(capture(a).odometer, capture(b).odometer);
  };

  function boundary(r) {
    const start = capture(r);
    for (let steps = 0; steps < 3100; ++steps) {
      const state = capture(r);
      step(r, Math.min(30, state.phase.duration - state.phase.elapsed));
      const next = capture(r);
      if (next.phase.kind !== start.phase.kind || next.phase.shot !== start.phase.shot) return next;
    }
    throw new Error('No phase boundary at ' + JSON.stringify(start.phase));
  }

  function checkRestore(tag, altered, source = run) {
    const before = capture(source);
    const raw = altered ?? before;
    const parsed = parse(raw, route, source);
    assert.ok(parsed, tag + ' parses');
    assert.deepEqual(parsed.phase, raw.phase, tag);
    const restored = make(parsed, select, tighter);
    assert.deepEqual(capture(restored).phase, raw.phase, tag + ' exact clock');
    assert.equal(capture(restored).timing?.seed, raw.timing?.seed);
    assert.equal(capture(restored).timing?.configRevision, raw.timing?.configRevision);
    if (!altered) compare(source, restored, tag + ' restore');
    return restored;
  }

  assert.equal(capture(run).phase.kind, 'dwell');
  assert.ok(parse(capture(run)));
  assert.equal(parse(capture(run), production), null);
  assert.equal(parse(capture(run), control(run.world)), null);
  assert.notEqual(nav.reachDevelopmentJourneyKey(route), nav.reachDevelopmentJourneyKey({ ...route, id: timing.REACH_GAME_TIMING_ROUTE_ID }));
  assert.equal(parse(capture(run), { ...route, id: timing.REACH_GAME_TIMING_ROUTE_ID }), null);
  let arrivals = 0;
  let lastCruise = false;
  for (let i = 0; !run.director.roundTrips && i < 2150; i++) {
    const state = capture(run);
    const { phase, odometer } = state;
    const leg = inventory[arrivals];
    const cruise = phase.kind === 'cruise';
    if (cruise && !lastCruise) {
      assert.deepEqual([odometer.leg.fromId, odometer.leg.toId, state.direction], [leg.from, leg.to, leg.direction]);
      const { distanceKm, snapshot } = odometer.leg;
      assert.equal(snapshot.basis, leg.scientificBasis, leg.leg);
      bases[snapshot.basis] = (bases[snapshot.basis] ?? 0) + 1;
      assert.equal(distanceKm === 0, leg.frozenChordKm === 0, leg.leg);
      if (!distanceKm) zero.push(leg.leg);
      assert.equal(phase.duration, timer().resolve({ ...legContext(leg), phase: 'cruise', scientificKm: distanceKm }, 0.5).seconds);
      if (leg.leg === 1) {
        const testClock = (schema, duration, elapsed) => {
          const raw = structuredClone(state);
          raw.schema = schema;
          if (schema === 1) delete raw.timing;
          Object.assign(raw.phase, { duration, elapsed });
          Object.assign(raw.camera.flight, { duration, elapsed });
          return raw;
        };
        checkRestore('legacy 1000', testClock(1, 1000, 500));
        assert.equal(parse(testClock(1, 1001, 500)), null);
        checkRestore('new 1001', testClock(2, 1001, 500));
        checkRestore('new 2700 after bound reduction', testClock(2, 2700, 500));
        assert.equal(parse(testClock(2, 86401, 0)), null);
        const exact = checkRestore('exact phase boundary', testClock(2, 2700, 2700));
        const next = boundary(exact);
        assert.equal(next.destinationId, 'iss');
        assert.equal(next.odometer.completedKm, odometer.leg.distanceKm);
        assert.equal(next.odometer.leg, null);
        assert.equal(boundary(exact).odometer.completedKm, next.odometer.completedKm);
      }
    } else if (!cruise && lastCruise) {
      arrivals++;
      assert.equal(state.destinationId, leg.to);
      checkArrival(run, state, leg.from + '|' + leg.to);
      if (state.destinationId === 'l-v14-herculesa') {
        assert.equal(state.direction, 'inbound');
        assert.equal(phase.duration, 45);
      }
    }
    lastCruise = cruise;
    const tag = [phase.kind, state.destinationId, phase.shot, state.direction].join('|');
    if (!exercised.has(tag)) {
      exercised.add(tag);
      const dt = phase.duration / 2;
      const checkMidpoint = phase.kind === 'binary' || phase.kind === 'demonstration'
        || ['earth', 'iss', 'phobos', 'galaxy:g0', 'l-v14-herculesa'].includes(state.destinationId);
      if (checkMidpoint) {
        for (let remaining = dt; remaining > 0;) {
          const size = Math.min(30, remaining);
          step(run, size);
          remaining -= size;
        }
        const saved = capture(run);
        restorations[phase.kind] = (restorations[phase.kind] ?? 0) + 1;
        const restored = checkRestore(tag);
        if (['departure', 'demonstration', 'dwell', 'flyby'].includes(phase.kind)) checkBoundary(run, saved, tag);
        if (saved.timing?.recipe) {
          const unknown = structuredClone(saved);
          unknown.timing.recipe.revision = 999; // unregistered (Stage 03 registers revision 2 for three pilots)
          assert.equal(parse(unknown), null, tag + ' recipe revision rejected');
          unknown.timing.recipe.recipeId = 'unknown';
          assert.equal(parse(unknown), null, tag + ' recipe ID rejected');
          const store = { raw: JSON.stringify(unknown), read() { return this.raw; }, write(json) { this.raw = json; } };
          const inspected = journey.inspectReachJourneyStore(store, route, hasTarget(run));
          assert.deepEqual([inspected.state, inspected.canWrite], [null, false], tag + ' rejected checkpoint preserved');
          if (['alpha-centauri-ab', 'sgra'].includes(saved.destinationId)) {
            const legacy = structuredClone(saved);
            legacy.schema = 1;
            delete legacy.timing;
            if (legacy.phase.kind === 'demonstration') legacy.phase.kind = 'observe';
            checkRestore(tag + ' legacy recipe', legacy);
          }
        }
        if (phase.kind === 'cruise') {
          const live = make(parse(saved), select, timer());
          const a = boundary(live);
          let b = boundary(restored);
          compare(live, restored, tag + ' arrival');
          assert.equal(a.destinationId, b.destinationId);
          assert.equal(b.odometer.leg, null);
          b = boundary(restored);
          if (b.phase.kind === 'departure') {
            b = boundary(restored);
            if (b.phase.duration > 60) assert.ok(b.phase.duration <= 650, tag + ' next cruise uses new bounds');
          }
        }
      }
    }
    boundary(run);
  }
  // The final arrival increments the round-trip counter inside the boundary step.
  const final = capture(run);
  assert.equal(final.destinationId, 'earth');
  assert.equal(final.direction, 'outbound');
  assert.equal(final.odometer.roundTrips, 1);
  assert.equal(arrivals, 497);
  assert.ok(Math.abs(final.odometer.completedKm / 2.838910461285725e24 - 1) < 0.001);
  assert.deepEqual(zero, receipt.zeroDirectedLegs);
  assert.equal(journey.saveReachJourney({ write() { throw new Error('unreachable'); } },
    { ...final, itinerary: { id: control(run.world).id, version: final.itinerary.version } }), false, 'timing envelope refused outside timing routes');
  const controlStore = { raw: JSON.stringify(final), read() { return this.raw; }, write(json) { this.raw = json; } };
  assert.deepEqual(Object.values(journey.inspectReachJourneyStore(controlStore, control(run.world), hasTarget(run))),
    [null, false], 'control D-H reader protects a timing checkpoint');
  report.replay = { arrivals: arrivals + 1, zero, bases, mileage: final.odometer.completedKm, restorations,
    boundaries, arrivalGeometry };

  // Synthetic endpoint approvals: exercise post-demonstration dwell infrastructure only.
  const approvals = timing.REACH_TIMING_APPROVED_ENDPOINTS;
  assert.equal(approvals.size, 0);
  const fixtureIds = { 'comet-67p': 'comet-67p@1', 'alpha-centauri-ab': 'alpha-binary@1', sgra: 'sagittarius-a@1' };
  for (const id of Object.values(fixtureIds)) approvals.add(id);
  const dwellFixtures = {};
  try {
    const fixtureRun = make(null, select, timer());
    for (let i = 0; Object.keys(dwellFixtures).length < 3 && i < 1500; i++) {
      const state = boundary(fixtureRun);
      const { phase } = state;
      if (phase.kind !== 'dwell' || !phase.completedDemonstration) continue;
      const id = state.destinationId;
      const recipe = timing.timingRecipe(id);
      assert.ok(fixtureIds[id], id + ' dwell only with fixture approval');
      assert.equal(phase.completedDemonstration, recipe.seconds, id + ' demonstration charged once at recipe duration');
      assert.deepEqual(state.timing.recipe, { recipeId: recipe.recipeId, revision: recipe.revision });
      const resolved = fixtureRun.director.resolvedTiming;
      const budget = timer().resolve({ ...resolved, completedDemonstration: 0 }).seconds;
      assert.ok(Math.abs(phase.duration - (budget - recipe.seconds)) < 1e-9, id + ' remaining dwell');
      assert.equal(state.camera.autoOrbit, 0, id + ' holds composition');
      const parsed = parse(state, route, fixtureRun);
      assert.ok(parsed, id + ' dwell checkpoint parses');
      const drift = structuredClone(state);
      drift.phase.completedDemonstration += 1;
      assert.equal(parse(drift, route, fixtureRun), null, id + ' completed demonstration must match the recipe');
      step(fixtureRun, Math.min(30, phase.duration / 2));
      const mid = capture(fixtureRun);
      checkRestore(id + ' mid dwell', undefined, fixtureRun);
      checkBoundary(fixtureRun, mid, id + ' dwell');
      dwellFixtures[id] = { recipe: recipe.recipeId, demonstration: recipe.seconds, budget, dwell: phase.duration };
    }
  } finally {
    for (const id of Object.values(fixtureIds)) approvals.delete(id);
  }
  assert.deepEqual(Object.keys(dwellFixtures).sort(), Object.keys(fixtureIds).sort());
  report.syntheticEndpointFixtures = dwellFixtures;
}
console.log(JSON.stringify(report, null, 2));
