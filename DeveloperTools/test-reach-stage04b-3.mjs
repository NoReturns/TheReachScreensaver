// Dated or periodic recipes on the real D-H director. Synthetic approvals stay in process.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { directorFixture, host, read, web } from './reach-timing-fixture.mjs';

const batch = process.argv[3] ?? '04b-3';
assert.ok(['04b-3', '04b-4'].includes(batch));
const periodic = batch === '04b-4';
const out = resolve(process.argv[2] ?? resolve(host, 'artifacts/v17-remediation04-stage' + batch, 'timing.json'));
const { make, step, hasTarget, modules } = await directorFixture();
const { pilot, kernel, solar, recipes, timing, journey, panorama, infoCard, transient04B3, radioSupernova,
  fireworks, lensAstronomy, subjectMotionResolver, periodic04B4 } = modules;
const ids = periodic ? ['l-v16-double-pulsar', 'l-v14-vfts352', 'l-v13-smcx1', 'm33x7', 'l-v13-ngc4550']
  : ['l-v838-echo', 'l-sn1987a', 'l-v13-sn1993j', 'l-v12-ngc6946', 'l-v14-refsdal', 'l-v16-at2019qiz'];
const definitions = periodic ? periodic04B4.PERIODIC_OBSERVATIONS : transient04B3.TRANSIENT_OBSERVATIONS;
assert.deepEqual(Object.keys(definitions), ids);
const channel = 'candidate-' + batch;
const previous = periodic ? 'candidate-04b-3' : 'candidate-04b-2';
const approvals = timing.REACH_TIMING_APPROVED_ENDPOINTS;
assert.equal(approvals.size, 0);
const catalogue = read(resolve(web, 'src/reach/ReachTimingCatalogue.json'));
for (const id of Object.keys(catalogue.destinations)) {
  const expected = ids.includes(id) ? 2 : recipes.selectRecipe(id, previous)?.revision;
  assert.equal(recipes.selectRecipe(id, channel)?.revision, expected, id + ' cumulative selection');
}

const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
    new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const select = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => Date.parse('2026-12-11T12:00:00Z')),
  id: timing.REACH_TIMING_ROUTE_ID });
const defaults = read(resolve(web, 'src/reach/ReachTimingDefaults.json'));
const snap = run => JSON.parse(JSON.stringify(run.director.capture()));
const phase = run => snap(run).phase;
const opacity = run => infoCard.reachInfoOpacity(run.director.observation);
const subject = run => run.director.encounterSubject;
const card = (motion, progress) => periodic ? motion.card : motion.card(progress);
const advance = (run, seconds) => {
  for (let left = seconds; left > 1e-9;) {
    const now = phase(run);
    const dt = Math.min(left, 30, Math.max(.001, now.duration - now.elapsed));
    step(run, dt);
    left -= dt;
  }
};
function to(run, kind) {
  for (let i = 0; i < 10; i++) {
    const now = phase(run);
    if (now.kind === kind) return;
    step(run, Math.max(.001, now.duration - now.elapsed));
  }
  assert.fail('Could not reach ' + kind);
}
function pose(run) {
  return { position: run.camera.position.clone(), orientation: run.camera.quaternion.clone() };
}
function near(a, b, label) {
  const relative = a.position.distanceTo(b.position) / Math.max(1, a.position.length());
  const angle = a.orientation.angleTo(b.orientation);
  assert.ok(relative < 1e-6 && angle < 1e-5, label + ': ' + relative + ', ' + angle);
}
function restore(run, timer) {
  const parsed = journey.parseReachJourney(JSON.stringify(snap(run)), select(run.world), hasTarget(run));
  assert.ok(parsed, 'checkpoint parses');
  return make(parsed, select, timer);
}

const report = { visits: {}, ...(periodic ? { cycles: {} } : { chronology: {} }) };
const max = timing.REACH_TIMING_LIMITS.dwell;
assert.equal(max, 3600);
for (const id of ids) {
  const historical = recipes.selectRecipe(id);
  const candidate = recipes.selectRecipe(id, channel);
  const motion = subjectMotionResolver.subjectMotion(candidate.observation.motion);
  assert.equal(historical.revision, 1);
  assert.equal(recipes.selectRecipe(id, previous).revision, 1);
  assert.equal(candidate.revision, 2);
  assert.equal(motion, definitions[id]);
  if (!periodic) assert.equal(motion.historicalEndpoint, true);
  assert.ok(Object.isFrozen(motion));
  const key = recipes.recipeKey(candidate);
  const demo = candidate.demonstrationSeconds;
  assert.equal(demo, historical.demonstrationSeconds);
  const rows = report.visits[id] = [];
  if (periodic) {
    const value = seconds => periodic04B4.periodicProgress(motion, seconds);
    const arc = motion.radiansPerDemo;
    const cycle = arc === undefined ? null : demo * 2 * Math.PI / arc;
    if (cycle !== null) {
      const azimuth = seconds => value(seconds) * arc;
      for (const t of [0, .01, cycle / 4, cycle / 2, cycle - .01, 3456]) {
        assert.ok(Math.abs(Math.sin(azimuth(t)) - Math.sin(azimuth(t + cycle))) < 1e-10);
        assert.ok(Math.abs(Math.cos(azimuth(t)) - Math.cos(azimuth(t + cycle))) < 1e-10);
      }
      assert.ok(Math.abs(Math.sin(azimuth(0)) - Math.sin(arc)) < 1e-12);
      assert.ok(Math.abs(Math.cos(azimuth(0)) - Math.cos(arc)) < 1e-12);
      assert.ok(Math.abs(Math.sin(azimuth(cycle / 4)) - Math.cos(arc)) < 1e-12);
    } else {
      assert.equal(value(0), 1);
      assert.equal(value(demo), 2);
      assert.equal(value(3560), 90);
    }
    report.cycles[id] = { playbackSeconds: cycle, demonstrationSeconds: demo, radiansPerDemo: arc ?? null };
  }
  approvals.add(key);
  try {
    for (const direction of ['outbound', 'inbound']) for (const budget of [demo, 60, 360, 600, 1800, max]) {
      const dwell = budget - demo;
      const fixture = structuredClone(defaults);
      fixture.revision = 'stage' + batch + '-' + budget;
      for (const set of Object.values(fixture.ruleSets))
        (set.destinationOverrides ??= {})[id] = { observationSeconds: [budget, budget] };
      const timer = (ch = channel) => {
        const t = new timing.ReachExpeditionTiming('screensaver', undefined, ch);
        t.replace(JSON.stringify(fixture));
        return t;
      };
      const r = make(null, select, timer());
      r.director.startAstronomicalApproach(id, direction);
      assert.equal(snap(r).timing.recipe.revision, 2);
      to(r, 'cruise');
      assert.equal(snap(r).timing.recipe.revision, 2);
      const incoming = restore(r, timer(previous));
      for (const visit of [r, incoming]) to(visit, 'demonstration');
      assert.equal(snap(incoming).timing.recipe.revision, 2);
      near(pose(r), pose(incoming), key + ' incoming restore');
      const h = make(null, select, timer('accepted'));
      h.director.startAstronomicalApproach(id, direction);
      to(h, 'demonstration');
      for (const visit of [r, h]) advance(visit, demo / 2);
      near(pose(r), pose(h), key + ' historical demonstration');
      assert.ok(Math.abs(r.director.encounterProgress - h.director.encounterProgress) < 1e-9);
      assert.equal(subject(r), null);
      assert.deepEqual(r.director.encounterMotionCard, card(motion, r.director.encounterProgress));
      assert.equal(h.director.encounterMotionCard, null);
      advance(r, demo / 2 - .0001);
      const before = pose(r);
      assert.ok(dwell ? opacity(r) === 1 : opacity(r) < .001);
      advance(r, .0002);
      if (dwell) {
        const first = phase(r);
        assert.equal(first.kind, 'dwell');
        assert.equal(first.duration, dwell);
        near(before, pose(r), key + ' dwell entry');
        assert.equal(r.director.encounterProgress, 1);
        assert.equal(opacity(r), 1);
        assert.deepEqual(r.director.encounterMotionCard, card(motion, 1));
        advance(r, dwell / 2 - first.elapsed);
        const mid = restore(r, timer('accepted'));
        assert.equal(snap(mid).timing.recipe.revision, 2);
        assert.deepEqual(subject(mid), subject(r));
        assert.deepEqual(mid.director.encounterMotionCard, card(motion, 1));
        near(pose(r), pose(mid), key + ' mid-dwell restore');
        for (const visit of [r, mid]) advance(visit, dwell - phase(visit).elapsed - .1);
        near(pose(r), pose(mid), key + ' late-dwell restore');
        assert.equal(r.director.encounterProgress, 1);
        assert.ok(opacity(r) < .06);
        advance(r, .09);
        const last = pose(r);
        advance(r, .0101);
        near(last, pose(r), key + ' departure join');
      }
      assert.equal(phase(r).kind, 'departure');
      assert.equal(r.director.encounterProgress, 1);
      assert.equal(opacity(r), 0);
      assert.deepEqual(phase(r).encounterMotion, { revision: 2, seconds: dwell });
      advance(r, .25);
      const outbound = restore(r, timer(previous));
      assert.deepEqual(subject(outbound), subject(r));
      assert.equal(outbound.director.encounterProgress, 1);
      near(pose(r), pose(outbound), key + ' outgoing restore');
      const state = subject(r);
      const frame = { sequence: 1, jd: 2461000, rate: 1, paused: false, starId: 'c0',
        position: [0, 0, 0], orientation: [0, 0, 0, 1], referenceId: 'sun', targetId: 'x', destinationId: 'x',
        phase: 'DEPART', secondsLeft: 1, compositionShiftX: 0, encounterProgress: 1,
        encounterMotion: state.motion, encounterSeconds: state.seconds };
      assert.ok(panorama.validFrame(frame));
      const row = { direction, budget, demo, dwell, endpoint: r.director.encounterProgress, departureMotion: state.motion };
      if (periodic) {
        assert.ok(Math.abs(state.seconds - dwell - .25) < .001);
        for (const seconds of [undefined, -1, Infinity, 1e6 + 1])
          assert.equal(panorama.validFrame({ ...frame, encounterSeconds: seconds }), false);
        const invalid = snap(r);
        invalid.phase.encounterMotion.seconds = -1;
        assert.equal(journey.parseReachJourney(JSON.stringify(invalid), select(r.world), hasTarget(r)), null);
        const progress = seconds => periodic04B4.periodicProgress(motion, seconds);
        assert.equal(progress(state.seconds), progress(subject(outbound).seconds));
        Object.assign(row, { endpointPhase: progress(dwell), departurePhase: progress(state.seconds) });
      }
      rows.push(row);
    }
  } finally { approvals.delete(key); }
}
assert.equal(approvals.size, 0);

if (!periodic) {
  const epochs = radioSupernova.SN1993J_EPOCHS;
  assert.deepEqual(epochs.map(epoch => epoch.year), ['1993', '1995', '1998', '2001']);
  assert.deepEqual(epochs.map(epoch => +(epoch.radius * 4.94).toFixed(2)), [.67, 2.11, 3.74, 4.94]);
  assert.deepEqual(epochs.map(epoch => transient04B3.TRANSIENT_OBSERVATIONS['l-v13-sn1993j'].card(epoch.start)[1]),
    ['1993 (8.4 GHz)', '1995 (8.4 GHz)', '1998 (8.4 GHz)', '2001 (5 GHz)']);
  report.chronology.sn1993j = epochs;
  assert.deepEqual(fireworks.FIREWORKS_EVENTS.map(event => fireworks.fireworksCue((event.start + 2) / 50).name),
    ['SN 1980K', 'SN 2002hh', 'SN 2004et', 'SN 2017eaw']);
  assert.equal(fireworks.fireworksCue(1), null);
  report.chronology.ngc6946 = fireworks.FIREWORKS_EVENTS.map(event => ({ ...event, placement: fireworks.fireworksPosition(event) }));

  // Read the actual existing shader's cue starts to test its authored order and compressed gaps.
  const view = readFileSync(resolve(web, 'src/reach/ReachStage1View.ts'), 'utf8');
  const refsdal = view.match(/if \(effect == 34 && channel >= 0\.0\) \{([\s\S]*?)\n  \}/)[1];
  const [, sx, s4, s3, s2, s1] = refsdal.match(/float start = channel >= 3\.5 \? ([.\d]+) : channel >= 2\.5 \? ([.\d]+)\s+: channel >= 1\.5 \? ([.\d]+) : channel >= 0\.5 \? ([.\d]+) : ([.\d]+);/).map(Number);
  assert.ok(s1 < s3 && s3 < s2 && s2 < s4 && s4 + .36 < sx);
  assert.ok(sx + .095 < 1 && sx + .36 > 1);
  const lens = lensAstronomy.REACH_LENS_ASTRONOMY.find(row => row.destinationId === 'l-v14-refsdal');
  assert.equal(lens.navigationPlane, 'lens');
  assert.equal(lens.lens.observation.redshift, .544);
  assert.equal(lens.source.observation.redshift, 1.4888);
  report.chronology.refsdal = { cueStart: { s1, s2, s3, s4, sx }, lens: lens.lens.observation.redshift,
    source: lens.source.observation.redshift, endpoint: 'SX declining; earlier images faded' };
}

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(report, null, 2) + '\n');
console.log(periodic ? 'PASS 60 periodic visits, cycles, restoration, cards and malformed states'
  : 'PASS 72 chronological visits, restoration, cards, panorama and finite endpoint checks');
