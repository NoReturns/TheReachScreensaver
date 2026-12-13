import * as T from 'three'
import {population,grid,spriteBatch,makeCloud} from './accepted.js'
import {applyPanoramaView,parseReachPanorama} from './panorama.js'

const W=1536,H=384,F=H/2/Math.tan(Math.PI/8),R=18000
const now=()=>performance.now(), raf=()=>new Promise(requestAnimationFrame)
const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
function check(ok,msg){if(!ok)throw Error(msg)}
function fingerprint(data){
 let h=2166136261
 for(const x of data)h=Math.imul(h^x,16777619)
 return h>>>0
}
// Only the diagnostic camera is keyed. Detail depends on physical pose and shared projection.
const knots=[[0,.46,714],[52,1.05,512],[75,1.43,443],[111,3.8,598],[146,15,803],
 [184,52,1000],[201,68,1024],[228,95,1120],[273,132,512],[300,150,426]]
function pose(j,bearing=1){
 const k=Math.min(j,600-j)
 const i=knots.findIndex(([t])=>t>=k)
 const [a,p,x]=knots[Math.max(0,i-1)],[b,q,y]=knots[i]
 const f=b===a?0:(k-a)/(b-a)
 const z=R*F/(p*(q/p)**f)
 const eye=[bearing*z*.072*Math.sin(k*.036),z*.032*Math.sin(k*.025),z]
 const shift=x+(y-x)*f-W/2+eye[0]*F/z
 return {eye,shift}
}
function decision(camera,gates={members:1,cloud:1}){
 const px=R*F/camera.eye[2]
 const members=Math.min(smooth(.56,1.85,px),gates.members)
 const cloud=Math.min(smooth(36,88,px),gates.cloud,members)
 return {...camera,px,members,cloud,x:W/2+camera.shift-camera.eye[0]*F/camera.eye[2]}
}
function inventory(renderer){
 const {geometries,textures}=renderer.info.memory
 return {geometries,textures,programs:renderer.info.programs.length}
}
class View {
 constructor(n,i,pad=192){
  this.left=W*i/n
  this.width=W/n
  this.pad=pad
  this.contract=parseReachPanorama({schema:1,sessionId:'a'.repeat(32),isPrimaryDisplay:i===Math.floor(n/2),
   monitorBounds:{x:this.left-W/2,y:0,width:this.width,height:H},
   virtualDesktopBounds:{x:-W/2,y:0,width:W,height:H},viewportOffsetX:this.left,viewportOffsetY:0,
   viewportWidth:this.width,viewportHeight:H,totalPanoramaWidth:W,totalPanoramaHeight:H,devicePixelRatio:1})
  this.renderer=new T.WebGLRenderer({preserveDrawingBuffer:true,logarithmicDepthBuffer:true})
  this.renderer.setSize(this.width,H)
  this.renderer.info.autoReset=false
  this.gl=this.renderer.getContext()
  this.ext=this.gl.getExtension('EXT_disjoint_timer_query_webgl2')
  this.limit=this.gl.getParameter(this.gl.ALIASED_POINT_SIZE_RANGE)[1]
  this.camera=new T.PerspectiveCamera(45,W/H,.001,1e13)
  this.target=new T.WebGLRenderTarget(this.width+2*pad,H,{type:T.HalfFloatType,depthBuffer:false})
  this.screen=new T.Scene()
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms:{source:{value:this.target.texture},pad:{value:pad}},
   vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`uniform sampler2D source; uniform int pad;
   void main(){
    vec3 x=texelFetch(source,ivec2(gl_FragCoord.xy)+ivec2(pad,0),0).rgb;
    gl_FragColor=vec4(vec3(.009,.015,.032)+.99*(1.-exp(-2.35*x)),1.);
   }`}))
  quad.frustumCulled=false
  this.screen.add(quad)
  this.scene=new T.Scene()
  const start=now()
  this.rows=population()
  this.cells=grid(this.rows)
  const build=now()-start
  const data=new Float64Array(this.rows.flatMap(m=>[m.id,...m.p.toArray(),...m.basis.elements,m.type,m.r,m.arms,m.pitch,m.light]))
  const hash=fingerprint(new Uint8Array(data.buffer))
  check(hash===1237305066&&this.cells.length===4717,'Stage 01 identity')
  this.info={hash,build,targetBytes:this.target.width*H*8,limit:this.limit,prep:[]}
  this.ready={}
  this.timers=[]
 }
 async prepare(kind,tick){
  check(!this[kind],'duplicate prepare')
  const begin=now()
  const obj=kind==='cloud'?makeCloud(this.scene,this.limit,this.rows):
   spriteBatch(this.scene,this.limit,kind==='coarse'?this.cells:this.rows,kind==='coarse')
  this[kind]=obj
  const built=now()
  const r=this.renderer
  r.setRenderTarget(this.target)
  await r.compileAsync(this.scene,this.camera)
  r.setRenderTarget(null)
  if(kind==='coarse')await r.compileAsync(this.screen,this.camera)
  const compiled=now()
  // Force real geometry upload and first use off the displayed sequence.
  this.draw(decision(pose(kind==='cloud'?260:kind==='members'?120:0)),false)
  this.gl.readPixels(0,0,1,1,this.gl.RGBA,this.gl.UNSIGNED_BYTE,new Uint8Array(4))
  check(!this.gl.isContextLost()&&this.gl.getError()===0,'GL warmup')
  this.ready[kind]=tick
  this.info.prep.push({kind,tick,build:built-begin,compile:compiled-built,first:now()-compiled,
   bytes:Object.values(obj.points.geometry.attributes).reduce((sum,a)=>sum+a.array.byteLength,0)})
 }
 draw(d,guard=true){
  if(guard)check((!d.members||this.members)&&(!d.cloud||this.cloud),'missing resource')
  const eye=new T.Vector3(...d.eye)
  const v=this.contract
  applyPanoramaView(this.camera,{...v,viewportOffsetX:this.left-this.pad,viewportWidth:this.width+2*this.pad},d.shift)
  const centre=new T.Vector3().sub(eye).project(this.camera)
  const projected=this.left-this.pad+(1+centre.x)*(this.width+2*this.pad)/2
  check(Math.abs(projected-d.x)<1e-6,'off-axis projection')
  for(const [s,w] of [[this.coarse,1-d.members],[this.members,d.members]])if(s){
   s.update(eye,F,1,0,-1)
   s.setFade(w);s.points.visible=w>0
   s.points.material.uniforms.cloudWeight.value=d.cloud
  }
  if(this.cloud){
   this.cloud.update(eye,F,1,true)
   this.cloud.points.material.uniforms.uFade.value=d.cloud
   this.cloud.points.visible=d.cloud>0
  }
  const r=this.renderer
  r.info.reset()
  r.setRenderTarget(this.target);r.render(this.scene,this.camera)
  r.setRenderTarget(null);r.render(this.screen,this.camera)
  return {calls:r.info.render.calls,points:r.info.render.points,projected,
   pose:this.coarse.points.material.uniforms.uCamPc.value.toArray(),member:this.members?.points.material.uniforms.uTierFade.value??0,
   detail:this.cloud?.points.material.uniforms.uFade.value??0}
 }
 release(kind){
  const obj=this[kind]
  if(!obj)return
  this.scene.remove(obj.points)
  obj.points.geometry.dispose();obj.points.material.dispose()
  delete this[kind];delete this.ready[kind]
 }
 dispose(){
  const r=this.renderer,before=inventory(r)
  for(const k of ['cloud','members','coarse'])this.release(k)
  const q=this.screen.children[0]
  q.geometry.dispose();q.material.dispose();this.target.dispose();r.renderLists.dispose()
  const after=inventory(r)
  check(!Object.values(after).some(Boolean),'disposal')
  r.dispose();r.forceContextLoss()
  return {before,after}
 }
}
async function views(n,full=true,pad=192){
 const group=[]
 for(let i=0;i<n;i++){
  const v=new View(n,i,pad);group.push(v)
  for(const kind of full?['coarse','members','cloud']:['coarse'])await v.prepare(kind,0)
 }
 return group
}
// The primary owns this small experiment-only gate. An epoch invalidates unstarted jobs.
class Gate{
 constructor(group){this.group=group;this.epoch=0;this.jobs=[];this.events=[]}
 schedule(kind,ticks){
  ticks.forEach((tick,i)=>this.jobs.push({epoch:this.epoch,i,tick,kind}))
 }
 async advance(tick){
  for(const job of this.jobs)if(job.tick<=tick&&!job.done){
   job.done=true
   if(job.epoch!==this.epoch){this.events.push({...job,ignored:true});continue}
   await this.group[job.i].prepare(job.kind,tick)
   this.events.push({...job,ready:tick})
  }
  const gates={}
  for(const k of ['members','cloud']){
   const times=this.group.map(v=>v.ready[k])
   gates[k]=times.includes(undefined)?0:smooth(0,22,tick-Math.max(...times))
  }
  return gates
 }
 cancel(kind){
  this.epoch++
  for(const v of this.group)v.release(kind)
 }
}
const canvas=(width=W,height=H)=>{
 const c=document.createElement('canvas');c.width=width;c.height=height
 return c.getContext('2d',{willReadFrequently:true})
}
const stitched=canvas(),single=canvas(),pair=canvas(W,2*H)
function render(group,d,ctx,guard=true){
 const results=group.map(v=>{
  const r=v.draw(d,guard)
  ctx.drawImage(v.renderer.domElement,v.left,0)
  return r
 })
 if(guard)for(const r of results){
  check(r.pose.every((x,i)=>x===d.eye[i])&&r.member===d.members&&r.detail===d.cloud,'divergent frame')
 }
 return results
}
function compare(){
 const a=single.getImageData(0,0,W,H).data,b=stitched.getImageData(0,0,W,H).data
 let sum=0,peak=0,seam=0,seamPeak=0,bright=0,bad=0,hash=2166136261
 for(let i=0;i<W*H;i++){
  const k=i*4,x=i%W
  const e=Math.max(Math.abs(a[k]-b[k]),Math.abs(a[k+1]-b[k+1]),Math.abs(a[k+2]-b[k+2]))
  sum+=e;peak=Math.max(peak,e)
  if(e>8)bad++
  if((x>=496&&x<528)||(x>=1008&&x<1040)){seam+=e;seamPeak=Math.max(e,seamPeak)}
  bright+=b[k+1]-4
  hash=Math.imul(hash^(b[k]+(b[k+1]<<8)+(b[k+2]<<16)),16777619)
 }
 return {mean:sum/(W*H),peak,bad,seam:seam/(64*H),seamPeak,bright,hash:hash>>>0}
}
function png(){
 pair.drawImage(single.canvas,0,0);pair.drawImage(stitched.canvas,0,H)
 return pair.canvas.toDataURL()
}
let ref,group,gate
async function init(delayed){
 ref=await views(1)
 group=await views(3,!delayed)
 if(delayed){
  gate=new Gate(group)
  gate.schedule('members',[61,9,13])
  gate.schedule('cloud',[144,139,199])
 }
 return group.map(v=>v.info.hash)
}
async function frame(j){
 const gates=gate?await gate.advance(j):undefined
 const d=decision(pose(j),gates)
 render(ref,d,single)
 const results=render(group,d,stitched)
 const error=compare()
 const save=[0,52,60,72,82,105,146,184,198,201,210,221,228,273,300].includes(Math.min(j,600-j))
 return {j,d,gates,results,error,jpg:stitched.canvas.toDataURL('image/jpeg',.97),png:save?png():undefined}
}
function stop(){
 const result={events:gate?.events,views:[...ref,...group].map(v=>({info:v.info,cleanup:v.dispose()}))}
 ref=group=gate=null
 return result
}

async function bench(n,delayed=false){
 const list=await views(n,!delayed)
 const barrier=delayed?new Gate(list):null
 if(barrier){
  barrier.schedule('members',n===1?[61]:[61,9,13])
  barrier.schedule('cloud',n===1?[199]:[144,139,199])
 }
 const frames=[]
 function collect(v){
  const {gl,ext,timers}=v
  if(!ext)return
  while(timers.length&&gl.getQueryParameter(timers[0].q,gl.QUERY_RESULT_AVAILABLE)){
   const {q,sample}=timers.shift()
   sample.gpu=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6
   gl.deleteQuery(q)
  }
  check(!gl.getParameter(ext.GPU_DISJOINT_EXT),'disjoint GPU timing')
 }
 let prev=await raf(),last=now()
 for(let j=0;j<=600;j++){
  const stamp=await raf(),begin=now()
  const gates=barrier?await barrier.advance(j):undefined
  const d=decision(pose(j),gates)
  const samples=[]
  for(const v of list){
   collect(v)
   const {gl,ext}=v
   const sample={offset:now()-begin}
   if(ext){
    const q=gl.createQuery()
    v.timers.push({q,sample})
    gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
   }
   const start=now(),result=v.draw(d)
   sample.cpu=now()-start
   if(ext)gl.endQuery(ext.TIME_ELAPSED_EXT)
   check(result.pose.every((x,i)=>x===d.eye[i])&&result.member===d.members&&result.detail===d.cloud,'pose mismatch')
   samples.push({...result,timing:sample})
  }
  frames.push({j,interval:stamp-prev,wall:begin-last,cost:now()-begin,samples})
  prev=stamp;last=begin
 }
 for(let i=0;i<60&&list.some(v=>v.timers.length);i++){
  await raf();list.forEach(collect)
 }
 check(!list.some(v=>v.timers.length),'timer drain')
 const dbg=list[0].gl.getExtension('WEBGL_debug_renderer_info')
 return {n,delayed,renderer:dbg&&list[0].gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL),
  events:barrier?.events,views:list.map(v=>v.info),frames,cleanup:list.map(v=>v.dispose())}
}
async function tests(){
 const images={},log=[],cleanup=[]
 const release=list=>cleanup.push(list.map(v=>v.dispose()))
 const wide=await views(1)
 let tiles=await views(3)
 function probe(name,d,save=false){
  render(wide,d,single);render(tiles,d,stitched)
  const error=compare()
  check(error.peak<=3,'projection '+name)
  if(save)images[name]=png()
  log.push({name,d,error})
  return error.hash
 }
 // Change speed without changing the set of shared sample poses.
 const slow=new Map(),motion=[]
 for(const stride of [1,8]){
  let previous
  for(let j=0;j<=296;j+=stride){
   const d=decision(pose(j))
   render(tiles,d,stitched)
   const pixels=stitched.getImageData(0,0,W,H).data
   let delta=0,changed=0,h=2166136261
   for(let i=1;i<pixels.length;i+=4){
    h=Math.imul(h^pixels[i],16777619)
    if(previous){
     const diff=Math.abs(pixels[i]-previous[i])
     delta+=diff
     if(diff>64)changed++
    }
   }
   if(stride===1)slow.set(j,h)
   else check(h===slow.get(j),'speed dependence')
   motion.push({stride,j,delta:delta/(W*H),changed})
   previous=pixels
  }
 }
 const stationary=decision(pose(201))
 const base=probe('stationary',stationary,true)
 for(let i=0;i<6;i++)check(probe('hold'+i,stationary)===base,'stationary drift')
 const reverse=[]
 for(const j of [110,145,170,192,203,192,170,145,110])
  reverse.push(probe('intermediate'+j,decision(pose(j,-1)),j===192))
 check(reverse.every((x,i)=>x===reverse[8-i]),'short reversal')
 // Translate the physical camera past both joins, at constant depth and fixed optical shift.
 for(const x of [490,510,512,514,538,1000,1022,1024,1026,1048]){
  const z=R*F/68
  const d=decision({eye:[(W/2-x)*z/F,0,z],shift:0})
  check(d.cloud===stationary.cloud,'lateral detail')
  probe('lateral'+x,d,true)
 }
 // Save active ramp state, destroy all slice contexts, then reconstruct without replay.
 const snapshots=[72,210].map(j=>({j,since:[j-61,j-199]}))
 function restore(s){
  return decision(pose(s.j),{members:smooth(0,22,s.since[0]),cloud:smooth(0,22,s.since[1])})
 }
 for(const s of snapshots)s.hash=probe('original'+s.j,restore(s),true)
 release(tiles)
 tiles=await views(3)
 for(const s of JSON.parse(JSON.stringify(snapshots))){
  const hash=probe('restored'+s.j,restore(s),true)
  check(hash===s.hash,'restore mismatch')
 }
 release(tiles)
 // Negative control: centred outside the slice but overlapping the seam.
 const naked=await views(3,true,0)
 const clipping=[]
 for(const x of [507,1029]){
  const d=decision({...pose(198),shift:x-W/2+pose(198).eye[0]*F/pose(198).eye[2]},{members:1,cloud:0})
  render(wide,d,single);render(naked,d,stitched)
  clipping.push(compare());images['unpadded'+x]=png()
 }
 release(naked)
 // A reversal cancels the unstarted late follower and releases primary and early follower.
 const cancellations=[]
 let suppression
 for(const kind of ['members','cloud']){
  tiles=await views(3,false)
  if(kind==='cloud')for(const v of tiles)await v.prepare('members',0)
  const gate=new Gate(tiles)
  gate.schedule(kind,[29,28,44])
  const near=kind==='cloud'?214:81
  for(const tick of [28,29,33,35]){
   const gates=await gate.advance(tick)
   check(gates[kind]===0,'early promotion')
   const d=decision(pose(near-Math.abs(tick-33)),gates)
   probe('pending'+kind+tick,d,tick===33)
   if(kind==='cloud'&&tick===33){
    // Simulate suppressing the unready follower sprite independently.
    render(wide,d,single)
    const late=tiles[2]
    late.draw(decision(pose(near)),false)
    stitched.drawImage(late.renderer.domElement,late.left,0)
    suppression=compare();images.suppression=png()
   }
  }
  const before=tiles.map(v=>inventory(v.renderer))
  gate.cancel(kind)
  const gates=await gate.advance(55)
  check(!tiles.some(v=>v[kind])&&gates[kind]===0&&gate.events.at(-1).ignored,'stale job')
  probe('cancelled'+kind,decision(pose(near-30),gates))
  cancellations.push({kind,before,after:tiles.map(v=>inventory(v.renderer)),events:gate.events})
  release(tiles)
 }
 release(wide)
 return {images,log,motion,clipping,suppression,cancellations,cleanup,
  summary:{probes:log.length,clipping,suppression,restored:snapshots.length}}
}
window.fixture={init,frame,stop,tests,bench}
