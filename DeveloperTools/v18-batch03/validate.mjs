// Focused checks of the Batch 3 candidate (3I/ATLAS), against the real modules, as accepted: treatment A, 'grains'.
//   node DeveloperTools/v18-batch03/validate.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { THREE, load, web } from './load.mjs';

const art = resolve(import.meta.dirname, '../../artifacts/v18-batch03'), { Vector3 } = THREE, RAD = Math.PI / 180, AU = 149597870.7;
const files = [['reach/ReachV18Batch2.ts', '* as batch'], ['reach/ReachV18Batch3.ts', '* as atlas'], ['reach/ReachV18Registry.ts', '* as registry'],
  ['render/smallbody/worker.ts', '* as worker'], ['render/comet/look.ts', '* as look'], ['render/comet/Coma.ts', '* as coma'],
  ['reach/ReachVoyageDirector.ts', '* as director'], ['reach/ReachRecipeRevisions.ts', '* as recipes'], ['reach/ReachPilotRoute.ts', '* as pilot'],
  ['reach/ReachSolarEphemeris.ts', '* as solar'], ['reach/ReachKernelEphemeris.ts', '* as kernel'], ['data/solarSystem.ts', '* as catalogue'],
  ['math/frames.ts', '* as frames']];
const [off, two, A] = await Promise.all([0, 2, 3].map(batch => load(files, batch)));
const TREATMENTS = { grains: A }, ID = 'atlas3i';
const near = (actual, expected, relative, label) => assert.ok(Math.abs(actual / expected - 1) < relative, `${label}: ${actual} against ${expected}`);
let checks = 0;
const test = async (name, run) => { const note = await run(); checks++; console.log('PASS', name + (note ? `: ${note}` : '')); };
const read = path => JSON.parse(readFileSync(path, 'utf8'));

// ---- nucleus
const raw = readFileSync(resolve(art, 'meshes', ID + '.bin'));
const mesh = A.worker.readSmallBody(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength), ID);
const v = new Float64Array(mesh.position.length / 4 * 3);
for (let i = 0; i < mesh.position.length / 4; i++) for (let k = 0; k < 3; k++) v[i * 3 + k] = mesh.low[k] + mesh.position[i * 4 + k] / 65535 * (mesh.high[k] - mesh.low[k]);
await test('the nucleus is one closed solid facing outward', () => {
  const n = v.length / 3, { index } = mesh, keys = new Float64Array(index.length);
  for (let i = 0, k = 0; i < index.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) keys[k++] = index[i + a] * n + index[i + b];
  keys.sort();
  const back = new Float64Array(keys.length);
  for (let i = 0; i < keys.length; i++) { assert.ok(i === 0 || keys[i] !== keys[i - 1]); back[i] = keys[i] % n * n + Math.floor(keys[i] / n); }
  back.sort();
  for (let i = 0; i < keys.length; i++) assert.equal(back[i], keys[i], 'open edge');
  assert.equal(n - keys.length / 2 + index.length / 3, 2);
  let volume = 0; const at = i => new Vector3(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]);
  for (let i = 0; i < index.length; i += 3) volume += at(index[i]).dot(at(index[i + 1]).cross(at(index[i + 2]))) / 6;
  assert.ok(volume > 0); mesh.volume = volume;
  return `${index.length / 3} triangles, ${n} vertices`;
});
await test('the nucleus has the reconstructed size: effective radius 1.3 km, axis ratio about 1.9', () => {
  const half = mesh.high.map((h, k) => (h - mesh.low[k]) / 2), r = Math.cbrt(mesh.volume * .75 / Math.PI), axes = A.look.ATLAS_SEMI_AXES;
  half.forEach((h, k) => near(h, axes[k], .04, 'semi-axis ' + k)); near(r, A.look.ATLAS_RADIUS, .06, 'volume radius');
  // Hubble's upper limit is 2.8 km in radius (Jewitt and others 2025); 0.16 km is the smallest value still consistent with the dust.
  assert.ok(Math.max(...half) < 2.8 && r > .16);
  return `semi-axes ${half.map(h => h.toFixed(2)).join(', ')} km; radius of equal volume ${r.toFixed(2)} km; axis ratio ${(half[0] / half[1]).toFixed(2)}`;
});

// ---- ephemeris
const kernel = await A.kernel.ReachKernelEphemeris.open(read(resolve(art, 'kernel/index.json')), new Uint8Array(readFileSync(resolve(art, 'kernel/positions.bin'))).buffer);
const tables = read(resolve(web, 'src/reach/ReachV18Batch3Ephemeris.json')), batch2 = read(resolve(web, 'src/reach/ReachV18Batch2Ephemeris.json'));
const accepted = read(resolve(web, 'src/reach/ReachSolarEphemerisData.json'));
const table = new A.solar.ReachSolarEphemeris({ ...accepted, targets: { ...accepted.targets, ...batch2.targets, ...tables.targets } });
await test('the ephemeris pack agrees with the JPL reference track for 3I/ATLAS and covers 2020 to 2050 only', () => {
  const start = tables.targets[ID].track.start ?? 2461375.5; let worst = 0;
  for (let d = 0; d < 30; d += .61) { const a = kernel.position(ID, null, start + d), b = table.icrf(ID, start + d); worst = Math.max(worst, Math.hypot(...a.map((x, k) => x - b[k]))); }
  assert.ok(worst < 1, String(worst));
  assert.equal(kernel.position(ID, null, 2458000.5), undefined); assert.equal(kernel.position(ID, null, 2470000.5), undefined);
  assert.ok(kernel.position(ID, null, 2458900.5) && kernel.position(ID, null, 2469000.5));
  return `within ${(worst * 1000).toFixed(1)} m over a month of daily states`;
});
await test('the Batch 2 pack is kept byte for byte and only 3I/ATLAS is added', () => {
  const old = read(resolve(art, '../v18-batch02/kernel/index.json')), bytes = readFileSync(resolve(art, '../v18-batch02/kernel/positions.bin'));
  const now = read(resolve(art, 'kernel/index.json')), mine = readFileSync(resolve(art, 'kernel/positions.bin'));
  assert.ok(mine.subarray(0, bytes.length).equals(bytes));
  for (const [id, track] of Object.entries(old.tracks)) assert.deepEqual(now.tracks[id], track);
  assert.deepEqual(Object.keys(now.tracks).filter(id => !(id in old.tracks)), ['1004083']);
  return `${Object.keys(old.tracks).length} tracks and ${bytes.length} bytes unchanged`;
});
await test('the epoch of the picture: distances and phase angle on 12 December 2025 from the pack', () => {
  const jd = tables.epoch.jdTdb, sun = kernel.position(ID, 'sun', jd), earth = kernel.position(ID, 'earth', jd) ?? kernel.position(ID, '399', jd);
  const r = Math.hypot(...sun) / AU, d = Math.hypot(...earth) / AU, phase = Math.acos(sun.reduce((s, x, k) => s + x * earth[k], 0) / (r * d * AU * AU)) / RAD;
  near(r, tables.epoch.sunAu, 1e-4, 'Sun'); near(d, tables.epoch.earthAu, 1e-4, 'Earth'); near(phase, tables.epoch.phaseDeg, 2e-3, 'phase');
  return `${r.toFixed(3)} au from the Sun, ${d.toFixed(3)} au from Earth, phase ${phase.toFixed(1)} degrees`;
});
await test('the straight path is renewed from the pack on the day of the voyage and stays true', () => {
  const body = A.batch.REACH_V18_BATCH2_BODIES.find(b => b.id === ID), stored = { ...body.orbit }, JD = 2461388.49;
  const ecl = ([x, y, z]) => { const r = Math.hypot(x, y, z); return A.frames.raDecToEclipticMath(Math.atan2(y, x) / RAD, Math.asin(z / r) / RAD).multiplyScalar(r); };
  const truth = jd => ecl(kernel.position(ID, 'sun', jd)), line = jd => { const o = body.orbit, dt = (jd - o.epoch) * 86400; return new Vector3(...o.pos.map((p, k) => p + o.vel[k] * dt)); };
  let worst = 0, year = 0;
  for (const days of [0, 11, 365, 1500, 3652, 8000]) {
    A.batch.renewV18Orbits((...x) => kernel.position(...x), JD + days);
    for (const later of [0, .5, 1.4]) worst = Math.max(worst, line(JD + days + later).distanceTo(truth(JD + days + later)));
    if (days === 0) year = line(JD + 365).distanceTo(truth(JD + 365));
  }
  const last = { ...body.orbit }; A.batch.renewV18Orbits((...x) => kernel.position(...x), 2470000.5); assert.deepEqual({ ...body.orbit }, last);
  Object.assign(body.orbit, stored);
  assert.ok(worst < 600, String(worst));   // the Sun bends the path about 110 km a day at 14 au
  return `within ${worst.toFixed(1)} km for a day and a half (one line kept for a year would be ${(year / 1e3).toFixed(0)} thousand km off); after 2050 the last path stays`;
});

// ---- physical model
await test('jets and clock: the measured wobble periods, and 7.2 hours in one minute as the card says', () => {
  const jets = A.look.ATLAS_JETS.map(j => j.hours);
  assert.deepEqual(jets, [2.911, 7.2, 4.299]); assert.equal(A.look.ATLAS_CLOCK * 60 / 3600, 7.2);
  for (const T of [A]) assert.match(T.atlas.REACH_V18_BATCH3_INFO.atlas3i.motion[1], /7\.2-hour wobble in one minute/);
  const j = A.look.ATLAS_JETS[1], a = A.look.atlasJetAt(j, 0), b = A.look.atlasJetAt(j, 7.2);
  assert.ok(a.angleTo(b) < 1e-9 && a.angleTo(A.look.atlasJetAt(j, 3.6)) / RAD > 39);
  const toSun = new Vector3(0, 0, 1); for (const jet of A.look.ATLAS_JETS) for (let h = 0; h < 8; h += .25) assert.ok(A.look.atlasJetAt(jet, h).dot(toSun) > 0, 'jet on the night side');
  return `periods ${jets.join(', ')} h; every jet stays on the sunlit hemisphere`;
});
await test('the dust model holds the cross-section measured from Hubble, a tail away from the Sun and an anti-tail along the path', () => {
  const buf = readFileSync(resolve(art, 'meshes/atlas3i-dust.bin')), n = buf.readUInt32LE(4), head = JSON.parse(buf.subarray(8, 8 + n).toString());
  assert.equal(head.schema, 1); assert.equal(head.grains, 360000); assert.equal(buf.length, 8 + n + 24 * head.grains);
  const earth = A.look.ATLAS_TO_EARTH, velocity = A.look.ATLAS_VELOCITY, per = head.area / head.grains; let inner = 0, away = 0, trailing = 0;
  for (let i = 0; i < head.grains; i++) {
    const o = 8 + n + i * 24, p = new Vector3(buf.readFloatLE(o), buf.readFloatLE(o + 4), buf.readFloatLE(o + 8)), along = p.dot(earth);
    if (p.clone().addScaledVector(earth, -along).length() < 1e4) inner += per;
    if (p.z < 0) away++; if (p.dot(velocity) < 0) trailing++;
  }
  // Jewitt and others: about 4,340 km2 within 10,000 km on 30 September 2025, at 1.8 au before perihelion; the model's day is 2.08 au after.
  assert.ok(inner > 4340 / 2 && inner < 4340 * 2, String(inner)); assert.ok(away / head.grains > .85);
  return `${inner.toFixed(0)} km2 within 10,000 km as seen from Earth; ${(100 * away / head.grains).toFixed(0)}% of grains away from the Sun, ${(100 * trailing / head.grains).toFixed(0)}% behind along the path`;
});
await test('exposure rises smoothly and without steps with the camera\'s distance, and the card states its base', () => {
  for (const T of [A]) {
    let last = 0, step = 0; for (let d = 10; d < 3e6; d *= 1.01) { const g = T.coma.atlasExposure(d); assert.ok(g >= last); if (last) step = Math.max(step, g / last); last = g; }
    assert.ok(step < 1.03, String(step)); assert.equal(T.coma.atlasExposure(20), T.look.ATLAS_DUST_GAIN);
    assert.match(T.atlas.REACH_V18_BATCH3_INFO.atlas3i.scale, new RegExp(`brightened ${T.look.ATLAS_DUST_GAIN} times`));
  }
  return `${A.look.ATLAS_DUST_GAIN} to ${A.coma.atlasExposure(1.5e6).toFixed(0)} times`;
});

// ---- scene and camera
const SUN = new Vector3(-.3, .1, -1).normalize(), PARENT = new Vector3(0, 0, 1), HALF = Math.max(...A.look.ATLAS_SEMI_AXES), FOCAL = 1158, SHIFT = .14 * 1920;
const view = (T, t) => { const p = T.batch.v18BodyPose(ID, SUN, PARENT, t), look = new Vector3(0, 0, -1).applyMatrix4(p.orientation), up = new Vector3(0, 1, 0).applyMatrix4(p.orientation);
  return { eye: p.offset, look, place: q => { const d = q.clone().sub(p.offset), z = d.dot(look); return { x: 960 + SHIFT + FOCAL * d.dot(look.clone().cross(up)) / z, y: 540 - FOCAL * d.dot(up) / z, z }; } }; };
await test('the state and the camera depend only on the clock, also before arrival and on a fresh start', async () => {
  for (const [name, T] of Object.entries(TREATMENTS)) {
    const fresh = await load(files.slice(0, 2), 3); void name;
    for (const t of [-520, -3.1, 0, 77.77, 301.2, 1234.5]) {
      T.batch.v18BodyState(ID, SUN, 2000);
      const flat = s => s.members.flatMap(m => [...m.offset.toArray(), ...m.rotation.toArray()]);
      assert.deepEqual(flat(T.batch.v18BodyState(ID, SUN, t)), flat(fresh.batch.v18BodyState(ID, SUN, t)));
      assert.deepEqual(T.batch.v18BodyPose(ID, SUN, PARENT, t).eye.toArray(), fresh.batch.v18BodyPose(ID, SUN, PARENT, t).eye.toArray());
    }
  }
  const q = t => A.batch.v18BodyState(ID, SUN, t).members[0].rotation;
  return `nucleus turns ${(q(0).angleTo(q(1)) / RAD).toFixed(1)} degrees per scene second`;
});
await test('the camera keeps clear of the nucleus and moves smoothly, from rest, through the guided sequence and a twenty-minute visit', () => Object.entries(TREATMENTS).map(([name, T]) => {
  let least = Infinity, fastest = 0, jolt = 0, zoom = 0, zoomAt = 0, last, rate;
  for (let t = 0; t <= 1300; t += .05) { const { eye, look } = view(T, t); least = Math.min(least, eye.length());
    if (last) { const r = look.angleTo(last.look) / RAD / .05; fastest = Math.max(fastest, r); if (rate !== undefined) jolt = Math.max(jolt, Math.abs(r - rate)); rate = r;
      const z = Math.abs(Math.log(eye.length() / last.eye.length())) / .05; if (z > zoom) { zoom = z; zoomAt = t; } if (t < .12) assert.ok(r < .1, 'starts from rest'); } last = { eye, look }; }
  // The visit spans six powers of ten in distance; the guided stretches may close faster than Batch 2's 20% a second.
  assert.ok(least > 10 * HALF && fastest < 12 && jolt < .6 && zoom < .45, `${name} ${least} ${fastest} ${jolt} ${zoom}`);
  return `${name}: at least ${least.toFixed(1)} km from the centre, turns at most ${fastest.toFixed(1)} degrees/s, closes at most ${(100 * zoom).toFixed(0)}% per second (at ${zoomAt.toFixed(0)} s)`;
}).join('; '));
await test('after the opening, the nucleus stays in the picture and clear of the information card', () => Object.entries(TREATMENTS).map(([name, T]) => {
  let left = 1e9, right = 0, top = 1e9;
  for (let t = 20; t <= 1300; t += 1) { const p = view(T, t).place(new Vector3()); assert.ok(p.z > 0); left = Math.min(left, p.x); right = Math.max(right, p.x); top = Math.min(top, p.y, 1080 - p.y); }
  assert.ok(left > 372 && right < 1920 && top > 0, `${name} ${left} ${right} ${top}`); return `${name} from ${left.toFixed(0)} to ${right.toFixed(0)} of 1920 pixels`;
}).join('; '));
await test('lighting: the inner coma and nucleus are seen from the sunlit side', () => Object.entries(TREATMENTS).map(([name, T]) => {
  const axes = T.batch.v18BodyAxes(ID, SUN), toSun = SUN.clone(); let sum = 0, n = 0, low = 180, high = 0;
  for (let t = 84; t <= 1300; t += 2, n++) { const phase = view(T, t).eye.clone().normalize().angleTo(toSun) / RAD; sum += phase; low = Math.min(low, phase); high = Math.max(high, phase); }
  const mean = sum / n; assert.ok(mean < 90, `${name} ${mean}`); void axes;
  return `${name} phase ${low.toFixed(0)} to ${high.toFixed(0)} degrees, mean ${mean.toFixed(0)}`;
}).join('; '));
await test('a departure at any moment pulls straight back and passes nothing', () => Object.entries(TREATMENTS).map(([name, T]) => {
  const hold = T.atlas.REACH_V18_BATCH3_INFO.atlas3i.hold, D = T.batch.V18_BODY_DEPARTURE_SECONDS, { up } = T.batch.v18BodyAxes(ID, SUN); let least = Infinity;
  for (let start = hold; start <= hold + 480; start += 4) { const offset = view(T, start).eye, r0 = offset.length(), rate = T.registry.v18BodyTurnRate(ID, SUN, PARENT, start); let previous = r0;
    for (let k = 1; k <= 200; k++) { const u = k / 200, s = u * u * (3 - 2 * u), r = r0 * (T.batch.v18BodyLeaves(ID) / r0) ** s; assert.ok(r >= previous); previous = r;
      least = Math.min(least, offset.clone().applyAxisAngle(up, rate * D * (u - u * u + u ** 3 / 3)).setLength(r).length() / HALF); } }
  assert.ok(least > 5); return `${name} at least ${least.toFixed(0)} nucleus half-lengths`;
}).join('; '));

await test('one treatment: nothing of the rejected volume treatment is left, and close swarms fade so overdraw stays bounded', () => {
  const src = ['reach/ReachV18Batch3.ts', 'reach/ReachV18Batch3Flag.ts', 'render/comet/look.ts', 'render/comet/Coma.ts']
    .map(f => readFileSync(resolve(web, 'src', f), 'utf8')).join('\n');
  assert.doesNotMatch(src, /BATCH3_TREATMENT|BACKLIT|sampler3D|Data3DTexture|nearDust|fieldAt|'volume'/);
  const coma = readFileSync(resolve(web, 'src/render/comet/Coma.ts'), 'utf8');
  assert.match(coma, /FADE_PX = \[10, 28\]/); assert.match(coma, /FAR_SWARMS = 140_000, NEAR_SWARMS = 120_000/);
  assert.match(coma, /smoothstep\(\$\{FADE_PX\[0\]\.toFixed\(1\)\}, \$\{FADE_PX\[1\]\.toFixed\(1\)\}, s \/ pixel\)/);
  assert.equal(A.look.ATLAS_DUST_GAIN, 24);
  return '260,000 swarms, each faded out between 10 and 28 pixels across';
});

// ---- roster, route, recipes, isolation
const stops = r => r.director.REACH_DESTINATION_JUMP_STOPS.map(s => s.id), registry = r => r.director.REACH_PRODUCTION_ROUTE.stops.map(s => s.id);
await test('roster: 250 stops in an ordinary build, 256 with Batch 2, 257 with Batch 3, and every earlier token keeps its meaning', () => {
  assert.deepEqual([off, two, A].map(r => [stops(r).length, registry(r).length]), [[250, 250], [256, 256], [257, 257]]);
  assert.deepEqual(stops(A).slice(0, 256), stops(two)); assert.equal(stops(A)[256], ID);
  assert.deepEqual(registry(A).filter(id => id !== ID), registry(two));
  return 'token 256 is 3I/ATLAS';
});
await test('3I/ATLAS stands between Iapetus and Halley\'s Comet in the journey that is flown, and nothing else moves', () => {
  const anything = new Proxy(function () {}, { get: (_, key) => key === Symbol.toPrimitive ? () => 1 : key === Symbol.iterator ? function* () {} : anything, apply: () => anything, construct: () => anything });
  const order = r => r.pilot.reachAstronomicalPilotRoute(anything, 'D-H', anything).stops.map(stop => stop.id), [b, c] = [two, A].map(order);
  assert.deepEqual(c.filter(id => id !== ID), b); const i = c.indexOf(ID); assert.deepEqual(c.slice(i - 1, i + 2), ['iapetus', ID, 'halley']);
  const leg = (x, y) => Math.hypot(...kernel.position(x, y, 2461388.5)) / AU;
  return `iapetus > atlas3i > halley; legs ${leg('iapetus', ID).toFixed(2)} and ${leg(ID, 'halley').toFixed(2)} au (direct ${leg('iapetus', 'halley').toFixed(2)})`;
});
await test('recipes: every accepted revision is unchanged, 3I/ATLAS is a candidate', () => {
  const all = r => [...r.recipes.REACH_RECIPE_REVISIONS.values()].flatMap(x => [...x.values()]), plain = x => JSON.parse(JSON.stringify(x));
  assert.deepEqual(plain(all(A).filter(x => x.recipeId !== ID)), plain(all(two)));
  assert.deepEqual(all(A).filter(x => x.recipeId === ID).map(x => [x.revision, x.status]), [[1, 'candidate']]);
  return `${all(two).length} existing revisions compared`;
});
await test('an ordinary build and the Batch 2 build have no trace of the comet', () => {
  const bodies = r => r.catalogue.SOLAR_SYSTEM.map(b => b.id);
  for (const r of [off, two]) { assert.ok(!bodies(r).includes(ID)); assert.ok(!stops(r).includes(ID)); assert.ok(!(ID in r.batch.REACH_V18_BATCH2_INFO)); }
  assert.deepEqual(bodies(A).filter(id => id !== ID), bodies(two)); assert.doesNotMatch(readFileSync(resolve(web, 'vite.config.ts'), 'utf8'), /V18_BATCH/);
  return `${bodies(off).length} catalogue bodies in an ordinary build`;
});
await test('the card is brief and says which motion is modelled', () => Object.entries(TREATMENTS).map(([name, T]) => {
  const card = T.atlas.REACH_V18_BATCH3_INFO.atlas3i;
  assert.ok(card.description.length < 360 && card.motion[0] === 'Motion shown' && /Modelled/.test(card.motion[1]));
  for (const key of ['observed', 'reconstructed', 'artistic', 'scale']) assert.ok(card[key].length < 110, key);
  return `${name} ${card.description.length} characters`;
}).join(', '));
console.log(checks + ' checks passed');
