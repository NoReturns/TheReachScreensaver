// Remediation 04 Stage 03: executable recipe revisions, authored sequence and observation contract.
// Usage: node DeveloperTools/test-reach-recipes.mjs [baseline-golden.json] [out.json]
// Deterministic and logical: the real director, resolver and checkpoint parser on the isolated D-H
// timing route; no real-time playback. Synthetic approvals and synthetic revisions are added inside
// this process only and removed afterwards; the production approved-endpoint registry stays empty.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { directorFixture, host, read, web } from './reach-timing-fixture.mjs';

const goldenPath = resolve(process.argv[2] || resolve(host, 'development/remediation04-stage03/numeric/recipe-golden-3b946ea.json'));
const outPath = process.argv[3] && resolve(process.argv[3]);
const { make, step, hasTarget, modules } = await directorFixture();
const { pilot, solar, kernel, journey, timing, recipes, nav, panorama } = modules;
const v17s3 = modules.landmarksReachV17Stage3;
const { Vector3, Quaternion } = await import(pathToFileURL(resolve(web, 'node_modules/three/build/three.module.js')));
const report = {};
const DEG = Math.PI / 180;

// ------------------------------------------------------------------------------------------- A. Registry
const approvals = timing.REACH_TIMING_APPROVED_ENDPOINTS;
assert.equal(approvals.size, 0, 'production approved-endpoint registry is empty');
const registry = recipes.REACH_RECIPE_REVISIONS;
const catalogue = read(resolve(web, 'src/reach/ReachTimingCatalogue.json'));
const authored = Object.entries(catalogue.destinations).filter(([, row]) => row[2] > 0);
assert.equal(authored.length, 139);
assert.equal(registry.size, 139, 'one recipe identity per authored destination');
const candidates = [];
for (const [destinationId, row] of authored) {
  const id = recipes.recipeIdFor(destinationId);
  const first = recipes.recipeRevision({ recipeId: id, revision: 1 }, destinationId);
  assert.ok(first && first.status === 'accepted' && first.observation.kind === 'hold', destinationId + ' revision 1 accepted hold');
  assert.equal(first.demonstrationSeconds, row[2], destinationId + ' revision 1 duration');
  assert.deepEqual(timing.timingRecipe(destinationId), { recipeId: id, revision: 1, seconds: row[2] }, destinationId + ' accepted channel');
  for (const [revision, def] of registry.get(id)) if (revision !== 1) candidates.push(def);
}
// Stage 04A registers alpha-binary@3 and Stage 04A-R comet-67p@3 beside the Stage 03 candidates; revision 2 stays executable.
// Stage 04B-1 registers revision 2 of six V17 layer encounters; Stage 04B-2 adds revision 2 of five more.
const STAGE04B2 = ['l-v17-africa@2', 'l-v17-hr8799@2', 'l-v17-radcliffe@2', 'l-v17-threec75@2', 'l-v17-wr140@2'];
const stage04b2 = existsSync(resolve(web, 'src/reach/recipes/V17SubjectMotion04B2.ts'));
const STAGE04B3 = Object.keys(modules.transient04B3?.TRANSIENT_OBSERVATIONS ?? {}).map(id => id + '@2');
const STAGE04B4 = Object.keys(modules.periodic04B4?.PERIODIC_OBSERVATIONS ?? {}).map(id => id + '@2');
const STAGE04B5 = Object.keys(modules.specialized04B5?.SPECIALIZED_OBSERVATIONS ?? {}).map(id => id + '@2');
const STAGE04C1 = Object.keys(modules.camera04C1?.CAMERA_OBSERVATIONS_04C1 ?? {}).map(id => id + '@2');
const STAGE04C2 = Object.keys(modules.camera04C2?.CAMERA_OBSERVATIONS_04C2 ?? {}).map(id => id + '@2');
const STAGE04C3 = Object.keys(modules.camera04C3?.CAMERA_OBSERVATIONS_04C3 ?? {}).map(id => id + '@2');
const STAGE04C4 = Object.keys(modules.camera04C4?.CAMERA_OBSERVATIONS_04C4 ?? {}).map(id => id + '@2');
const STAGE04C5 = Object.keys(modules.camera04C5?.CAMERA_OBSERVATIONS_04C5 ?? {}).map(id => id + '@2');
const STAGE04C6 = Object.keys(modules.camera04C6?.CAMERA_OBSERVATIONS_04C6 ?? {}).map(id => id + '@2');
const STAGE04C7 = Object.keys(modules.camera04C7?.CAMERA_OBSERVATIONS_04C7 ?? {}).map(id => id + '@2');
const STAGE04C8 = Object.keys(modules.camera04C8?.CAMERA_OBSERVATIONS_04C8 ?? {}).map(id => id + '@2');
const STAGE04C9 = Object.keys(modules.camera04C9?.CAMERA_OBSERVATIONS_04C9 ?? {}).map(id => id + '@2');
const STAGE04C10 = Object.keys(modules.camera04C10?.CAMERA_OBSERVATIONS_04C10 ?? {}).map(id => id + '@2');
const STAGE04C11 = Object.keys(modules.camera04C11?.CAMERA_OBSERVATIONS_04C11 ?? {}).map(id => id + '@2');
const STAGE04C12 = Object.keys(modules.camera04C12?.CAMERA_OBSERVATIONS_04C12 ?? {}).map(id => id + '@2');
const STAGE04C13 = Object.keys(modules.camera04C13?.CAMERA_OBSERVATIONS_04C13 ?? {}).map(id => id + '@2');
const STAGE04C14 = Object.keys(modules.camera04C14?.CAMERA_OBSERVATIONS_04C14 ?? {}).map(id => id + '@2');
const STAGE04C15 = Object.keys(modules.camera04C15?.CAMERA_OBSERVATIONS_04C15 ?? {}).map(id => id + '@2');
const STAGE04C16 = Object.keys(modules.camera04C16?.CAMERA_OBSERVATIONS_04C16 ?? {}).map(id => id + '@2');
const STAGE04C17 = Object.keys(modules.camera04C17?.CAMERA_OBSERVATIONS_04C17 ?? {}).map(id => id + '@2');
const STAGE04C18 = Object.keys(modules.camera04C18?.CAMERA_OBSERVATIONS_04C18 ?? {}).map(id => id + '@2');
const STAGE04C19 = Object.keys(modules.camera04C19?.CAMERA_OBSERVATIONS_04C19 ?? {}).map(id => id + '@2');
const STAGE04C20 = Object.keys(modules.camera04C20?.CAMERA_OBSERVATIONS_04C20 ?? {}).map(id => id + '@2');
const STAGE04C21 = Object.keys(modules.camera04C21?.CAMERA_OBSERVATIONS_04C21 ?? {}).map(id => id + '@2');
const STAGE04C22 = Object.keys(modules.camera04C22?.CAMERA_OBSERVATIONS_04C22 ?? {}).map(id => id + '@2');
const STAGE04C23 = Object.keys(modules.camera04C23?.CAMERA_OBSERVATIONS_04C23 ?? {}).map(id => id + '@2');
const STAGE04C25 = ['arrokoth@2', 'l-v16-ar-scorpii@2', 'l-v13-ngc300ulx1@2'];
const STAGE04C24 = Object.keys(modules.camera04C24?.CAMERA_OBSERVATIONS_04C24 ?? {}).map(id => id + '@2');
assert.deepEqual(candidates.map(recipes.recipeKey).sort(), ['alpha-binary@2', 'alpha-binary@3', 'comet-67p@2', 'comet-67p@3',
  'l-v17-epsaur@2', 'l-v17-gworionis@2', 'l-v17-hh211@2', 'l-v17-luhman16@2', 'l-v17-ss433@2', 'l-v17-wasp121@2', 'sagittarius-a@2',
  ...(stage04b2 ? STAGE04B2 : []), ...STAGE04B3, ...STAGE04B4, ...STAGE04B5, ...STAGE04C1, ...STAGE04C2, ...STAGE04C3, ...STAGE04C4, ...STAGE04C5, ...STAGE04C6, ...STAGE04C7, ...STAGE04C8, ...STAGE04C9, ...STAGE04C10, ...STAGE04C11, ...STAGE04C12, ...STAGE04C13, ...STAGE04C14, ...STAGE04C15, ...STAGE04C16, ...STAGE04C17, ...STAGE04C18, ...STAGE04C19, ...STAGE04C20, ...STAGE04C21, ...STAGE04C22, ...STAGE04C23, ...STAGE04C24, ...STAGE04C25].sort());
for (const def of candidates) {
  const first = registry.get(def.recipeId).get(1);
  assert.equal(def.status, 'candidate');
  assert.equal(def.demonstrationSeconds, first.demonstrationSeconds, def.recipeId + ' demonstration unchanged');
  if (def.kind === 'alpha-binary') assert.equal(def.shots, first.shots, 'Alpha revision 2 shares the frozen revision 1 shot table');
  if (def.kind === 'sagittarius') assert.equal(def.sequence, first.sequence, 'Sgr A* revision 2 shares the frozen revision 1 segments');
  if (STAGE04C25.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-24').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-25').revision, 2);
  } else if (STAGE04C24.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-23').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-24').revision, 2);
  } else if (STAGE04C23.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-22').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-23').revision, 2);
  } else if (STAGE04C22.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-21').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-22').revision, 2);
  } else if (STAGE04C21.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-20').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-21').revision, 2);
  } else if (STAGE04C20.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-19').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-20').revision, 2);
  } else if (STAGE04C19.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-18').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-19').revision, 2);
  } else if (STAGE04C18.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-17').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-18').revision, 2);
  } else if (STAGE04C17.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-16').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-17').revision, 2);
  } else if (STAGE04C16.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-15').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-16').revision, 2);
  } else if (STAGE04C15.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-14').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-15').revision, 2);
  } else if (STAGE04C14.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-13').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-14').revision, 2);
  } else if (STAGE04C13.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-12').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-13').revision, 2);
  } else if (STAGE04C12.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-11').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-12').revision, 2);
  } else if (STAGE04C11.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-10').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-11').revision, 2);
  } else if (STAGE04C10.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-9').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-10').revision, 2);
  } else if (STAGE04C9.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-8').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-9').revision, 2);
  } else if (STAGE04C8.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-7').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-8').revision, 2);
  } else if (STAGE04C7.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-6').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-7').revision, 2);
  } else if (STAGE04C6.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-5').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-6').revision, 2);
  } else if (STAGE04C5.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-4').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-5').revision, 2);
  } else if (STAGE04C4.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-3').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-4').revision, 2);
  } else if (STAGE04C3.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-2').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-3').revision, 2);
  } else if (STAGE04C2.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-1').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-2').revision, 2);
  } else if (STAGE04C1.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04b-5').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04c-1').revision, 2);
  } else if (STAGE04B5.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04b-4').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04b-5').revision, 2);
  } else if (STAGE04B4.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04b-3').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04b-4').revision, 2);
  } else if (STAGE04B3.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04b-2').revision, 1);
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04b-3').revision, 2);
  } else if (STAGE04B2.includes(recipes.recipeKey(def))) {
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04b-1').revision, 1, def.recipeId + ' not on the 04B-1 channel');
    assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04b-2').revision, 2, def.recipeId + ' on the 04B-2 channel');
  } else if (def.recipeId.startsWith('l-v17-')) assert.equal(timing.timingRecipe(def.destinationId, 'candidate-04b-1').revision, 2, def.recipeId + ' on the 04B-1 channel');
  else if (def.revision === 2) assert.equal(timing.timingRecipe(def.destinationId, 'candidate').revision, 2);
  else assert.equal(timing.timingRecipe(def.destinationId, def.recipeId === 'comet-67p' ? 'candidate-04a-r' : 'candidate-04a').revision, def.revision);
  assert.notEqual(def.observation.kind, 'hold');
}
assert.equal(recipes.recipeRevision({ recipeId: 'alpha-binary', revision: 99 }), undefined, 'unknown revision');
assert.equal(recipes.recipeRevision({ recipeId: 'alpha-binary', revision: 1 }, 'sgra'), undefined, 'recipe of another destination');
assert.equal(recipes.recipeRevision({ recipeId: 'alpha-binary', revision: 1.5 }), undefined, 'non-integer revision');
// 67P revision 2 continues the demonstration's own held turn rate and ease length.
{
  const turn = 3.5 / 12.4041 * 360, hold = 52, ease = 0.14;
  const def = registry.get('comet-67p').get(2).observation;
  assert.ok(Math.abs(def.degreesPerSecond - turn / (hold * (1 - ease))) < 1e-3, '67P held rate ' + turn / (hold * (1 - ease)));
  assert.ok(Math.abs(def.rampSeconds - ease * hold) < 1e-9);
  // Revision 3 (Stage 04A-R) keeps the same nominal rate and ease, without whole-turn rounding.
  const r3 = registry.get('comet-67p').get(3).observation;
  assert.deepEqual(r3, { kind: 'body-spin', degreesPerSecond: def.degreesPerSecond, rampSeconds: def.rampSeconds });
}
// Composition profile: rests at both ends, reaches its total exactly, body turns are whole rotations.
for (const def of candidates) for (const duration of [0, 3, 30, 300, 3548]) {
  const o = def.observation;
  const at = t => recipes.observationDegrees(o, t, duration);
  assert.ok(at(0) === 0);
  if (duration === 0) continue;
  const total = at(duration);
  if (o.kind === 'body-turn') assert.equal(Math.round(total / 360) * 360, total, 'whole rotations');
  if (o.maxDegrees) assert.ok(Math.abs(total) <= o.maxDegrees + 1e-9, 'arc cap');
  const h = 1e-4;
  assert.ok(Math.abs(at(h) / h) < 1e-2 && Math.abs((total - at(duration - h)) / h) < 1e-2, def.recipeId + ' rests at both ends');
}
report.registry = { recipes: registry.size, revisions: [...registry.values()].reduce((n, m) => n + m.size, 0),
  candidates: candidates.map(c => ({ key: recipes.recipeKey(c), observation: c.observation })) };

// ---------------------------------------------------------------------- B. Historical output is unchanged
const golden = JSON.parse(readFileSync(goldenPath, 'utf8'));
// The accepted V17.1 camera alignment (Universe a02384d) turns the camera while leaving, and nothing else. Its reference
// holds only the departure orientations; every earlier sample, and every departure position, body turn and clock, is still
// compared with the original golden. Evidence: development/test-02/README.md.
const alignment = JSON.parse(readFileSync(resolve(host, 'development/test-02/recipe-golden-departure-a02384d.json'), 'utf8'));
assert.deepEqual(Object.keys(alignment.director), Object.keys(golden.director));
const aligned = Object.fromEntries(Object.entries(golden.director).map(([key, entry]) => {
  const turns = new Map(alignment.director[key].departure.map(s => [s.t, s.quaternion]));
  const leaving = entry.samples.filter(s => s.kind === 'departure');
  assert.ok(leaving.length === 3 && turns.size === 3 && leaving.every(s => turns.has(s.t)), key + ' departure reference');
  return [key, entry.samples.map(s => s.kind === 'departure' ? { ...s, quaternion: turns.get(s.t) } : s)];
}));
const generate = channel => {
  const out = resolve(host, 'artifacts/v17-remediation04-stage03/golden-' + channel + '.json');
  mkdirSync(dirname(out), { recursive: true });
  execFileSync(process.execPath, [resolve(host, 'DeveloperTools/remediation04-stage03/recipe-golden.mjs'), out],
    { env: { ...process.env, REACH_WEB_ROOT: web, REACH_RECIPE_CHANNEL: channel }, stdio: 'ignore' });
  return JSON.parse(readFileSync(out, 'utf8'));
};
const strip = samples => samples.map(({ recipe, ...rest }) => rest);
const accepted = generate('accepted');
assert.equal(accepted.spatialRecipes, 137);
for (const [id, entry] of Object.entries(golden.spatial)) assert.equal(accepted.spatial[id].sha256, entry.sha256, id + ' historical pose path');
assert.deepEqual(accepted.executable, golden.executable, 'Alpha and Sgr A* executable output');
for (const [key, entry] of Object.entries(golden.director))
{
  assert.equal(accepted.director[key].samples.length, entry.samples.length, key + ' sample count');
  assert.deepEqual(strip(accepted.director[key].samples), strip(aligned[key]), key + ' accepted-channel director output');
  assert.equal(accepted.director[key].sha256, alignment.director[key].sha256, key + ' accepted-channel digest');
}
// Candidate channel: identical demonstration (same poses, cues and body turn), different revision record.
const candidate = generate('candidate');
for (const [key, entry] of Object.entries(golden.director)) {
  assert.deepEqual(strip(candidate.director[key].samples), strip(aligned[key]), key + ' revision 2 demonstration equals revision 1');
  // Stage 04A-R: a departure sample's recipe is the pinned recipe of the incoming visit, not of this one.
  const saved = candidate.director[key].samples.filter(s => s.recipe && s.kind !== 'departure').map(s => s.recipe.revision);
  assert.ok(saved.length && saved.every(r => r === 2), key + ' candidate visits save revision 2');
}
report.historicalOutput = { baseline: golden.web, spatial: 137, executable: golden.executable,
  director: Object.fromEntries(Object.entries(alignment.director).map(([k, v]) => [k, v.sha256])) };

// --------------------------------------------------------------------------------------- Route helpers
const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
    new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const wall = Date.parse('2026-12-03T12:00:00Z');
const routeFor = id => world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id });
// Accepted endpoints hold only on the local production route since V17.1 Local RC1 (Universe 65128e6). Section G checks
// that the development timing route refuses them.
const select = routeFor(nav.REACH_LOCAL_ROUTE_ID);
const selectTiming = routeFor(timing.REACH_TIMING_ROUTE_ID);
const selectReview = routeFor(timing.REACH_TIMING_REVIEW_ROUTE_ID);
const timer = (channel = 'accepted', profile) => new timing.ReachExpeditionTiming('screensaver', profile, channel);
const capture = r => JSON.parse(JSON.stringify(r.director.capture()));
const parse = (state, r, chooser = select) => journey.parseReachJourney(JSON.stringify(state), chooser(r.world), hasTarget(r));
const route0 = select(make(null, select, timer()).world);
const ids = route0.stops.map(s => s.id);
assert.equal(new Set(ids).size, 250, '250 unique destinations');
assert.equal(ids.at(-1), 'l-v14-herculesa', 'Hercules A turnaround');
const subject = (r, state) => r.world.get(state.camera.targetId) ?? r.world.get(state.destinationId);
function pose(r) {
  const state = capture(r);
  const target = subject(r, state);
  return { state, offset: r.camera.position.clone().sub(target.position), quaternion: r.camera.quaternion.clone(),
    body: state.destinationId === 'comet-67p' ? bodyQuaternion(r) : null };
}
function bodyQuaternion(r) {
  const body = r.world.get('comet-67p');
  const q = new Quaternion();
  v17s3.turnReachV17Body('comet-67p', r.director.cameraTargetId, r.director.encounterProgress ?? 0,
    body.position.clone().sub(r.world.star.position), q, r.director.encounterObservationTurn);
  return q;
}
// Numerically stable rotation angle between unit quaternions (acos loses precision near zero).
const angle = (a, b) => {
  const sign = a.dot(b) < 0 ? -1 : 1;
  const d = Math.hypot(a.x - sign * b.x, a.y - sign * b.y, a.z - sign * b.z, a.w - sign * b.w);
  const s = Math.hypot(a.x + sign * b.x, a.y + sign * b.y, a.z + sign * b.z, a.w + sign * b.w);
  return 4 * Math.atan2(d, s) / DEG;
};
function same(a, b, tag, tolerance = 1e-9) {
  const scale = Math.max(1, a.offset.length());
  assert.ok(a.offset.distanceTo(b.offset) <= scale * tolerance, tag + ' position ' + a.offset.distanceTo(b.offset) / scale);
  assert.ok(angle(a.quaternion, b.quaternion) < 1e-6, tag + ' orientation ' + angle(a.quaternion, b.quaternion));
  if (a.body) assert.ok(angle(a.body, b.body) < 1e-6, tag + ' body turn');
  const { elapsed: e1, ...p1 } = a.state.phase, { elapsed: e2, ...p2 } = b.state.phase;
  assert.ok(Math.abs(e1 - e2) < 1e-6, tag + ' clock');
  assert.deepEqual(p1, p2, tag + ' phase');
  assert.deepEqual(a.state.timing?.recipe, b.state.timing?.recipe, tag + ' recipe');
}
/** Advance by `seconds`, never crossing a phase boundary inside one step (as main.ts seek does). */
function advance(r, seconds, size = 0.5) {
  for (let left = seconds; left > 1e-12;) {
    const { phase } = capture(r);
    const dt = Math.min(left, size, Math.max(1e-3, phase.duration - phase.elapsed));
    step(r, dt);
    left -= dt;
  }
}
function toPhase(r, kinds) {
  for (let i = 0; i < 60; i++) {
    const { phase } = capture(r);
    if (kinds.includes(phase.kind)) return;
    step(r, Math.max(1e-3, phase.duration - phase.elapsed));
  }
  throw new Error('phase not reached: ' + kinds);
}
function start(id, direction, channel = 'accepted', chooser = select, timed = timer(channel)) {
  const r = make(null, chooser, timed);
  r.director.startAstronomicalApproach(id, direction);
  toPhase(r, ['demonstration', 'binary']);
  return r;
}
/** Restore `r`'s current checkpoint and run both for `follow` seconds; poses must agree throughout. */
function restoreMatches(r, tag, timed, chooser = select, follow = [0.25, 0.5, 2]) {
  const saved = capture(r);
  const parsed = parse(saved, r, chooser);
  assert.ok(parsed, tag + ' parses');
  const restored = make(parsed, chooser, timed);
  same(pose(r), pose(restored), tag + ' restored', 1e-6);
  for (const dt of follow) { advance(r, dt); advance(restored, dt); same(pose(r), pose(restored), tag + ' +' + dt, 1e-6); }
  return restored;
}
const PILOTS = ['comet-67p', 'alpha-centauri-ab', 'sgra'];
const DIRECTIONS = ['outbound', 'inbound'];

// ----------------------------------------------- C. Shot / segment boundary and mid-sequence restoration
const boundaryTimes = {
  'comet-67p': [0, ...v17s3.reachV17Stage3Shots.comet67p.slice(1, -1).map(frame => frame[0] * 52), 26, 51.5],
  'alpha-centauri-ab': recipes.ALPHA_BINARY_SHOTS_R1.slice(0, -1)
    .reduce((acc, shot) => [...acc, acc.at(-1) + shot.seconds], [0]).concat([4.5, 44, 87.5]),
  sgra: [...Array.from({ length: 8 }, (_, k) => [17 * k, 17 * k + 5]).flat(), 60, 135.5],
};
const sequenceRestores = {};
for (const id of PILOTS) for (const direction of DIRECTIONS) for (const channel of ['accepted', 'candidate']) {
  const times = [...new Set(boundaryTimes[id])].sort((a, b) => a - b);
  let clock = 0, checked = 0;
  const r = start(id, direction, channel);
  for (const t of times) {
    advance(r, t - clock);
    clock = t;
    const state = capture(r);
    assert.ok(['demonstration', 'binary'].includes(state.phase.kind), id + ' still demonstrating at ' + t);
    assert.equal(state.timing.recipe.revision, channel === 'candidate' ? 2 : 1);
    restoreMatches(r, [id, direction, channel, t].join(' '), timer(channel), select, []);
    checked++;
  }
  sequenceRestores[[id, direction, channel].join('|')] = checked;
}
// A restored historical visit keeps its revision even when new visits use another channel.
{
  const r = start('sgra', 'outbound', 'accepted');
  advance(r, 40);
  const restored = make(parse(capture(r), r), select, timer('candidate'));
  assert.equal(capture(restored).timing.recipe.revision, 1, 'no silent substitution under the candidate channel');
  advance(restored, 100); // 96 s of the 136 s sequence remain; then a 10 s departure
  const after = capture(restored);
  assert.equal(after.phase.kind, 'departure', 'revision 1 remains sequence-only');
}
report.sequenceRestores = sequenceRestores;

// ------------------------------------------------- D. Two coexisting executable revisions, no inheritance
// Test-only synthetic revisions with different camera and timing constants, registered and removed here.
const alphaSynthetic = { ...registry.get('alpha-binary').get(1), revision: 90, status: 'candidate', provenance: 'test only',
  shots: recipes.ALPHA_BINARY_SHOTS_R1.map((shot, i) => ({ ...shot, seconds: shot.seconds + (i % 2 ? 2 : -1) })) };
alphaSynthetic.demonstrationSeconds = alphaSynthetic.shots.reduce((n, s) => n + s.seconds, 0);
const sgraSynthetic = { ...registry.get('sagittarius-a').get(1), revision: 90, status: 'candidate', provenance: 'test only',
  sequence: { shots: recipes.SAGITTARIUS_SEQUENCE_R1.shots.map(s => ({ ...s, radius: s.radius * 1.25, azimuth: s.azimuth + 30 })),
    holdSeconds: 3, moveSeconds: 9 } };
sgraSynthetic.demonstrationSeconds = recipes.sagittariusSequenceSeconds(sgraSynthetic.sequence);
registry.get('alpha-binary').set(90, alphaSynthetic);
registry.get('sagittarius-a').set(90, sgraSynthetic);
const coexistence = {};
try {
  // Alpha: the same checkpoint position under revisions 1 and 90 restores each with its own shot clock.
  const r = start('alpha-centauri-ab', 'outbound');
  advance(r, 9 + 10 + 8 + 9 + 3); // 3 s into cross-to-b
  const one = capture(r);
  const ninety = structuredClone(one);
  ninety.timing.recipe.revision = 90;
  ninety.phase.duration = alphaSynthetic.shots.find(s => s.stage === one.phase.shot).seconds;
  const wrong = structuredClone(one);
  wrong.timing.recipe.revision = 90; // duration from revision 1: must not validate against revision 90
  assert.equal(parse(wrong, r), null, 'shot duration validated against the saved revision');
  const shotsRun = state => {
    const run = make(parse(state, r), select, timer());
    const seen = [];
    for (let i = 0; i < 400; i++) {
      const s = capture(run);
      if (s.phase.kind !== 'binary') return { seen, after: s.phase.kind };
      if (seen.at(-1)?.shot !== s.phase.shot) seen.push({ shot: s.phase.shot, seconds: s.phase.duration });
      advance(run, Math.max(1e-3, s.phase.duration - s.phase.elapsed));
    }
    throw new Error('Alpha cinematic did not end');
  };
  const a = shotsRun(one), b = shotsRun(ninety);
  assert.deepEqual(a.seen.map(s => s.seconds), recipes.ALPHA_BINARY_SHOTS_R1.slice(4).map(s => s.seconds));
  assert.deepEqual(b.seen.map(s => s.seconds), alphaSynthetic.shots.slice(4).map(s => s.seconds));
  assert.equal(a.after, 'departure');
  assert.equal(b.after, 'departure');
  coexistence.alpha = { revision1: a.seen, revision90: b.seen };

  // Sgr A*: the same elapsed time under revisions 1 and 90 restores each to its own camera path.
  const s = start('sgra', 'inbound');
  advance(s, 40);
  const s1 = capture(s);
  const s90 = structuredClone(s1);
  s90.timing.recipe.revision = 90;
  s90.phase.duration = sgraSynthetic.demonstrationSeconds;
  const run1 = make(parse(s1, s), select, timer()), run90 = make(parse(s90, s), select, timer());
  advance(run1, 0.5); advance(run90, 0.5);
  const hole = run1.world.get('sgra');
  const radius = run => run.camera.position.distanceTo(run.world.get('sgra').position) / hole.radius;
  const expected = (sequence, t) => {
    const camera = { position: new Vector3(), quaternion: new Quaternion(), autoOrbit: 0, placeAt() {} };
    const preview = new modules.sagittariusModule.ReachSagittariusPreview(run1.world.get('sgra'), camera, sequence);
    preview.elapsed = t; preview.update(0);
    return camera.position.distanceTo(run1.world.get('sgra').position) / hole.radius;
  };
  assert.ok(Math.abs(radius(run1) - expected(recipes.SAGITTARIUS_SEQUENCE_R1, 40.5)) < 1e-6, 'revision 1 radius');
  assert.ok(Math.abs(radius(run90) - expected(sgraSynthetic.sequence, 40.5)) < 1e-6, 'revision 90 radius');
  assert.ok(Math.abs(radius(run1) - radius(run90)) > 1, 'revisions differ');
  advance(run90, 96 - 40.5 - 0.25);
  assert.equal(capture(run90).phase.kind, 'demonstration');
  advance(run90, 0.5);
  assert.equal(capture(run90).phase.kind, 'departure', 'revision 90 ends at its own 96 s duration');
  assert.equal(capture(run1).phase.duration, 136, 'revision 1 keeps 136 s');
  coexistence.sagittarius = { radiusRs: { revision1: radius(run1), revision90: radius(run90) }, durations: [136, 96] };
} finally {
  registry.get('alpha-binary').delete(90);
  registry.get('sagittarius-a').delete(90);
}
report.coexistence = coexistence;

// ------------------------------- D2. Independent spatial camera revisions (Stage 03 closeout, spatial gate)
// A spatial revision 1 freezes only its encounter id and runs the shared, version-unaware encounter pose
// code. A later spatial revision carries its own executable camera. This synthetic comet-67p@90 flies a
// deliberately different path (a 150 degree arc at 7 radii, own constants, no shared pose code). It must
// coexist with revision 1, restore independently, and be unaffected by edits to the shared pose code,
// while revision 1 is affected by them (which is why the golden fixture and the "never edit shared pose
// code" rule exist).
{
  const { Matrix4 } = await import(pathToFileURL(resolve(web, 'node_modules/three/build/three.module.js')));
  const ORBIT = Object.freeze({ radii: 7, startDeg: 30, sweepDeg: 150, elevationDeg: 25 });
  const syntheticPose = ({ radius, progress, inbound }) => {
    const p = Math.min(1, Math.max(0, progress));
    const az = (ORBIT.startDeg + ORBIT.sweepDeg * p * (inbound ? -1 : 1)) * DEG, el = ORBIT.elevationDeg * DEG;
    const offset = new Vector3(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az))
      .multiplyScalar(radius * ORBIT.radii);
    const up = new Vector3(0, 1, 0), aim = new Vector3();
    return { offset, up, aim, orientation: new Matrix4().lookAt(offset, aim, up) };
  };
  const first = registry.get('comet-67p').get(1);
  assert.equal(first.kind, 'spatial');
  assert.equal(first.camera, undefined, 'revision 1 has no own camera: it runs the accepted shared pose code');
  for (const [, revisions] of registry) for (const [, def] of revisions)
    if (def.kind === 'spatial') assert.equal(def.camera, undefined, recipes.recipeKey(def) + ' registered without an own camera');
  const synthetic = Object.freeze({ ...first, revision: 90, status: 'candidate', provenance: 'test only',
    camera: Object.freeze({ id: 'test-synthetic-arc', pose: syntheticPose }) });
  registry.get('comet-67p').set(90, synthetic);
  const shared = v17s3.reachV17Stage3Shots.comet67p;
  const keyframe = shared[2].slice();
  const spatial = {};
  try {
    const r = start('comet-67p', 'outbound');
    advance(r, 20);
    const s1 = capture(r);
    assert.equal(s1.timing.recipe.revision, 1);
    const s90 = structuredClone(s1);
    s90.timing.recipe.revision = 90;
    const run1 = make(parse(s1, r), select, timer()), run90 = make(parse(s90, r), select, timer());
    assert.equal(capture(run90).timing.recipe.revision, 90, 'revision 90 restores as itself');
    same(pose(r), pose(run1), 'comet-67p@1 restore', 1e-6);
    const radii = km => km / run90.world.get('comet-67p').radius;
    const expect = run => syntheticPose({ radius: run.world.get('comet-67p').radius,
      progress: run.director.encounterProgress, inbound: false });
    const check90 = (run, tag) => {
      const p = pose(run), e = expect(run);
      assert.ok(p.offset.distanceTo(e.offset) <= 1e-6 * e.offset.length(), tag + ' follows its own camera ' + p.offset.distanceTo(e.offset));
      assert.ok(angle(p.quaternion, new Quaternion().setFromRotationMatrix(e.orientation)) < 1e-6, tag + ' orientation');
      return p;
    };
    const samples = [];
    // A restore re-establishes the saved camera; the revision's own pose applies from the first frame.
    for (const dt of [0.5, 5, 10]) {
      advance(r, dt); advance(run1, dt); advance(run90, dt);
      same(pose(r), pose(run1), 'comet-67p@1 +' + dt, 1e-6);
      const p90 = check90(run90, 'comet-67p@90 +' + dt), p1 = pose(run1);
      const separation = angle(p1.quaternion, p90.quaternion);
      assert.ok(separation > 5, 'revisions fly different cameras ' + separation);
      samples.push({ progress: run90.director.encounterProgress, revision1Radii: radii(p1.offset.length()),
        revision90Radii: radii(p90.offset.length()), orientationDifferenceDeg: separation });
    }
    // Each revision restores from its own checkpoint mid-demonstration.
    restoreMatches(run90, 'comet-67p@90 re-restore', timer(), select, [0.5, 3]);
    restoreMatches(run1, 'comet-67p@1 re-restore', timer(), select, [0.5, 3]);
    // Probe: edit the shared revision 1 shot table, as a careless Stage 04 change would.
    const framed = state => { const run = make(parse(state, r), select, timer()); advance(run, 0.5); return pose(run); };
    const before1 = framed(s1), before90 = framed(s90);
    shared[2][3] += 1.2;
    const after1 = framed(s1), after90 = framed(s90);
    shared[2].splice(0, shared[2].length, ...keyframe);
    const sharedEditShift = after1.offset.distanceTo(before1.offset) / before1.offset.length();
    assert.ok(sharedEditShift > 1e-3, 'an edit to shared pose code changes revision 1 (detected by the golden fixture)');
    same(before90, after90, 'revision 90 is independent of the shared pose code', 1e-9);
    same(before1, framed(s1), 'shared table restored', 1e-9);
    // Revision 90 completes at its revision's demonstration length and departs from its own last pose.
    const { phase } = capture(run90);
    advance(run90, phase.duration - phase.elapsed - 1e-3, 1);
    const last = check90(run90, 'comet-67p@90 final');
    advance(run90, 2e-3, 1e-3);
    const departing = pose(run90);
    assert.equal(departing.state.phase.kind, 'departure', 'revision 90 departs after its demonstration');
    const departureStep = { positionRel: departing.offset.distanceTo(last.offset) / last.offset.length(),
      orientationDeg: angle(departing.quaternion, last.quaternion) };
    assert.ok(departureStep.orientationDeg < 0.05 && departureStep.positionRel < 1e-3, 'departure continues from revision 90 ' + JSON.stringify(departureStep));
    spatial.comet67p = { revision1: 'accepted shared pose code', revision90: synthetic.camera.id, samples,
      sharedEditShiftRevision1Rel: sharedEditShift, sharedEditShiftRevision90Rel: 0, departureStep };
  } finally {
    shared[2].splice(0, shared[2].length, ...keyframe);
    registry.get('comet-67p').delete(90);
  }
  // The golden comparison (section B) ran before this probe; re-check revision 1 after it.
  const again = generate('accepted');
  for (const [id, entry] of Object.entries(golden.spatial)) assert.equal(again.spatial[id].sha256, entry.sha256, id + ' after probe');
  report.spatialCoexistence = spatial;
}

// ------------------------------------------------- E. Unknown revisions fail closed; bytes are protected
{
  const r = start('comet-67p', 'outbound', 'candidate');
  advance(r, 20);
  for (const revision of [90, 999, 0]) {
    const state = capture(r);
    state.timing.recipe.revision = revision;
    assert.equal(parse(state, r), null, 'revision ' + revision + ' rejected');
    const raw = JSON.stringify(state);
    const store = { raw, read() { return this.raw; }, write(json) { this.raw = json; } };
    assert.deepEqual(Object.values(journey.inspectReachJourneyStore(store, select(r.world), hasTarget(r))), [null, false]);
    assert.throws(() => make(state, select, timer('candidate')));
    assert.equal(store.raw, raw, 'original checkpoint bytes preserved');
  }
  const other = capture(r);
  other.timing.recipe = { recipeId: 'arrokoth', revision: 1 };
  assert.equal(parse(other, r), null, 'another recipe identity rejected');
}

// ------------------------------------------ F. Observation dwell: joins, composition, restore, departure
const dwellReport = {};
function dwellRun(id, direction, revision, config) {
  const channel = revision === 2 ? 'candidate' : 'accepted';
  const timed = timer(channel);
  if (config) timed.replace(config);
  const r = start(id, direction, channel, select, timed);
  return { r, timed };
}
function measureDwell(id, direction, revision, config, tag = '') {
  const key = recipes.recipeKey(recipes.selectRecipe(id, revision === 2 ? 'candidate' : 'accepted'));
  approvals.add(key);
  try {
    const { r, timed } = dwellRun(id, direction, revision, config);
    const demo = capture(r);
    const demoSeconds = recipes.recipeRevision(demo.timing.recipe).demonstrationSeconds;
    // Final demonstration frame, then the join.
    for (let i = 0; i < 400 && ['demonstration', 'binary'].includes(capture(r).phase.kind); i++) {
      const p = capture(r).phase;
      if (p.kind === 'binary' && p.shot !== 'final-overview') { advance(r, Math.max(1e-3, p.duration - p.elapsed)); continue; }
      if (p.duration - p.elapsed > 1e-3) { advance(r, p.duration - p.elapsed - 1e-3, 30); continue; }
      break;
    }
    const final = pose(r);
    advance(r, 1e-3 + 1e-6, 1);
    const entry = pose(r);
    assert.equal(entry.state.phase.kind, 'dwell', tag + key + ' enters dwell');
    assert.equal(entry.state.phase.completedDemonstration, demoSeconds, 'demonstration charged at its revision duration');
    const duration = entry.state.phase.duration;
    const budget = timed.resolve({ ...r.director.resolvedTiming, completedDemonstration: 0 }).seconds;
    assert.ok(Math.abs(duration - (budget - demoSeconds)) < 1e-9, 'dwell = budget - demonstration');
    // Join continuity: no reframe and the composition starts from rest.
    const join = { positionRel: entry.offset.distanceTo(final.offset) / final.offset.length(),
      orientationDeg: angle(entry.quaternion, final.quaternion), bodyDeg: final.body ? angle(entry.body, final.body) : 0 };
    assert.ok(join.positionRel < 1e-6 && join.orientationDeg < 1e-3 && join.bodyDeg < 1e-3, key + ' join continuity ' + JSON.stringify(join));
    const early = pose(r);
    advance(r, 0.1, 0.05);
    const after = pose(r);
    const startRate = { camera: angle(early.quaternion, after.quaternion) / 0.1, body: early.body ? angle(early.body, after.body) / 0.1 : 0 };
    assert.ok(startRate.camera < 0.01 && startRate.body < 0.05, key + ' starts from rest ' + JSON.stringify(startRate));
    // Restores at early, middle and late observation, compared with the uninterrupted run.
    const samples = [];
    let clock = 0.1 + 1e-3;
    for (const fraction of [0.1, 0.5, 0.9]) {
      advance(r, fraction * duration - clock, 5);
      clock = fraction * duration;
      const p = pose(r);
      samples.push({ fraction, cameraArcDeg: angle(entry.quaternion, p.quaternion), bodyTurnDeg: r.director.encounterObservationTurn,
        distanceKm: p.offset.length(), distanceRadii: p.offset.length() / (subject(r, p.state).radius || NaN) });
      restoreMatches(r, key + ' dwell ' + fraction, timer(revision === 2 ? 'candidate' : 'accepted'), select, [0.5, 5]);
      clock += 5.5;
    }
    // Observation to departure: ends at rest, body back at the demonstration's final orientation.
    advance(r, duration - clock - 0.2, 5);
    const late = pose(r);
    advance(r, 0.2 - 1e-6, 0.05);
    const last = pose(r);
    const endRate = angle(late.quaternion, last.quaternion) / 0.2;
    advance(r, 2e-6 + 0.05, 0.05);
    const departing = pose(r);
    assert.equal(departing.state.phase.kind, 'departure', key + ' departs after dwell');
    const departureJoin = { orientationDeg: angle(last.quaternion, departing.quaternion),
      positionRel: last.offset.distanceTo(departing.offset) / last.offset.length(),
      bodyDeg: final.body ? angle(last.body, departing.body) : 0,
      // Orbital motion during the dwell moves the sunlit reference slightly; reported, not asserted.
      bodyVsFinalDemonstrationDeg: final.body ? angle(departing.body, final.body) : 0 };
    assert.ok(endRate < 0.02, key + ' ends at rest ' + endRate);
    assert.ok(departureJoin.orientationDeg < 0.05 && departureJoin.positionRel < 1e-3, key + ' departure join ' + JSON.stringify(departureJoin));
    if (final.body) assert.ok(departureJoin.bodyDeg < 0.05, key + ' body continuous into departure ' + departureJoin.bodyDeg);
    const totalArc = angle(entry.quaternion, last.quaternion);
    return { key, demonstration: demoSeconds, budget, dwell: duration, join, startRate, samples, endRateDegPerS: endRate,
      departureJoin, totalCameraArcDeg: totalArc };
  } finally { approvals.delete(key); }
}
for (const id of PILOTS) for (const direction of DIRECTIONS) for (const revision of [1, 2]) {
  const result = measureDwell(id, direction, revision);
  const o = recipes.selectRecipe(id, revision === 2 ? 'candidate' : 'accepted').observation;
  if (revision === 1) {
    assert.ok(result.totalCameraArcDeg < 1e-6 && result.samples.every(s => s.bodyTurnDeg === 0), id + ' revision 1 holds the final frame');
  } else if (o.kind === 'orbit') {
    const expected = Math.min(Math.abs(o.degreesPerSecond) * (result.dwell - o.rampSeconds), o.maxDegrees ?? Infinity);
    assert.ok(Math.abs(result.totalCameraArcDeg - expected) < 0.05, id + ' arc ' + result.totalCameraArcDeg + ' vs ' + expected);
    const radii = result.samples.map(s => s.distanceKm);
    assert.ok(Math.max(...radii) / Math.min(...radii) - 1 < 1e-6, id + ' constant distance during observation ' + radii);
  } else {
    assert.ok(result.samples.some(s => Math.abs(s.bodyTurnDeg) > 10), '67P keeps turning during observation');
    assert.ok(result.totalCameraArcDeg < 1e-6, '67P camera holds while the nucleus turns');
  }
  dwellReport[[id, direction, 'r' + revision].join('|')] = result;
}
// Long dwell (deterministic): observation ceilings, independent of the demonstration.
{
  const base = JSON.parse(readFileSync(resolve(web, 'src/reach/ReachTimingDefaults.json'), 'utf8'));
  base.revision = 'stage03-long-dwell';
  for (const id of PILOTS) base.ruleSets.expedition.destinationOverrides[id] = { observationSeconds: [3600, 3600] };
  for (const id of PILOTS) {
    const result = measureDwell(id, 'outbound', 2, JSON.stringify(base), 'long ');
    assert.equal(result.budget, 3600);
    assert.equal(result.dwell, 3600 - result.demonstration, 'only the dwell grows');
    dwellReport[id + '|outbound|r2|long'] = result;
  }
}
// Unapproved candidate revision: sequence-only, exactly as revision 1.
{
  const r = start('comet-67p', 'outbound', 'candidate');
  advance(r, 52.5);
  assert.equal(capture(r).phase.kind, 'departure', 'unapproved candidate departs when its sequence ends');
  assert.match(r.director.resolvedTiming.rule, /profile departure|departure/);
}
report.dwell = dwellReport;

// ------------------------------------------------------ G. Synthetic approval isolation (review route)
{
  assert.equal(approvals.size, 0);
  const rev2 = { recipeId: 'comet-67p', revision: 2 };
  assert.equal(timing.canHoldTimingEndpoint(rev2, timing.REACH_TIMING_REVIEW_ROUTE_ID), false);
  timing.enableSyntheticEndpointReview(['comet-67p@2']);
  assert.throws(() => timing.enableSyntheticEndpointReview(['comet-67p@9']), /Unknown synthetic endpoint/);
  assert.equal(timing.canHoldTimingEndpoint(rev2, timing.REACH_TIMING_REVIEW_ROUTE_ID), true);
  assert.equal(timing.canHoldTimingEndpoint(rev2, timing.REACH_TIMING_ROUTE_ID), false, 'not on the ordinary timing route');
  assert.equal(timing.canHoldTimingEndpoint(rev2), false, 'not without a route');
  assert.equal(timing.canHoldTimingEndpoint({ recipeId: 'comet-67p', revision: 1 }, timing.REACH_TIMING_REVIEW_ROUTE_ID), false);
  assert.equal(approvals.size, 0, 'synthetic review never enters the production registry');
  // Since V17.1 Local RC1 an approved endpoint of the local release holds only on the local production route.
  const local = { recipeId: 'alpha-binary', revision: 3 };
  approvals.add('alpha-binary@3');
  try {
    assert.equal(timing.canHoldTimingEndpoint(local, nav.REACH_LOCAL_ROUTE_ID), true, 'approved endpoint holds on the local route');
    assert.equal(timing.canHoldTimingEndpoint(local, timing.REACH_TIMING_ROUTE_ID), false, 'and not on the development timing route');
    assert.equal(timing.canHoldTimingEndpoint(local), false, 'nor without a route');
  } finally { approvals.delete('alpha-binary@3'); }
  assert.equal(timing.canHoldTimingEndpoint(local, nav.REACH_LOCAL_ROUTE_ID), false, 'nor without approval');
  const review = make(null, selectReview, timer('candidate'));
  const ordinaryKey = nav.reachDevelopmentJourneyKey(selectTiming(review.world));
  const reviewKey = nav.reachDevelopmentJourneyKey(selectReview(review.world));
  assert.notEqual(ordinaryKey, reviewKey, 'review checkpoints use their own key');
  review.director.startAstronomicalApproach('comet-67p', 'outbound');
  toPhase(review, ['demonstration']);
  advance(review, 52 + 1e-3, 30);
  const dwell = capture(review);
  assert.equal(dwell.phase.kind, 'dwell', 'review route holds the synthetic endpoint');
  assert.ok(parse(dwell, review, selectReview), 'review checkpoint restores on the review route');
  assert.equal(parse(dwell, review, selectTiming), null, 'review checkpoint rejected on the ordinary timing route');
  assert.equal(parse(dwell, review, select), null, 'review checkpoint rejected on the production route');
  const relabeled = { ...structuredClone(dwell), itinerary: { ...dwell.itinerary, id: timing.REACH_TIMING_ROUTE_ID } };
  assert.equal(parse(relabeled, review, selectTiming), null, 'a dwell without a production approval cannot enter ordinary development');
  const ordinary = make(null, selectTiming, timer('candidate'));
  ordinary.director.startAstronomicalApproach('comet-67p', 'outbound');
  toPhase(ordinary, ['demonstration']);
  advance(ordinary, 52 + 1e-3, 30);
  assert.equal(capture(ordinary).phase.kind, 'departure', 'ordinary development ignores synthetic review approvals');
  report.reviewIsolation = { ordinaryKey, reviewKey, reviewDwellSeconds: dwell.phase.duration };
}

// ---------------------------------------------------------- H. Primary and follower synchronization
{
  globalThis.window ??= { addEventListener() {} };
  const contract = primary => ({ schema: 1, sessionId: 'stage03'.padEnd(32, '0'), isPrimaryDisplay: primary,
    monitorBounds: { x: 0, y: 0, width: 800, height: 600 }, virtualDesktopBounds: { x: 0, y: 0, width: 1600, height: 600 },
    viewportOffsetX: primary ? 0 : 800, viewportOffsetY: 0, viewportWidth: 800, viewportHeight: 600,
    totalPanoramaWidth: 1600, totalPanoramaHeight: 600, devicePixelRatio: 1 });
  const primary = new panorama.ReachPanoramaSync(contract(true));
  const follower = new panorama.ReachPanoramaSync(contract(false));
  approvals.add('comet-67p@2');
  try {
    const r = start('comet-67p', 'outbound', 'candidate');
    advance(r, 52 + 1e-3, 30);
    advance(r, 61.3, 5);
    const turn = r.director.encounterObservationTurn;
    assert.ok(turn > 50, 'primary has an observation turn');
    const frame = { jd: r.time.jd, rate: r.time.rate, paused: false, starId: r.world.current.starId,
      position: r.camera.position.toArray(), orientation: r.camera.quaternion.toArray(), referenceId: 'comet-67p',
      targetId: r.director.cameraTargetId, destinationId: 'comet-67p', phase: 'DEPART', secondsLeft: 10,
      compositionShiftX: 0, encounterProgress: r.director.encounterProgress, observationTurn: turn, cruiseElapsed: 0 };
    primary.publish(frame);
    primary.publish({ ...frame, observationTurn: Number.NaN });
    await new Promise(done => setTimeout(done, 50));
    const received = follower.latest;
    assert.ok(received && received.sequence === 0, 'follower accepts the valid frame and rejects the invalid one');
    const body = r.world.get('comet-67p');
    const sunToBody = body.position.clone().sub(r.world.star.position);
    const fromPrimary = new Quaternion(), fromFollower = new Quaternion();
    v17s3.turnReachV17Body('comet-67p', r.director.cameraTargetId, r.director.encounterProgress, sunToBody, fromPrimary, turn);
    v17s3.turnReachV17Body('comet-67p', received.targetId, received.encounterProgress, sunToBody, fromFollower, received.observationTurn);
    assert.ok(angle(fromPrimary, fromFollower) < 1e-9, 'follower body orientation equals the primary');
    report.followerSync = { observationTurnDeg: turn, sequence: received.sequence };
  } finally {
    approvals.delete('comet-67p@2');
    for (const sync of [primary, follower]) sync['channel'].close();
  }
}

// --------------------------------------------------------------------- I. Timing profiles and contracts
{
  const accepted = JSON.parse(execFileSync('git', ['-C', web, 'show', '3b946ea:src/reach/ReachTimingDefaults.json'], { encoding: 'utf8' }));
  // Accepted additions since the baseline: the expedition finale and direct Earth return (FINALE-04, Universe 753cc19) and
  // the coincident-leg default (SOAK-02, 68665fc). Any other difference, including a changed old value, fails.
  const expected = structuredClone(accepted);
  Object.assign(expected.ruleSets.expedition, { coincidentDefaultSeconds: 12, cosmicScaleFinale: { enabled: true,
    outwardSeconds: 2700, horizonSeconds: 20, returnSeconds: 2700, allowSkipOnError: true, expeditionFinaleLifecycle: true } });
  expected.ruleSets.expedition.directedLegOverrides['l-v14-herculesa|earth'] = { kind: 'local', travelSeconds: 90,
    reason: 'Direct Earth return after the terminal expedition stop; uses ordinary cruise presentation.' };
  assert.deepEqual(JSON.parse(readFileSync(resolve(web, 'src/reach/ReachTimingDefaults.json'), 'utf8')), expected,
    'packaged timing defaults: baseline plus the accepted additions');
  const acceptedCatalogue = JSON.parse(execFileSync('git', ['-C', web, 'show', '3b946ea:src/reach/ReachTimingCatalogue.json'], { encoding: 'utf8' }));
  Object.assign(acceptedCatalogue.legs, { 'l-v14-herculesa|earth': ['local', [90, 600], [90, 600], [90, 600], [90, 600]],
    'earth|l-v14-herculesa': ['ordinary', [40, 600], [40, 600], [40, 600], [40, 600]] });
  assert.deepEqual(catalogue, acceptedCatalogue, 'timing catalogue: baseline plus the accepted Earth return');
  assert.deepEqual(accepted.profiles['screensaver-power'].travel,
    { curve: 'power', referenceKm: accepted.profiles['screensaver-power'].travel.referenceKm,
      boundsSeconds: [600, 2700], powerExponent: accepted.profiles['screensaver-power'].travel.powerExponent, variationFraction: 0 });
  const context = { phase: 'demonstration', destinationId: 'sgra', direction: 'outbound', seed: 's', cycle: 0, event: 'arrival' };
  const byProfile = {};
  for (const [profile, mode] of [['screensaver-power', 'screensaver'], ['screensaver-log', 'screensaver'], ['A', 'screensaver'],
    ['D', 'screensaver'], ['game-example', 'game']]) {
    for (const channel of ['accepted', 'candidate']) {
      const t = new timing.ReachExpeditionTiming(mode, profile, channel);
      const demo = t.resolve(context);
      assert.equal(demo.seconds, 136, profile + ' demonstration independent of profile');
      assert.equal(demo.recipe.revision, channel === 'candidate' ? 2 : 1, 'channel independent of profile');
      for (const revision of [1, 2]) {
        const resolved = t.resolve({ ...context, phase: 'demonstration', authoredRecipe: { recipeId: 'sagittarius-a', revision } });
        assert.equal(resolved.recipe.revision, revision, 'saved revision wins over the channel');
        const dwell = t.resolve({ ...context, phase: 'dwell', completedDemonstration: 136,
          authoredRecipe: { recipeId: 'sagittarius-a', revision } });
        assert.equal(dwell.seconds, 0, profile + ' sequence-only without approval');
      }
      assert.throws(() => t.resolve({ ...context, authoredRecipe: { recipeId: 'sagittarius-a', revision: 7 } }), /authored recipe/);
      byProfile[profile] = t.profileId;
    }
  }
  report.timing = { packagedDefaults: 'baseline plus accepted additions', catalogue: 'baseline plus accepted additions', profiles: Object.keys(byProfile),
    powerTravel: accepted.profiles['screensaver-power'].travel };
}
assert.equal(approvals.size, 0, 'production approved-endpoint registry is empty at exit');
report.approvedEndpoints = [...approvals];
if (outPath) { mkdirSync(dirname(outPath), { recursive: true }); writeFileSync(outPath, JSON.stringify(report, null, 1)); }
console.log(JSON.stringify({ ok: true, registry: report.registry.revisions, sequenceRestores: Object.values(report.sequenceRestores).reduce((a, b) => a + b, 0),
  dwell: Object.keys(report.dwell).length, coexistence: Object.keys(report.coexistence),
  spatialCoexistence: report.spatialCoexistence, followerSync: report.followerSync }, null, 1));
process.exit(0);
