// Stage 05B. Local D-H kernel fixture. Emit only analytical results to stdout.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { directorFixture, host, read, web } from './reach-timing-fixture.mjs';

const { make, step, modules, jumpIds } = await directorFixture();
const { pilot, solar, kernel, timing } = modules;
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
const deg = 180 / Math.PI;
const rnd = x => +x.toFixed(6);
// Each approach starts independently. No host, graphics, live profile or route loop.
const rows = [];
for (const id of ['earth','iss','mars','phobos','deimos','jupiter','juno','io','europa','ganymede','miranda','triton','pluto','charon','haumea']) {
  for (const direction of ['outbound','inbound']) {
    if (id === 'earth' && direction === 'outbound') continue;
    const r = make(null, select, timer());
    // Stabilize the flyby duration draw before the isolated approach.
    r.director.timingSeed = 'stage05b';
    r.director.startAstronomicalApproach(id, direction);
    const next = () => {
      const phase = capture(r).phase;
      for (let i = 0; i < 3000; i++) {
        const p = capture(r).phase;
        if (p.kind !== phase.kind) return p;
        step(r, Math.min(1, p.duration - p.elapsed || 0.001));
      }
      throw Error(id);
    };
    const flight = next();
    assert.equal(flight.kind, 'cruise');
    const b = r.world.get(id);
    const sim = r.director.arrivalSystem;
    sim.update(r.time.jd + flight.duration / 86400, r.time.t + flight.duration);
    const predicted = sim.star.position.clone().sub(sim.get(id).position).normalize();
    const endpoint = r.camera.autopilot.dir1.clone();
    const from = r.director.leg.fromId;
    const hold = next();
    const view = () => r.camera.position.clone().sub(b.position).normalize();
    const light = () => r.world.get('sun').position.clone().sub(b.position).normalize();
    const angle = () => b.parent.position.clone().sub(r.camera.position).angleTo(view().negate()) * deg;
    const lock = () => b.pole.clone().set(1,0,0).applyQuaternion(b.rotation).angleTo(b.localPosition.clone().negate()) * deg;
    const row = {from,id,direction,holdSeconds:rnd(hold.duration),seconds:rnd(flight.duration),predictedDot:rnd(endpoint.dot(predicted)),
      arrivalDot:rnd(view().dot(light())),sunErrorDeg:rnd(predicted.angleTo(light())*deg),
      parentSeparationDeg:rnd(angle()),parentRadiusDeg:rnd(deg*Math.asin(Math.min(1,b.parent.radius/b.parent.position.distanceTo(r.camera.position))))};
    if (b.data.rotationPeriod === 'sync') {
      row.lockErrorDeg = rnd(lock());
      row.orbitDotParentPole = rnd(b.orbitNormal.dot(b.parent.pole));
      const start = view(), q = b.rotation.clone();
      for(let i=0; i<11; i++) step(r,1);
      row.after11s = {parentSeparationDeg:rnd(angle()),lockErrorDeg:rnd(lock()),viewTurnDeg:rnd(deg*view().angleTo(start)),bodyTurnDeg:rnd(deg*q.angleTo(b.rotation))};
    }
    rows.push(row);
  }
}
// Evaluate signed body and orbital motion without advancing the itinerary.
const test = make(null, select, timer());
const system = test.world.current;
const motion = [];
for (const id of read(resolve(web,'src/reach/ReachAudit02Order.json')).slice(0,49)) {
  system.update(test.time.jd, test.time.t);
  const b = system.get(id);
  const x = b.pole.clone().set(1,0,0).applyQuaternion(b.rotation);
  const origin = b.localPosition.clone();
  const axis = b.parent?.pole.clone() ?? b.pole.clone();
  const old = b.rotation.clone();
  system.update(test.time.jd + 60/86400, test.time.t + 60);
  const delta = b.rotation.clone().multiply(old.clone().invert());
  if (delta.w < 0) delta.set(-delta.x,-delta.y,-delta.z,-delta.w);
  const velocity = b.pole.clone().set(delta.x,delta.y,delta.z);
  const signed = 2 * deg * Math.asin(velocity.dot(b.pole));
  const sweep = origin.clone().cross(b.localPosition).normalize();
  const track = ephemeris.data.targets[id].track;
  const end = track && track.startJdTdb + (track.count-1)*track.stepSeconds/86400;
  const moon = b.data.rotationPeriod === 'sync';
  let kernelDotParentPole = null;
  if (moon) {
    const point = jd => b.pole.clone().fromArray(ephemeris.point(id,jd).offsetKm);
    const jd = solar.reachUtcMsToJdTdb(wall,true);
    kernelDotParentPole = rnd(point(jd).cross(point(jd+1/1440)).normalize().dot(axis));
  }
  const {rotationPeriod, pole, tilt, appearance, orbit, parent} = b.data;
  const token = jumpIds.indexOf(id);
  assert.ok(token >= 0);
  motion.push({id,token,parent,rotationPeriod,pole,tilt,model:appearance.model,
    orbit:orbit?.kind,frame:orbit?.frame,epoch:orbit?.epoch,inclination:orbit?.i,
    kernelDotParentPole,spinDegPerMinute:b.data.type === 'spacecraft' ? null : rnd(signed),turnDeg:rnd(deg*old.angleTo(b.rotation)),
    orbitDotParentPole:rnd(sweep.dot(axis)),orbitDotSpin:b.data.type === 'spacecraft' || !b.parent ? null : rnd(sweep.dot(velocity.normalize())),
    syncErrorDeg:b.data.rotationPeriod === 'sync' ? rnd(deg*x.angleTo(origin.negate())) : null,
    source:ephemeris.kernel.source(id) ?? null,trackEnd:end,
    dec12:ephemeris.cardRows(id,2461386.5),jan02:ephemeris.cardRows(id,2461407.5)});
}
assert.equal(motion.length,49);
assert.equal(rows.length,29);
const revision = ephemeris.kernel.revision;
console.log(JSON.stringify({revision,rows,motion},null,2));
