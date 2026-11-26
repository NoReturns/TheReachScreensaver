import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const universe = new URL('../../../Universe/', import.meta.url);
process.chdir(fileURLToPath(universe));
const original = readFileSync(new URL('scripts/test-reach-v9-integration.mjs', universe), 'utf8');
const checks = [
  ["from 'rolldown'", "from '" + new URL('node_modules/rolldown/dist/index.mjs', universe).href + "'"],
  ["from 'three'", "from '" + new URL('node_modules/three/build/three.module.js', universe).href + "'"],
  ['export { ReachVoyageDirector,', 'export { reachPreviewRoute, ReachVoyageDirector,'],
  ['const { ReachVoyageDirector,', 'const { reachPreviewRoute, ReachVoyageDirector,'],
  ['const route = REACH_V9_ROUTE;', "const route = reachPreviewRoute('v10-stage3-route');"],
  ['assert.equal(route.version,9);assert.equal(ids.length,112);assert.equal(new Set(ids).size,112);',
    'assert.equal(route.version,10);assert.equal(ids.length,119);assert.equal(new Set(ids).size,119);'],
  ['assert.deepEqual(ids,V9_STOP_IDS);',
    "const stage2 = reachPreviewRoute('v10-stage2-route');"
    + "const stage3Ids = ['galaxy:g56', 'galaxy:g57'];"
    + "assert.deepEqual(ids.filter(id => !stage3Ids.includes(id)), stage2.stops.map(stop => stop.id));"
    + "assert.deepEqual(ids.slice(-6),['galaxy:g48','galaxy:g56','galaxy:g55','galaxy:g57','galaxy:g25','m87star']);"],
  ['assert.deepEqual(ids.slice(86),expectedExtension);',
    "expectedExtension.push('galaxy:g48','galaxy:g49','l-ngc1850','galaxy:g33','galaxy:g55',...stage3Ids);"],
  ["new Universe(catalog,createAlphaCentauriPreviewSystem(catalog))",
    "new Universe(catalog,createAlphaCentauriPreviewSystem(catalog),selected.stops.some(stop=>stop.id==='galaxy:g55'),selected.stops.some(stop=>stage3Ids.includes(stop.id)))"],
  ['let r=make();const legs=',
    "let r=make();assert.equal(r.universe.galaxies.rawName(55),'Cartwheel Galaxy');"
    + "assert.ok(Math.abs(r.universe.galaxies.distancePc(55)-150e6)<100);assert.equal(r.universe.galaxies.rawName(56),\"Stephan's Quintet\");assert.equal(r.universe.galaxies.rawName(57),'Cosmic Horseshoe');assert.ok(Math.abs(r.universe.galaxies.distancePc(57)-1419e6)<1000);const legs="],
  ['assert.equal(legs.length,222);','assert.equal(legs.length,236);'],
  ['const old=make(null,REACH_V8_ROUTE).director.capture();',
    'const prior=make(null,REACH_V9_ROUTE).director.capture();'
    + 'assert.equal(parseReachJourney(JSON.stringify(prior),route,()=>true),null);'
    + 'assert.equal(parseReachJourney(JSON.stringify(final),REACH_V9_ROUTE,()=>true),null);'
    + 'const old=make(null,REACH_V8_ROUTE).director.capture();'],
];
// The reused fixture never reaches its real-storage emulation or its evidence-file writes.
let source = original.split("const keys=new Map(")[0];
for (const [needle, replacement] of checks) {
  assert.ok(source.includes(needle), needle);
  source = source.replace(needle, replacement);
}
source += [
  "for (const id of stage3Ids) for (const direction of ['outbound','inbound']) {",
  "for(const phase of ['cruise','observe','departure'])",
  "assert.ok(seen.has(direction+':'+id+':'+phase),direction+' '+id+' '+phase);",
  "}",
  "export default {count:ids.length, legs:legs.length, checksum, snapshots};",
].join('\n');
const { default: result } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
const reviewIds = new Set(['galaxy:g36', 'galaxy:g55', 'galaxy:g56', 'galaxy:g57']);
const captures = result.snapshots.filter(({state}) => reviewIds.has(state.destinationId));
writeFileSync(new URL('checkpoint-fixtures.json', import.meta.url), JSON.stringify(captures, null, 2) + '\n');
console.log(JSON.stringify({stops:result.count, legs:result.legs, checksum:result.checksum,
  reconstructions:result.snapshots.length}));
