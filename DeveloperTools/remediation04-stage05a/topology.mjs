// Run from Screensaver. Only trace cell provenance in memory. Check byte parity first.
import { rolldown } from '../../../Universe/node_modules/rolldown/dist/index.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const out = 'artifacts/v17-remediation04-stage05a/';
const src = '../Universe/src/render/irregular/';
async function load(file, trace=false) {
  const build = await rolldown({input:src+file+'.ts',plugins:trace?[{name:'trace',
    transform(code,id) {
      if (id.endsWith('mesh.ts')) return code.replace('cells[at] = position.length',
        'shape.track(a,b,c,ox,oy,oz); cells[at] = position.length');
    }}]:[]});
  const m = {exports:{}};
  try { new Function('module','exports',(await build.generate({format:'cjs'})).output[0].code)(m,m.exports); }
  finally { await build.close(); }
  return m.exports;
}
const { IRREGULAR_SHAPES } = await load('shapes');
const plain = await load('mesh'), traced = await load('mesh',true);
const hash = data => createHash('sha256').update(data).digest('hex');
const range = n => Array.from({length:n},(_,i)=>i);
const sub = (a,b)=>a.map((x,i)=>x-b[i]);
const dot = (a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const norm = a=>Math.hypot(...a);
const unit = a=>a.map(x=>x/norm(a));
const cross = (a,b)=>range(3).map(i=>a[(i+1)%3]*b[(i+2)%3]-a[(i+2)%3]*b[(i+1)%3]);
function measure(shape, name, offset=0) {
  const origins=[], h=shape.cell;
  const shifted = offset ? {...shape, field:(x,y,z)=>shape.field(x+h*offset,y+h*offset,z+h*offset)} : shape;
  const data=traced.meshIrregularShape({...shifted,track:(a,b,c,x,y,z)=>origins.push([x+a*h,y+b*h,z+c*h])});
  const {index,position,normal}=data, count=position.length/3;
  assert.equal(origins.length,count);
  const hashes={};
  if (!offset) {
    const original=plain.meshIrregularShape(shape);
    for (const key of Object.keys(original)) {
      hashes[key]=hash(original[key]);
      assert.equal(hash(data[key]),hashes[key]);
      if (name==='arrokoth') writeFileSync(out+key+'.bin',data[key]);
    }
  }
  const edges=new Map(),parent=range(count);
  function root(i) {while(parent[i]!==i)i=parent[i]=parent[parent[i]];return i;}
  function edge(i) {
    const a=index[i], b=index[i%3===2?i-2:i+1];
    return Math.min(a,b)*count+Math.max(a,b);
  }
  for(let i=0;i<index.length;i++) {
    const k=edge(i);
    edges.set(k,(edges.get(k)??0)+1);
    parent[root(index[i])]=root(index[i%3===2?i-2:i+1]);
  }
  const incidence={},bad=new Map();
  for(const [k,v] of edges) {
    incidence[v]=(incidence[v]??0)+1;
    if(v!==2)bad.set(k,[]);
  }
  for(let i=0;i<index.length;i++)bad.get(edge(i))?.push(Math.floor(i/3));
  const xyz=i=>Array.from(position.slice(i*3,i*3+3));
  const normalAt=i=>unit(Array.from(normal.slice(i*4,i*4+3)));
  const cases=[];
  for(const [k,faces] of bad) {
    const ids=[Math.floor(k/count),k%count], [a,b]=ids.map(i=>origins[i]);
    const axes=range(3).filter(i=>Math.abs(a[i]-b[i])<h/2);
    assert.equal(axes.length,2);
    const base=a.map((x,i)=>Math.max(x,b[i]));
    const sample=(u,v)=>shifted.field(...base.map((x,i)=>x+h*(i===axes[0]?u:i===axes[1]?v:0)));
    const corners=[sample(0,0),sample(1,0),sample(1,1),sample(0,1)];
    assert.ok(corners.every((x,i)=>(x<0)!==(corners[(i+1)%4]<0)));
    const fine=range(17).map(j=>range(17).map(i=>sample(i/16,j/16)<0?'#':'.').join(''));
    const tris=faces.map(f=>{
      const ids=Array.from(index.slice(f*3,f*3+3)), [p,q,r]=ids.map(xyz);
      const face=cross(sub(q,p),sub(r,p));
      return {f,ids,areaKm2:norm(face)/2,dotFaceWithVertexNormals:ids.map(i=>dot(unit(face),normalAt(i)))};
    });
    let local;
    if(!offset && name==='arrokoth') {
      // Check for a single local height surface and a simple outer boundary.
      const axis=3-axes[0]-axes[1];
      const steps=[], changes=[];
      for (let i=0;i<=16;i++) for(let j=0;j<=16;j++) {
        const values=range(33).map(k=>shape.field(...base.map((x,l)=>
          x+h*(l===axis?(k-16):l===axes[0]?i:j)/16)));
        let crossings=0;
        for(let k=1;k<values.length;k++){
          if((values[k]<0)!==(values[k-1]<0))crossings++;
          steps.push(values[k]-values[k-1]);
        }
        changes.push(crossings);
      }
      const next=new Map(),neighbors=ids.map(()=>new Set());
      let count=0;
      for (let i=0;i<index.length;i+=3) {
        const t=[index[i],index[i+1],index[i+2]];
        const hits=t.filter(x=>ids.includes(x));
        if(!hits.length)continue;
        for(const x of hits)for(const y of t)if(!ids.includes(y))neighbors[ids.indexOf(x)].add(y);
        if(hits.length===1) {
          const j=t.indexOf(hits[0]);
          next.set(t[(j+1)%3],t[(j+2)%3]);
          count++;
        }
      }
      let q=next.keys().next().value;
      const loop=[];
      while(q!==undefined && !loop.includes(q)){loop.push(q);q=next.get(q);}
      local={axis,stepRangeKm:[Math.min(...steps),Math.max(...steps)],
        crossingsPerColumn:[Math.min(...changes),Math.max(...changes)],outerEdges:count,
        simpleCycle:q===loop[0] && loop.length===count,loop,
        commonNeighbors:[...neighbors[0]].filter(x=>neighbors[1].has(x))};
    }
    cases.push({local,ids,xyzKm:ids.map(xyz),edgeKm:norm(sub(xyz(ids[0]),xyz(ids[1]))),
      normalDot:dot(...ids.map(normalAt)),lowerCornerKm:base,axes,corners,center:sample(.5,.5),fine,tris});
  }
  const sizes=new Map();
  for (let i=0;i<count;i++) sizes.set(root(i),(sizes.get(root(i))??0)+1);
  const result={componentVertices:[...sizes.values()].sort((a,b)=>b-a),name,cellKm:h,gridPhaseCells:offset,vertices:count,indices:index.length,components:new Set(parent.map((_,i)=>root(i))).size,
    incidence,hashes,bytes:Object.values(data).reduce((s,x)=>s+x.byteLength,0),cases};
  console.log(name,offset,count,index.length,result.components,incidence);
  return result;
}
const results=[];
for(const [name,shape] of Object.entries(IRREGULAR_SHAPES)) {
  results.push(measure(shape,name));
  const shifted=measure(shape,name,.5);
  delete shifted.cases;
  if(name==='comet67p') {
    const c=results.at(-1).cases;
    results.at(-1).checkerboardCount=c.length;
    results.at(-1).cases=c.slice(0,3); // Representative sites only.
  }
  results.push(shifted);
}
const old=JSON.parse(readFileSync('development/remediation04-stage04c-25/numeric/geometry.json')).arrokoth;
for (const key of ['vertices','indices','components']) assert.equal(results[0][key],old[key]);
assert.deepEqual(results[0].incidence,old.edgeIncidence);
for (const {x,halfWidthKm} of old.sections) {
  let z=0;
  while(z<15 && IRREGULAR_SHAPES.arrokoth.field(x,0,z)<0) z+=.01;
  assert.equal(z,halfWidthKm);
}
writeFileSync(out+'topology.json',JSON.stringify(results,null,2)+'\n');
