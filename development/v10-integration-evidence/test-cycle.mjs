import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const universe = new URL('../../../Universe/', import.meta.url);
process.chdir(fileURLToPath(universe));
const original = readFileSync(new URL('scripts/test-reach-v9-integration.mjs', universe), 'utf8');
let source = original.split('const evidence=')[0];
const edits = [
  ["from 'rolldown'", "from '" + new URL('node_modules/rolldown/dist/index.mjs', universe).href + "'"],
  ["from 'three'", "from '" + new URL('node_modules/three/build/three.module.js', universe).href + "'"],
  ['export { ReachVoyageDirector,', 'export { REACH_V10_ROUTE as REACH_PRODUCTION_ROUTE, ReachVoyageDirector,'],
  ['const { ReachVoyageDirector,', 'const { REACH_PRODUCTION_ROUTE, ReachVoyageDirector,'],
  ['  export { V4_STOP_IDS', "  export { REACH_V10_JOURNEY_KEY as REACH_JOURNEY_KEY } from './src/reach/JourneyState.ts';\n  export { V4_STOP_IDS"],
  ['V9_STOP_IDS, REACH_V9_JOURNEY_KEY, REACH_V8_JOURNEY_KEY, LocalStorageReachJourneyStore, saveReachJourney,\n',
    'V9_STOP_IDS, REACH_JOURNEY_KEY, REACH_V9_JOURNEY_KEY, REACH_V8_JOURNEY_KEY, LocalStorageReachJourneyStore, saveReachJourney,\n'],
  ['const route = REACH_V9_ROUTE;', 'const route = REACH_PRODUCTION_ROUTE;'],
  ['assert.equal(route.version,9);assert.equal(ids.length,112);assert.equal(new Set(ids).size,112);',
    'assert.equal(route.version,10);assert.equal(ids.length,119);assert.equal(new Set(ids).size,119);'],
  ['assert.deepEqual(ids,V9_STOP_IDS);', "const added = ['galaxy:g48','galaxy:g49','l-ngc1850','galaxy:g33','galaxy:g55','galaxy:g56','galaxy:g57'];"
    + 'assert.deepEqual(ids.filter(id => !added.includes(id)), V9_STOP_IDS);'],
  ['assert.deepEqual(ids.slice(86),expectedExtension);', 'expectedExtension.push(...added);'],
  ["new Universe(catalog,createAlphaCentauriPreviewSystem(catalog))",
    "new Universe(catalog,createAlphaCentauriPreviewSystem(catalog),selected.version===10,selected.version===10)"],
  ['snapshots=[],seen=new Set()', 'snapshots=[],observations=[],seen=new Set()'],
  ["if((expectedExtension.includes(s.destinationId)||s.destinationId==='mars')&&['cruise','observe','departure'].includes(s.phase.kind)",
    "if(['observe','flyby','binary'].includes(s.phase.kind) && !observations.some(row => row.tag===tag)) observations.push({tag,state:s});\n"
    + " if(['cruise','observe','departure','flyby','binary'].includes(s.phase.kind)"],
  ['assert.equal(legs.length,222);','assert.equal(legs.length,236);'],
  ['const old=make(null,REACH_V8_ROUTE).director.capture();', 'const prior=make(null,REACH_V9_ROUTE).director.capture();'
    + 'assert.equal(parseReachJourney(JSON.stringify(prior),route,()=>true),null);'
    + 'assert.equal(parseReachJourney(JSON.stringify(final),REACH_V9_ROUTE,()=>true),null);'
    + 'const old=make(null,REACH_V8_ROUTE).director.capture();'],
  ['const keys=new Map([[REACH_V8_JOURNEY_KEY,JSON.stringify(old)]])', 'const keys=new Map([[REACH_V8_JOURNEY_KEY,JSON.stringify(old)],[REACH_V9_JOURNEY_KEY,JSON.stringify(prior)]])'],
  ['new LocalStorageReachJourneyStore(REACH_V9_JOURNEY_KEY)', 'new LocalStorageReachJourneyStore(REACH_JOURNEY_KEY)'],
  ['calls.every(k=>k===REACH_V9_JOURNEY_KEY)', "calls.every(k=>k===REACH_JOURNEY_KEY));assert.equal(REACH_JOURNEY_KEY,'the-reach:journey:v10');assert.equal(keys.get(REACH_V9_JOURNEY_KEY),JSON.stringify(prior)"],
];
for (const [before, after] of edits) {
  assert.ok(source.includes(before), before);
  source = source.replaceAll(before, after);
}
source += 'export default {ids, legs, checksum, snapshots, observations};';
const { default: result } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
assert.equal(result.checksum, '6f1bbb345b7c7659792e78e41b1b225edad1239f799fd49ba7a38e683a8b334b');
assert.equal(new Set(result.observations.map(row => row.state.destinationId)).size, 119);
const { snapshots, observations, ...summary } = result;
writeFileSync(new URL('../../artifacts/v10-integration/checkpoints.json', import.meta.url), JSON.stringify({ snapshots, observations }));
writeFileSync(new URL('cycle-result.json', import.meta.url),
  JSON.stringify({ ...summary, reconstructions: snapshots.length, observationStates: observations.length }, null, 2) + '\n');
console.log(result.ids.length, result.legs.length, snapshots.length, observations.length, result.checksum);
