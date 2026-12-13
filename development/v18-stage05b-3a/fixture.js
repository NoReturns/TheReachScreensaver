import {T,View,size,canvas,render,check,fingerprint,F,W,H,smooth} from './scenic.js'
import {GalaxyModel} from './galaxy/GalaxyModel'
import {GalaxyCloud} from './render/GalaxyCloud'

const V=T.Vector3, now=()=>performance.now(), heap=()=>performance.memory.usedJSHeapSize
const style={grow:1,env:0,ref:2,fall:.85,near:.2,gain:1.6,dot:2.6,disc:1.3,expo:3}
function shot(x,z,w=0,y=0){
 return {eye:[x,y,z],right:[1,0,0],up:[0,1,0],back:[0,0,1],members:1,style,w}
}
const core=shot(0,.48,1)
let rows,views,picks,ctx
function decode(m,id){
 const a=m.pa*Math.PI/180,X=new V(-Math.sin(a),Math.cos(a),0)
 const Y=new V(-X.y,X.x,0)
 if(m.kind)Y.applyAxisAngle(X,Math.asin(m.q))
 const Z=new V().crossVectors(X,Y)
 const basis=new T.Matrix3().setFromMatrix4(new T.Matrix4().makeBasis(X,Y,Z))
 const seed=fingerprint(new TextEncoder().encode(m.key))
 const rgb=new V(.68,.82,1).lerp(new V(1,.81,.59),T.MathUtils.smoothstep(m.color,.2,.88))
 return {id,key:m.key,p:new V(...m[67]).multiplyScalar(1e6),seed,axis:Math.max(.3,m.q),
  X,Y,basis,r:3*m.size*96e6/206265,type:m.kind,light:Math.pow(m.flux/150,.55),
  rgb,arms:2+seed%3,pitch:11+seed%13,env:1}
}
function projected(m,d){
 const rel=m.p.clone().multiplyScalar(1e-6).sub(new V(...d.eye))
 const f=-F/rel.z,r=f*m.r*1e-6,x=W/2+rel.x*f,y=H/2-rel.y*f
 return {r,x,y,visible:r>0&&x>=0&&x<W&&y>=0&&y<H}
}
const bytes=o=>Object.values(o.geometry.attributes).reduce((sum,a)=>sum+a.array.byteLength,0)
function sync(v){
 const g=v.gl
 g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4))
 check(!g.getError(),'GL')
}
async function build(n){
 const list=[]
 for(let i=0;i<n;i++){
  const v=new View(n,i,{name:'through',targetMpc:[0,0,0],rows,cells:[],outer:[]})
  await v.prepare()
  const sprite=v.layers.members.points
  const attr=new T.BufferAttribute(new Float32Array(rows.length),1)
  sprite.geometry.setAttribute('detail',attr)
  const mat=sprite.material
  mat.vertexShader='attribute float detail;\n'+mat.vertexShader.replace('vAlpha = peak;', 'vAlpha = peak*(1.-detail);')
  check(mat.vertexShader.includes('1.-detail'),'handoff')
  // First-order pinhole projection around each resolved ellipsoid centre.
  // Keep surface integral stable as the off-axis footprint expands.
  mat.vertexShader=mat.vertexShader.replace('float sxx =',`
   vec2 k=mv.xy/max(1.,-mv.z)*(gtype<.5?smoothstep(1.5,5.,px):0.);
   A+=k*a.z; N+=k*n.z*t; C+=k*c.z;
   float sxx =`).replace('pxDraw * 2.1','pxDraw * 2.1 * sqrt(1.+dot(k,k))')
   .replace('peak*(1.-detail)','peak*(1.-detail)*(gtype<.5?axisRatio/sqrt(det):1.)')
  const rim='length(gl_PointCoord * 2.0 - 1.0)'
  mat.fragmentShader=mat.fragmentShader.replace('1.0, '+rim,'1.0, (vType<0.5 ? s/1.05 : '+rim+')')
  check(mat.vertexShader.includes('A+=k')&&mat.fragmentShader.includes('s/1.05'),'perspective')
  mat.needsUpdate=true
  v.clouds=[]
  v.detail=(eye,d)=>{
   let changed=false
   for(const c of v.clouds){
    const w=c.ready&&d.ready!==false&&(d.only===undefined||d.only===c.galaxyIndex)?d.w:0
    c.update(eye,F,1,true)
    c.points.material.uniforms.uFade.value=w
    c.points.visible=w>0
    if(attr.array[c.galaxyIndex]!==w){attr.array[c.galaxyIndex]=w;changed=true}
    check(c.points.visible===(w>0)&&Math.abs((1-attr.array[c.galaxyIndex])+w-1)<1e-6,'weights')
   }
   if(changed)attr.needsUpdate=true
  }
  v.draw(shot(0,.48));sync(v)
  list.push(v)
 }
 return list
}
function add(v,m){
 check(m.type===0&&!v.clouds.some(c=>c.galaxyIndex===m.id),'unique E')
 const model=new GalaxyModel({id:m.key,name:m.key,type:'E',center:m.p,basis:m.basis,
  radius:m.r,seed:m.seed,absMag:-21-2.5*Math.log10(m.light),arms:m.arms,pitchDeg:m.pitch,
  axisRatio:m.axis,catalog:true,distancePc:96e6})
 const c=new GalaxyCloud(m.id,model,v.scene,150000,v.limit)
 check(c.center.equals(m.p)&&c.model.basis.equals(m.basis)&&c.model.p.id===m.key,'model')
 const {position,color,weight}=c.points.geometry.attributes
 for(let i=0;i<weight.count;i++){
  const s=Math.hypot(position.getX(i),position.getY(i)/m.axis,position.getZ(i))/m.r
  weight.array[i]*=1-smooth(.8,1.35,s)
  color.setXYZ(i,color.getX(i)*m.rgb.x,color.getY(i)*m.rgb.y,color.getZ(i)*m.rgb.z)
 }
 const mat=c.points.material
 mat.uniforms.uAlpha.value=.1
 mat.vertexShader=mat.vertexShader.replace('a < 0.0005','a <= 0.0')
  .replace('uBlobRadius / d;', 'uBlobRadius / max(-mv.z*d/uSkyRadius,1.);')
 v.clouds.push(c)
 return c
}
// Measure a single isolated profile in the linear half-float buffer, before exposure.
function energy(v,m,w,d){
 const geo=v.layers.members.points.geometry
 geo.setDrawRange(m.id,1)
 v.draw({...d??shot(m.p.x/1e6,m.p.z/1e6+m.r*12e-6,w,m.p.y/1e6),only:m.id})
 geo.setDrawRange(0,Infinity)
 const p=d?projected(m,d):null
 const pixels=new Uint16Array(320*320*4)
 v.renderer.readRenderTargetPixels(v.target,p?Math.round(p.x-v.left+192)-160:v.target.width/2-160,p?T.MathUtils.clamp(Math.round(H-p.y)-160,0,H-320):H/2-160,320,320,pixels)
 let sum=0,xx=0,yy=0,xy=0,sx=0,sy=0
 for(let i=0;i<pixels.length;i+=4){
  const value=T.DataUtils.fromHalfFloat(pixels[i])*.213+T.DataUtils.fromHalfFloat(pixels[i+1])*.715+T.DataUtils.fromHalfFloat(pixels[i+2])*.072
  const x=(i/4)%320,y=Math.floor(i/1280)
  sum+=value;sx+=value*x;sy+=value*y;xx+=value*x*x;yy+=value*y*y;xy+=value*x*y
 }
 check(sum>0,'energy')
 if(d){
  xx-=sx*sx/sum;yy-=sy*sy/sum;xy-=sx*sy/sum
  const delta=Math.hypot(xx-yy,2*xy)
  d.shape=[Math.sqrt((xx+yy-delta)/(xx+yy+delta)),Math.atan2(2*xy,xx-yy)*90/Math.PI,sx/sum,sy/sum]
 }
 return sum
}
async function prepare(){
 const start=now(),before=heap()
 size(5760,1080)
 ctx=canvas()
 rows=(await (await fetch('/manifest')).json()).map(decode)
 check(new Set(rows.map(m=>m.key)).size===rows.length,'unique')
 picks=rows.filter(m=>!m.type&&projected(m,core).visible).sort((a,b)=>projected(b,core).r-projected(a,core).r).slice(0,5)
 check(picks[0].key==='NGC4889'&&picks[1].key==='NGC4874','giants')
 const decoded=now()
 views=await build(3)
 const g=views[0].gl
 return {decode:decoded-start,total:now()-start,heap:[before,heap()],warm:views.map(v=>v.ms),
  gpu:g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
  limit:views[0].limit,count:rows.length,picks:picks.map(m=>[m.id,projected(m,core)])}
}
const raf=()=>new Promise(requestAnimationFrame)
async function cost(n){
 const start=now(),before=heap(),added=picks.slice(views[0].clouds.length,n)
 for(const v of views)for(const m of added)add(v,m)
 const made=now()
 for(const v of views)await v.renderer.compileAsync(v.scene,v.camera)
 const compiled=now()
 for(const v of views){v.draw(core);sync(v)}
 const fallback=now()
 const calibration=[]
 for(const m of added){
  const group=views.map(v=>v.clouds.find(c=>c.galaxyIndex===m.id))
  for(const c of group)c.ready=true
  const a=energy(views[1],m,0),b=energy(views[1],m,1)
  for(const c of group)c.points.material.uniforms.uAlpha.value*=a/b
  const fractions=[0,.25,.5,.75,1].map(w=>energy(views[1],m,w)/a)
    const v=views[Math.floor(projected(m,core).x/1920)]
  const probes=[0,.5,1].map(w=>({...core,w}))
  const atCore=probes.map(d=>energy(v,m,d.w,d))
  check(fractions.every(x=>Math.abs(x-1)<.01),'profile energy')
  calibration.push({id:m.id,gain:.1*a/b,fractions,shapes:probes.map(d=>d.shape),atCore:atCore.map(x=>x/atCore[0])})
 }
 const calibrated=now()
 for(const v of views){v.draw(core);sync(v)}
 const warm=now(),work=[],interval=[]
 let last
 for(let i=0;i<62;i++){
  await raf()
  const t=now()
  if(last)interval.push(t-last)
  last=t
  const d=shot(.002*Math.sin(i*.15),.48,1)
  for(const v of views)v.draw(d)
  for(const v of views)sync(v)
  work.push(now()-t)
 }
 const stats=views.map(v=>({bytes:v.scene.children.reduce((s,o)=>s+bytes(o),0),...v.renderer.info.render}))
 render(views,core,ctx)
 const images={['cloud'+n]:ctx.canvas.toDataURL()}
 if(n===2){
  render(views,shot(0,.48,.22),ctx)
  images.hybrid=ctx.canvas.toDataURL()
 }
 return {images,stats,calibration,build:made-start,compile:compiled-made,fallback:fallback-compiled,
  calibrationMs:calibrated-fallback,first:warm-calibrated,total:warm-start,heap:[before,heap()],work,interval}
}
function close(list=views){
 return list.map(v=>{
  for(const c of v.clouds)c.dispose(v.scene)
  v.clouds=[]
  return v.dispose()
 })
}
const pixels=c=>c.getImageData(0,0,W,H).data
async function compare(){
 const wide=await build(1),one=canvas(),images={},metrics={}
 for(const m of picks){
  const c=add(wide[0],m)
  c.points.material.uniforms.uAlpha.value=views[1].clouds.find(x=>x.galaxyIndex===m.id).points.material.uniforms.uAlpha.value
  c.ready=true
 }
 const boundary=picks[0].p.x/1e6+.48*960/F
 for(const [name,d] of Object.entries({overview:shot(0,6),approach:shot(0,1.65),analytic:shot(0,.48),
  interior:core,near:shot(-.14,.42,0,.03),fallback:{...core,ready:false},seam:shot(boundary,.48,.5),
  left:shot(boundary-.012,.48,.25),right:shot(boundary+.012,.48,.75)})){
  render(views,d,ctx)
  if(['overview','approach','analytic','near','seam'].includes(name))images[name]=ctx.canvas.toDataURL()
  render(wide,d,one)
  const a=pixels(ctx),b=pixels(one)
  let peak=0,seam=0,differ=0
  for(let i=0;i<a.length;i+=4){
   const e=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))
   if(e){
    peak=Math.max(e,peak);differ++
    const x=i/4%W
    if(Math.min(Math.abs(x-1920),Math.abs(x-3840))<=32)seam=Math.max(e,seam)
   }
  }
  const hash=fingerprint(a)
  render(views,shot(0,6),ctx);render(views,d,ctx)
  check(hash===fingerprint(pixels(ctx)),'restore')
  const visible=rows.map(m=>projected(m,d)).filter(p=>p.visible)
  metrics[name]={peak,seam,differ,hash,visible:visible.length,resolved:visible.filter(p=>p.r>=5).length,
   maxRadius:Math.max(...visible.map(p=>p.r))}
 }
 check(metrics.analytic.hash===metrics.fallback.hash,'fallback')
 const gains=wide[0].clouds.map(c=>c.points.material.uniforms.uAlpha.value);const cleanup=close(wide)
 const old=close()
 const original=picks.map(m=>m.key)
 rows=(await (await fetch('/manifest')).json()).map(decode)
 views=await build(3)
 for(const v of views)for(const [i,key] of original.entries()){
  const c=add(v,rows.find(m=>m.key===key))
  c.ready=true
  c.points.material.uniforms.uAlpha.value=gains[i]
 }
 render(views,core,ctx)
 const restored=fingerprint(pixels(ctx))
 check(restored===metrics.interior.hash,'reconstruction')
 return {images,metrics,wide:cleanup,old,restored}
}
window.fixture={checks:true,prepare,one:()=>cost(1),two:()=>cost(2),five:()=>cost(5),compare,close:()=>close()}


