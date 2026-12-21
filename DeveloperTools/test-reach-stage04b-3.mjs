// Dated or periodic recipes on the real D-H director. Synthetic approvals stay in process.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { directorFixture, host, read, web } from './reach-timing-fixture.mjs';

const batch = process.argv[3] ?? '04b-3';
assert.ok(['04b-3', '04b-4', '04b-5', '04c-1', '04c-2', '04c-3', '04c-4', '04c-5', '04c-6', '04c-7', '04c-8', '04c-9', '04c-10', '04c-11', '04c-12', '04c-13', '04c-14', '04c-15', '04c-16', '04c-17', '04c-18', '04c-19', '04c-20', '04c-21', '04c-22', '04c-23', '04c-24'].includes(batch));
const periodic = batch === '04b-4';
const specialized = batch === '04b-5';
const secondCameraBatch = batch === '04c-2';
const thirdCameraBatch = batch === '04c-3';
const fourthCameraBatch = batch === '04c-4';
const landmarkBatch = batch === '04c-5';
const v13LandmarkBatch = batch === '04c-6';
const scaleBatch = batch === '04c-24';
const fieldBatch = batch === '04c-23';
const oneSided = batch === '04c-22';
const sharedShots = batch === '04c-21' || oneSided || fieldBatch || scaleBatch;
const v13Stage4Batch = batch === '04c-20';
const v15Batch = batch === '04c-19';
const fineBatch = batch === '04c-18';
const legacyBatch = batch === '04c-17';
const stage3Batch = batch === '04c-16';
const galaxyBatch = batch === '04c-15';
const observingBatch = batch === '04c-14';
const lensBatch = batch === '04c-13';
const radioBatch = batch === '04c-12';
const gasBatch = batch === '04c-11';
const morphologyBatch = batch === '04c-10';
const spectralBatch = batch === '04c-9';
const bandBatch = batch === '04c-8' || spectralBatch || morphologyBatch || gasBatch || radioBatch || lensBatch || observingBatch || galaxyBatch || stage3Batch || legacyBatch || sharedShots || v13Stage4Batch || v15Batch || fineBatch;
const surveyBatch = batch === '04c-7';
const cameraLed = batch.startsWith('04c-');
const validateEndpointTransport = specialized || cameraLed;
const out = resolve(process.argv[2] ?? resolve(host, 'artifacts/v17-remediation04-stage' + batch, 'timing.json'));
const { make, step, hasTarget, modules } = await directorFixture();
const { pilot, kernel, solar, recipes, timing, journey, panorama, infoCard, transient04B3, radioSupernova,
  fireworks, lensAstronomy, subjectMotionResolver, periodic04B4, specialized04B5, opticalTransients, camera04C1, camera04C2, camera04C3, camera04C4, camera04C5, camera04C6, camera04C7, camera04C8, camera04C9, camera04C10, camera04C11, camera04C12, camera04C13, camera04C14, camera04C15, camera04C16, camera04C17, camera04C18, camera04C19, camera04C20, camera04C21, camera04C22, camera04C23, camera04C24, v17Bands } = modules;
const ids = periodic ? ['l-v16-double-pulsar', 'l-v14-vfts352', 'l-v13-smcx1', 'm33x7', 'l-v13-ngc4550']
  : secondCameraBatch ? ['l-v16-penguin-egg', 'l-v16-snr0509', 'l-v16-r-aquarii', 'l-v16-magellanic-stream',
    'l-v16-spaghetti', 'l-v16-fleming1', 'l-v16-sn1006', 'l-v16-ngc4622', 'l-v16-virgo-bridge', 'l-v16-ck-vul']
  : scaleBatch ? ['l-v16-dragon-arc', 'l-v16-zigzag', 'l-v16-3c236', 'l-v16-3c279']
  : fieldBatch ? ['l-v12-m31nova', 'l-v13-sn1885a', 'l-v12-ngc404', 'galaxy:g0']
  : oneSided ? ['l-v17-pds70', 'l-v17-slug', 'l-v17-j1531']
  : sharedShots ? ['l-v14-quipu', 'l-v14-bullet', 'l-v14-df2', 'l-v14-j0313', 'l-v15-cloud9']
  : v13Stage4Batch ? ['l-v13-boomerang', 'l-v13-circinusmasers', 'l-v13-frb20200120e']
  : v15Batch ? ['l-v15-holmberg2x1', 'l-v15-at2022cmc', 'l-v15-at2018cow']
  : fineBatch ? ['l-v17-llpegasi', 'l-v17-pa30']
  : legacyBatch ? ['l-sgr-stream', 'l-markarian-chain', 'galaxy:g20', 'l-ngc4650a']
  : stage3Batch ? ['halley', 'star:l3', 'l-ngc602']
  : galaxyBatch ? ['galaxy:g17', 'galaxy:g25', 'galaxy:g51', 'galaxy:g54', 'l-tadpole', 'l-hoag']
  : observingBatch ? ['l-v17-barnard68', 'l-v17-radioarc']
  : lensBatch ? ['l-v14-einsteincross', 'l-v14-sunburst']
  : radioBatch ? ['l-v14-abell3376', 'l-v14-herculesa', 'l-v14-3c273']
  : gasBatch ? ['l-v14-ngc1275', 'l-v14-hannysvoorwerp', 'l-v14-abell1367']
  : morphologyBatch ? ['l-v14-ugc3697', 'l-v14-ngc5291', 'l-v14-ngc6240']
  : spectralBatch ? ['l-v13-e0102', 'l-v13-fermi', 'l-v13-ngc4631']
  : bandBatch ? ['l-v12-ngc4625', 'l-v12-ic342', 'l-v12-ngc5253', 'l-v12-ngc4532']
  : surveyBatch ? ['l-v14-bootes', 'l-v14-sloan']
  : v13LandmarkBatch ? ['l-v13-snr0540', 'l-v13-hh1177', 'l-v13-fornax5', 'l-v13-ngc185',
    'l-v13-s26', 'l-v13-ngc247', 'l-v13-ngc4522', 'l-v13-m49', 'l-v13-mrk71']
  : landmarkBatch ? ['l-v12-n44', 'l-v12-m77', 'l-v12-wlm', 'l-v12-m60ucd1',
    'l-v12-n49', 'l-v12-ngc6822', 'l-v12-ngc5474', 'l-v12-ngc4449']
  : fourthCameraBatch ? ['l-v15-ngc3079', 'l-v15-pictora', 'l-v15-leda074886', 'l-v15-rbh1',
    'l-v15-ngc4214', 'l-v15-ngc1569', 'l-v15-infinity']
  : thirdCameraBatch ? ['l-v15-ngc3314', 'l-v15-ngc4651', 'l-v15-ngc55', 'l-v15-am0644',
    'l-v15-arp194', 'l-v15-jo206', 'l-v15-ic3418', 'l-v15-ngc4490', 'l-v15-ngc4676']
  : cameraLed ? ['l-v16-guitar-nebula', 'l-v16-red-rectangle', 'l-v16-mira', 'l-v16-taffy', 'l-v16-3c321']
  : specialized ? ['l-v14-at2022tsd', 'l-v14-gw170817', 'l-v15-n6946bh1', 'l-v15-orc1']
  : ['l-v838-echo', 'l-sn1987a', 'l-v13-sn1993j', 'l-v12-ngc6946', 'l-v14-refsdal', 'l-v16-at2019qiz'];
const definitions = periodic ? periodic04B4.PERIODIC_OBSERVATIONS
  : specialized ? specialized04B5.SPECIALIZED_OBSERVATIONS
  : secondCameraBatch ? camera04C2.CAMERA_OBSERVATIONS_04C2
  : scaleBatch ? camera04C24.CAMERA_OBSERVATIONS_04C24
  : fieldBatch ? camera04C23.CAMERA_OBSERVATIONS_04C23
  : oneSided ? camera04C22.CAMERA_OBSERVATIONS_04C22
  : sharedShots ? camera04C21.CAMERA_OBSERVATIONS_04C21
  : v13Stage4Batch ? camera04C20.CAMERA_OBSERVATIONS_04C20
  : v15Batch ? camera04C19.CAMERA_OBSERVATIONS_04C19
  : fineBatch ? camera04C18.CAMERA_OBSERVATIONS_04C18
  : legacyBatch ? camera04C17.CAMERA_OBSERVATIONS_04C17
  : stage3Batch ? camera04C16.CAMERA_OBSERVATIONS_04C16
  : galaxyBatch ? camera04C15.CAMERA_OBSERVATIONS_04C15
  : observingBatch ? camera04C14.CAMERA_OBSERVATIONS_04C14
  : lensBatch ? camera04C13.CAMERA_OBSERVATIONS_04C13
  : radioBatch ? camera04C12.CAMERA_OBSERVATIONS_04C12
  : gasBatch ? camera04C11.CAMERA_OBSERVATIONS_04C11
  : morphologyBatch ? camera04C10.CAMERA_OBSERVATIONS_04C10
  : spectralBatch ? camera04C9.CAMERA_OBSERVATIONS_04C9
  : bandBatch ? camera04C8.CAMERA_OBSERVATIONS_04C8
  : surveyBatch ? camera04C7.CAMERA_OBSERVATIONS_04C7
  : v13LandmarkBatch ? camera04C6.CAMERA_OBSERVATIONS_04C6
  : landmarkBatch ? camera04C5.CAMERA_OBSERVATIONS_04C5
  : fourthCameraBatch ? camera04C4.CAMERA_OBSERVATIONS_04C4
  : thirdCameraBatch ? camera04C3.CAMERA_OBSERVATIONS_04C3
  : cameraLed ? camera04C1.CAMERA_OBSERVATIONS_04C1 : transient04B3.TRANSIENT_OBSERVATIONS;
assert.deepEqual(Object.keys(definitions), ids);
const channel = 'candidate-' + batch;
const previous = scaleBatch ? 'candidate-04c-23' : fieldBatch ? 'candidate-04c-22' : oneSided ? 'candidate-04c-21' : sharedShots ? 'candidate-04c-20' : v13Stage4Batch ? 'candidate-04c-19' : v15Batch ? 'candidate-04c-18' : fineBatch ? 'candidate-04c-17' : legacyBatch ? 'candidate-04c-16' : stage3Batch ? 'candidate-04c-15' : galaxyBatch ? 'candidate-04c-14' : observingBatch ? 'candidate-04c-13' : lensBatch ? 'candidate-04c-12' : radioBatch ? 'candidate-04c-11' : gasBatch ? 'candidate-04c-10' : morphologyBatch ? 'candidate-04c-9' : spectralBatch ? 'candidate-04c-8' : bandBatch ? 'candidate-04c-7' : surveyBatch ? 'candidate-04c-6' : v13LandmarkBatch ? 'candidate-04c-5' : landmarkBatch ? 'candidate-04c-4' : fourthCameraBatch ? 'candidate-04c-3' : thirdCameraBatch ? 'candidate-04c-2' : secondCameraBatch ? 'candidate-04c-1'
  : cameraLed ? 'candidate-04b-5' : specialized ? 'candidate-04b-4' : periodic ? 'candidate-04b-3' : 'candidate-04b-2';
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
  id: modules.nav.REACH_LOCAL_ROUTE_ID }); // the only route that holds accepted endpoints since V17.1 Local RC1 (65128e6)
const defaults = read(resolve(web, 'src/reach/ReachTimingDefaults.json'));
const snap = run => JSON.parse(JSON.stringify(run.director.capture()));
const phase = run => snap(run).phase;
const opacity = run => infoCard.reachInfoOpacity(run.director.observation);
const subject = run => run.director.encounterSubject;
const card = (motion, progress) => typeof motion.card === 'function' ? motion.card(progress) : motion.card;
const advance = (run, seconds) => {
  for (let left = seconds; left > 1e-9;) {
    const now = phase(run);
    const dt = Math.min(left, 30, Math.max(.001, now.duration - now.elapsed));
    step(run, dt);
    if (bandBatch && phase(run).kind === 'dwell') assert.equal(run.director.encounterProgress, 1);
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
let localRadius;
function near(a, b, label) {
  if (scaleBatch && localRadius) {
    const delta = a.position.distanceTo(b.position) / localRadius;
    const join = /join|dwell entry/.test(label);
    const limit = join ? .0002 : .0000001;
    (report.localPrecision ??= []).push({ label, delta, limit });
    assert.ok(delta < limit, label + ' local radii: ' + delta);
  }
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
if (observingBatch) {
  const strands = modules.v17Stage1Layers.radioArcStrands();
  assert.deepEqual(strands.map(s => s.points.length), [...Array(21).fill(97), 65]);
  writeFileSync(resolve(dirname(out), 'strands.json'), JSON.stringify(strands.map(s => s.points.map(p => p.toArray()))));
}
const panoramaFrames = [], bandFrames = [];
if (stage3Batch) {
  const stage = modules.stage3Galaxy;
  const center = make(null, select).camera.position.clone();
  const orientation = [];
  for (const position of [[1, 2, 3], [3, -2, 1], [-2, 1, -.5]]) {
    center.set(...position);
    const axes = stage.reachStage3Axes('halley-coma', center);
    const sunToNucleus = center.clone().normalize();
    assert.ok(axes.right.dot(sunToNucleus) > 1 - 1e-12);
    assert.ok(Math.abs(axes.up.dot(axes.right)) < 1e-12);
    assert.ok(axes.right.clone().cross(axes.up).distanceTo(axes.direction) < 1e-12);
    orientation.push({ position, antiSolar: axes.right.toArray() });
    for (let i = 0; i <= 40; i++) {
      const path = (p, inbound) => stage.reachStage3Pose('halley-coma', center, 1, Math.PI / 3.6, p, inbound);
      const a = path(i / 40, true), b = path(1 - i / 40, false);
      for (const field of ['offset', 'aim', 'orientation']) assert.deepEqual(a[field].toArray(), b[field].toArray());
    }
  }
  report.halley = { orientation, reversedPairs: 123, live: [] };
}
if (galaxyBatch) {
  const stage = modules.stage3Galaxy;
  const stops = stage.reachStage3Stops({}, {}).filter(stop => ids.includes(stop.id));
  assert.equal(stops.length, 6);
  for (const stop of stops) {
    assert.equal(stop.ref.kind, stop.id.startsWith('galaxy:') ? 'galaxy' : 'landmark');
    if (stop.ref.kind === 'landmark')
      assert.deepEqual(stage.REACH_STAGE3_LANDMARKS.find(l => l.id === stop.id).color, [0, 0, 0]);
  }
  const center = make(null, select).camera.position.clone().set(10, 20, 30);
  for (let i = 0; i <= 40; i++) {
    const path = (p, inbound) => stage.reachStage3Pose('tadpole-tail', center, 1, Math.PI / 3.6, p, inbound);
    const a = path(i / 40, true), b = path(1 - i / 40, false);
    for (const field of ['offset', 'aim', 'orientation']) assert.deepEqual(a[field].toArray(), b[field].toArray());
  }
  report.tadpoleReverseSamples = 41;
}
function legacyPin(id) {
  const recipe = recipes.selectRecipe(id, channel);
  return recipe && { recipeId: recipe.recipeId, revision: recipe.revision };
}
if (legacyBatch) {
  // The D-H route has three intervening stops. Never manufacture a direct leg.
  const path = ['l-sgr-stream', 'l-v13-fermi', 'l-v17-radioarc', 'sgra', 'galaxy:g0'];
  report.milkyWayLegs = [];
  const clock = (ch = channel) => new timing.ReachExpeditionTiming('screensaver', undefined, ch);
  for (const direction of ['outbound', 'inbound']) {
    const route = direction === 'outbound' ? path : [...path].reverse();
    const r = make(null, select, clock());
    r.director.startAstronomicalApproach(route[0], direction);
    to(r, 'cruise');
    for (const [index, id] of route.entries()) {
      const pin = snap(r).timing.recipe;
      assert.deepEqual(pin, legacyPin(id));
      to(r, 'demonstration');
      assert.equal(snap(r).destinationId, id);
      const arrival = restore(r, clock('accepted'));
      near(pose(r), pose(arrival), id + ' arrival restore');
      if (index === route.length - 1) break;
      const next = route[index + 1];
      to(r, 'departure');
      advance(r, .25);
      const incoming = legacyPin(next);
      assert.equal(phase(r).nextId, next);
      const dep = restore(r, clock('accepted'));
      assert.deepEqual(subject(dep), subject(r));
      for (const run of [r, dep]) {
        assert.deepEqual(snap(run).timing.recipe, incoming);
        to(run, 'cruise');
        assert.equal(snap(run).odometer.leg.fromId, id);
        assert.equal(snap(run).odometer.leg.toId, next);
      }
      near(pose(r), pose(dep), next + ' cruise');
      const resumed = restore(r, clock(previous));
      assert.deepEqual(snap(resumed).timing.recipe, incoming);
      near(pose(r), pose(resumed), next + ' cruise restore');
      report.milkyWayLegs.push({ direction, id, next, pin, incoming });
    }
  }
  // Exercise the body/stop mismatch that point destinations alone cannot expose.
  const eta = make(null, select, clock());
  eta.director.startAstronomicalApproach('star:l3', 'outbound');
  to(eta, 'demonstration');
  to(eta, 'departure');
  advance(eta, .25);
  const restored = restore(eta, clock('accepted'));
  assert.equal(phase(restored).sourceId, 'l-etacar');
  assert.equal(snap(restored).destinationId, 'star:l3');
  assert.equal(subject(restored).motion, camera04C16.CAMERA_OBSERVATIONS_04C16['star:l3'].id);
  assert.deepEqual(subject(restored), subject(eta));
  assert.deepEqual(snap(restored).timing.recipe, legacyPin(phase(eta).nextId));
  report.outgoingIdentity = { physical: phase(eta).sourceId, source: snap(eta).destinationId,
    motion: subject(restored).motion, next: phase(eta).nextId, incoming: snap(restored).timing.recipe };
}
const max = timing.REACH_TIMING_LIMITS.dwell;
assert.equal(max, 3600);
for (const id of ids) {
  if (observingBatch) {
    const motion = definitions[id], cloud = motion.encounter === 'barnard68';
    const [a, b, c, d] = cloud ? [.44, .54, .80, .90] : [.15, .21, .33, .41];
    const labels = cloud ? ['Visible light', 'Near-infrared, false colour']
      : ['Radio waves, false colour', 'Visible light: the Arc is hidden'];
    const samples = [];
    for (const [progress, expected] of [[0, 0], [a, 0], [(a+b)/2, .5], [b, 1], [c, 1], [(c+d)/2, .5], [d, 0], [1, 0]]) {
      const mix = v17Bands.reachV17BandMix(motion.encounter, progress);
      assert.ok(Math.abs(mix - expected) < 1e-12);
      assert.deepEqual(motion.card(progress), ['Now showing', labels[Number(mix >= .5)]]);
      samples.push({ progress, mix, label: motion.card(progress)[1] });
    }
    (report.bands ??= {})[id] = samples;
  }
  if (lensBatch) {
    const field = lensAstronomy.REACH_LENS_ASTRONOMY.find(row => row.destinationId === id);
    assert.equal(field.navigationPlane, 'lens');
    const redshifts = [field.lens.observation.redshift, field.source.observation.redshift];
    assert.deepEqual(redshifts, id === 'l-v14-einsteincross' ? [.0394, 1.695] : [.443, 2.3703]);
    (report.lensFields ??= {})[id] = { navigationPlane: field.navigationPlane, redshifts };
  }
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
  const outward = new Map();
  approvals.add(key);
  try {
    for (const direction of id === 'l-v14-herculesa' ? ['outbound'] : ['outbound', 'inbound']) for (const budget of [demo, 60, 360, 600, 1800, max]) {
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
      if (scaleBatch) {
        localRadius = r.director.pointRadius(select(r.world).stops.find(stop => stop.id === id));
        assert.ok(localRadius > 0);
      }
      r.director.startAstronomicalApproach(id, direction);
      assert.equal(snap(r).timing.recipe.revision, 2);
      to(r, 'cruise');
      assert.equal(snap(r).timing.recipe.revision, 2);
      const incoming = restore(r, timer(previous));
      if (id === 'l-v14-herculesa') {
        for (const visit of [r, incoming]) {
          const approach = snap(visit);
          assert.equal(approach.direction, 'outbound');
          assert.equal(approach.odometer.leg.fromId, 'l-hoag');
          assert.equal(approach.odometer.leg.toId, id);
          assert.deepEqual(approach.timing.recipe, { recipeId: id, revision: 2 });
        }
      }
      for (const visit of [r, incoming]) to(visit, 'demonstration');
      assert.equal(snap(incoming).timing.recipe.revision, 2);
      if (id === 'l-v14-herculesa') {
        for (const visit of [r, incoming]) {
          const arrival = snap(visit);
          // Expeditions are one-way since FINALE-04 (Universe 753cc19): Hercules A is the terminal outward stop. The older
          // turnaround survives only for journeys already heading home (test-reach-legacy-inbound-journey.mjs).
          assert.equal(arrival.direction, 'outbound');
          assert.equal(arrival.routeIndex, 249);
          assert.equal(arrival.destinationId, id);
          assert.deepEqual(arrival.timing.recipe, { recipeId: id, revision: 2 });
        }
      }
      near(pose(r), pose(incoming), key + ' incoming restore');
      const h = make(null, select, timer('accepted'));
      h.director.startAstronomicalApproach(id, direction);
      to(h, 'demonstration');
      if ((oneSided || fieldBatch || scaleBatch) && budget === max) {
        const reference = make(null, select, timer('accepted'));
        reference.director.startAstronomicalApproach(id, direction);
        to(reference, 'demonstration');
        for (const visit of [incoming, reference]) assert.equal(snap(visit).direction, direction);
        for (const fraction of [.02, .22, .40, .63, .72, .835, .95, .999]) {
          for (const visit of [incoming, reference]) advance(visit, demo * fraction - phase(visit).elapsed);
          near(pose(incoming), pose(reference), key + ' historical shot');
          near(pose(restore(incoming, timer(previous))), pose(reference), key + ' shot restore');
          if (direction === 'outbound') outward.set(fraction, pose(reference));
          else if (oneSided) near(pose(reference), outward.get(fraction), key + ' unmirrored return');
        }
      }
      if ((galaxyBatch && id === 'l-tadpole') || (stage3Batch && id === 'halley')) {
        for (const p of [.1, .4, .75, .95]) {
          advance(incoming, demo * p - phase(incoming).elapsed);
          const resumed = restore(incoming, timer(previous));
          assert.deepEqual(snap(resumed).timing.recipe, { recipeId: id, revision: 2 });
          assert.equal(snap(resumed).direction, direction);
          near(pose(incoming), pose(resumed), key + ' reversed path restore');
          for (const visit of [incoming, resumed]) advance(visit, .1);
          near(pose(incoming), pose(resumed), key + ' reversed path continuation');
        }
      }
      if (observingBatch) {
        for (const p of [.18, .27, .37, .49, .5, .65, .85, .95]) {
          for (const visit of [incoming, h]) advance(visit, demo * p - phase(visit).elapsed);
          near(pose(incoming), pose(h), key + ' restored historical band');
          assert.ok(Math.abs(incoming.director.encounterProgress - p) < 1e-9);
          assert.deepEqual(incoming.director.encounterMotionCard, motion.card(h.director.encounterProgress));
          if (budget === max) {
            const savedBand = restore(incoming, timer(previous));
            near(pose(savedBand), pose(incoming), key + ' band restore');
            assert.deepEqual(savedBand.director.encounterMotionCard, incoming.director.encounterMotionCard);
            assert.equal(subject(incoming), null);
            bandFrames.push({ jd: 2461000, rate: 1, paused: false, starId: 'c0',
              position: incoming.camera.position.toArray(), orientation: incoming.camera.quaternion.toArray(),
              referenceId: 'sun', targetId: id, destinationId: id, phase: incoming.director.countdown.phase,
              secondsLeft: demo - phase(incoming).elapsed, compositionShiftX: 0,
              encounterProgress: incoming.director.encounterProgress });
          }
        }
        advance(r, demo * .95);
      } else for (const visit of [r, h]) advance(visit, demo / 2);
      near(pose(r), pose(h), key + ' historical demonstration');
      assert.ok(Math.abs(r.director.encounterProgress - h.director.encounterProgress) < 1e-9);
      const earlySubject = cameraLed && (id === 'l-v16-mira' || landmarkBatch && id === 'l-v12-m60ucd1'
        || v13LandmarkBatch && id === 'l-v13-m49')
        ? { motion: motion.id, seconds: 0 } : null;
      assert.deepEqual(subject(r), earlySubject);
      assert.equal(subject(h), null);
      if (earlySubject) {
        const restored = restore(r, timer('accepted'));
        assert.deepEqual(subject(restored), earlySubject);
        near(pose(r), pose(restored), key + ' demonstration mask restore');
      }
      assert.deepEqual(r.director.encounterMotionCard, card(motion, r.director.encounterProgress));
      assert.equal(h.director.encounterMotionCard, null);
      // The exterior rise has nonzero terminal angular speed. Check the
      // original sample against history, then straddle the join at 10 us.
      const exterior = fieldBatch && id === 'galaxy:g0';
      const epsilon = exterior ? .00001 : .0001;
      if (exterior) {
        for (const visit of [r, h]) advance(visit, demo / 2 - .0001);
        near(pose(r), pose(h), key + ' historical exterior rise');
        advance(r, .0001 - epsilon);
      } else advance(r, (observingBatch ? demo * .05 : demo / 2) - epsilon);
      const before = pose(r);
      assert.ok(dwell ? opacity(r) === 1 : opacity(r) < .001);
      advance(r, 2 * epsilon);
      if (dwell) {
        const first = phase(r);
        assert.equal(first.kind, 'dwell');
        assert.equal(first.duration, dwell);
        near(before, pose(r), key + ' dwell entry');
        assert.equal(r.director.encounterProgress, 1);
        assert.equal(opacity(r), 1);
        assert.deepEqual(r.director.encounterMotionCard, card(motion, 1));
        if ((galaxyBatch || stage3Batch || legacyBatch || v15Batch || sharedShots || v13Stage4Batch) && motion.overview) {
          const direct = restore(r, timer(previous));
          advance(r, (v15Batch || sharedShots || v13Stage4Batch ? Math.min(12, dwell / 4) : 12) - first.elapsed);
          const during = restore(r, timer('accepted'));
          assert.equal(snap(during).timing.recipe.revision, 2);
          near(pose(r), pose(during), key + ' settling restore');
          for (const visit of [r, during, direct]) advance(visit, dwell / 2 - phase(visit).elapsed);
          near(pose(r), pose(during), key + ' settling continuation');
          near(pose(r), pose(direct), key + ' partition-independent overview');
        } else advance(r, dwell / 2 - first.elapsed);
        if (stage3Batch && id === 'halley') {
          const nucleus = r.world.get('halley').position;
          const antiSolar = nucleus.clone().sub(r.world.get('sun').position).normalize();
          const axes = modules.stage3Galaxy.reachStage3Axes('halley-coma', nucleus);
          const alignment = antiSolar.dot(axes.right);
          assert.ok(alignment > 1 - 1e-10);
          report.halley.live.push({ direction, budget, alignment, nucleus: nucleus.toArray(),
            distanceKm: r.camera.position.distanceTo(nucleus), camera: r.camera.quaternion.toArray() });
        }
        const mid = restore(r, timer('accepted'));
        assert.equal(snap(mid).timing.recipe.revision, 2);
        assert.deepEqual(subject(mid), subject(r));
        assert.deepEqual(mid.director.encounterMotionCard, card(motion, 1));
        near(pose(r), pose(mid), key + ' mid-dwell restore');
        for (const visit of [r, mid]) advance(visit, dwell - phase(visit).elapsed - .1);
        near(pose(r), pose(mid), key + ' late-dwell restore');
        assert.equal(r.director.encounterProgress, 1);
        assert.ok(opacity(r) < .06);
        if (cameraLed) {
          const actual = pose(r).orientation.angleTo(before.orientation) * 180 / Math.PI;
          const expected = subjectMotionResolver.subjectCameraDegrees(motion, dwell - .1, dwell);
          assert.ok(actual > 0 && Math.abs(actual - expected) < .01, `${key} camera arc: ${actual} vs ${expected}`);
        }
        // The 60 s exterior visit has only 2 s to settle. Its last 10 ms
        // still carry measurable travel. Check the predicted residual too.
        const shortRise = exterior && dwell === 2;
        advance(r, .09);
        const prior = pose(r);
        if (shortRise) advance(r, .009);
        const last = pose(r);
        advance(r, shortRise ? .0011 : .0101);
        if (shortRise) {
          const residual = prior.position.distanceTo(pose(r).position) / r.director.pointRadius(select(r.world).stops.find(stop => stop.id === id));
          assert.ok(Math.abs(residual - .52 * .005 ** 2 * (3 - 2 * .005)) < 1e-7);
        }
        near(last, pose(r), key + ' departure join');
      }
      if ((landmarkBatch || v13LandmarkBatch || surveyBatch || bandBatch) && !dwell) near(before, pose(r), key + ' zero-dwell endpoint join');
      assert.equal(phase(r).kind, 'departure');
      assert.equal(r.director.encounterProgress, 1);
      assert.equal(opacity(r), 0);
      assert.deepEqual(phase(r).encounterMotion, { revision: 2, seconds: dwell });
      advance(r, .25);
      const outbound = restore(r, timer(previous));
      if (legacyBatch) {
        assert.equal(phase(outbound).sourceId, id);
        assert.equal(snap(outbound).destinationId, id);
        assert.deepEqual(snap(outbound).timing.recipe, legacyPin(phase(r).nextId));
        assert.equal(subject(outbound).motion, motion.id);
      }
      assert.deepEqual(subject(outbound), subject(r));
      assert.equal(outbound.director.encounterProgress, 1);
      near(pose(r), pose(outbound), key + ' outgoing restore');
      const state = subject(r);
      const frame = { sequence: 1, jd: 2461000, rate: 1, paused: false, starId: 'c0',
        position: r.camera.position.toArray(), orientation: r.camera.quaternion.toArray(), referenceId: 'sun', targetId: id, destinationId: id,
        phase: 'DEPART', secondsLeft: 1, compositionShiftX: 0, encounterProgress: 1,
        encounterMotion: state.motion, encounterSeconds: state.seconds };
      assert.ok(panorama.validFrame(frame));
      const row = { direction, budget, demo, dwell, endpoint: r.director.encounterProgress, departureMotion: state.motion };
      if (periodic || validateEndpointTransport) {
        assert.ok(Math.abs(state.seconds - dwell - .25) < .001);
        for (const seconds of [undefined, -1, Infinity, 1e6 + 1])
          assert.equal(panorama.validFrame({ ...frame, encounterSeconds: seconds }), false);
        const invalid = snap(r);
        invalid.phase.encounterMotion.seconds = -1;
        assert.equal(journey.parseReachJourney(JSON.stringify(invalid), select(r.world), hasTarget(r)), null);
        if (periodic) {
          const progress = seconds => periodic04B4.periodicProgress(motion, seconds);
          assert.equal(progress(state.seconds), progress(subject(outbound).seconds));
          Object.assign(row, { endpointPhase: progress(dwell), departurePhase: progress(state.seconds) });
        } else {
          const angle = subjectMotionResolver.subjectCameraDegrees(motion, dwell, dwell);
          assert.equal(subjectMotionResolver.subjectCameraDegrees(motion, 0, dwell), 0);
          if ((galaxyBatch || stage3Batch || legacyBatch || sharedShots || v13Stage4Batch || v15Batch || fineBatch) && dwell) {
            const travel = dwell - Math.min(18, dwell / 2);
            const target = Math.min(motion.camera.maxDegrees, motion.camera.degreesPerSecond * travel);
            assert.ok(angle > 0 && Math.abs(angle - target) <= Number.EPSILON * target);
          } else if (observingBatch && dwell) {
            // Pin the exact double at the endpoint, including the 1800 s Barnard rounding step.
            const travel = dwell - Math.min(18, dwell / 2);
            const target = id === 'l-v17-barnard68' ? Math.min(.8, .006 * travel) : Math.min(.5, .004 * travel);
            assert.equal(angle, target * travel / travel);
          } else if (lensBatch && dwell) {
            // The final multiply/divide can round the 0.4 degree limit up by one ULP.
            const { maxDegrees, degreesPerSecond, rampSeconds } = motion.camera;
            const expected = Math.min(maxDegrees, degreesPerSecond * (dwell - Math.min(rampSeconds, dwell / 2)));
            assert.ok(angle > 0 && Math.abs(angle - expected) <= Number.EPSILON * expected);
          } else assert.ok(motion.camera && dwell ? angle > 0 && angle <= motion.camera.maxDegrees : angle === 0);
          Object.assign(row, { observationArcDegrees: angle, terminalCard: card(motion, 1) });
          if (budget === max) panoramaFrames.push(frame);
        }
      }
      if (id === 'l-v14-herculesa') {
        const pin = run => {
          const { destinationId, routeIndex, direction, timing, phase } = snap(run);
          return { destinationId, routeIndex, direction, recipe: timing.recipe, kind: phase.kind,
            source: phase.sourceId, next: phase.nextId };
        };
        const departure = pin(r);
        assert.deepEqual(pin(outbound), departure);
        for (const visit of [r, outbound]) to(visit, 'cruise');
        const homeward = pin(r);
        const leg = snap(r).odometer.leg;
        assert.equal(leg.fromId, id);
        assert.equal(leg.toId, 'earth');
        const resumed = restore(r, timer('accepted'));
        for (const visit of [outbound, resumed]) assert.deepEqual(pin(visit), homeward);
        assert.deepEqual(departure, { destinationId: id, routeIndex: 249, direction: 'outbound',
          recipe: undefined, kind: 'departure', source: id, next: 'earth' });
        assert.deepEqual(homeward, { destinationId: 'earth', routeIndex: 0, direction: 'outbound',
          recipe: undefined, kind: 'cruise', source: undefined, next: undefined });
        for (const visit of [r, outbound, resumed]) advance(visit, 1);
        for (const visit of [outbound, resumed]) {
          assert.deepEqual(pin(visit), homeward);
          assert.deepEqual(snap(visit).odometer.leg, leg);
          near(pose(r), pose(visit), key + ' restored Earth return');
        }
        row.turnaround = { approach: direction, atDemonstration: snap(incoming).direction, departure, homeward, sourceRevision: 2, restoredCruiseSeconds: 1 };
      }
      if (galaxyBatch && id === 'l-hoag' && direction === 'outbound' && budget === 360) {
        row.turnaround = [];
        // One-way expedition (FINALE-04): on to Hercules A, then straight home. Earth has no recipe to pin.
        for (const [from, next, index, home] of [
          [id, 'l-v14-herculesa', 249, false], ['l-v14-herculesa', 'earth', 0, true],
        ]) {
          const pin = home ? undefined : { recipeId: next, revision: 2 };
          const check = visit => assert.deepEqual(snap(visit).timing.recipe, pin);
          const dep = restore(r, timer('accepted'));
          for (const visit of [r, dep]) {
            assert.equal(phase(visit).sourceId, from);
            assert.equal(phase(visit).nextId, next);
            check(visit);
            to(visit, 'cruise');
          }
          const cruise = restore(r, timer('accepted'));
          for (const visit of [r, dep, cruise]) {
            const state = snap(visit);
            assert.equal(state.routeIndex, index);
            assert.equal(state.direction, 'outbound');
            assert.equal(state.odometer.leg.fromId, from);
            assert.equal(state.odometer.leg.toId, next);
            check(visit);
            advance(visit, 1);
          }
          for (const visit of [dep, cruise]) near(pose(r), pose(visit), 'restored turnaround cruise');
          if (home) {
            row.turnaround.push({ from, next, index, pin: null, arrivalDirection: null });
            continue;
          }
          for (const visit of [r, cruise]) {
            to(visit, 'demonstration');
            check(visit);
            assert.equal(snap(visit).direction, 'outbound');
          }
          near(pose(r), pose(cruise), 'restored turnaround arrival');
          const arrival = restore(r, timer(previous));
          check(arrival);
          near(pose(r), pose(arrival), 'restored arrival pin');
          row.turnaround.push({ from, next, index, pin, arrivalDirection: snap(r).direction });
          to(r, 'departure');
          advance(r, .25);
        }
      }
      rows.push(row);
    }
  } finally { approvals.delete(key); }
}
assert.equal(approvals.size, 0);

if (validateEndpointTransport) {
  // Send the actual departure pose, progress and subject clock through the production panorama transport.
  const bounds = { x: 0, y: 0, width: 1280, height: 720 };
  const desktop = { ...bounds, width: 2560 };
  const contract = { schema: 1, sessionId: randomUUID().replaceAll('-', ''), isPrimaryDisplay: true,
    monitorBounds: bounds, virtualDesktopBounds: desktop, viewportOffsetX: 0, viewportOffsetY: 0,
    viewportWidth: 1280, viewportHeight: 720, totalPanoramaWidth: 2560, totalPanoramaHeight: 720, devicePixelRatio: 1 };
  globalThis.window = new EventTarget();
  try {
    const primary = new panorama.ReachPanoramaSync(panorama.parseReachPanorama(contract));
    const follower = new panorama.ReachPanoramaSync(panorama.parseReachPanorama({ ...contract, isPrimaryDisplay: false,
      monitorBounds: { ...bounds, x: 1280 }, viewportOffsetX: 1280 }));
    for (const [sequence, frame] of [...panoramaFrames, ...bandFrames].entries()) {
      const { sequence: _, ...payload } = frame;
      primary.publish(payload);
      for (let tries = 0; follower.latest?.sequence !== sequence && tries < 50; tries++) await delay(10);
      assert.deepEqual(follower.latest, { ...payload, sequence });
    }
    assert.equal(panoramaFrames.length, ids.length * 2 - (radioBatch ? 1 : 0));
    report.panorama = { followerFramesMatched: panoramaFrames.length, phase: 'departure', visitBudget: max };
    if (observingBatch) {
      assert.equal(bandFrames.length, 32);
      report.panorama.demonstrationBandFramesMatched = bandFrames.length;
    }
  } finally {
    window.dispatchEvent(new Event('pagehide'));
    delete globalThis.window;
  }
}
if (cameraLed) {
  report.cameraCompositions = Object.fromEntries(Object.entries(definitions).map(([id, motion]) => [id, motion.camera]));
  delete report.chronology;
} else if (specialized) {
  const { reachV14FlareCue: flare, reachV14KilonovaCue: kilonova } = opticalTransients;
  const flareBeats = [0, .24, .29, .45, .586, .72, .805, .90, 1].map(progress => ({ progress, ...flare(progress) }));
  assert.equal(flareBeats[0].original, 1);
  assert.ok(flareBeats[2].pulse > flareBeats[6].pulse && flareBeats[4].pulse > flareBeats[2].pulse);
  for (const i of [1, 3, 5, 7, 8]) assert.equal(flareBeats[i].pulse, 0);
  assert.equal(flareBeats[8].original, 0);
  const kilonovaBeats = [0, .20, .42, .64, .83, 1].map(progress => ({ progress, ...kilonova(progress) }));
  assert.ok(kilonovaBeats.every((beat, i) => i === 0 || beat.blue < kilonovaBeats[i - 1].blue));
  assert.ok(kilonovaBeats.every((beat, i) => i < 3 || beat.red < kilonovaBeats[i - 1].red));
  assert.deepEqual(kilonova(1), { blue: 0, red: .09, label: 'About a week' });
  const view = readFileSync(resolve(web, 'src/reach/ReachStage1View.ts'), 'utf8');
  assert.match(view, /effect == 52[^}]*smoothstep\(0\.20, 0\.58, progress\)[^}]*mix\(1\.0, 0\.007, fade\)[^}]*smoothstep\(0\.40, 0\.65, progress\)/);
  report.chronology = { at2022tsd: flareBeats, gw170817: kilonovaBeats,
    n6946bh1: { optical: [1, .007], falseColorInfrared: [0, 1] }, orc1: { emission: 'static', maxCameraDegrees: 8 } };
} else if (!periodic) {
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
console.log(cameraLed ? `PASS ${Object.values(report.visits).flat().length} camera-led visits, restoration, cards, bounded arcs and panorama` : periodic ? 'PASS 60 periodic visits, cycles, restoration, cards and malformed states'
  : `PASS ${specialized ? 48 : 72} chronological visits, restoration, cards, panorama and finite endpoint checks`);
