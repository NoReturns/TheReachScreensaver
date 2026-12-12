// Final spatial recipes on the real D-H director. Synthetic approvals stay in process.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { directorFixture, host, read, web } from '../reach-timing-fixture.mjs';

const batch = '04c-25';
const ids = ['arrokoth', 'l-v16-ar-scorpii', 'l-v13-ngc300ulx1'];
const previous = 'candidate-04c-24', channel = 'candidate-' + batch;
const out = resolve(process.argv[2] ?? resolve(host, 'artifacts/v17-remediation04-stage' + batch, 'timing.json'));
const { make, step, hasTarget, modules } = await directorFixture();
const { pilot, kernel, solar, recipes, timing, journey, panorama, infoCard, periodic04B4 } = modules;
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

const advance = (run, seconds) => {
  for (let left = seconds; left > 1e-9;) {
    const now = phase(run);
    const dt = Math.min(left, 30, Math.max(.001, now.duration - now.elapsed));
    step(run, dt);
    if (phase(run).kind === 'dwell') assert.equal(run.director.encounterProgress, 1);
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
function near(a, b, label, travel) {
  if (localRadius) {
    // For a moving body compare offsets in its translating frame. Keep the global checks below.
    const raw = a.position.distanceTo(b.position) / localRadius;
    const delta = travel ? a.position.clone().add(travel).distanceTo(b.position) / localRadius : raw;
    const join = /join|dwell entry/.test(label);
    const limit = join ? .0002 : .0000001;
    (report.localPrecision ??= []).push({ label, raw, delta, limit });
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


const report = { visits: {} };
for (const id of ids) {
  const body = id === 'arrokoth';
  const motion = periodic04B4.PERIODIC_04C25[id];
  const candidate = recipes.selectRecipe(id, channel);
  const demo = candidate.demonstrationSeconds, key = recipes.recipeKey(candidate);
  assert.equal(recipes.selectRecipe(id, previous).revision, 1);
  assert.equal(candidate.revision, 2);
  const rows = report.visits[id] = [];
  approvals.add(key);
  for (const direction of ['outbound','inbound']) for (const budget of [demo,60,360,600,1800,3600]) {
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
    localRadius = body ? r.world.get(id).radius : r.director.pointRadius(select(r.world).stops.find(stop => stop.id === id));
    assert.ok(localRadius > 0);
    r.director.startAstronomicalApproach(id, direction);
    assert.equal(snap(r).timing.recipe.revision, 2);
    to(r, 'cruise');
    assert.equal(snap(r).timing.recipe.revision, 2);

    const incoming = restore(r,timer(previous));
    const h = make(null, select, timer('accepted'));
    h.director.startAstronomicalApproach(id, direction);
    for (const visit of [r,h,incoming]) to(visit, 'demonstration');
    assert.equal(snap(incoming).timing.recipe.revision, 2);
    assert.ok(r.director.encounterMotionCard);
    assert.equal(h.director.encounterMotionCard, null);
    const label = key + ' ' + direction + ' ' + budget;
    for (const f of [.02,.22,.4,.63,.72,.835,.95,.999]) {
      for (const v of [r,h]) advance(v, demo*f - phase(v).elapsed);
      near(pose(r),pose(h),label+' historical');
      near(pose(restore(r,timer(previous))),pose(r),label+' restore');
      assert.equal(subject(r),null);
    }
    advance(r,demo-phase(r).elapsed-.0001);
    const end = pose(r), beforeJoin = body && r.world.get(id).position.clone();
    assert.ok(dwell ? opacity(r) === 1 : opacity(r) < .001);
    advance(r,.0002);
    near(end,pose(r),label+' join',body && r.world.get(id).position.clone().sub(beforeJoin));
    if (dwell) {
      assert.equal(phase(r).duration,dwell);
      assert.equal(opacity(r),1);
      const split = restore(r,timer(previous));
      advance(r,dwell/2-phase(r).elapsed);
      advance(split,dwell/3-phase(split).elapsed);
      advance(split,dwell/2-phase(split).elapsed);
      for (const v of [split,restore(r,timer('accepted'))]) {
        near(pose(r),pose(v),label+' mid');
        assert.ok(Math.abs(v.director.encounterObservationTurn-r.director.encounterObservationTurn)<1e-8);
        if (!body) assert.ok(Math.abs(subject(v).seconds-dwell/2)<1e-7);
      }
      advance(r,dwell-phase(r).elapsed-.001);
      const last = pose(r), anchor = body && r.world.get(id).position.clone();
      advance(r,.0011);
      near(last,pose(r),label+' departure join',body && r.world.get(id).position.clone().sub(anchor));
    }
    assert.equal(phase(r).kind,'departure');
    advance(r,.25);
    const outbound = restore(r,timer(previous));
    near(pose(r),pose(outbound),label+' departure restore');
    const frame = { sequence: 1, jd: 2461000, rate: 1, paused: false, starId: 'c0',
      position: r.camera.position.toArray(), orientation: r.camera.quaternion.toArray(), referenceId: 'sun',
      targetId: id, destinationId: id, phase: 'DEPART', secondsLeft: 1, compositionShiftX: 0, encounterProgress: 1 };
    if (body) {
      const turn = r.director.bodyPresentationTurn;
      assert.deepEqual(turn,outbound.director.bodyPresentationTurn);
      const angle = (dwell-Math.min(6.72,dwell/2))*360*8/(15.4453*48*.86);
      assert.ok(Math.abs(Math.sin(((turn?.degrees ?? 0)-angle)*Math.PI/360))<1e-8);
      if (turn) Object.assign(frame,{observationTurn:turn.degrees,observationTurnBodyId:turn.bodyId});
      assert.equal(subject(r),null);
    } else {
      const state = subject(r);
      assert.deepEqual(state,subject(outbound));
      assert.equal(state.motion,motion.id);
      assert.ok(Math.abs(state.seconds-dwell-.25)<.001);
      Object.assign(frame,{encounterMotion:state.motion, encounterSeconds:state.seconds});
      const ulx = id.includes('ulx');
      for (const t of [0,.001,dwell/2,dwell,state.seconds]) {
        const p = periodic04B4.periodicProgress(motion,t);
        const delta = ulx ? 62*(p-1-t/demo) : 10*Math.PI*(p-1-t/demo);
        assert.ok(Math.abs(Math.sin(delta/2))<1e-10);
      }
    }
    assert.ok(panorama.validFrame(frame));
    rows.push({direction,budget,dwell,localRadius,turn:r.director.bodyPresentationTurn,subject:subject(r)});
  }
  approvals.delete(key);
}
assert.equal(approvals.size,0);
mkdirSync(dirname(out),{recursive:true});
writeFileSync(out,JSON.stringify(report,null,2));
console.log('PASS',report.localPrecision.length);
