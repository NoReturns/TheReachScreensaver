// VISUAL-02 Pass 06A: pointing, framing, lens and continuity of the deep-space craft. Synthetic journeys only.
// Usage: node DeveloperTools/test-reach-spacecraft.mjs   (REACH_WEB_ROOT selects another Universe tree)
import assert from 'node:assert/strict';
import { directorFixture, host, read, web } from './reach-timing-fixture.mjs';
import { readFileSync } from 'node:fs';

process.on('uncaughtException', error => { console.error('FAIL', String(error.message).slice(0, 600)); process.exit(1); });
const { make, step, modules: m } = await directorFixture(true);
const kernel = host + '/artifacts/reach-soak-01/package/dist/reach-kernel/';
const bin = readFileSync(kernel + 'positions.bin');
const solar = new m.solar.ReachSolarEphemeris(read(web + '/src/reach/ReachSolarEphemerisData.json'),
  await m.kernel.ReachKernelEphemeris.open(read(kernel + 'index.json'), bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length)));
const select = world => ({ ...m.pilot.reachAstronomicalPilotRoute(world, 'D-H', solar,
  () => Date.parse('2026-12-20T06:06:53.133Z')), id: m.nav.REACH_LOCAL_ROUTE_ID });
const now = m.timing.localProductionTiming();
const c = m.spacecraft, DEG = Math.PI / 180;
const world = make(null, select, now).world, system = world.current;
// The fixture's own Vector3 class.
const Vector3 = world.star.position.constructor;
const at = jd => world.update(jd, (jd - 2451545) * 86400);
const way = (from, to) => to.position.clone().sub(from.position).normalize();
const angle = (a, b) => Math.acos(Math.min(1, Math.max(-1, a.dot(b)))) / DEG;

// Real JWST positions from JPL Horizons (-170), geocentric ecliptic J2000 km.
const jwst = system.get('jwst'), earth = system.get('earth'), sun = world.star;
for (const [jd, x, y, z] of [[2459729.5, 115777, -1621180, -183897], [2461395.5, 245077, 1648561, -348052],
  [2461495.5, -1092604, -735017, 174763], [2461595.5, -187594, -1684887, -239840], [2462395.5, 1252151, 271482, 222331],
  [2463095.5, 932622, -752249, 371984]]) {
  at(jd);
  const error = jwst.localPosition.distanceTo(new Vector3(x, z, -y));
  assert.ok(error < 120_000, `JWST ${jd} is ${Math.round(error)} km from Horizons`);
}

const axes = { voyager1: [0, 1, 0], voyager2: [0, 1, 0], pioneer10: [0, 0, -1], pioneer11: [0, 0, -1],
  newhorizons: [0, 0, -1], juno: [0, 1, 0], jwst: [0, -1, 0], parker: [0, 0, -1] };
const backdrop = { juno: 'jupiter', jwst: 'earth', parker: 'sun' };
const worst = {};
for (const [id, axis] of Object.entries(axes)) {
  const body = system.get(id), seen = worst[id] = { phase: [180, 0], backdrop: [180, 0] };
  for (let i = 0; i < 400; i++) {
    const jd = 2461395.25 + i * 9.137;
    at(jd);
    const attitude = c.reachCraftAttitude(body, jd), toSun = way(body, sun), toEarth = way(body, earth);
    const aim = new Vector3(...axis).applyQuaternion(attitude);
    if (id === 'parker') assert.ok(angle(aim, toSun) < 0.01, 'Parker shield faces the Sun');
    else if (id !== 'jwst') assert.ok(angle(aim, toEarth) < 0.01, id + ' antenna faces Earth');
    const view = c.reachCraftVantage(body);
    assert.ok(Math.abs(view.direction.length() - 1) < 1e-9 && Math.abs(view.up.dot(view.direction)) < 1e-9, id + ' view axes');
    const lens = c.reachCraftLens(id, view.distanceKm, body.radius);
    const turn = c.reachCraftOrbitRate(id, 300) * 300;
    for (const share of [0, 0.25, 0.5, 0.75, 1]) {
      const direction = view.direction.clone().applyAxisAngle(view.up, turn * share);
      const phase = angle(direction, toSun);
      seen.phase = [Math.min(seen.phase[0], phase), Math.max(seen.phase[1], phase)];
      if (id === 'jwst') {
        const mirror = new Vector3(1, 0, 0).applyQuaternion(attitude);
        const elongation = angle(mirror, toSun);
        assert.ok(elongation > 85 && elongation < 135, 'JWST mirror stays in its allowed range');
        assert.ok(angle(mirror, direction) < 50, 'JWST mirror faces the camera');
        assert.ok(angle(aim, toSun) < 45 + 1e-6, 'JWST shield is between the telescope and the Sun');
      }
      if (!backdrop[id]) { assert.ok(phase > 35 && phase < 65, id + ' is lit from one side: ' + phase); continue; }
      // The body behind must lie inside a 16:9 picture, right of centre and clear of the craft's own outline.
      const target = system.get(backdrop[id]) ?? sun, behind = way(body, target);
      const right = new Vector3().crossVectors(view.up, direction);
      const depth = -behind.dot(direction), edge = Math.tan(25 * DEG) / lens;
      const px = behind.dot(right) / depth / edge, py = behind.dot(view.up) / depth / edge;
      assert.ok(depth > 0 && px > 0.2 && px < 1.72 && Math.abs(py) < 0.95, `${id}: ${backdrop[id]} at ${px}, ${py}`);
      const off = angle(behind, direction.clone().negate());
      seen.backdrop = [Math.min(seen.backdrop[0], off), Math.max(seen.backdrop[1], off)];
    }
  }
}

// The lens never jumps, is normal by the end of a departure, and leaves an old close-up almost alone.
for (const id of Object.keys(backdrop)) {
  const body = system.get(id), km = c.reachCraftVantage(body).distanceKm;
  let before = c.reachCraftLens(id, km / 4, body.radius), size = Infinity;
  for (let d = km / 4; d < km * 8; d *= 1.01) {
    const lens = c.reachCraftLens(id, d, body.radius);
    assert.ok(Math.abs(lens / before - 1) < 0.025, id + ' lens is continuous');
    assert.ok(lens / d <= size * (1 + 1e-9), id + ' never grows while the camera leaves');
    before = lens; size = lens / d;
  }
  assert.equal(c.reachCraftLens(id, km * 5, body.radius), 1);
}
assert.equal(c.reachCraftLens('iss', 1, 0.055), 1);
assert.equal(c.reachCraftAttitude(system.get('iss'), 2461395), null);

// Fly to each craft, hold, save, reopen and leave.
const capture = run => JSON.parse(JSON.stringify(run.director.capture()));
const route = select(world), has = m.journey.reachCheckpointHasBody(world, route.stops);
const until = (run, test) => { for (let i = 0; i < 4000; i++) { if (test(capture(run))) return;
  const p = capture(run).phase; step(run, Math.max(1e-3, Math.min(p.duration / 8, p.duration - p.elapsed))); } throw new Error('never reached'); };
const off = run => { const body = run.world.get(run.director.capture().destinationId);
  return angle(new Vector3(0, 0, -1).applyQuaternion(run.camera.quaternion), body.position.clone().sub(run.camera.position).normalize()); };
const held = state => ['demonstration', 'dwell', 'observe'].includes(state.phase.kind);
const reopen = state => { const read = m.journey.parseReachJourney(JSON.stringify(state), route, has);
  assert.ok(read, 'save opens: ' + state.destinationId + ' ' + state.phase.kind); return make(read, select, now); };
const run = make(null, select, now);
let saved;
// At 170 AU, rounding used to walk Voyager 1 out of the picture within minutes.
for (const id of ['jwst', 'parker', 'juno', 'voyager1']) {
  until(run, s => s.destinationId === id && s.phase.kind === 'cruise');
  const flight = capture(run);
  const unmoved = reopen(flight).camera.position.distanceTo(run.camera.position);
  assert.ok(unmoved < 1, id + ' save in flight reopens where it was: ' + unmoved);
  const resumed = reopen(flight);
  until(run, s => s.destinationId === id && held(s));
  until(resumed, s => s.destinationId === id && held(s));
  assert.ok(off(run) < 0.01 && off(resumed) < 0.01, id + ' is centred on arrival');
  for (let i = 0; i < 60 * 60; i++) step(run, 1 / 60);
  assert.ok(off(run) < 0.01, id + ' stays centred');
  const state = capture(run), again = reopen(state);
  for (let i = 0; i < 60; i++) step(again, 1 / 60);
  assert.ok(off(again) < 0.01, id + ' stays centred after reopening');
  if (id === 'jwst') saved = state;
}
// A save made while JWST was still drawn exactly on the Sun-Earth line.
world.update(saved.simulation.jd, 0);
const l2 = way(world.star, earth).multiplyScalar(1_500_000).add(earth.position);
const move = l2.clone().sub(jwst.position);
saved.camera.position = saved.camera.position.map((v, i) => v + move.toArray()[i]);
const old = reopen(saved);
assert.ok(old.camera.position.distanceTo(old.world.get('jwst').position) < 1, 'an older JWST save follows it to its orbit');
assert.ok(off(old) < 0.01, 'an older JWST save is still aimed at it');
until(old, s => s.destinationId !== 'jwst' && held(s));
console.log('PASS spacecraft pointing, framing, lens and journeys');
console.log(JSON.stringify(worst, (k, v) => typeof v === 'number' ? Math.round(v * 10) / 10 : v));
