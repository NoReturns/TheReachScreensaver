// Records everything the three accepted Batch 1 encounters and an ordinary build are made of, so two Universe trees can be compared.
//   REACH_WEB_ROOT=<tree> node accepted.mjs <out.json>      then compare the two files
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { THREE, load } from './load.mjs';
const files = [['reach/ReachV18Batch1.ts', '* as batch'], ['reach/ReachV18Batch1Layers.ts', '* as layers'], ['reach/ReachVoyageDirector.ts', '* as director'],
  ['reach/ReachRecipeRevisions.ts', '* as recipes'], ['reach/ReachTimingRoster.ts', '* as roster'], ['reach/ReachV17.ts', '* as cards'], ['data/solarSystem.ts', '* as solar'], ['reach/ReachPanorama.ts', '* as panorama'],
  ['reach/recipes/V17SubjectMotion.ts', '* as motion']];
const hash = x => createHash('sha256').update(typeof x === 'string' ? x : JSON.stringify(x, (k, v) => v instanceof Map ? [...v] : v instanceof Set ? [...v] : typeof v === 'function' ? String(v) : v)).digest('hex').slice(0, 20), out = {};
for (const [name, flag] of [['ordinary', 0], ['batch1', 1]]) { const m = await load(files, flag);
  out[name] = { jump: hash(m.director.REACH_DESTINATION_JUMP_STOPS), route: hash(m.director.REACH_PRODUCTION_ROUTE), recipes: hash(m.recipes.REACH_RECIPE_REVISIONS), roster: hash(m.roster.REACH_TIMING_ROSTER), catalogue: hash(m.solar.SOLAR_SYSTEM),
    info: hash(m.cards.REACH_V17_INFO), shift: hash(m.director.REACH_DESTINATION_JUMP_STOPS.map(s => m.panorama.reachCompositionTarget(s.id, 1920, 960, 1920))) };
  if (flag) for (const id of m.batch.REACH_V18_BATCH1_IDS) { const rows = []; for (let t = -600; t < 1400; t += .2) { const { eye, look, up } = m.batch.v18Pose(id, t); rows.push(...eye.toArray(), ...look.toArray(), ...up.toArray(), ...m.batch.v18Positions(id, t).flatMap(v => v.toArray())); }
    const uniforms = { basis: { value: new THREE.Matrix3() }, center: { value: new THREE.Vector3(0, 0, -5) }, pxPerRad: { value: 1158 }, skyRadius: { value: 1 }, opacity: { value: 1 } }, mats = m.layers.makeReachV18Batch1Materials(id, uniforms);
    out[id] = { poses: hash(rows), shaders: hash(mats.map(x => x.vertexShader + x.fragmentShader).join('\n')), info: hash(m.batch.REACH_V18_BATCH1_INFO[id]) }; } }
writeFileSync(process.argv[2], JSON.stringify(out, null, 1)); console.log(JSON.stringify(out));
