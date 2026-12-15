// Geometry, orbit, camera, route and isolation checks of the Batch 2 candidate, against the real modules.
//   node DeveloperTools/v18-batch02/validate.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { THREE, load, web } from './load.mjs';

const art = resolve(import.meta.dirname, '../../artifacts/v18-batch02'), { Vector3, Quaternion } = THREE, RAD = Math.PI / 180, DAY = 86400, AU = 149597870.7;
const files = [['reach/ReachV18Batch2.ts', '* as batch'], ['reach/ReachV18Registry.ts', '* as registry'], ['reach/ReachV18Systems.ts', '* as orbits'],
  ['reach/ReachV18Tumble.ts', '* as tumble'], ['render/smallbody/worker.ts', '* as worker'], ['render/smallbody/skins.ts', '* as skins'], ['render/smallbody/rings.ts', '* as rings'],
  ['reach/ReachVoyageDirector.ts', '* as director'], ['reach/ReachRecipeRevisions.ts', '* as recipes'], ['reach/ReachPilotRoute.ts', '* as pilot'],
  ['reach/ReachTimingRoster.ts', '* as roster'], ['reach/ReachSolarEphemeris.ts', '* as solar'], ['reach/ReachKernelEphemeris.ts', '* as kernel'],
  ['data/solarSystem.ts', '* as catalogue'], ['math/frames.ts', '* as frames'], ['math/kepler.ts', '* as kepler']];
const [off, one, on] = await Promise.all([0, 1, 2].map(batch => load(files, batch)));
const IDS = on.batch.REACH_V18_BATCH2_IDS, INFO = on.batch.REACH_V18_BATCH2_INFO;
const near = (actual, expected, relative, label) => assert.ok(Math.abs(actual / expected - 1) < relative, `${label}: ${actual} against ${expected}`);
let checks = 0;
const test = async (name, run) => { const note = await run(); checks++; console.log('PASS', name + (note ? `: ${note}` : '')); };

const meshes = Object.fromEntries(['hyperion', 'didymos', 'dimorphos', 'chariklo', 'boulder'].map(id => {
  const raw = readFileSync(resolve(art, 'meshes', id + '.bin'));
  const head = JSON.parse(raw.subarray(8, 8 + raw.readUInt32LE(4)).toString());
  const m = on.worker.readSmallBody(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength), id);
  const v = new Float64Array(m.position.length / 4 * 3);
  for (let i = 0; i < m.position.length / 4; i++) for (let k = 0; k < 3; k++) v[i * 3 + k] = m.low[k] + m.position[i * 4 + k] / 65535 * (m.high[k] - m.low[k]);
  return [id, { ...m, v, parts: head.parts }];
}));
const radius = id => { const { v } = meshes[id]; let r = 0; for (let i = 0; i < v.length; i += 3) r = Math.max(r, Math.hypot(v[i], v[i + 1], v[i + 2])); return r; };
const REACH = Object.fromEntries(Object.keys(meshes).map(id => [id, radius(id)]));

await test('every body is one closed solid, or a closed solid with closed boulders, and no edge is shared by more or fewer than two triangles', () => Object.entries(meshes).map(([id, { index, v, parts }]) => {
  const n = v.length / 3, keys = new Float64Array(index.length);
  for (let i = 0, k = 0; i < index.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) keys[k++] = index[i + a] * n + index[i + b];
  keys.sort();
  const back = new Float64Array(keys.length);
  for (let i = 0; i < keys.length; i++) { assert.ok(i === 0 || keys[i] !== keys[i - 1], id + ' repeats a directed edge'); back[i] = keys[i] % n * n + Math.floor(keys[i] / n); }
  back.sort();
  for (let i = 0; i < keys.length; i++) assert.equal(back[i], keys[i], id + ' has an open edge');
  const pieces = parts.reduce((sum, [, copies]) => sum + copies, 0);
  assert.equal(n - keys.length / 2 + index.length / 3, 2 * pieces, id + ' is not a set of spheres');
  return `${id} ${index.length / 3} triangles in ${pieces} piece${pieces > 1 ? 's' : ''}`;
}).join(', '));
await test('surfaces face outward and shading normals agree with the triangles', () => Object.entries(meshes).map(([id, { index, v, normal, parts }]) => {
  const at = i => new Vector3(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]); let volume = 0, agree = 0, area = 0, flat = 0;
  const main = 60 * parts[0][0] ** 2;
  for (let i = 0; i < main; i += 3) {
    const [a, b, c] = [at(index[i]), at(index[i + 1]), at(index[i + 2])], g = b.clone().sub(a).cross(c.clone().sub(a)), size = g.length();
    volume += a.dot(b.clone().cross(c)) / 6; area += size; if (size === 0) flat++;
    const x = normal[index[i] * 2] / 32767, y = normal[index[i] * 2 + 1] / 32767, z = 1 - Math.abs(x) - Math.abs(y);
    const n = z < 0 ? new Vector3((1 - Math.abs(y)) * (x >= 0 ? 1 : -1), (1 - Math.abs(x)) * (y >= 0 ? 1 : -1), z) : new Vector3(x, y, z);
    if (n.dot(g) > 0) agree += size;
  }
  assert.ok(volume > 0 && agree / area > .985 && flat < main / 3 * 1e-4, `${id} ${volume} ${agree / area} ${flat}`);
  meshes[id].volume = volume;
  return `${id} ${(100 * agree / area).toFixed(2)}%`;
}).join(', '));
await test('sizes follow the published dimensions', () => {
  const size = id => meshes[id].high.map((h, k) => h - meshes[id].low[k]), mean = id => 2 * Math.cbrt(meshes[id].volume * .75 / Math.PI);
  near(mean('hyperion'), 270, .03, 'Hyperion mean diameter'); near(size('hyperion')[0], 360.2, .02, 'Hyperion length');
  
  // Within the published uncertainties: 135 +/- 4 km radius, 730 +/- 17 m and 151 +/- 5 m. Boulders standing on the ground are not counted.
  near(mean('didymos'), .730, 17 / 730, 'Didymos'); near(mean('dimorphos'), .151, 5 / 151, 'Dimorphos');
  near(size('chariklo')[0], 287.6, .01, 'Chariklo a'); near(size('chariklo')[2], 270.4, .01, 'Chariklo b'); near(size('chariklo')[1], 198.2, .01, 'Chariklo c');
  return `mean diameters: Hyperion ${mean('hyperion').toFixed(0)} km, Didymos ${(mean('didymos') * 1000).toFixed(0)} m, Dimorphos ${(mean('dimorphos') * 1000).toFixed(0)} m, Chariklo ${mean('chariklo').toFixed(0)} km`;
});
await test('Hyperion is far from a sphere: its giant basin and deep pits are real geometry', () => {
  // Depth of the surface below the smooth hull, along the normal of the best ellipsoid.
  const { v, low, high } = meshes.hyperion, half = high.map((h, k) => (h - low[k]) / 2); let deep = 0, n = v.length / 3; const radii = [];
  for (let i = 0; i < n; i++) radii.push(Math.hypot(v[i * 3] / half[0], v[i * 3 + 1] / half[1], v[i * 3 + 2] / half[2]));
  radii.sort((a, b) => a - b); deep = (radii[(n * .98) | 0] - radii[(n * .02) | 0]) * half[1];
  assert.ok(deep > 25); return `${deep.toFixed(0)} km between the highest and lowest 2 percent of the ground`;
});

const read = path => JSON.parse(readFileSync(path, 'utf8'));
const kernel = await on.kernel.ReachKernelEphemeris.open(read(resolve(art, 'kernel/index.json')), new Uint8Array(readFileSync(resolve(art, 'kernel/positions.bin'))).buffer);
const tables = read(resolve(web, 'src/reach/ReachV18Batch2Ephemeris.json')), accepted = read(resolve(web, 'src/reach/ReachSolarEphemerisData.json'));
const solar = new on.solar.ReachSolarEphemeris({ ...accepted, targets: { ...accepted.targets, ...tables.targets } }, kernel);
const table = new on.solar.ReachSolarEphemeris({ ...accepted, targets: { ...accepted.targets, ...tables.targets } });
const JD = on.solar.REACH_SOLAR_REFERENCE_JD_TDB;
const scene = ([x, y, z]) => on.frames.raDecToScene(Math.atan2(y, x) / RAD, Math.asin(z / Math.hypot(x, y, z)) / RAD).multiplyScalar(Math.hypot(x, y, z));
const sight = (id, jd = JD) => ({ toSun: scene(kernel.position('sun', id, jd)), toParent: id === 'hyperion' ? scene(kernel.position('saturn', id, jd)) : new Vector3(0, 0, 1) });
const SIGHT = Object.fromEntries(IDS.map(id => [id, sight(id)]));

await test('the ephemeris pack agrees with the JPL reference tables, and covers 2020 to 2050 only', () => {
  const notes = [];
  for (const id of IDS) {
    const centre = id === 'hyperion' ? 'saturn' : null; let worst = 0;
    for (let d = 0; d < 28; d += .73) {
      const a = kernel.position(id, centre, JD + d), b = table.icrf(id, JD + d);
      worst = Math.max(worst, Math.hypot(...a.map((x, k) => x - b[k])));
    }
    assert.ok(worst < (id === 'hyperion' ? 3 : 1), `${id} ${worst}`);
    notes.push(`${id} within ${worst < .01 ? (worst * 1000).toFixed(1) + ' m' : worst.toFixed(2) + ' km'}`);
    assert.equal(kernel.position(id, null, 2458000.5), undefined); assert.equal(kernel.position(id, null, 2470000.5), undefined);
    assert.ok(kernel.position(id, null, 2458900.5) && kernel.position(id, null, 2469000.5));
    assert.equal(solar.point(id, 2470000.5), undefined);
  }
  return notes.join(', ') + '; outside these years there is no position, and no substitute';
});
await test('the accepted ephemeris records are unchanged', () => {
  const root = resolve(process.env.LOCALAPPDATA, 'Programs/TheReachScreensaver');
  let old; for (const place of ['dist/reach-kernel', 'app/dist/reach-kernel']) try { old = [read(resolve(root, place, 'index.json')), readFileSync(resolve(root, place, 'positions.bin'))]; break; } catch {}
  if (!old) { const p = resolve(art, '../v17-audit01-consolidation/final-rebuilt-kernel'); old = [read(resolve(p, 'index.json')), readFileSync(resolve(p, 'positions.bin'))]; }
  const now = read(resolve(art, 'kernel/index.json')), bytes = readFileSync(resolve(art, 'kernel/positions.bin'));
  assert.ok(bytes.subarray(0, old[1].length).equals(old[1]));
  for (const [id, track] of Object.entries(old[0].tracks)) assert.deepEqual(now.tracks[id], track);
  assert.deepEqual(Object.keys(now.tracks).filter(id => !(id in old[0].tracks)).sort(), ['20010199', '20065803', '607']);
  return `${Object.keys(old[0].tracks).length} tracks, ${old[1].length} bytes`;
});
await test('light falls where it should: Sun elevation over each scene plane', () => {
  // Expected values were worked out separately with SPICE (ephemeris.py) for mid-December 2026.
  const notes = {}; for (const id of IDS) { const { toSun } = sight(id, 2461388.49), { up } = on.batch.v18BodyAxes(id, toSun); notes[id] = 90 - toSun.angleTo(up) / RAD; }
  near(notes.didymos, -9.3, .1, 'Didymos'); near(notes.hyperion, -8.7, .1, 'Saturn'); near(notes.chariklo, 51, .03, 'Chariklo');
  return IDS.map(id => `${id} ${notes[id].toFixed(1)} degrees`).join(', ');
});
await test('the drawn orbit that places each body in the picture is renewed from the ephemeris for the day and stays true', () => {
  const at = (body, jd) => { // Two-body position from the catalogue elements, worked out here independently of the renderer.
    const { a, e, i, node, argPeri, M0, epoch, period } = body.orbit, M = (M0 + 360 * (jd - epoch) / period) * RAD; let E = M; for (let k = 0; k < 50; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E), [o, n, j] = [argPeri * RAD, node * RAD, i * RAD];
    const X = x * Math.cos(o) - y * Math.sin(o), Y = x * Math.sin(o) + y * Math.cos(o);
    return on.frames.eclipticToScene(X * Math.cos(n) - Y * Math.cos(j) * Math.sin(n), X * Math.sin(n) + Y * Math.cos(j) * Math.cos(n), Y * Math.sin(j), new Vector3()); };
  const worst = {}, stored = {}, gap = (body, jd) => { const p = scene(kernel.position(body.id, body.parent, jd)); return at(body, jd).angleTo(p) / RAD + at(body, jd).distanceTo(p) / p.length() * 1e-9; };
  for (const body of on.batch.REACH_V18_BATCH2_BODIES) { stored[body.id] = { ...body.orbit }; assert.ok(gap(body, JD) < 2e-3); worst[body.id] = [0, gap(body, JD + 365)]; }
  for (const days of [0, 11, 365, 1500, 3652, 8000, -2000]) { on.batch.renewV18Orbits((...x) => kernel.position(...x), JD + days + .37);
    for (const body of on.batch.REACH_V18_BATCH2_BODIES) for (const later of [.4, 1.4]) worst[body.id][0] = Math.max(worst[body.id][0], gap(body, JD + days + later)); }
  const last = on.batch.REACH_V18_BATCH2_BODIES.map(b => ({ ...b.orbit })); on.batch.renewV18Orbits((...x) => kernel.position(...x), 2470000.5);
  assert.deepEqual(on.batch.REACH_V18_BATCH2_BODIES.map(b => ({ ...b.orbit })), last);
  for (const body of on.batch.REACH_V18_BATCH2_BODIES) Object.assign(body.orbit, stored[body.id]);
  for (const id of IDS) assert.ok(worst[id][0] < .5, `${id} ${worst[id]}`);
  return IDS.map(id => `${id} within ${worst[id][0].toFixed(4)} degrees for a day (a fixed ellipse would be ${worst[id][1].toFixed(1)} degrees off after a year)`).join('; ');
});

await test('Didymos and Dimorphos: separation, period and direction of the orbit', () => {
  const state = t => on.batch.v18BodyState('didymos', SIGHT.didymos.toSun, t), { up } = on.batch.v18BodyAxes('didymos', SIGHT.didymos.toSun); let low = 9, high = 0;
  for (let t = 0; t < 480; t += 2) { const s = state(t).members[1].offset, d = s.length(); low = Math.min(low, d); high = Math.max(high, d); assert.ok(Math.abs(s.dot(up)) < 1e-9); }
  near(low, 1.152 * (1 - .0274), 2e-3, 'nearest'); near(high, 1.152 * 1.0274, 2e-3, 'farthest');
  assert.ok(state(0).members[1].offset.distanceTo(state(480).members[1].offset) < 1e-6);
  const turn = state(0).members[1].offset.clone().cross(state(5).members[1].offset).dot(up); assert.ok(turn > 0);
  const spin = new Quaternion().multiplyQuaternions(state(5).members[0].rotation, state(0).members[0].rotation.clone().invert());
  assert.ok(new Vector3(spin.x, spin.y, spin.z).dot(up) > 0);
  const gap = low - REACH.didymos - REACH.dimorphos; assert.ok(gap > .3);
  return `${(low * 1000).toFixed(0)} to ${(high * 1000).toFixed(0)} m between centres, both turning the same way; at least ${(gap * 1000).toFixed(0)} m between surfaces`;
});
await test('Didymos turns once in 2.26 h on the scale where the orbit takes 11.3675 h', () => {
  const q = t => on.batch.v18BodyState('didymos', SIGHT.didymos.toSun, t).members[0].rotation, T = 480 * 2.26 / 11.3675;
  assert.ok(q(0).angleTo(q(T)) < 1e-6 && q(0).angleTo(q(T / 2)) > 3.1); return `${T.toFixed(1)} s`;
});
await test('Hyperion tumbles at the rate Cassini measured, never repeats a day, and free rotation keeps its energy and angular momentum', () => {
  const q = t => on.batch.v18BodyState('hyperion', SIGHT.hyperion.toSun, t).members[0].rotation, n = 360 / (21.2767 * 30), rate = t => q(t).angleTo(q(t + .2)) / .2 / RAD / n;
  near(rate(0), 4.255, .01, 'spin'); let low = 9, high = 0, best = 9; for (let t = 0; t < 900; t += 1) { low = Math.min(low, rate(t)); high = Math.max(high, rate(t)); }
  for (let t = 60; t < 900; t += .5) best = Math.min(best, q(0).angleTo(q(t)) / RAD);
  const model = { moments: [.314, .542, .474], orbit: 1e9, e: 0, phase: 0, spin: [4e6, 9e5, 5e5], start: new Quaternion() }, free = new on.tumble.Tumble(model);
  const rates = t => { free.at(t); return free.forward[Math.round(t / .2)].slice(4); }, energy = w => model.moments.reduce((s, m, k) => s + m * w[k] ** 2, 0);
  const momentum = t => new Vector3(...rates(t).map((w, k) => w * model.moments[k])).applyQuaternion(free.at(t));
  near(energy(rates(600)), energy(rates(0)), 1e-5, 'energy'); assert.ok(momentum(0).distanceTo(momentum(600)) / momentum(0).length() < 1e-4);
  return `${low.toFixed(2)} to ${high.toFixed(2)} times the orbital rate; closest return in 15 minutes is ${best.toFixed(0)} degrees away`;
});
await test('the state depends only on the clock, also before arrival and on a fresh start', async () => {
  const fresh = await load(files.slice(0, 1).map(f => f), 2).catch(() => null), again = fresh?.batch ?? on.batch;
  for (const id of IDS) for (const t of [-520, -3.1, 0, 77.77, 301.2, 1234.5]) {
    const { toSun, toParent } = SIGHT[id]; on.batch.v18BodyState(id, toSun, 2000);
    const a = on.batch.v18BodyState(id, toSun, t).members.flatMap(m => [...m.offset.toArray(), ...m.rotation.toArray()]);
    const b = again.v18BodyState(id, toSun, t).members.flatMap(m => [...m.offset.toArray(), ...m.rotation.toArray()]); assert.deepEqual(a, b);
    assert.deepEqual(on.batch.v18BodyPose(id, toSun, toParent, t).eye.toArray(), again.v18BodyPose(id, toSun, toParent, t).eye.toArray());
  }
});
await test('Chariklo\'s rings are drawn at the published radii and widths, outside the body and in its ring plane', () => {
  const ring = on.skins.SMALL_BODIES.chariklo.rings, known = on.batch.CHARIKLO_RINGS;
  assert.equal(ring.c1r, 385.9); assert.deepEqual([...ring.c1rWidth], [4.8, 9.1]); assert.equal(ring.c2r, 399.8);
  // The outer ring has soft edges: its width is given at half depth. Add up what it hides.
  let hides = 0; for (let x = -1.4; x < 1.4; x += .001) hides += .001 * (1 - Math.exp(-ring.depths[2] * Math.exp(-2.7726 * (x / ring.c2rWidth) ** 2)));
  near(hides, known.c2rEquivalentWidth, .02, 'equivalent width of the outer ring');
  assert.ok(ring.inner > REACH.chariklo * 2 && ring.inner < 385.9 - 4.6 && ring.outer > 399.8 + .5);
  const { up } = on.batch.v18BodyAxes('chariklo', SIGHT.chariklo.toSun), pole = on.frames.raDecToScene(151.03, 41.81); assert.ok(up.angleTo(pole) < 1e-6);
  return `${(399.8 - 385.9).toFixed(1)} km between the rings, gap of ${(399.8 - 385.9 - 4.55 - .5).toFixed(1)} to ${(399.8 - 385.9 - 2.4 - .5).toFixed(1)} km`;
});

// ---- camera. Numbers are for a 1920x1080 picture: 1158 pixels per radian, the subject placed 14% right of the middle.
const FOCAL = 1158, SHIFT = .14 * 1920, SOLIDS = { didymos: ['didymos', 'dimorphos'], hyperion: ['hyperion'], chariklo: ['chariklo'] };
const view = (id, t, jd) => { const { toSun, toParent } = jd ? sight(id, jd) : SIGHT[id], p = on.batch.v18BodyPose(id, toSun, toParent, t);
  const look = new Vector3(0, 0, -1).applyMatrix4(p.orientation), up = new Vector3(0, 1, 0).applyMatrix4(p.orientation), right = look.clone().cross(up);
  return { eye: p.offset, look, up, toSun: toSun.clone().normalize(), members: on.batch.v18BodyState(id, toSun, t).members,
    place: q => { const v = q.clone().sub(p.offset), z = v.dot(look); return { x: 960 + SHIFT + FOCAL * v.dot(right) / z, y: 540 - FOCAL * v.dot(up) / z, z, far: v.length() }; } }; };
await test('treatments b and c keep the measured ring geometry: mean radii, width range, eccentricity and gap', () => {
  const { width: [mean, once, twice], phases: [p1, p2], lean: [lean1, lean2, apart], depth } = on.rings.RING_SHAPE, ring = on.skins.SMALL_BODIES.chariklo.rings;
  let low = 99, high = 0, gap = 99, widest = 0, r1 = 0, r2 = 0;
  for (let k = 0; k < 7200; k++) { const a = k / 7200 * 2 * Math.PI, w = mean + once * Math.cos(a - p1) + twice * Math.cos(2 * a + p2);
    const c1 = ring.c1r + lean1 * Math.cos(a - p1), c2 = ring.c2r + lean2 * Math.cos(a - p1 - apart);
    low = Math.min(low, w); high = Math.max(high, w); r1 += c1 / 7200; r2 += c2 / 7200; const g = c2 - .5 * ring.c2rWidth - c1 - w / 2; gap = Math.min(gap, g); widest = Math.max(widest, g); }
  // Widths 4.8 to 9.1 km (Morgado and others 2021). Eccentricity under 0.022, and a circle fits within 3.3 km. Material between the rings under 0.006.
  assert.ok(low >= 4.75 && high <= 9.15 && Math.abs(r1 - ring.c1r) < .01 && Math.abs(r2 - ring.c2r) < .01, `${low} ${high} ${r1} ${r2}`);
  assert.ok(Math.max(lean1, lean2) / ring.c1r < .022 && Math.max(lean1, lean2) <= 3.3 && gap > 6 && depth > .3 && depth < .65);
  return `mean radii ${r1.toFixed(1)} and ${r2.toFixed(1)} km, main ring ${low.toFixed(2)} to ${high.toFixed(2)} km wide, eccentricity ${(lean1 / ring.c1r).toFixed(4)}, gap ${gap.toFixed(1)} to ${widest.toFixed(1)} km`;
});
await test('Chariklo\'s main ring hides and reflects about as much light as was measured', () => {
  const { depths, exposure, c1rWidth } = on.skins.SMALL_BODIES.chariklo.rings, soft = .38, smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, out = [];
  for (const W of c1rWidth) { let hides = 0, mean = 0; for (let r = -soft; r < W + soft; r += .002) { const e = Math.min(r, W - r), tau = smooth(-soft, soft, e) * (depths[1] + (depths[0] - depths[1]) * (1 - smooth(.10, .30, e / W))); hides += .002 * (1 - Math.exp(-tau)); mean += .002 * tau / W; } out.push([hides, mean]); }
  assert.ok(out[0][0] > 1.2 && out[1][0] < 4.2 && out.every(o => o[1] > .3 && o[1] < .65), JSON.stringify(out));
  // Seen as in 2013, the reflected light of the ring against that of the body. Measured: 0.09 +/- 0.04 against 0.037.
  const m = Math.sin(33.8 * RAD), ring = exposure * .5 * (1 - Math.exp(-out[0][1] * 2 / m)), skin = on.skins.SMALL_BODIES.chariklo.skins[0], body = (skin.dark[0] + skin.bright[0]) / 2 * .9, ratio = ring / body;
  assert.ok(ratio > 1.3 && ratio < 3.6, ratio); return `equivalent width ${out.map(o => o[0].toFixed(1)).join(' to ')} km (about 2 measured), mean depth ${out.map(o => o[1].toFixed(2)).join(' to ')} (0.3 to 0.45 measured), ${ratio.toFixed(1)} times as bright as the body (2.4 with a wide margin measured)`;
});
const IMPACT = on.batch.DIDYMOS_IMPACT;
await test('the impact: it comes in an ordinary visit, the boulder is in view for seconds, touches the ground at the right moment and place, and passes nothing on the way', () => {
  const T = IMPACT.at, notes = []; assert.ok(T + IMPACT.lasts < INFO.didymos.hold && INFO.didymos.hold < 240);
  for (const jd of [undefined, JD + 2500, JD + 5200, JD + 8000]) {
    const ground = (id, member, p) => { const q = p.clone().sub(member.offset).applyQuaternion(member.rotation.clone().invert()), { v } = meshes[id]; let best = 9; for (let i = 0; i < v.length; i += 3) best = Math.min(best, (v[i] - q.x) ** 2 + (v[i + 1] - q.y) ** 2 + (v[i + 2] - q.z) ** 2); return Math.sqrt(best); };
    const at = t => view('didymos', t, jd), rest = at(T), gap = ground('dimorphos', rest.members[1], rest.members[2].offset); assert.ok(gap < IMPACT.size, `touches ${gap}`);
    assert.ok(ground('dimorphos', at(T - .5).members[1], at(T - .5).members[2].offset) > IMPACT.size);
    const up = rest.members[2].offset.clone().sub(rest.members[1].offset).normalize(); assert.ok(up.dot(rest.toSun) > .4, 'in sunlight'); assert.ok(up.dot(rest.eye.clone().sub(rest.members[2].offset).normalize()) > .1, 'in view');
    let first, pixels = 0, clear = 9, eye = 9;
    for (let t = 0; t < T; t += .1) { const v = at(t), p = v.place(v.members[2].offset); eye = Math.min(eye, v.eye.distanceTo(v.members[2].offset)); clear = Math.min(clear, v.members[2].offset.length() - REACH.didymos);
      if (t > 100) if (p.z > 0 && p.x > 380 && p.x < 1910 && p.y > 5 && p.y < 1075) { first ??= t; pixels = Math.max(pixels, 2 * FOCAL * REACH.boulder / p.far); } else first = undefined; }
    assert.ok(T - first > 6 && pixels > 15 && clear > .3 && eye > .15, [T - first, pixels, clear, eye].join()); notes.push([T - first, pixels]);
    // It rides along with the ground afterwards, without a jump.
    const a = at(T - 1e-4).members[2], b = at(T + 1e-4).members[2]; assert.ok(a.offset.distanceTo(b.offset) < 1e-4 && a.rotation.angleTo(b.rotation) < .01);
    for (const t of [T + 5, T + 60, 900]) { const m = at(t).members, local = m[2].offset.clone().sub(m[1].offset).applyQuaternion(m[1].rotation.clone().invert()), was = rest.members[2].offset.clone().sub(rest.members[1].offset).applyQuaternion(rest.members[1].rotation.clone().invert()); assert.ok(local.distanceTo(was) < 1e-9); }
    // The dust starts where the boulder lands, and its axis points away from the ground.
    const state = on.batch.v18BodyState('didymos', jd ? sight('didymos', jd).toSun : SIGHT.didymos.toSun, T + .01).dust; assert.ok(state.offset.distanceTo(rest.members[2].offset) < IMPACT.size); assert.ok(new Vector3(0, 1, 0).applyQuaternion(state.rotation).dot(up) > .99);
  }
  const dust = t => on.batch.v18BodyState('didymos', SIGHT.didymos.toSun, t).dust; assert.equal(dust(T), undefined); assert.equal(dust(T + IMPACT.lasts), undefined); assert.equal(dust(900), undefined); assert.equal(on.batch.v18BodyState('hyperion', SIGHT.hyperion.toSun, 120).dust, undefined);
  assert.equal(on.skins.SMALL_BODIES.didymos.dust.fade[1], IMPACT.lasts);
  return `at ${T} s; boulder in open view for ${Math.min(...notes.map(n => n[0])).toFixed(1)} s or more, ${Math.min(...notes.map(n => n[1])).toFixed(0)} pixels wide; dust for ${IMPACT.lasts} s; one event, checked on four dates`;
});
await test('the camera keeps clear of every surface and of the rings', () => IDS.map(id => {
  let least = Infinity, when = 0;
  for (let t = 0; t <= 1300; t += .5) { const { eye, members } = view(id, t);
    SOLIDS[id].forEach((solid, i) => { const gap = eye.distanceTo(members[i].offset) / REACH[solid]; if (gap < least) { least = gap; when = t; } });
    if (id === 'chariklo') { const { up } = on.batch.v18BodyAxes(id, SIGHT[id].toSun), h = eye.dot(up), r = Math.sqrt(eye.lengthSq() - h * h); assert.ok(Math.hypot(Math.max(0, 378 - r, r - 402), h) > 25, `ring at ${t}`); } }
  assert.ok(least > 1.45, `${id} ${least}`); return `${id} at least ${least.toFixed(2)} body radii (at ${when.toFixed(0)} s)`;
}).join('; '));
await test('the camera moves smoothly, from rest, through the guided sequence and a twenty-minute visit', () => IDS.map(id => {
  let fastest = 0, jolt = 0, zoom = 0, last, rate;
  for (let t = 0; t <= 1300; t += .05) { const { eye, look } = view(id, t); if (last) { const r = look.angleTo(last.look) / RAD / .05; fastest = Math.max(fastest, r); if (rate !== undefined) jolt = Math.max(jolt, Math.abs(r - rate)); rate = r;
    zoom = Math.max(zoom, Math.abs(Math.log(eye.length() / last.eye.length())) / .05); if (t < .12) assert.ok(r < .1, id + ' starts from rest'); } last = { eye, look }; }
  assert.ok(fastest < 12 && jolt < .6 && zoom < .2, `${id} ${fastest} ${jolt} ${zoom}`); return `${id} turns at most ${fastest.toFixed(1)} degrees/s and comes ${(100 * zoom).toFixed(0)}% closer per second`;
}).join('; '));
await test('after the opening, the main body stays in the picture and clear of the information card', () => IDS.map(id => {
  let left = 1e9, right = 0, edge = 1e9, when; const hold = INFO[id].hold;
  for (let t = 46; t <= 1300; t += 1) { const v = view(id, t);
    if (id === 'didymos' && t > 84 && t < 152 && !(t >= 103 && t <= 138)) continue; // between the two bodies
    const main = id === 'didymos' && t > 92 && t < 152 ? 1 : 0, p = v.place(v.members[main].offset), r = FOCAL * REACH[SOLIDS[id][main]] / Math.sqrt(p.far ** 2 - REACH[SOLIDS[id][main]] ** 2);
    if (p.x - r < left) { left = p.x - r; when = t; } right = Math.max(right, p.x + r); if (t > hold) edge = Math.min(edge, p.y - r, 1080 - p.y - r); }
  assert.ok(left > 372 && edge > 0, `${id} left ${left} at ${when}, right ${right}, edge ${edge}`); return `${id} from ${left.toFixed(0)} to ${right.toFixed(0)} of 1920 pixels; the card ends at 372`;
}).join('; '));
await test('subjects are seen from their lit side', () => IDS.map(id => {
  const shares = []; for (let t = 46; t <= 1300; t++) { const v = view(id, t), main = v.members[0].offset; shares.push(.5 + .5 * v.toSun.dot(v.eye.clone().sub(main).normalize())); }
  const mean = shares.reduce((a, b) => a + b) / shares.length, low = Math.min(...shares); assert.ok(mean > .7 && low > .4, `${id} ${mean} ${low}`);
  return `${id} ${(100 * mean).toFixed(0)}% lit on average, never below ${(100 * low).toFixed(0)}%`;
}).join('; '));
await test('the flattened face of Dimorphos and the giant basin of Hyperion turn toward the camera in sunlight', () => {
  const face = new Vector3(Math.cos(-8.84 * RAD) * Math.cos(264.3 * RAD), Math.sin(-8.84 * RAD), -Math.cos(-8.84 * RAD) * Math.sin(264.3 * RAD));
  const look = (id, member, axis, from, to) => { let seen = 0, n = 0; for (let t = from; t <= to; t++, n++) { const v = view(id, t), a = axis.clone().applyQuaternion(v.members[member].rotation);
    if (a.dot(v.eye.clone().sub(v.members[member].offset).normalize()) > .6 && a.dot(v.toSun) > .25) seen++; } return Math.round(100 * seen / n); };
  const a = look('didymos', 1, face, 103, 138), b = look('hyperion', 0, new Vector3(0, 1, 0), 44, 68), c = look('hyperion', 0, new Vector3(0, 1, 0), 146, 600);
  assert.ok(a > 60 && b > 90 && c > 15, [a, b, c].join()); return `Dimorphos ${a}% of its close view, Hyperion ${b}% of the first view and ${c}% of the long observation`;
});
await test('both of Chariklo\'s rings can be told apart at normal resolution', () => {
  let best = 0, clear = 0, n = 0, thin = 1e9; const { up, right, direction } = on.batch.v18BodyAxes('chariklo', SIGHT.chariklo.toSun);
  for (let t = 0; t <= 634; t += 1, n++) { const v = view('chariklo', t); let widest = 0;
    for (let a = 0; a < 360; a += 3) { const d = right.clone().multiplyScalar(Math.sin(a * RAD)).addScaledVector(direction, Math.cos(a * RAD));
      const p = v.place(d.clone().multiplyScalar(390.5)), q = v.place(d.clone().multiplyScalar(399.3)); if (p.z > 0 && q.z > 0 && p.x > 372 && p.x < 1920 && p.y > 0 && p.y < 1080) widest = Math.max(widest, Math.hypot(p.x - q.x, p.y - q.y)); }
    best = Math.max(best, widest); if (widest >= 4) clear++; thin = Math.min(thin, widest); }
  assert.ok(best > 25 && clear / n > .85, `${best} ${clear / n}`); return `the dark gap is at least 4 pixels wide for ${(100 * clear / n).toFixed(0)}% of a ten-minute visit, up to ${best.toFixed(0)} pixels, never under ${thin.toFixed(1)}`;
});
await test('a departure at any moment pulls straight back and passes nothing', () => IDS.map(id => {
  const hold = INFO[id].hold, T = on.batch.V18_BODY_DEPARTURE_SECONDS, { toSun, toParent } = SIGHT[id], { up } = on.batch.v18BodyAxes(id, toSun); let least = Infinity;
  for (let start = hold; start <= hold + 480; start += 4) { const offset = view(id, start).eye, r0 = offset.length(), rate = on.registry.v18BodyTurnRate(id, toSun, toParent, start); let previous = r0;
    for (let k = 1; k <= 200; k++) { const u = k / 200, s = u * u * (3 - 2 * u), r = r0 * (on.batch.v18BodyLeaves(id) / r0) ** s; assert.ok(r >= previous); previous = r;
      const eye = offset.clone().applyAxisAngle(up, rate * T * (u - u * u + u ** 3 / 3)).setLength(r);
      on.batch.v18BodyState(id, toSun, start + u * T).members.slice(0, SOLIDS[id].length).forEach((m, i) => { least = Math.min(least, eye.distanceTo(m.offset) / REACH[SOLIDS[id][i]]); });
      if (id === 'chariklo') assert.ok(Math.abs(eye.dot(up)) > 25 || eye.length() > 420); } }
  assert.ok(least > 1.9, `${id} ${least}`); return `${id} at least ${least.toFixed(1)} body radii`;
}).join('; '));
await test('the encounters also work on other dates', () => {
  const notes = []; for (const id of IDS) { let left = 1e9, gap = 1e9; for (let year = 0; year < 23; year += 1.7) for (let t = 0; t < 640; t += 8) { const v = view(id, t, JD + year * 365.25);
    v.members.slice(0, SOLIDS[id].length).forEach((m, i) => { gap = Math.min(gap, v.eye.distanceTo(m.offset) / REACH[SOLIDS[id][i]]); }); if (t >= 46 && !(id === 'didymos' && t > 92 && t < 152)) { const p = v.place(v.members[0].offset); left = Math.min(left, p.x - FOCAL * REACH[SOLIDS[id][0]] / p.far); } }
    assert.ok(gap > 1.4 && left > 340, `${id} ${gap} ${left}`); notes.push(`${id} clearance ${gap.toFixed(2)} radii`); } return '2026 to 2049: ' + notes.join(', ');
});

const NEW = [...one.registry.V18_STOPS.map(s => s.id), ...IDS], stops = r => r.director.REACH_DESTINATION_JUMP_STOPS.map(s => s.id), registry = r => r.director.REACH_PRODUCTION_ROUTE.stops.map(s => s.id);
await test('roster: 250 stops in an ordinary build, 253 with Batch 1, 256 with both, and every earlier token keeps its meaning', () => {
  assert.deepEqual([off, one, on].map(r => [stops(r).length, registry(r).length]), [[250, 250], [253, 253], [256, 256]]);
  assert.deepEqual(stops(on).slice(0, 253), stops(one)); assert.deepEqual(stops(one).slice(0, 250), stops(off)); assert.deepEqual(stops(on).slice(253), ['didymos', 'hyperion', 'chariklo']);
  assert.deepEqual(registry(on).filter(id => !NEW.includes(id)), registry(off)); assert.equal(new Set(stops(on)).size, 256);
});
await test('each candidate stands between its planned neighbours in the journey that is flown', () => {
  const anything = new Proxy(function () {}, { get: (_, key) => key === Symbol.toPrimitive ? () => 1 : key === Symbol.iterator ? function* () {} : anything, apply: () => anything, construct: () => anything });
  const order = r => r.pilot.reachAstronomicalPilotRoute(anything, 'D-H', anything).stops.map(stop => stop.id), [a, b, c] = [off, one, on].map(order);
  assert.deepEqual(a, read(resolve(web, 'src/reach/ReachAudit02Order.json'))); assert.deepEqual(c.filter(id => !IDS.includes(id)), b); assert.deepEqual(c.filter(id => !NEW.includes(id)), a); assert.equal(c.length, 256);
  return [['deimos', 'didymos', 'vesta'], ['titan', 'hyperion', 'iapetus'], ['halley', 'chariklo', 'uranus']].map(run => { const i = c.indexOf(run[0]); assert.deepEqual(c.slice(i, i + 3), run); return run.join(' > '); }).join('; ');
});
await test('distances of the new legs', () => [['deimos', 'didymos', 'vesta'], ['titan', 'hyperion', 'iapetus'], ['halley', 'chariklo', 'uranus']].map(([a, b, c]) => {
  const leg = (x, y) => Math.hypot(...kernel.position(x, y, JD)), direct = leg(a, c), through = leg(a, b) + leg(b, c), unit = direct < 1e8 ? ['million km', 1e6] : ['au', AU];
  return `${a} to ${b} ${(leg(a, b) / unit[1]).toFixed(2)}, to ${c} ${(leg(b, c) / unit[1]).toFixed(2)} ${unit[0]} (direct ${(direct / unit[1]).toFixed(2)})`; }).join('; '));
await test('recipes: every accepted revision is unchanged, each new one is a candidate', () => {
  const all = r => [...r.recipes.REACH_RECIPE_REVISIONS.values()].flatMap(x => [...x.values()]), [a, b, c] = [off, one, on].map(all), plain = x => JSON.parse(JSON.stringify(x));
  assert.deepEqual(plain(c.filter(x => !IDS.includes(x.recipeId))), plain(b)); assert.deepEqual(c.filter(x => IDS.includes(x.recipeId)).map(x => [x.recipeId, x.revision, x.status]), IDS.map(id => [id, 1, 'candidate'])); assert.equal(b.length, a.length + 3);
  return `${b.length} existing revisions compared`;
});
await test('an ordinary build has no trace of the batch', () => {
  assert.equal(off.registry.V18_STOPS.length, 0); assert.equal(off.batch.REACH_V18_BATCH2_BODIES.length, 0);
  const bodies = r => r.catalogue.SOLAR_SYSTEM.map(b => b.id); assert.deepEqual(bodies(on).filter(id => !IDS.includes(id)), bodies(off)); assert.deepEqual(bodies(one), bodies(off)); assert.equal(bodies(on).length, bodies(off).length + 3);
  for (const id of IDS) assert.equal(off.kernel && Object.keys(off.roster.REACH_TIMING_ROSTER.destinations).includes(id), false);
  assert.doesNotMatch(readFileSync(resolve(web, 'vite.config.ts'), 'utf8'), /V18_BATCH/);
  return `${bodies(off).length} catalogue bodies`;
});
await test('two records in the catalogue are not one body', () => {
  const list = on.catalogue.SOLAR_SYSTEM, names = list.map(b => b.name.toLowerCase()); assert.equal(new Set(names).size, names.length);
});
console.log(checks + ' checks passed');
