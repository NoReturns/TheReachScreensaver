// Geometry, parameter, route and isolation checks of the Batch 1 candidate, against the real modules.
//   node DeveloperTools/v18-batch01/validate.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { THREE, load, web } from './load.mjs';

const files = [['reach/ReachV18Batch1.ts', '* as batch'], ['reach/ReachV18Systems.ts', '* as orbits'], ['reach/ReachV18Batch1Layers.ts', '* as layers'],
  ['reach/ReachVoyageDirector.ts', '* as director'], ['reach/ReachRecipeRevisions.ts', '* as recipes'], ['reach/ReachPilotRoute.ts', '* as pilot'],
  ['math/frames.ts', '* as frames']];
const on = await load(files, true), off = await load(files, false);
const { V18_SYSTEMS: S, v18Positions, v18Pose } = on.batch, { AU_KM, SUN_KM, EARTH_KM, JUPITER_KM, visibleShare, uncovered, orbitAt } = on.orbits;
const near = (actual, expected, relative, label) => assert.ok(Math.abs(actual / expected - 1) < relative, `${label}: ${actual} against ${expected}`);
const { sweep } = await import('./sweep.mjs');
let checks = 0;
const test = (name, run) => { const note = run(); checks++; console.log('PASS', name + (note ? `: ${note}` : '')); };
const spheres = (id, bjd) => S[id].at(bjd).slice(0, S[id].bodies.length).map((at, i) => ({ at, radius: S[id].bodies[i].radius }));
/** Earth is far along +z. */
const earth = new THREE.Vector3(0, 0, 1e17);
/** Sky separation of two bodies as seen from Earth, in km, with the second in front when depth > 0. */
const sky = (a, b) => ({ apart: Math.hypot(b.x - a.x, b.y - a.y), depth: b.z - a.z });

test('radius ratios follow the published sizes', () => {
  const r = (id, i) => S[id].bodies[i].radius;
  near(r('wd1856', 1) / r('wd1856', 0), 7.86, .03, 'WD 1856 b to its star');
  near(r('kepler16', 0) / r('kepler16', 1), .6489 / .22623, 1e-6, 'Kepler-16 A to B');
  near(r('kepler16', 2) / JUPITER_KM, .7538, 1e-9, 'Kepler-16 b');
  near(r('trappist1', 0) / r('trappist1', 1), .1192 * SUN_KM / (1.116 * EARTH_KM), 1e-9, 'TRAPPIST-1 to b');
  return `WD 1856 b is ${(r('wd1856', 1) / r('wd1856', 0)).toFixed(2)} times its star`;
});
test('orbits agree with the masses (Kepler\'s third law)', () => {
  const GM = 1.32712440018e11, law = (period, mass) => Math.cbrt(GM * mass * (period * 86400 / (2 * Math.PI)) ** 2) / AU_KM;
  near(law(1.407939217, .605), .02085, .04, 'WD 1856 b');
  for (const p of on.batch.TRAPPIST1) near(law(p[1], .0898), p[5], .004, 'TRAPPIST-1 ' + p[0]);
  near(law(41.07758, .6897 + .20255), .22431, .004, 'Kepler-16 AB');
  near(law(228.776, .6897 + .20255), .7048, .006, 'Kepler-16 b');
});
test('periods repeat and distances stay within each ellipse', () => {
  const cases = [['wd1856', 1, 1.407939217, 0, .02085], ...on.batch.TRAPPIST1.map((p, i) => ['trappist1', i + 1, p[1], Math.hypot(p[3], p[4]), p[5]])];
  for (const [id, i, period, e, au] of cases) {
    const t = 2457300.3, a = S[id].at(t)[i], b = S[id].at(t + period)[i];
    assert.ok(a.distanceTo(b) < 2, `${id} ${i} returns after one period`);
    for (let k = 0; k < 40; k++) {
      const r = S[id].at(t + k * period / 40)[i].length() / AU_KM;
      assert.ok(r > au * (1 - e) - 1e-9 && r < au * (1 + e) + 1e-9);
    }
  }
});
test('WD 1856 b grazes its star for the observed time and depth', () => {
  const t0 = 2459038.4358981; let first = null, last = null, least = 1;
  for (let m = -10; m <= 10; m += .01) {
    const b = spheres('wd1856', t0 + m / 1440), share = visibleShare(earth, b[0], b);
    least = Math.min(least, share);
    if (share < 1) { first ??= m; last = m; }
  }
  near(last - first, 7.998, .08, 'transit minutes');
  assert.ok(1 - least > .45 && 1 - least < .70, `depth ${1 - least}`);
  return `${(last - first).toFixed(2)} min and ${(100 * (1 - least)).toFixed(0)}% hidden; observed 8.0 min and 56%`;
});
test('TRAPPIST-1 planets transit at the published times', () => {
  const notes = [];
  on.batch.TRAPPIST1.forEach((p, k) => {
    const t = 2450000 + p[2], b = spheres('trappist1', t), s = sky(b[0].at, b[k + 1].at);
    assert.ok(s.depth > 0 && Math.abs(b[k + 1].at.x) < .02 * b[0].radius, p[0] + ' is centred at its transit time');
    const impact = s.apart / b[0].radius;
    assert.ok(impact < .5, p[0] + ' crosses the disc');
    notes.push(`${p[0]} ${impact.toFixed(2)}`);
  });
  return 'impact parameters ' + notes.join(', ');
});
test('TRAPPIST-1 neighbouring periods keep the published near-resonances', () => {
  const P = on.batch.TRAPPIST1.map(p => p[1]), expected = [8 / 5, 5 / 3, 3 / 2, 3 / 2, 4 / 3, 3 / 2];
  expected.forEach((r, i) => near(P[i + 1] / P[i], r, .02, 'ratio ' + i));
  return expected.map((r, i) => (P[i + 1] / P[i]).toFixed(3)).join(', ');
});
test('planet d sees planet c and planet b cross the star during the visit', () => {
  const found = [];
  for (const [i, name] of [[1, 'b'], [2, 'c'], [4, 'e']]) {
    let inside = false;
    for (let t = 0; t <= 600; t += .25) {
      const all = v18Positions('trappist1', t), from = all[3], a = all[0].clone().sub(from), b = all[i].clone().sub(from);
      const hit = b.length() < a.length() && a.angleTo(b) < S.trappist1.bodies[0].radius / S.trappist1.unit / a.length();
      if (hit && !inside) found.push(`${name} at ${t.toFixed(0)} s`);
      inside = hit;
    }
  }
  assert.ok(found.some(x => x.startsWith('b')) && found.some(x => x.startsWith('c')) && !found.some(x => x.startsWith('e')));
  return found.join(', ');
});
test('Kepler-16: the stars balance about the barycentre and the planet circles both', () => {
  for (let k = 0; k < 60; k++) {
    const t = 2455212 + k * 4.1, [a, b, p, centre] = S.kepler16.at(t);
    assert.ok(a.clone().multiplyScalar(.6897).addScaledVector(b, .20255).length() < 1);
    assert.equal(centre.length(), 0);
    near(p.length() / AU_KM, .7048, .0071, 'planet distance');
    assert.ok(p.length() > 2 * Math.max(a.length(), b.length()));
  }
});
test('Kepler-16: eclipses and the planet\'s transit happen as observed from Earth', () => {
  const primary = spheres('kepler16', 2454965.657623);
  assert.ok(sky(primary[0].at, primary[1].at).depth > 0, 'B is in front at primary eclipse');
  const depth = 1 - visibleShare(earth, primary[0], primary.slice(0, 2));
  near(depth, (.22623 / .6489) ** 2, .1, 'primary eclipse depth');
  // Secondary eclipse: search one orbit for B passing behind A.
  let hidden = 1;
  for (let d = 0; d < 41.1; d += .01) { const b = spheres('kepler16', 2454965.66 + d); hidden = Math.min(hidden, visibleShare(earth, b[1], [b[0], b[1]])); }
  assert.ok(hidden < .01, 'B is fully hidden at secondary eclipse');
  const tr = spheres('kepler16', 2455212.12316), s = sky(tr[0].at, tr[2].at);
  assert.ok(s.depth > 0 && s.apart < tr[0].radius, 'the planet crosses star A at its published time');
  return `B hides ${(100 * depth).toFixed(1)}% of A's disc`;
});
test('two sources light Kepler-16 b from different directions, and eclipses dim them separately', () => {
  const uniforms = { basis: { value: new THREE.Matrix3() }, center: { value: new THREE.Vector3(0, 0, -5) }, pxPerRad: { value: 1158 },
    skyRadius: { value: 1 }, opacity: { value: 1 } };
  const materials = on.layers.makeReachV18Batch1Materials('kepler16', uniforms), u = materials[0].uniforms;
  let widest = 0, dimA = 1, dimB = 1, both = 0;
  for (let t = 0; t < 360; t += .1) {
    on.layers.updateReachV18Batch1Materials('kepler16', materials, t);
    const planet = u.state.value.find(v => v.x === 8), [a, b] = u.star.value;
    widest = Math.max(widest, new THREE.Vector3(a.x, a.y, a.z).angleTo(new THREE.Vector3(b.x, b.y, b.z)) * 180 / Math.PI);
    dimA = Math.min(dimA, planet.z); dimB = Math.min(dimB, planet.w); if (planet.z === 1 && planet.w === 1) both++;
    assert.ok(planet.z >= 0 && planet.z <= 1 && planet.w >= 0 && planet.w <= 1);
  }
  assert.ok(widest > 12 && dimA < .95 && dimA > .7 && dimB < .01 && both > 3000, [widest, dimA, dimB, both].join(' '));
  return `stars up to ${widest.toFixed(1)} degrees apart; light of A falls to ${(100 * dimA).toFixed(0)}%, light of B to ${(100 * dimB).toFixed(0)}%`;
});
test('bodies are drawn nearest first and never overlap', () => {
  for (const id of on.batch.REACH_V18_BATCH1_IDS) {
    const uniforms = { basis: { value: new THREE.Matrix3() }, center: { value: new THREE.Vector3() }, pxPerRad: { value: 1158 }, skyRadius: { value: 1 }, opacity: { value: 1 } };
    const materials = on.layers.makeReachV18Batch1Materials(id, uniforms), { body, state } = materials[0].uniforms;
    let closest = Infinity;
    for (let t = 0; t <= 620; t += 2) {
      const { eye } = v18Pose(id, t);
      uniforms.center.value.copy(eye).negate();
      on.layers.updateReachV18Batch1Materials(id, materials, t);
      const d = body.value.map(v => new THREE.Vector3(v.x, v.y, v.z).distanceTo(eye));
      for (let i = 1; i < d.length; i++) assert.ok(d[i] >= d[i - 1], id + ' order');
      assert.equal(new Set(body.value.map(v => `${v.x},${v.y},${v.z}`)).size, S[id].bodies.length);
      body.value.forEach((v, i) => { closest = Math.min(closest, d[i] / v.w); });
      for (let i = 0; i < d.length; i++) for (let j = 0; j < i; j++)
        assert.ok(new THREE.Vector3(...body.value[i]).distanceTo(new THREE.Vector3(...body.value[j])) > body.value[i].w + body.value[j].w);
    }
    assert.ok(closest > 3, `${id} camera clearance ${closest}`);
    assert.equal(state.value.length, S[id].bodies.length);
  }
});
test('eclipse shares are right at known overlaps', () => {
  assert.equal(uncovered(1, 2, 0), 0); assert.equal(uncovered(1, 1, 2), 1); near(uncovered(1, .5, 0), .75, 1e-12, 'annular');
  near(uncovered(1, 1, 1), 1 - .3910022, 1e-5, 'equal discs one radius apart');
});
test('the camera moves smoothly through the demonstration and a ten-minute visit', () => {
  const notes = [];
  for (const id of on.batch.REACH_V18_BATCH1_IDS) {
    let fastest = 0, jolt = 0, previous = null, before = null;
    for (let t = 0; t <= 620; t += .05) {
      const p = v18Pose(id, t), look = p.look.clone();
      if (previous) {
        const turn = look.angleTo(previous) * 180 / Math.PI / .05;
        fastest = Math.max(fastest, turn);
        if (before !== null) jolt = Math.max(jolt, Math.abs(turn - before));
        before = turn;
      }
      previous = look;
      assert.ok(Number.isFinite(p.eye.length() + p.up.length()));
    }
    assert.ok(fastest < 13 && jolt < .6, `${id} ${fastest} ${jolt}`);
    const start = v18Pose(id, 0), soon = v18Pose(id, .05);
    assert.ok(start.eye.distanceTo(soon.eye) / start.eye.length() < 1e-3, id + ' starts from rest, where the cruise ends');
    notes.push(`${id} turns at most ${fastest.toFixed(1)} degrees/s`);
  }
  return notes.join('; ');
});
test('every pose depends only on the clock', () => {
  for (const id of on.batch.REACH_V18_BATCH1_IDS) for (const t of [3.3, 77.7, 301.2]) {
    const a = v18Pose(id, t); v18Pose(id, 12); const b = v18Pose(id, t);
    assert.deepEqual([a.eye.toArray(), a.look.toArray()], [b.eye.toArray(), b.look.toArray()]);
  }
});
test('without the build flag the production voyage is unchanged', () => {
  const stops = r => r.director.REACH_DESTINATION_JUMP_STOPS.map(s => s.id), route = r => r.director.REACH_PRODUCTION_ROUTE.stops.map(s => s.id);
  assert.equal(stops(off).length, 250); assert.equal(route(off).length, 250);
  assert.ok(![...stops(off), ...route(off)].some(id => id.includes('v18')));
  assert.deepEqual(stops(on).slice(0, 250), stops(off));
  assert.deepEqual(stops(on).slice(250), ['l-v18-wd1856', 'l-v18-trappist1', 'l-v18-kepler16']);
  assert.deepEqual(route(on).filter(id => !id.includes('v18')), route(off));
  assert.equal(route(on).length, 253);
});
test('each candidate stands between its planned neighbours in the journey that is flown', () => {
  // The journey follows ReachAudit02Order.json (D-H). REACH_PRODUCTION_ROUTE is the older stop registry: it supplies the
  // stop definitions, in another order, so its neighbours say nothing about the journey.
  const anything = new Proxy(function () {}, { get: (_, key) => key === Symbol.toPrimitive ? () => 1 : key === Symbol.iterator ? function* () {} : anything, apply: () => anything, construct: () => anything });
  const order = r => r.pilot.reachAstronomicalPilotRoute(anything, 'D-H', anything).stops.map(stop => stop.id);
  const flown = order(on), accepted = order(off), names = new Map(on.director.REACH_PRODUCTION_ROUTE.stops.map(stop => [stop.id, stop.label ?? stop.id]));
  assert.deepEqual(accepted, JSON.parse(readFileSync(resolve(web, 'src/reach/ReachAudit02Order.json'), 'utf8')));
  assert.deepEqual(flown.filter(id => !id.includes('v18')), accepted);
  const expected = [['star:c83130', 'l-v18-trappist1', 'l-v18-wd1856', 'l-v17-hr8799'], ['star:c10818', 'l-v18-kepler16', 'l-m27']];
  return expected.map(run => {
    const i = flown.indexOf(run[0]);
    assert.deepEqual(flown.slice(i, i + run.length), run);
    return run.map(id => names.get(id)).join(' > ');
  }).join('; ');
});
test('accepted recipe revisions are unchanged and each new one is a candidate', () => {
  const all = r => [...r.recipes.REACH_RECIPE_REVISIONS.values()].flatMap(revisions => [...revisions.values()]);
  const a = all(off), b = all(on), key = x => `${x.recipeId}@${x.revision}`;
  assert.ok(a?.length, 'revision list found');
  const added = b.filter(x => x.recipeId.startsWith('l-v18-'));
  assert.deepEqual(JSON.parse(JSON.stringify(b.filter(x => !x.recipeId.startsWith('l-v18-')))), JSON.parse(JSON.stringify(a)));
  assert.deepEqual(added.map(x => [key(x), x.status]), on.batch.REACH_V18_BATCH1_STOPS.map(s => [s.id + '@1', 'candidate']));
  return `${a.length} existing revisions compared`;
});
test('no new star is already drawn by the star catalogue', () => {
  const raw = readFileSync(resolve(web, 'public/data/stars.bin')), data = new DataView(raw.buffer, raw.byteOffset, raw.byteLength), notes = [];
  for (const id of on.batch.REACH_V18_BATCH1_IDS) {
    const [ra, dec, pc] = on.batch.REACH_V18_BATCH1_INFO[id].anchor, here = on.frames.raDecToScene(ra, dec), p = new THREE.Vector3();
    let best = [9, 0], nearest = Infinity;
    for (let i = 1; i < data.getUint32(8, true); i++) {
      p.set(...[0, 4, 8].map(k => data.getFloat32(12 + i * 24 + k, true)));
      const angle = p.angleTo(here) * 180 / Math.PI;
      if (angle < best[0]) best = [angle, p.length()];
      nearest = Math.min(nearest, p.distanceTo(here.clone().multiplyScalar(pc)));
    }
    assert.ok(best[0] > .02 || Math.abs(best[1] / pc - 1) > .3, `${id} repeats a catalogue star ${best}`);
    notes.push(`${id}: nearest on the sky ${best[0].toFixed(2)} degrees (at ${best[1].toFixed(0)} pc), nearest in space ${nearest.toFixed(1)} pc`);
  }
  return notes.join('; ');
});
/** Lit share of the disc of the observed planet, 0 to 1. */
const lit = (id, body, t) => { const all = v18Positions(id, t), p = all[body];
  return .5 + .5 * Math.cos(all[0].clone().sub(p).angleTo(v18Pose(id, t).eye.sub(p))); };
const HOME = { wd1856: 1, trappist1: 3, kepler16: 2 };
test('an ordinary visit shows a well-lit planet for at least half of its observation', () => Object.entries(HOME).map(([id, body]) => {
  const { hold } = on.batch.REACH_V18_BATCH1_INFO[id], shares = [];
  for (let t = hold; t <= 480; t++) shares.push(lit(id, body, t));
  const part = over => Math.round(100 * shares.filter(x => x >= over).length / shares.length), mean = shares.reduce((a, b) => a + b) / shares.length;
  assert.ok(mean > .4 && part(.3) >= 50 && Math.max(...shares) > .9, `${id} ${mean} ${part(.3)}`);
  return `${id} mean ${(100 * mean).toFixed(0)}% lit, at least 30% lit for ${part(.3)}% of the time`;
}).join('; '));
test('at TRAPPIST-1 d the camera circles against the orbit, as seen against the stars', () => {
  const { hold } = on.batch.REACH_V18_BATCH1_INFO.trappist1, sun = t => { const all = v18Positions('trappist1', t); return all[0].clone().sub(all[3]); };
  const a = sun(300), b = sun(300.1), orbit = Math.sign(a.x * b.z - a.z * b.x); let slow = 9, fast = 0;
  for (let t = hold + 20; t < hold + 454; t += .5) {
    const p = v18Pose('trappist1', t).eye, q = v18Pose('trappist1', t + .1).eye;
    const turn = Math.atan2(p.x * q.z - p.z * q.x, p.x * q.x + p.z * q.z) * 1800 / Math.PI * -orbit;
    slow = Math.min(slow, turn); fast = Math.max(fast, turn);
  }
  assert.ok(slow > 0 && fast < 1.5, `${slow} ${fast}`);
  return `${slow.toFixed(2)} to ${fast.toFixed(2)} degrees/s, always opposite`;
});
test('WD 1856: the approach lines the planet up behind its star, reveals it, then sets them in opposite corners', () => {
  const view = t => { const { eye, look, up } = v18Pose('wd1856', t), right = new THREE.Vector3().crossVectors(look, up).normalize(), top = new THREE.Vector3().crossVectors(right, look);
    return v18Positions('wd1856', t).slice(0, 2).map(p => { const v = p.sub(eye), z = v.dot(look); return { x: 960 + 1158 * v.dot(right) / z, y: 540 - 1158 * v.dot(top) / z, far: v.length(), z }; }); };
  const behind = view(18), shown = view(38), side = view(72), settled = view(170);
  assert.ok(behind[0].far < behind[1].far && Math.hypot(behind[0].x - behind[1].x, behind[0].y - behind[1].y) < 90);
  for (const [star, planet] of [shown, side, settled]) assert.ok(star.z > 0 && planet.z > 0 && star.x > 0 && planet.x < 1920 && planet.x - star.x > 400);
  for (const [star, planet] of [side, settled]) assert.ok(star.x < 640 && star.y < planet.y - 250 && planet.x > 1280);
  return `star at ${settled[0].x | 0}, ${settled[0].y | 0} and planet at ${settled[1].x | 0}, ${settled[1].y | 0} of 1920 x 1080`;
});
test('WD 1856: the edge of the planet visibly cuts across the star, within the guided sequence', () => {
  const { lens } = S.wd1856.path, { hold } = on.batch.REACH_V18_BATCH1_INFO.wd1856, unit = S.wd1856.unit;
  let least = 1, when = 0, first = null, last = null, size = 0, edge = 0;
  for (let t = lens.from[1]; t <= lens.to[0]; t += .05) {
    const { eye } = v18Pose('wd1856', t), b = v18Positions('wd1856', t).slice(0, 2).map((at, i) => ({ at, radius: S.wd1856.bodies[i].radius / unit }));
    const share = visibleShare(eye, b[0], b), power = on.orbits.lensPower(lens, t, eye.length());
    assert.ok(b[1].at.distanceTo(eye) < b[0].at.distanceTo(eye), 'the planet is in front');
    if (share < least) { least = share; when = t; size = 1158 * power * b[0].radius / b[0].at.distanceTo(eye); edge = 1158 * power / eye.length(); }
    if (share < 1) { first ??= t; last = t; }
  }
  assert.ok(1 - least > .5 && 1 - least < .62, `hidden ${1 - least}`);
  assert.ok(size > 20 && last - first > 8 && first > lens.from[1] + 3 && last < lens.to[0] - 3 && lens.to[1] < hold && hold < 240);
  near(edge / size, S.wd1856.bodies[1].radius / S.wd1856.bodies[0].radius * (150 + 46.1) / 150, .01, 'the magnifier keeps true proportions');
  for (const t of [0, 40, lens.from[0], lens.to[1], hold, 300, 900]) assert.equal(on.orbits.lensPower(lens, t, 150), 1);
  assert.ok(!('lens' in S.trappist1.path) && !('lens' in S.kepler16.path));
  return `up to ${(100 - 100 * least).toFixed(0)}% hidden at ${when.toFixed(0)} s, from ${first.toFixed(1)} to ${last.toFixed(1)} s; star ${size.toFixed(0)} and planet ${edge.toFixed(0)} pixels radius`;
});
test('Kepler-16: in every round the planet stands between its two suns', () => {
  const runs = []; let seconds = 0;
  for (let t = 76; t < 76 + 2 * 438; t += .5) {
    const { eye, look, up } = v18Pose('kepler16', t), right = new THREE.Vector3().crossVectors(look, up).normalize();
    const [a, b, p] = v18Positions('kepler16', t).map(q => { const v = q.sub(eye), z = v.dot(look); return z > 0 ? 1158 * v.dot(right) / z : NaN; });
    const edge = 1158 / v18Positions('kepler16', t)[2].distanceTo(eye);
    if (Math.min(a, b) < p - edge && Math.max(a, b) > p + edge && Math.max(Math.abs(a), Math.abs(b)) < 960) { if (!seconds) runs.push([t, 0]); seconds += .5; runs.at(-1)[1] = seconds; } else seconds = 0;
  }
  assert.ok(runs.filter(([, s]) => s > 12).length >= 2, JSON.stringify(runs));
  return runs.map(([t, s]) => `${s.toFixed(0)} s from ${t.toFixed(0)} s`).join(', ');
});
test('a departure at any moment passes no body closely', () => Object.entries(HOME).map(([id, body]) => {
  const { hold, visibility } = on.batch.REACH_V18_BATCH1_INFO[id], bodies = S[id].bodies; let worst = [0, 0, ''];
  for (let start = hold; start <= hold + 480; start += 2) {
    const offset = v18Pose(id, start).eye, r0 = offset.length(), rate = on.batch.v18TurnRate(id, start), T = on.batch.V18_DEPARTURE_SECONDS;
    for (let k = 0; k <= 320; k++) {
      const u = k / 320, s = u * u * (3 - 2 * u), eye = offset.clone().applyAxisAngle(on.orbits.SYSTEM_POLE, rate * T * (u - u * u + u ** 3 / 3)).setLength(r0 * (visibility / r0) ** s);
      v18Positions(id, start + u * T).slice(0, bodies.length).forEach((p, i) => {
        if (i === body) return;
        const size = 1158 * bodies[i].radius / S[id].unit / p.distanceTo(eye);
        if (size > worst[0]) worst = [size, start, bodies[i].name];
      });
    }
  }
  assert.ok(worst[0] < 60, `${id} ${worst}`);
  return `${id}: largest other body ${worst[2]} at ${worst[0].toFixed(0)} pixels radius`;
}).join('; '));
test('no settled observation has a fast-moving planet', () => Object.keys(HOME).map(id => {
  const { hold } = on.batch.REACH_V18_BATCH1_INFO[id], rows = sweep(id, hold + 480, hold);
  const planets = rows.filter(([, , name]) => !S[id].bodies.find(b => b.name === name).star)[0];
  assert.ok(planets[0] < 60, `${id} ${planets}`);
  return `${id} at most ${planets[0].toFixed(0)} pixels/s`;
}).join('; '));

test('no planet rushes across the picture at close range', () => ['wd1856', 'trappist1', 'kepler16'].map(id => {
  const [speed, t, name] = sweep(id, 400)[0];
  assert.ok(speed < 800, `${id}: ${name} moves ${speed | 0} pixels/s at ${t.toFixed(1)} s`);
  return `${id} at most ${speed | 0} pixels/s`;
}).join('; '));
test('the flag is off in the normal build configuration', () => {
  const text = readFileSync(resolve(web, 'src/reach/ReachV18Batch1Flag.ts'), 'utf8');
  assert.match(text, /__REACH_V18_BATCH1__/);
  assert.doesNotMatch(readFileSync(resolve(web, 'vite.config.ts'), 'utf8'), /V18_BATCH1/);
});
console.log(checks + ' checks passed');
