import * as T from 'three'
import {Rng} from './gen/SystemGenerator'
import {GalaxyModel} from './galaxy/GalaxyModel'
import {GalaxyCloud} from './render/GalaxyCloud'
import {GalaxySprites} from './render/GalaxySprites'

const W=1152,H=648,F=H/2/Math.tan(Math.PI/8),N=10000,R=18000,step=210000
const V=T.Vector3, now=()=>performance.now(), raf=()=>new Promise(requestAnimationFrame)
const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
const check=(x,msg)=>{if(!x)throw Error(msg)}
const gridAxes=new T.Quaternion().setFromEuler(new T.Euler(.51,.72,.38))
const bin=p=>p.toArray().map(x=>Math.floor(x/step)).join(',')
const key=p=>bin(p.clone().applyQuaternion(gridAxes))
function population(){
 const rng=new Rng(1801), u=()=>rng.next(), g=()=>u()+u()+u()+u()-2
 const fork=[[10,4,-3],[9,-4,2],[-11,-1,1]]
 const rows=[]
 for(let i=0;i<N;i++){
  const t=u(), arm=i%3
  let p=new V()
  if(i>0&&i<=5600){
   const w=.32+.24*Math.cos(t*16)**2
   p.fromArray(fork[arm]).multiplyScalar(t)
   p.add(new V(w*g(),w*g()+.61*Math.sin(t*6),w*g()+.94*Math.sin(t*8)))
  }else if(i>5600&&i<=9100){
   const k=i%10, w=.22+u()**2*1.1
   if(k>=6){
    const a=k===9?2:k-6, f=k===9?.82:.46
    p.fromArray(fork[a]).multiplyScalar(f)
    p.add(new V(0,.61*Math.sin(f*6),.94*Math.sin(f*8)))
   }
   p.add(new V(g(),g(),g()).multiplyScalar(w))
  }else if(i>9100) p.set(24*u()-12,13*u()-6.5,10*u()-5)
  // Keep a clear, finite corridor in front of the subject.
  if(i&&p.z>-.08&&Math.hypot(p.x,p.y)<.20+.12*Math.max(0,p.z))p.z=-.25-Math.abs(p.z)
  p.multiplyScalar(1e6)
  const angle=i?u()*Math.PI:.43,cos=i?.25+.75*u():.54
  const X=new V(Math.cos(angle),Math.sin(angle),0)
  const Y=new V(-X.y,X.x,0).multiplyScalar(Math.sqrt(1-cos*cos)).setZ(cos)
  const Z=new V().crossVectors(X,Y)
  const r=i?2200+7800*u()**2:R
  rows.push({id:i,p,X,Y,r,type:i&&u()<.35?0:2,arms:i?2+i%3:2,pitch:i?12+9*u():17,
   light:i?.13+1.3*(r/12000)**1.3:1.8,basis:new T.Matrix3().set(X.x,Y.x,Z.x,X.y,Y.y,Z.y,X.z,Y.z,Z.z)})
 }
 return rows
}
function grid(rows){
 const cells=new Map()
 for(const m of rows){
  const k=key(m.p)
  if(!cells.has(k))cells.set(k,{...m,p:new V(),light:0,ids:[],r:0,rgb:new V()})
  const a=cells.get(k)
  a.rgb.addScaledVector(m.type?new V(.92,.92,1):new V(1,.86,.68),m.light)
  a.ids.push(m.id);a.p.addScaledVector(m.p,m.light);a.light+=m.light
 }
 const seen=new Set()
 for(const [k,a] of cells){
  a.rgb.divideScalar(a.light);a.p.divideScalar(a.light)
  let variance=0,light=0
  for(const id of a.ids){
   const m=rows[id]
   check(!seen.has(id)&&key(m.p)===k,'cell ownership');seen.add(id)
   variance+=m.light*m.p.distanceToSquared(a.p);light+=m.light
  }
  check(Math.abs(light-a.light)<1e-8&&key(a.p)===k,'centroid')
  a.r=Math.sqrt(variance/light)
 }
 check(seen.size===N,'missing ID')
 for(const b of [-step,0,step]) for(const delta of [-.001,0,.001])
  check(bin(new V(b+delta,0,0))===[b/step-(delta<0?1:0),0,0].join(','),'boundary')
 return [...cells.values()]
}
function pose(t){
 const z=18e6*Math.pow(54000/18e6,t)
 return new V(z*.079*Math.sin(2*Math.PI*t),z*.034*Math.sin(Math.PI*t),z)
}
function batch(rows,aggregate){
 const attr=(f,C=Float32Array)=>new C(rows.flatMap(f))
 const source={count:rows.length,catalogCount:0,positions:attr(m=>m.p.toArray()),radius:attr(m=>m.r),
  normal:attr(m=>m.Y.toArray()),major:attr(m=>m.X.toArray()),type:attr(m=>m.type,Uint8Array),
  pitch:attr(m=>m.pitch),arms:attr(m=>m.arms),seed:attr(m=>m.id+1801,Uint32Array),
  axisRatio:attr(m=>m.type?.09:.74),absMag:attr(m=>-21-2.5*Math.log10(m.light))}
 const s=new GalaxySprites(source,scene,limit)
 const mat=s.points.material
 // Same analytic profiles, with diagnostic exposure and complementary weights.
 function replace(a,b){
  check(mat.vertexShader.includes(a),'Unexpected Universe shader '+a)
  mat.vertexShader=mat.vertexShader.replace(a,b)
 }
 replace('float px = uPxPerRad * radius / d;', 'float px = uPxPerRad * radius / max(-mv.z*d/uSkyRadius, 1.0);')
 replace('float pxDraw = max(px, mix(1.0, 3.5, uBoost));',
  aggregate?`float pxDraw = sqrt(3.24+px*px*2.7);
    peak = pow(10.0,-0.4*(absMag+21.0))*uTierFade*1.4/(pxDraw*pxDraw);
    px=0.0;`:
  `float pxDraw = sqrt(3.24+px*px);
   float blend = smoothstep(1.5,5.0,px);
   float lum = pow(10.0,-0.4*(absMag+21.0));
   peak = lum*uTierFade*mix(1.4/(pxDraw*pxDraw),gtype<0.5?1.65:1.2,blend);
   if(gindex<0.5)peak*=1.0-cloudWeight;`)
 replace('uniform vec3 uCamPc;', 'uniform float cloudWeight; uniform vec3 uCamPc;')
 replace('vScale = spritePx / pxDraw;', 'vScale = spritePx / (2.0*pxDraw);')
 replace('peak < 0.002','peak <= 0.0')
 mat.uniforms.cloudWeight={value:0}
 if(aggregate){
  s.points.geometry.setAttribute('groupColor',new T.BufferAttribute(attr(m=>m.rgb.toArray()),3))
  replace('uniform vec3 uCamPc;', 'attribute vec3 groupColor; uniform vec3 uCamPc;')
  replace('vProc = gindex','vColor = groupColor; vProc = gindex')
  mat.fragmentShader=mat.fragmentShader.replace('col = mix(col, uTint.rgb, vProc);','col = vColor;')
 }else{
  mat.fragmentShader=mat.fragmentShader.replace('col = mix(col, uTint.rgb, vProc);','col = mix(col, vColor, small);')
 }
 // Point primitives clip by centre. Overscan keeps peripheral discs intact.
 mat.fragmentShader=mat.fragmentShader.replace('vec3(0.72, 0.8, 1.0)','vec3(0.38,0.65,1.0)')
  .replace('vec3(1.0, 0.85, 0.65)','vec3(1.0,0.74,0.44)')
 return s
}
const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true,logarithmicDepthBuffer:true})
renderer.setSize(W,H)
const gl=renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info')
const limit=gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1]
const pad=96
const camera=new T.PerspectiveCamera(45,W/H,.001,1e13)
camera.setViewOffset(W,H,-pad,-pad,W+2*pad,H+2*pad)
renderer.info.autoReset=false
let scene,screen,target,cloud,members,coarse,rows,cells,info
function draw(t,force){
 const eye=pose(t),p=R*F/eye.z
 const detail=force?.detail??smooth(36,88,p),individual=force?.individual??(coarse?smooth(.02,.23,t):1)
 for(const layer of [members,coarse])if(layer){
  layer.update(eye,F,1,0,-1)
  const w=layer===members?individual:1-individual
  layer.setFade(w);layer.points.visible=w>0
  layer.points.material.uniforms.cloudWeight.value=detail
 }
 cloud.update(eye,F,1,true)
 cloud.points.material.uniforms.uFade.value=detail
 cloud.points.visible=detail>0
 renderer.info.reset()
 renderer.setRenderTarget(target);renderer.render(scene,camera)
 renderer.setRenderTarget(null);renderer.render(screen,camera)
 return {t,eye:eye.toArray(),individual,detail,px:p,x:W/2-eye.x*F/eye.z,y:H/2+eye.y*F/eye.z,
  memberRecords:individual>0?N:0,aggregateRecords:individual<1?cells.length:0,
  calls:renderer.info.render.calls,submittedPoints:renderer.info.render.points}
}
function stats(){
 return {programs:renderer.info.programs.length,...renderer.info.memory,heap:performance.memory?.usedJSHeapSize}
}
const pixel=new Uint8Array(4)
function sync(){gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)}
async function start(variant){
 const a=now()
 rows=population()
 const b=now()
 cells=variant==='candidate'?grid(rows):[]
 const c=now()
 scene=new T.Scene()
 members=batch(rows,false)
 coarse=cells.length?batch(cells,true):null
 const m=rows[0]
 const model=new GalaxyModel({id:'synthetic-0',name:'Synthetic 0',type:'S',center:m.p,basis:m.basis,
  radius:R,seed:1801,absMag:-22,arms:m.arms,pitchDeg:m.pitch,axisRatio:.09,catalog:false,distancePc:0})
 const d=now()
 cloud=new GalaxyCloud(0,model,scene,150000,limit)
 // Suppress the sampler's radial cap pile-up. Preserve the selected basis and spiral.
 const attrs=cloud.points.geometry.attributes
 for(let i=0;i<attrs.position.count;i++){
  const radius=Math.hypot(attrs.position.getX(i),attrs.position.getZ(i))/R
  attrs.weight.array[i]*=1-smooth(.97,1.3,radius)
  const color=attrs.color.array, j=3*i
  if(color[j+2]>color[j]){color[j]*=.48;color[j+1]*=.8}
  else {color[j+1]*=.9;color[j+2]*=.78}
 }
 // Match isolated green-channel energy at the middle of the sprite/cloud overlap.
 cloud.points.renderOrder=-14
 cloud.points.material.uniforms.uAlpha.value=.424
 cloud.points.material.vertexShader=cloud.points.material.vertexShader.replace('a < 0.0005','a <= 0.0')
 const e=now()
 target=new T.WebGLRenderTarget(W+2*pad,H+2*pad,{type:T.HalfFloatType,depthBuffer:false})
 screen=new T.Scene()
 const plane=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{tex:{value:target.texture}},
  vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D tex; varying vec2 st;
  void main(){
   vec3 x=texture2D(tex,(st-.5)*vec2(1152./1344.,648./840.)+.5).rgb;
   gl_FragColor=vec4(vec3(.009,.015,.032)+.99*(1.-exp(-2.35*x)),1.);
  }`}))
 plane.frustumCulled=false;screen.add(plane)
 const bytes=scene.children.map(o=>Object.values(o.geometry.attributes).reduce((sum,x)=>sum+x.array.byteLength,0))
 const before=stats(),f=now()
 renderer.setRenderTarget(target)
 await renderer.compileAsync(scene,camera)
 renderer.setRenderTarget(null)
 await renderer.compileAsync(screen,camera)
 const prepared=now()
 draw(.17);sync()
 const uploaded=now()
 draw(1);sync()
 const end=now()
 check(gl.getError()===0&&!gl.isContextLost(),'WebGL error')
 // Exact fingerprint of all IDs, positions, axes, morphology and weights.
 let hash=2166136261
 const data=new Float64Array(rows.flatMap(m=>[m.id,...m.p.toArray(),...m.basis.elements,m.type,m.r,m.arms,m.pitch,m.light]))
 for(const v of new Uint8Array(data.buffer))hash=Math.imul(hash^v,16777619)
 info={variant,renderer:dbg&&gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL),limit,
  timer:!!gl.getExtension('EXT_disjoint_timer_query_webgl2'),parallel:!!gl.getExtension('KHR_parallel_shader_compile'),
  hash:hash>>>0,count:new Set(rows.map(m=>m.id)).size,cells:cells.length,largest:Math.max(0,...cells.map(a=>a.ids.length)),
  light:rows.reduce((s,m)=>s+m.light,0),cellLight:cells.reduce((s,m)=>s+m.light,0),
  selected:m,bytes,before,after:stats(),
  ms:{population:b-a,grid:c-b,batches:d-c,cloud:e-d,compile:prepared-f,firstBatch:uploaded-prepared,firstCloud:end-uploaded}}
 return info
}
function dispose(){
 for(const s of [scene,screen])for(const o of s.children){o.geometry.dispose();o.material.dispose()}
 target.dispose();renderer.renderLists.dispose()
 scene=screen=cloud=members=coarse=rows=cells=target=null
 return stats()
}
function progress(j){return .5-.5*Math.cos(Math.PI*j/360)}
async function bench(variant){
 const setup=await start(variant)
 const frames=[],timers=[],ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
 function collect(){
  while(timers.length&&gl.getQueryParameter(timers[0].q,gl.QUERY_RESULT_AVAILABLE)){
   const {q,index}=timers.shift()
   frames[index].gpu=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6
   gl.deleteQuery(q)
  }
  if(ext&&gl.getParameter(ext.GPU_DISJOINT_EXT))throw Error('GPU disjoint')
 }
 let previous=await raf()
 for(let j=0;j<=720;j+=2){
  const stamp=await raf()
  collect()
  if(ext){
   const q=gl.createQuery()
   timers.push({q,index:frames.length})
   gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
  }
  const begin=now(),v=draw(progress(j))
  if(ext)gl.endQuery(ext.TIME_ELAPSED_EXT)
  frames.push({...v,interval:stamp-previous,cpu:now()-begin})
  previous=stamp
 }
 sync()
 for(let i=0;i<20&&timers.length;i++){await raf();collect()}
 check(!timers.length,'missing GPU timestamps')
 const sorted=frames.map(f=>f.interval).sort((a,b)=>a-b)
 const summary=[.5,.95,.99,1].map(p=>sorted[Math.ceil(p*sorted.length)-1])
 return {setup,frames,summary,beforeDispose:stats(),disposed:dispose()}
}
function capture(t){draw(t);return renderer.domElement.toDataURL()}
const rgba=new Uint8Array(W*H*4),last=new Uint8Array(W*H*4)
function frame(j){
 const v=draw(progress(j))
 let visible=0,points=0,resolved=0
 for(const m of rows){
  const z=v.eye[2]-m.p.z
  if(z<=0||Math.abs(m.p.x-v.eye[0])*F>W*z/2||Math.abs(m.p.y-v.eye[1])*F>H*z/2)continue
  visible++
  if(m.r*F/z<=1.5)points++
  if(m.r*F/z>=5)resolved++
 }
 Object.assign(v,{visible,points,resolved})
 gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
 let hash=2166136261,total=0,diff=0,bright=0
 for(let i=1;i<rgba.length;i+=4){
  total+=rgba[i]-4
  diff+=Math.abs(rgba[i]-last[i])
  if(rgba[i]>80)bright++
  hash=Math.imul(hash^(rgba[i-1]+(rgba[i]<<8)+(rgba[i+1]<<16)),16777619)
 }
 last.set(rgba)
 check(gl.getError()===0&&bright>0,'frame failure')
 return {...v,hash:hash>>>0,total,bright,diff:j?diff/(W*H):0,image:renderer.domElement.toDataURL('image/jpeg',.97)}
}
function probes(){
 // Isolate ID 0 at identical poses. Sum green-channel linear light before output mapping.
 const pixels=new Uint16Array(target.width*target.height*4)
 function sample(t,force){
  const {x,y}=draw(t,force)
  renderer.readRenderTargetPixels(target,pad,pad,W,H,pixels)
  let light=0,dx=0,dy=0,xx=0,xy=0,yy=0
  for(let i=0;i<W*H;i++){
   const v=T.DataUtils.fromHalfFloat(pixels[4*i+1])
   if(!v)continue
   const a=i%W+.5-x,b=Math.floor(i/W)+.5-H+y
   light+=v;dx+=a*v;dy+=b*v;xx+=a*a*v;xy+=a*b*v;yy+=b*b*v
  }
  check(light>0,'dark probe')
  return {light,dx:dx/light,dy:dy/light,axis:.5*Math.atan2(2*xy,xx-yy)*180/Math.PI,rms:Math.sqrt((xx+yy)/light)}
 }
 const region=[0,.06,.12,.18,.22,.23].map(t=>({t,...sample(t),reference:sample(t,{individual:1}).light}))
 members.points.geometry.setDrawRange(0,1)
 const targetLight=[36,45,54,62,70,79,88,120,200].map(px=>{
  const t=Math.log(px*18e6/(R*F))/Math.log(18e6/54000)
  return {px,sprite:sample(t,{detail:0}),cloud:sample(t,{detail:1}),blend:sample(t)}
 })
 members.points.geometry.setDrawRange(0,N)
 const boundaries=new Set(), ids=new Set(), samples=[]
 // Test the camera crossing fixed grid cells without rebuilding any membership.
 for(let j=0;j<=360;j++){
  const eye=pose(progress(j))
  boundaries.add(key(eye))
  for(const m of rows){
   const d=eye.z-m.p.z
   if(d<=0)continue
   const x=Math.abs((m.p.x-eye.x)*F/d)-W/2,y=Math.abs((m.p.y-eye.y)*F/d)-H/2
   if(Math.max(x,y)<0)ids.add(m.id)
   const half=1.05*Math.hypot(1.8,m.r*F/d)
   if(Math.max(x,y)>pad&&Math.hypot(Math.max(x,0),Math.max(y,0))<half)samples.push([j,m.id])
  }
 }
 const lateral=pose(.25)
 const parallax=[-1e6,1e6].map(z=>-lateral.x*F/(lateral.z-z))
 return {region,targetLight,distinctCameraCells:boundaries.size,uniqueInView:ids.size,
  centreClipRisks:samples.length,example:samples.slice(0,5),parallax}
}
window.fixture={start,dispose,bench,capture,frame,probes}
