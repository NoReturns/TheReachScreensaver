// Stage 03. The inherited Stage 02 module defines View, Gate, pose and decision.
let size,marks=[]
function mark(label){marks.push({label,time:Date.now(),heap:performance.memory.usedJSHeapSize})}
function indexFor(layer,n){
 const index=new T.BufferAttribute(new Uint32Array(n),1).setUsage(T.DynamicDrawUsage)
 return {geo:layer.points.geometry,index}
}
function prepareGrid(v){
 const start=now()
 v.indices=[indexFor(v.members,size),indexFor(v.coarse,v.cells.length)]
 v.bounds=new Float64Array(8*v.cells.length)
 for(let k=0;k<v.cells.length;k++){
  const a=v.cells[k],p=a.p
  let dx=0,dy=0,dz=0,r=0
  for(const id of a.ids){
   const m=v.rows[id]
   dx=Math.max(dx,Math.abs(m.p.x-p.x));dy=Math.max(dy,Math.abs(m.p.y-p.y))
   dz=Math.max(dz,Math.abs(m.p.z-p.z));r=Math.max(r,m.r)
  }
  v.bounds.set([p.x,p.y,p.z,dx,dy,dz,r,a.r],k*8)
 }
 v.info.bounds=now()-start
 v.info.indexBytes=4*(size+v.cells.length)
 v.info.boundsBytes=v.bounds.byteLength
 v.info.light=v.rows.reduce((s,m)=>s+m.light,0)
 check(Math.abs(v.info.light-v.cells.reduce((s,m)=>s+m.light,0))<1e-6,'aggregate light')
 v.original=v.members.points.geometry.getAttribute('radius').array.slice()
 mark('bounds')
}
function selection(v,d,gridOn,scale=1){
 const [m,a]=v.indices
 if(!gridOn){
  for(const x of v.indices){x.geo.setIndex(null);x.geo.setDrawRange(0,Infinity)}
  return [d.members?size:0,d.members<1?v.cells.length:0]
 }
 // Plane tests in the common camera frame. Expand by physical radius and a pixel floor.
 const x0=(v.left-W/2-d.shift-4)/F,x1=(v.left+v.width-W/2-d.shift+4)/F,y=(H/2+4)/F
 const [ex,ey,ez]=d.eye,b=v.bounds
 let n=0,c=0
 for(let k=0,i=0;k<v.cells.length;k++,i+=8){
  const z=ez-b[i+2],dz=b[i+5],far=z+dz
  if(far<=0)continue
  const near=Math.max(0,z-dz)
  const r=1.07*Math.max(d.members?b[i+6]*Math.max(scale,1):0,d.members<1?1.65*b[i+7]:0)
  const x=b[i]-ex
  if(x+b[i+3]+r<x0*(x0<0?far:near)||x-b[i+3]-r>x1*(x1>0?far:near)
     ||Math.abs(b[i+1]-ey)>y*far+b[i+4]+r)continue
  if(d.members<1)a.index.array[c++]=k
  if(d.members){
   const ids=v.cells[k].ids
   for(let j=0;j<ids.length;j++)m.index.array[n++]=ids[j]
  }
 }
 for(const [x,count] of [[m,n],[a,c]]){
  x.geo.setIndex(x.index);x.geo.setDrawRange(0,count)
  if(count){
   x.index.clearUpdateRanges();x.index.addUpdateRange(0,count);x.index.needsUpdate=true
  }
 }
 return [n,c]
}
function footprint(v,factor){
 const attr=v.members.points.geometry.getAttribute('radius')
 for(let i=0;i<size;i++)attr.array[i]=v.original[i]*(i===0&&factor>0?1:factor)
 attr.needsUpdate=true
}
// Untimed square coverage, clipped to output rather than overscan. One difference grid per pose.
function metrics(v,d,factor){
 const a=new Int32Array((W+1)*(H+1))
 let centres=0,visible=0,points=0,sprites=0,aggregates=0,area=0,cloudSamples=0
 const [ex,ey,ez]=d.eye
 function stamp(x,y,z,half){
  if(z<=0)return false
  const u=W/2+d.shift+F*x/z,w=H/2-F*y/z
  const x0=Math.max(0,Math.ceil(u-half-.5)),x1=Math.min(W,Math.ceil(u+half-.5))
  const y0=Math.max(0,Math.ceil(w-half-.5)),y1=Math.min(H,Math.ceil(w+half-.5))
  if(x0>=x1||y0>=y1)return false
  area+=(x1-x0)*(y1-y0)
  const s=y0*(W+1),t=y1*(W+1)
  a[s+x0]++;a[s+x1]--;a[t+x0]--;a[t+x1]++
  return true
 }
 for(const m of v.rows){
  const z=ez-m.p.z,x=m.p.x-ex,y=m.p.y-ey
  if(z<=0)continue
  if(Math.abs(F*x/z+d.shift)<W/2&&Math.abs(F*y/z)<H/2)centres++
  if(!d.members||(!m.id&&d.cloud===1))continue
  const px=F*m.r*(m.id===0&&factor>0?1:factor)/z
  if(stamp(x,y,z,Math.min(v.limit/2,1.05*Math.hypot(1.8,px)))){
   visible++;if(px<=1.5)points++;if(px>=5)sprites++
  }
 }
 if(d.members<1)for(const m of v.cells){
  const z=ez-m.p.z
  if(stamp(m.p.x-ex,m.p.y-ey,z,Math.min(v.limit/2,1.05*Math.hypot(1.8,Math.sqrt(2.7)*m.r*F/z))))aggregates++
 }
 if(d.cloud){
  const pos=v.cloud.points.geometry.attributes.position,vec=new T.Vector3()
  for(let i=0;i<pos.count;i++){
   vec.fromBufferAttribute(pos,i).applyMatrix3(v.rows[0].basis)
   const z=ez-vec.z
   if(stamp(vec.x-ex,vec.y-ey,z,Math.max(1,F*R/140/Math.hypot(vec.x-ex,vec.y-ey,z)/2)))cloudSamples++
  }
 }
 let covered=0
 for(let y=0;y<H;y++){
  let val=0
  for(let x=0;x<W;x++){
   const k=y*(W+1)+x
   val+=a[k];a[k]=val+(y?a[k-W-1]:0)
   if(a[k]>0)covered++
  }
 }
 return {centres,visible,points,sprites,aggregates,cloudSamples,area,coverage:covered/(W*H),overdraw:area/(covered||1)}
}
const fixed={aggregate:[0,1],blend:[52,1],point:[146,0],sparse:[146,.45],moderate:[146,1],dense:[146,2.6],
 handoff:[201,1],detail:[273,1]}
function collect(v){
 const {gl,ext,timers}=v
 if(!ext)return
 while(timers.length&&gl.getQueryParameter(timers[0].q,gl.QUERY_RESULT_AVAILABLE)){
  const {q,s}=timers.shift();s.gpu=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;gl.deleteQuery(q)
 }
 check(!gl.getParameter(ext.GPU_DISJOINT_EXT),'timer disjoint')
}
function submit(list,d,on,factor,query){
 const samples=[]
 for(const v of list){
  collect(v)
  const start=now(),counts=selection(v,d,on,factor)
  const s={select:now()-start,counts}
  const {gl,ext}=v
  if(query&&ext){
   const q=gl.createQuery();v.timers.push({q,s});gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
  }
  const t=now(),result=v.draw(d)
  s.cpu=now()-t
  if(query&&ext)gl.endQuery(ext.TIME_ELAPSED_EXT)
  s.draws=result.calls;s.vertices=result.points
  check(result.member===d.members&&result.detail===d.cloud&&s.vertices===counts[0]+counts[1]+(d.cloud?150000:0),'submission')
  samples.push(s)
 }
 return samples
}
function flush(list){
 for(const v of list){
  const g=v.gl
  g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4))
  check(!g.isContextLost()&&g.getError()===0,'context failure')
 }
}
async function measure(n){
 const list=await views(n)
 list.forEach(prepareGrid)
 const frames=[],diagnostics={},synchronous=[]
 // Isolate preparation of the candidate index buffers from playback.
 const before=now()
 submit(list,decision(pose(52)),true,1,false);flush(list)
 const firstIndex=now()-before
 mark('ready')
 async function block(name,on,count,back=false){
  const [j,scale]=fixed[name]||[0,1]
  for(const v of list)footprint(v,scale)
  const at=k=>decision(pose(name==='path'?(back?600-4*k:4*k):j))
  submit(list,at(0),on,scale,false);flush(list)
  let prev=await raf(),last=now()
  for(let i=0;i<count;i++){
   const stamp=await raf(),start=now(),d=at(i)
   const samples=submit(list,d,on,scale,true)
   frames.push({name,on,back,i,interval:stamp-prev,wall:start-last,work:now()-start,samples})
   last=start;prev=stamp
  }
  flush(list)
  for(let j=0;j<30&&list.some(v=>v.timers.length);j++){
   await raf();list.forEach(collect)
  }
  check(!list.some(v=>v.timers.length),'timer drain')
 }
 for(const on of [false,true,true,false])await block('path',on,151,frames.length>=302)
 for(const [name,[j,scale]] of Object.entries(fixed)){
  const d=decision(pose(j))
  diagnostics[name]=metrics(list[0],d,scale)
  for(const on of [false,true]){
   await block(name,on,26)
  }
  // Alternate the order of synchronized draws as a second, deliberately blocking comparison.
  for(let k=0;k<12;k++)for(const on of [k%2===1,k%2===0]){
   const start=now();submit(list,d,on,scale,false);flush(list)
   synchronous.push({name,on,ms:now()-start})
  }
 }
 mark('end')
 const info=list.map(v=>v.info),cleanup=list.map(v=>v.dispose())
 mark('disposed')
 return {frames,diagnostics,synchronous,firstIndex,info,cleanup,marks,
  summary:{size,n,frames:frames.length,prep:info[0].build,cells:info[0].cells,marks:Math.max(...marks.map(m=>m.heap)),
  maxWall:Math.max(...frames.map(x=>x.wall)),maxSelect:Math.max(...frames.map(x=>x.samples.reduce((s,k)=>s+k.select,0)))}}
}
async function run(count,job){
 size=globalThis.populationSize=count
 mark('start')
 if(job==='chunks')return chunks()
 if(job.startsWith('delay'))return bench(Number(job.at(-1)),true)
 if(job==='visual')return visual()
 return measure(job==='wide'?1:3)
}
// Assembly and readback occur only in visual passes.
async function visual(){
 const images={},checks=[],cleanup=[]
 const wide=await views(1)
 const list=await views(3)
 const all=[...wide,...list]
 all.forEach(prepareGrid)
 const info=all.map(v=>v.info.hash)
 check(new Set(info).size===1,'population mismatch')
 function capture(name,j,factor=1,gates=undefined,save=true){
  const d=decision(pose(j),gates)
  for(const v of all)footprint(v,factor)
  selection(wide[0],d,false,factor)
  render(wide,d,single)
  const counts=list.map(v=>selection(v,d,true,factor))
  render(list,d,stitched)
  const error=compare()
  if(save)images[name]=png()
  checks.push({name,j,counts,error})
  return error.hash
 }
 const names=['aggregate','blend','point','sparse','moderate','dense','handoff','detail']
 for(const name of names){
  const [j,factor]=fixed[name]
  const hash=capture(name,j,factor)
  check(hash===capture(name+'Reverse',600-j,factor,undefined,false),'reversal')
 }
 for(const [j,gates] of [[52,{members:0,cloud:0}],[72,{members:.5,cloud:0}],
   [198,{members:1,cloud:0}],[210,{members:1,cloud:.5}]]){
  capture('gate'+j,j,1,gates,false)
 }
 const v=wide[0],d=decision(pose(146))
 // Compact one selected region in stable source order. Retain the catalogue, release the full member geometry.
 const [count]=selection(v,d,true)
 const ids=Array.from(v.indices[0].index.array.slice(0,count)).sort((a,b)=>a-b)
 check(ids[0]===0&&new Set(ids).size===count,'compact membership')
 const subset=ids.map(i=>v.rows[i])
 selection(v,d,false);render(wide,d,single)
 v.indices[0].geo.setIndex(v.indices[0].index)
 v.release('members')
 v.indices=null;v.original=null
 const t=now()
 v.members=spriteBatch(v.scene,v.limit,subset,false)
 const build=now()-t
 render(wide,d,stitched)
 const compact={count,build,bytes:Object.values(v.members.points.geometry.attributes).reduce((s,x)=>s+x.array.byteLength,0),error:compare()}
 cleanup.push(v.dispose())
 const hashes=checks.filter(x=>['blend','handoff','detail'].includes(x.name))
 for(const tile of list)cleanup.push(tile.dispose())
 const restored=await views(3)
 for(const tile of restored)prepareGrid(tile)
 for(const a of hashes){
  const d=decision(pose(a.j))
  for(const tile of restored)selection(tile,d,true)
  render(restored,d,stitched)
  check(compare().hash===a.error.hash,'restoration')
 }
 for(const tile of restored)cleanup.push(tile.dispose())
 return {images,checks,compact,cleanup,info,summary:{n:size,max:Math.max(...checks.map(x=>x.error.peak)),compact}}
}
// Limited preparation diagnostic. Nine further accepted-size blocks, no camera or scheduler changes.
import {block as generateBlock} from './accepted.js'
async function chunks(){
 const [v]=await views(1),gl=v.gl
 const uploads=[],times=[],pending=[],frames=[],original={}
 let phase='idle'
 for(const method of ['bufferData','bufferSubData']){
  original[method]=gl[method]
  gl[method]=function(...args){
   const data=args[method==='bufferData'?1:2],start=now()
   const r=original[method].apply(this,args)
   uploads.push({method,phase,bytes:data.byteLength??data,ms:now()-start})
   return r
  }
 }
 let last=await raf(),wall=now()
 for(let j=0;j<101;j++){
  const stamp=await raf(),begin=now()
  if(j>0&&j%10===0&&j<100){
   const b=j/10,scene=new T.Scene(),start=now()
   const data=generateBlock(1801+b,10001).slice(1)
   for(let i=0;i<data.length;i++)data[i].sourceId=10000*b+i
   const made=now()
   const obj=spriteBatch(scene,v.limit,data,false)
   // Only the original block owns the approached member. No other member is suppressed.
   const built=now()
   obj.update(new T.Vector3(...pose(146).eye),F,1,0,-1)
   const r=v.renderer
   r.setRenderTarget(v.target)
   phase='compile'
   await r.compileAsync(scene,v.camera)
   const compiled=now()
   phase='first'
   r.render(scene,v.camera)
   const submitted=now()
   gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
   const done=now()
   phase='idle'
   r.setRenderTarget(null)
   pending.push(obj)
   times.push({j,generate:made-start,pack:built-made,compile:compiled-built,submit:submitted-compiled,
    sync:done-submitted,total:done-start})
   mark('block'+b)
  }
  v.draw(decision(pose(2*j)))
  frames.push({j,interval:stamp-last,wall:begin-wall,cost:now()-begin})
  last=stamp;wall=begin
 }
 for(const name in original)gl[name]=original[name]
 for(const obj of pending){obj.points.geometry.dispose();obj.points.material.dispose()}
 return {times,frames,uploads,marks,cleanup:v.dispose(),summary:{times:times.map(x=>x.total),
    maxWall:Math.max(...frames.map(f=>f.wall)),bytes:uploads.reduce((s,u)=>s+u.bytes,0)}}
}
window.fixture={run}
