import * as T from 'three'
import {GalaxyIndex} from '../../../Universe/src/galaxy/galaxies'
import {FarUniverse,localFade} from '../../../Universe/src/galaxy/FarUniverse'
import {GalaxySprites} from '../../../Universe/src/render/GalaxySprites'
import {REACH_CONSOLIDATED_CATALOGUE} from '../../../Universe/src/reach/ReachExtendedCatalogue'
import {reachPilotNavigation} from '../../../Universe/src/reach/ReachPilotAstronomy'
import {convertReachDistance} from '../../../Universe/src/reach/ReachDistanceUnits'
import order from '../../../Universe/src/reach/ReachAudit02Order.json'
import {V18_PLACEMENTS} from '../../../Universe/src/reach/ReachV18Registry'
import {REACH_V18_INTEGRATION_CANDIDATE} from '../../../Universe/src/reach/ReachV18IntegrationGate'
import {regionalWeight,smoothstep} from '../v18-batch11-stage02/scale.js'
const route=V18_PLACEMENTS.reduce((ids,p)=>{
 const i=ids.indexOf(p.before)
 if(ids[i+1]!==p.after)throw Error('neighbours')
 return [...ids.slice(0,i+1),...p.ids,...ids.slice(i+1)]
},order)
if(!REACH_V18_INTEGRATION_CANDIDATE||route.length!==259)throw Error('integration only')
const V=T.Vector3,pc=convertReachDistance({value:1,unit:'pc'},'km').value
const nav=reachPilotNavigation(id=>{throw Error(id)},REACH_CONSOLIDATED_CATALOGUE)
function anchor(id){
 const p=nav.anchorFor(id,2451545)
 return new V(...p.originKm).add(new V(...p.offsetKm)).divideScalar(pc)
}
import {region} from './region'
const W=960,H=540,F=H/2/Math.tan(Math.PI/8),M=1e6
const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true,logarithmicDepthBuffer:true})
renderer.setSize(W,H)
const gl=renderer.getContext(),limit=gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1]
const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,W/H,.001,1e13)
const start=anchor(route.at(-2)),end=anchor(route.at(-3))
const axis=end.clone().sub(start).normalize()
camera.lookAt(axis.clone().negate())
camera.rotateY(.15)
const origin=start.clone().addScaledVector(axis,-75*M)
import {ReachDeveloperEncounterView} from '../../../Universe/src/reach/ReachStage1View'
import {REACH_STAGE3_LANDMARKS} from '../../../Universe/src/reach/ReachStage3'
const radius=REACH_STAGE3_LANDMARKS.find(x=>x.id==='l-hoag').radiusPc
const subject=new T.Scene()
const view=new ReachDeveloperEncounterView(subject,{renderer,camera,projectionMode:'rectilinear',localVerticalFovRad:Math.PI/4})
let layers,far
function setup(control){
 const t=performance.now()
 const local=new GalaxyIndex(undefined,true,true)
 far=new FarUniverse()
 const base=[local,...far.tiers].map(src=>new GalaxySprites(src,scene,limit,src.spec?.boostMag||0))
 if(!control)for(const s of base){
  const mat=s.points.material
  mat.vertexShader=mat.vertexShader.replace('1.0, 3.5','1.0, 2.15')
   .replace('peak < 0.002','peak < 0.00005')
   .replace('float spritePx =','peak *= min(1.,5./pxDraw); float spritePx =')
 }
 if(!control)for(const s of base){
   const mat=s.points.material
   mat.uniforms.fill={value:1}
   mat.vertexShader=mat.vertexShader.replace('uniform vec3 uCamPc;', 'uniform float fill; uniform vec3 uCamPc;')
     .replace('peak *= min','peak *= smoothstep(0.,.24,fill*1.24-fract(seed*.137)); peak *= min')
  }
 const b=performance.now()
 layers=control?base:[...base,...region(scene,limit,camera.quaternion)]
 const bytes=layers.map(s=>Object.values(s.points.geometry.attributes).reduce((n,a)=>n+a.array.byteLength,0))
 const regionMs=performance.now()-b
 // Upload all fixed batches and the encounter before the first visible pose.
 renderer.setRenderTarget(target)
 renderer.render(scene,camera)
 renderer.setRenderTarget(null)
 renderer.render(screen,camera)
 view.update('hoag-ring',start,radius,start.clone().addScaledVector(axis,4*radius),F,1,.5)
 renderer.clearDepth()
 renderer.render(subject,camera)
 const ext=gl.getExtension('WEBGL_debug_renderer_info')
 return {gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),baseMs:b-t,regionMs,readyMs:performance.now()-t,bytes,
 counts:layers.map(s=>s.points.geometry.attributes.position.count),start:start.toArray(),end:end.toArray(),
 anchors:route.filter(id=>REACH_CONSOLIDATED_CATALOGUE.has(id)).map(id=>[id,anchor(id).length()/M])}
}
function frame(i,control=false,capture=false){
 const t=smoothstep(0,1,Math.min(i,720-i)/360)
 const u=Math.expm1(t*Math.log(24))/23
 const j=Math.min(i,720-i)
 const eye=start.clone().lerp(end,u)
 // Short encounter pullback outside the accelerated chord. Hold the view direction.
 const separation=radius*(4+3.69*smoothstep(-78,-12,j))
 eye.addScaledVector(axis,separation*(1-smoothstep(0,20,j)))
 const d=eye.length(),rel=eye.clone().sub(origin)
 const r=control?0:regionalWeight(d),a=smoothstep(100*M,240*M,rel.length())
 const [web,deep]=far.tiers.map(x=>x.fade(d))
 const g=r*.26*(75*M/rel.length())**1.65
 const l=localFade(d)
 // Stable seed ranks stagger unresolved contributions. No per-frame exposure feedback.
 const fill=[.74*Math.sqrt(l),web*(1-.88*deep)*(.29+.71*smoothstep(330*M,610*M,d))*(1-.28*smoothstep(740*M,1460*M,d)),.72*deep]
 // Raise the faint web tail as the local volume recedes. Spread its light across more nodes.
 const bridge=smoothstep(420*M,640*M,d)*(1-smoothstep(675*M,1120*M,d))
 if(!control)layers[1].points.material.uniforms.uBoostMag.value=.64*bridge
 const weights=control?[l,web,deep]:[Math.sqrt(l)*.43,(1-.31*bridge)*Math.sqrt(web)*(.76-.25*smoothstep(340*M,610*M,d)+.14*smoothstep(1550*M,2300*M,d))*(1-.77*deep**2),Math.sqrt(deep)*(.78+.25*(1-deep)),g*(1-a),g*a]
 layers.forEach((s,k)=>{
  s.update(k<3?eye:rel,F,1,k<3?1:0,-1)
  if(k<3&&!control)s.points.material.uniforms.fill.value=fill[k]
  s.setFade(weights[k]);s.points.visible=weights[k]>0
 })
 tone.uniforms.gain.value=.14+.86*smoothstep(-73,0,j)
 renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(screen,camera)
 const bg=measure()
 if(j<0){
  view.update('hoag-ring',start,radius,eye,F,1,.5)
  renderer.clearDepth();renderer.autoClear=false
  renderer.render(subject,camera)
  renderer.autoClear=true
 }
 return {i,d:d/M,eye:eye.toArray(),weights,fill,bg,full:j<0?measure():bg,geometries:renderer.info.memory.geometries,image:capture&&renderer.domElement.toDataURL('image/png').split(',')[1]}
}
window.fixture={start:setup,frame,precision,dispose}
const target=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,depthBuffer:false})
const screen=new T.Scene()
const tone=new T.ShaderMaterial({
 uniforms:{gain:{value:1},field:{value:target.texture}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;uniform sampler2D field;uniform float gain;
 void main(){
 vec3 x=texture2D(field,v).rgb;
 gl_FragColor=vec4(1.-exp(-2.6*x*gain),1.);
 #include <colorspace_fragment>
 }`
})
screen.add(new T.Mesh(new T.PlaneGeometry(2,2),tone))





const pixels=new Uint8Array(W*H*4),luma=new Uint8Array(W*H)
const linear=Array.from({length:256},(_,i)=>i<=10?i/3294.6:((i/255+.055)/1.055)**2.4)
function measure(){
 gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
 let sum=0,y=0,lit=0,peaks=0,hash=2166136261,hot=0
 for(let k=0,p=0;k<pixels.length;k+=4,p++){
  const r=pixels[k],g=pixels[k+1],b=pixels[k+2]
  hash=Math.imul(hash^(r|(g<<8)|(b<<16)),16777619)
  y+=.2126*linear[r]+.7152*linear[g]+.0722*linear[b]
  const v=luma[p]=Math.round(.2126*r+.7152*g+.0722*b)
  sum+=v
  if(v>=36)lit++
  if(v>=245)hot++
 }
 for(let p=W+1;p<luma.length-W-1;p++){
  const v=luma[p]
  if(v>=50&&v>luma[p-1]&&v>=luma[p+1]&&v>luma[p-W]&&v>=luma[p+W]
   &&v>luma[p-W-1]&&v>luma[p-W+1]&&v>=luma[p+W-1]&&v>=luma[p+W+1]&&p%W&&p%W!==W-1)peaks++
 }
 return {mean:sum/luma.length,Y:y/luma.length,coverage:lit/luma.length,peaks,hot,hash:hash>>>0}
}
// Float32 subtraction in the production shader vs double translation of the same GPU records.
function precision(){
 const inv=camera.quaternion.clone().invert(),f=Math.fround
 const project=v=>v.applyQuaternion(inv).multiplyScalar(-F/v.z)
 return layers.map((s,k)=>{
  const xyz=s.points.geometry.attributes.position.array
  let samples=0,maxPx=0,near=null,far=null
  const a=new V(),b=new V(),c=new V()
  for(const u of [0,.01,.05,.1,.25,.5,.75,1]){
   const eye=start.clone().lerp(end,u)
   if(k>2)eye.sub(origin)
   for(let n=0;n<xyz.length;n+=3){
    a.fromArray(xyz,n).sub(eye).applyQuaternion(inv)
    if(a.z>=0||Math.abs(a.x)*F>-a.z*W/2||Math.abs(a.y)*F>-a.z*H/2)continue
    const depth=-a.z
    a.multiplyScalar(F/depth)
    b.set(f(xyz[n]-f(eye.x)),f(xyz[n+1]-f(eye.y)),f(xyz[n+2]-f(eye.z)))
    maxPx=Math.max(maxPx,a.distanceTo(project(b)));samples++
    if(u===0&&Math.abs(a.x)<400&&Math.abs(a.y)<200){
     c.fromArray(xyz,n).sub(eye).addScaledVector(axis,-M)
     const shift=a.distanceTo(project(c))
     const row={index:n/3,depth:depth/M,shift,x:a.x,y:a.y}
     if(!near||depth/M<near.depth)near=row
     if(!far||depth/M>far.depth)far=row
    }
   }
  }
  return {samples,maxPx,near,far}
 })
}
function dispose(){
 view.dispose()
 for(const s of layers){s.points.geometry.dispose();s.points.material.dispose()}
 target.dispose();tone.dispose();screen.children[0].geometry.dispose()
 renderer.dispose()
 return renderer.info.memory
}



