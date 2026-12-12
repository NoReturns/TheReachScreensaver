import assert from 'node:assert/strict';
import { directorFixture } from '../reach-timing-fixture.mjs';

const { modules } = await directorFixture();
const shape = modules.shapes.IRREGULAR_SHAPES.arrokoth;
const { position, index } = modules.irregularMesh.meshIrregularShape(shape);
const vertices = position.length / 3;
const edges = new Map();
const parent = Array.from({length: vertices}, (_,i) => i);
function root(i) {
  while (parent[i] !== i) i = parent[i] = parent[parent[i]];
  return i;
}
for (let i = 0; i < index.length; i++) {
  const a = index[i], b = index[i%3 === 2 ? i-2 : i+1];
  const k = Math.min(a,b)*vertices + Math.max(a,b);
  edges.set(k,(edges.get(k) ?? 0)+1);
  parent[root(a)] = root(b);
}
const sections = [-5.62,4,11.336].map(x => {
  let z = 0;
  while (z < 15 && shape.field(x,0,z)<0) z += .01;
  return {x,halfWidthKm:z};
});
const arrokoth = { vertices, indices:index.length, components:new Set(parent.map((_,i)=>root(i))).size,
  edgeIncidence:Object.fromEntries([...new Set(edges.values())].map(n=>[n,[...edges.values()].filter(v=>v===n).length])), irregularEdges:[...edges.values()].filter(n=>n!==2).length, sections };
assert.equal(arrokoth.components,1);
assert.ok(sections[0].halfWidthKm > sections[2].halfWidthKm && sections[2].halfWidthKm > sections[1].halfWidthKm);
const results = {arrokoth};
for (const [id, layer] of Object.entries({arsco:modules.radioSamples.reachV16Stage3Samples['ar-scorpii'],
  ulx:modules.funnelSamples.reachV13Stage3Samples['ngc300-ulx-funnel']})) {
  const groups = {};
  let count = 0;
  layer((x,y,z,size,gain,r,g,b,c) => {
    const group = id === 'arsco' ? c === -2 ? 'surface' : c === 0 ? 'beat' : c === 1 ? 'interaction' : 'other'
      : count < 5900 ? 'disc' : count < 11100 ? 'south' : count < 16300 ? 'north' : 'core';
    (groups[group] ??= []).push([x,y,z]);
    count++;
  }, new modules.fieldRng.Rng(0x82401987));
  results[id] = {count, groups:Object.fromEntries(Object.entries(groups).map(([key,pts]) =>
    [key,{count:pts.length, center:[0,1,2].map(i=>pts.reduce((s,p)=>s+p[i],0)/pts.length)}]))};
}
console.log(JSON.stringify(results));

