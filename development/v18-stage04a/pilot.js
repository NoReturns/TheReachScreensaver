// Loaded after the isolated projection, shader and measurement helpers in run.mjs.
let control=false,region,size,tiles
const jobs=[],marks=[]
function mark(phase){marks.push({phase,heap:performance.memory.usedJSHeapSize})}
async function load(){
 const meta=await (await fetch('/manifest')).json()
 const start=now()
 const buffer=await (await fetch('/region')).arrayBuffer()
 const loaded=now()
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buffer)),b=>b.toString(16).padStart(2,'0')).join('')
 check(hash===meta.pack,'pack integrity')
 const f=new Float32Array(buffer),u=new Uint32Array(buffer)
 const [magic,n,a,b]=u
 check(magic===0x53475731&&n===meta.resident&&a+b===meta.cells&&4+8*(n+a+b)===u.length,'header')
 const startDecode=now()
 let offset=4
 async function read(count,aggregate){
  const rows=[]
  const keys=new Set()
  for(let i=0;i<count;i++,offset+=8){
   const source=new DataView(buffer,offset*4,8).getBigInt64(0,true)
   check(!keys.has(source),'duplicate record');keys.add(source)
   const seed=fingerprint(new Uint8Array(buffer,offset*4,8))
   const target=!aggregate&&!i
   if(target)check(source.toString()===meta.target,'target')
   const p=new T.Vector3().fromArray(f,offset+2)
   const angle=target?.43:(seed&65535)*Math.PI/65536,cos=target?.54:.25+.75*((seed>>>16)/65536)
   const X=new T.Vector3(Math.cos(angle),Math.sin(angle),0)
   const Y=new T.Vector3(-X.y,X.x,0).multiplyScalar(Math.sqrt(1-cos*cos)).setZ(cos)
   const Z=new T.Vector3().crossVectors(X,Y)
   rows.push({source,seed:target?1801:seed,id:i,p,X,Y,r:f[offset+5],light:f[offset+6],count:u[offset+7],
    type:target||seed%10>=4?2:0,arms:target?2:2+seed%3,pitch:target?17:12+seed%10,
    rgb:new T.Vector3(.95,.91,.89),basis:new T.Matrix3().set(X.x,Y.x,Z.x,X.y,Y.y,Z.y,X.z,Y.z,Z.z)})
  }
  return rows
 }
 const cells=await read(a,true),outer=await read(b,true),rows=await read(n,false)
 const sum=(r,k)=>r.reduce((s,m)=>s+m[k],0)
 check(sum(cells,'count')===n&&n+sum(outer,'count')===meta.unique&&Math.abs(sum(rows,'light')-sum(cells,'light'))<.001,'partition')
 return {cells,outer,rows,timing:{load:loaded-start,verify:startDecode-loaded,decode:now()-startDecode}}
}
// Constant field of view. Off-axis tracking with real transverse travel.
const path=[[0,330,810,0,22],[48,285,780,-168,17],[90,110,636,-21,3],
 [112,57,512,0,0],[140,20,780,4,0],[172,4,585,.6,-.86],[198,1.15,566,.25,.12],
 [214,.55,800,.04,0],[241,.18,920,.014,0],[256,.123,1024,0,0],[300,.057,580,-.002,0]]
function pose(j){
 if(control)return controlPose(j)
 const t=Math.min(j,600-j),i=Math.max(1,path.findIndex(v=>v[0]>=t))
 const a=path[i-1],b=path[i],k=(t-a[0])/(b[0]-a[0])
 const mix=i=>a[i]+(b[i]-a[i])*k
 const z=a[1]*(b[1]/a[1])**k
 const x=z*(a[3]/a[1]*(1-k)+b[3]/b[1]*k)
 return {eye:[x*1e6,mix(4)*1e6,z*1e6],shift:mix(2)-W/2+x*F/z}
}
const batch=2048
async function setup(n){
 const list=[]
 for(let i=0;i<n;i++){
  const v=new View(n,i)
  list.push(v)
  await v.prepare('coarse',0)
  if(!control)await v.prepare('outer',0)
 }
 size=list[0].rows.length
 check(list.every(v=>v.info.hash===list[0].info.hash),'identical views')
 return list
}
async function prepare(v,kind,tick){
 if(kind==='cloud')return v.prepare(kind,tick)
 const rows=v.rows
 const first=v.parts.length*batch
 v.rows=rows.slice(first,first+batch)
 await v.prepare('members',tick)
 v.parts.push(v.members)
 delete v.members
 if(first+batch<rows.length)delete v.ready.members
 v.rows=rows
}
async function warm(list){
 for(let i=0;i<Math.ceil(size/batch);i++)for(const v of list)await prepare(v,'members',0)
 for(const v of list)await prepare(v,'cloud',0)
}
function close(list=tiles){return list.map(v=>v.dispose())}
function frame(j){
 render(tiles,decision(pose(j)),stitched)
 return stitched.canvas.toDataURL('image/jpeg',.97)
}
async function visual(){
 const wide=await setup(1);await warm(wide)
 tiles=await setup(3);await warm(tiles)
 const images={},checks=[],cleanup=[]
 const poses=[0,48,90,112,140,173,198,214,256,300]
 function capture(j,gates){
  const d=decision(j===-1?{eye:[-1e6,.75e6,4.25e6],shift:0}:pose(j),gates)
  render(wide,d,single)
  const submitted=render(tiles,d,stitched)
  const error=compare()
  const info={j,error,weights:[d.members,d.cloud],submitted:submitted.map(r=>r.points),...metrics(wide[0],d,1)}
  checks.push(info)
  return error.hash
 }
 for(const j of poses){
  const hash=capture(j)
  images[j]=png()
  check(capture(600-j)===hash,'reverse')
 }
 for(const [j,m,c] of [[112,0,0],[130,.5,0],[256,1,0],[270,1,.5]])capture(j,{members:m,cloud:c})
 capture(-1);images.patch=png()
 cleanup.push(...close())
 tiles=await setup(3);await warm(tiles)
 for(const j of [112,256,300])check(capture(j)===checks.find(v=>v.j===j).error.hash,'restore')
 cleanup.push(...close(),...close(wide))
 return {images,checks,cleanup,summary:{peak:Math.max(...checks.map(c=>c.error.peak))}}
}
async function run(mode){
 control=mode==='control'
 if(!control)region=await load()
 if(mode==='visual')return visual()
 if(mode==='motion'){
  tiles=await setup(3);await warm(tiles)
  return {summary:'motion'}
 }
 return bench(mode)
}
window.fixture={run,frame,close}

// One actual batch per scheduled callback. The scene is redrawn after offscreen warmup.
async function bench(mode){
 const n=mode==='wide'?1:3
 const runs=[]
 for(const stress of (mode==='stress'?[true,true]:[false])){
  mark('start')
  const begin=now()
  const list=await setup(n)
  mark('coarse')
  if(!stress)await warm(list)
  const setupMs=now()-begin
  mark('setup')
  const frames=[],queue=[]
  if(stress){
   for(let b=0;b<Math.ceil(size/batch);b++)for(const i of [1,0,2])
    queue.push([24+b*21+i*5+(i===2&&b===4?10:0),i,'members'])
   queue.push([222,1,'cloud'],[230,0,'cloud'],[266,2,'cloud'])
  }
  const gate=new Gate(list)
  let last=await raf(),prev=now()
  for(let j=0;j<=600;j+=stress?1:3){
   const stamp=await raf(),start=now()
   if(queue.length&&queue[0][0]<=j){
    const [,i,kind]=queue.shift()
    await prepare(list[i],kind,j)
    mark(kind+i)
   }
   const gates=stress?await gate.advance(j):undefined
   const d=decision(pose(j),gates)
   if(stress){
    if(j<=128)check(!d.members,'follower member wait')
    if(j<=266)check(!d.cloud,'follower cloud wait')
    if(j===256)check(d.members===1&&!d.cloud,'retained sprite')
   }
   const samples=[]
   for(const v of list){
    collect(v)
    const {ext,gl}=v,s={}
    if(ext){
     const q=gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
     v.timers.push({q,s})
    }
    const t=now(),r=v.draw(d)
    s.cpu=now()-t
    if(ext)gl.endQuery(ext.TIME_ELAPSED_EXT)
    const count=v.outerRows.length+(d.members<1?v.cells.length:0)+(d.members?size:0)+(d.cloud?150000:0)
    check(r.points===count&&r.member===d.members&&r.detail===d.cloud&&r.pose.every((x,k)=>x===d.eye[k]),'draw')
    s.calls=r.calls;s.points=r.points
    samples.push(s)
   }
   frames.push({j,interval:stamp-last,wall:start-prev,work:now()-start,m:d.members,c:d.cloud,samples})
   last=stamp;prev=start
  }
  for(const {gl} of list)gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
  for(let i=0;i<100&&list.some(v=>v.timers.length);i++){await raf();list.forEach(collect)}
  check(!list.some(v=>v.timers.length),'pending GPU timer')
  mark('end')
  runs.push({frames,setupMs,views:list.map(v=>v.info),cleanup:close(list)})
  mark('disposed')
 }
 return {runs,marks,io:region?.timing,summary:runs.map(r=>[r.setupMs,Math.max(...r.frames.map(f=>f.wall))])}
}
