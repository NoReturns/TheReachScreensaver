import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Reuse the V9 fixture, with its evidence writes removed and an isolated V10 route injected.
const universe = new URL('../../../Universe/', import.meta.url);
process.chdir(fileURLToPath(universe));
const fixture = readFileSync(new URL('scripts/test-reach-v9-integration.mjs', universe), 'utf8')
  .split('const evidence=resolve(')[0]
  .replace("from 'rolldown'", "from '" + new URL('node_modules/rolldown/dist/index.mjs', universe).href + "'")
  .replace("from 'three'", "from '" + new URL('node_modules/three/build/three.module.js', universe).href + "'")
  .replace('export { ReachVoyageDirector,', 'export { reachPreviewRoute, ReachVoyageDirector,')
  .replace('const { ReachVoyageDirector,', 'const { reachPreviewRoute, ReachVoyageDirector,');
const v9 = process.argv.includes('--v9');
let source = fixture;
if (!v9) {
  source = fixture
    .replace('const route = REACH_V9_ROUTE;', "const route = reachPreviewRoute('v10-stage1-route');")
    .replace('assert.equal(route.version,9);assert.equal(ids.length,112);assert.equal(new Set(ids).size,112);',
      'assert.equal(route.version,10);assert.equal(ids.length,114);assert.equal(new Set(ids).size,114);')
    .replace('assert.deepEqual(ids,V9_STOP_IDS);', "assert.deepEqual(ids.filter(id => !['galaxy:g48','galaxy:g49'].includes(id)),V9_STOP_IDS);")
    .replace('assert.deepEqual(ids.slice(86),expectedExtension);', "const insertion=ids.indexOf('galaxy:g24');\nassert.deepEqual(ids.slice(insertion,insertion+5),['galaxy:g24','galaxy:g49','galaxy:g48','galaxy:g25','m87star']);\nexpectedExtension.push('galaxy:g49','galaxy:g48');")
    .replace('assert.equal(legs.length,222);','assert.equal(legs.length,226);')
    .replace('const old=make(null,REACH_V8_ROUTE).director.capture();',
      'const prior=make(null,REACH_V9_ROUTE).director.capture();'
      + 'assert.equal(parseReachJourney(JSON.stringify(prior),route,()=>true),null);'
      + 'assert.equal(parseReachJourney(JSON.stringify(final),REACH_V9_ROUTE,()=>true),null);'
      + 'const old=make(null,REACH_V8_ROUTE).director.capture();')
    // V10 checkpoint tests use only the fixture's in-memory store.
    .split("const keys=new Map(")[0];
}
source += '\nexport default {count:ids.length, legs:legs.length, checksum, snapshots};';
const { default: result } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
if (!v9) {
  const targets = new Set(['galaxy:g14', 'galaxy:g36', 'galaxy:g24', 'galaxy:g48', 'galaxy:g49']);
  const captures = result.snapshots.filter(({state}) => targets.has(state.destinationId));
  writeFileSync(new URL('checkpoint-fixtures.json', import.meta.url), JSON.stringify(captures, null, 2) + '\n');
}
console.log(JSON.stringify({stops:result.count, legs:result.legs, checksum:result.checksum,
  reconstructions:result.snapshots.length}));
