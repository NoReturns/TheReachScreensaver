import * as T from 'three'
import {GalaxyIndex} from '../../../Universe/src/galaxy/galaxies'
import {FarUniverse,localFade} from '../../../Universe/src/galaxy/FarUniverse'
import {GalaxySprites} from '../../../Universe/src/render/GalaxySprites'
import {REACH_CONSOLIDATED_CATALOGUE} from '../../../Universe/src/reach/ReachExtendedCatalogue'
import {reachPilotNavigation} from '../../../Universe/src/reach/ReachPilotAstronomy'
import {convertReachDistance} from '../../../Universe/src/reach/ReachDistanceUnits'
import order from '../../../Universe/src/reach/ReachAudit02Order.json'
import {V18_PLACEMENTS} from '../../../Universe/src/reach/ReachV18Registry'
import {GAL_X,GAL_Y,GAL_NORTH} from '../../../Universe/src/galaxy/frames'
import {smoothstep} from '../v18-batch11-stage02/scale.js'
import {state,TURN,LAST,FROM,HORIZON_GPC} from './timeline.js'
import {shared,environment,extendSprites,loadSky,composite,setTreatment} from './finale.js'

const route=V18_PLACEMENTS.reduce((ids,p)=>{
 const i=ids.indexOf(p.before)
 if(ids[i+1]!==p.after)throw Error('neighbours')
 return [...ids.slice(0,i+1),...p.ids,...ids.slice(i+1)]
},order)
if(route.length!==259||route.at(-1)!=='l-v14-herculesa')throw Error('frozen roster')
const V=T.Vector3,M=1e6,pc=convertReachDistance({value:1,unit:'pc'},'km').value
const nav=reachPilotNavigation(id=>{throw Error(id)},REACH_CONSOLIDATED_CATALOGUE)
const anchor=id=>{const p=nav.anchorFor(id,2451545);return new V(...p.originKm).add(new V(...p.offsetKm)).divideScalar(pc)}
const start=anchor(route.at(-2)),end=anchor(route.at(-3)),axis=end.clone().sub(start).normalize()
const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true,logarithmicDepthBuffer:true})
const gl=renderer.getContext(),limit=gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1]
const scene=new T.Scene(),screen=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.001,1e13)
camera.lookAt(axis.clone().negate());camera.rotateY(.15);camera.updateMatrixWorld()
let W,H,F,pad=0,total,layers,far,target,tone,sky,pixels

/** A slice is an integer window of one shared panorama, as in applyPanoramaView. */
function size(w,h,slice){
 W=w;H=h;pad=slice?.pad||0;total=slice?.total||w
 F=H/2/Math.tan(Math.PI/8)
 renderer.setSize(W,H);target?.dispose()
 target=new T.WebGLRenderTarget(W+2*pad,H+2*pad,{type:T.HalfFloatType,depthBuffer:false})
 const x=slice?.x||0
 camera.aspect=total/H
 if(slice)camera.setViewOffset(total,H,x-pad,-pad,W+2*pad,H+2*pad);else camera.clearViewOffset()
 camera.updateProjectionMatrix()
 shared.origin.value.set(x+W/2-total/2,0)
 pixels=new Uint8Array(W*H*4)
 if(tone){tone.uniforms.field.value=target.texture;tone.uniforms.pad.value=pad;tone.uniforms.height.value=H}
}
async function setup(w=1280,h=720){
 const t=performance.now()
 size(w,h)
 const local=new GalaxyIndex(undefined,true,true);far=new FarUniverse()
 layers=[local,...far.tiers].map(src=>new GalaxySprites(src,scene,limit,src.spec?.boostMag||0))
 const baseMs=performance.now()-t
 const t1=performance.now(),env=[null,environment(far.tiers[0],90*M),environment(far.tiers[1],420*M)],envMs=performance.now()-t1
 layers.forEach((s,k)=>{
  const mat=s.points.material,put=(a,b)=>{if(!mat.vertexShader.includes(a))throw Error(a);mat.vertexShader=mat.vertexShader.replace(a,b)}
  // Accepted Stage 03 footprint, seed stagger and peak treatment, unchanged.
  put('1.0, 3.5','1.0, 2.15');put('peak < 0.002','peak < 0.00005')
  put('float spritePx =','peak *= min(1.,5./pxDraw); float spritePx =')
  mat.uniforms.fill={value:1}
  put('uniform vec3 uCamPc;','uniform float fill; uniform vec3 uCamPc;')
  put('peak *= min','peak *= smoothstep(0.,.24,fill*1.24-fract(seed*.137)); peak *= min')
  extendSprites(s,env[k],k===1?far.tiers[0].spec.rMax:0)
 })
 const t2=performance.now();sky=await loadSky();const skyMs=performance.now()-t2
 tone=composite(target.texture,sky);tone.uniforms.height.value=H
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),tone))
 frame(TURN,'B');frame(0,'A')   // upload everything before the first visible pose
 const d=camera.getWorldDirection(new V()),ext=gl.getExtension('WEBGL_debug_renderer_info')
 return {gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),baseMs,envMs,skyMs,readyMs:performance.now()-t,
  roster:route.length,lastAnchor:route.at(-1),lastAnchorMpc:anchor(route.at(-1)).length()/M,
  skyBytes:sky.bytes,envBytes:layers.reduce((n,s)=>n+s.points.geometry.attributes.env.array.byteLength,0),
  spriteBytes:layers.reduce((n,s)=>n+Object.values(s.points.geometry.attributes).reduce((m,a)=>m+a.array.byteLength,0),0),
  targetBytes:W*H*8,viewGalactic:{l:(Math.atan2(d.dot(GAL_Y),d.dot(GAL_X))*180/Math.PI+360)%360,b:Math.asin(d.dot(GAL_NORTH))*180/Math.PI},
  programErrors:renderer.info.programs.filter(p=>p.diagnostics).map(p=>p.diagnostics)}
}
function frame(n,id,options={}){
 const s=state(n,id),off=options.off                      // off: Stage 03 behaviour only
 const t=smoothstep(0,1,s.i/360),u=Math.expm1(t*Math.log(24))/23
 const eye=start.clone().lerp(end,u),d=eye.length()
 const [web,deep]=far.tiers.map(x=>x.fade(d)),l=localFade(d)
 // Stage 03 presentation weights. Its regional field has retired before this study begins.
 const fill=[.74*Math.sqrt(l),web*(1-.88*deep)*(.29+.71*smoothstep(330*M,610*M,d))*(1-.28*smoothstep(740*M,1460*M,d)),.72*deep]
 const bridge=smoothstep(420*M,640*M,d)*(1-smoothstep(675*M,1120*M,d))
 const weights=[Math.sqrt(l)*.43,(1-.31*bridge)*Math.sqrt(web)*(.76-.25*smoothstep(340*M,610*M,d)+.14*smoothstep(1550*M,2300*M,d))*(1-.77*deep**2),Math.sqrt(deep)*(.78+.25*(1-deep))]
 const st=off?0:s.structure
 if(st){
  // Refinement is confined to the deep end. Both tiers stay resident so nearby nodes can carry relief.
  fill[1]+=(1-fill[1])*.75*st*st;fill[2]+=(1-fill[2])*.9*st*st
  const dim=.46+.54*smoothstep(150,330,s.j) // full strength only once the selection is deep
  weights[1]=weights[1]*(1-st)+st*dim*.6;weights[2]=weights[2]*(1-st)+st*dim*.98
  const g=s.field+(1.0-s.field)*s.chart
  for(const k of [1,2])weights[k]*=g
 }
 const focal=F*s.zoom,active=!off&&(s.wide>0||s.zoom<1||s.chart>0)
 shared.structure.value=st;shared.look.value=s.look;shared.lookWidth.value=s.lookWidth;shared.lookGain.value=s.lookGain;shared.floor.value=.6*(1-smoothstep(170,330,s.j))
 shared.finale.value=active?1:0;shared.wide.value=s.wide;shared.focal.value=focal
 shared.chart.value=s.chart;shared.chartPx.value=.455*H/(HORIZON_GPC*1e9)
 layers.forEach((x,k)=>{
  x.update(eye,focal,1,1,-1)
  x.points.material.uniforms.fill.value=fill[k]
  if(k===1)x.points.material.uniforms.uBoostMag.value=.64*bridge+1.1*st*st
  if(k===2)x.points.material.uniforms.uBoostMag.value=far.tiers[1].spec.boostMag+1.6*st*st
  x.setFade(weights[k]);x.points.visible=weights[k]>0
 })
 setTreatment(tone,id)
 const q=tone.uniforms
 for(const k of ['reveal','resolve','glow','contrast','waves','clock','rays'])q[k].value=off&&k==='reveal'?0:s[k]
 if(off)q.rays.value=0
 q.view.value.setFromMatrix4(camera.matrixWorld)
 shared.half.value.set(W/2+pad,H/2+pad)
 renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null)
 shared.half.value.set(W/2,H/2)
 renderer.render(screen,camera)
 return {n,treatment:id,d:d/M,eye:eye.toArray(),state:s,weights,fill,px:options.measure===false?null:measure(),
  geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,
  image:options.capture&&renderer.domElement.toDataURL('image/png').split(',')[1]}
}
const linear=Array.from({length:256},(_,i)=>i<=10?i/3294.6:((i/255+.055)/1.055)**2.4)
function measure(){
 gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
 let sum=0,y=0,lit=0,hot=0,hash=2166136261,black=0
 const gw=32,gh=18,cell=new Float64Array(gw*gh)
 for(let k=0,p=0;k<pixels.length;k+=4,p++){
  const r=pixels[k],g=pixels[k+1],b=pixels[k+2]
  hash=Math.imul(hash^(r|(g<<8)|(b<<16)),16777619)
  const Y=.2126*linear[r]+.7152*linear[g]+.0722*linear[b],v=Math.round(.2126*r+.7152*g+.0722*b)
  y+=Y;sum+=v;if(v>=36)lit++;if(v>=245)hot++;if(v<=2)black++
  cell[((p%W)*gw/W|0)+gw*((p/W|0)*gh/H|0)]+=Y
 }
 const N=W*H,m=y/N,per=N/cell.length
 // Contrast of 40 px block luminance: recognisable large-scale structure, not point noise.
 let v=0;for(const c of cell)v+=(c/per-m)**2
 return {mean:sum/N,Y:m,coverage:lit/N,hot:hot/N,black:black/N,blockContrast:Math.sqrt(v/cell.length)/m,hash:hash>>>0}
}
/** Samples the uploaded cube maps at known Galactic directions through the GPU. */
function probeSky(rows){
 const rt=new T.WebGLRenderTarget(1,1,{type:T.FloatType}),s=new T.Scene()
 const m=new T.ShaderMaterial({uniforms:{full:{value:sky.full},coarse:{value:sky.coarse},d:{value:new V()}},
  vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'uniform samplerCube full,coarse;uniform vec3 d;void main(){gl_FragColor=vec4(texture(full,d).r,texture(coarse,d).r,0.,1.);}'})
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),m);s.add(mesh)
 const out=rows.map(v=>{m.uniforms.d.value.set(...v);renderer.setRenderTarget(rt);renderer.render(s,camera)
  const b=new Float32Array(4);renderer.readRenderTargetPixels(rt,0,0,1,1,b);return [b[0]*100,b[1]*100]})
 renderer.setRenderTarget(null);rt.dispose();m.dispose();mesh.geometry.dispose()
 return out
}
/** Float32 camera subtraction against double precision, in projected pixels, at finale depth. */
function precision(){
 const inv=camera.quaternion.clone().invert(),f=Math.fround,a=new V(),b=new V()
 const project=(v,D)=>{v.applyQuaternion(inv).normalize();const r=(1+D)/(D-v.z);return [v.x*r*F,v.y*r*F]}
 return layers.map(s=>{
  const p=s.points.geometry.attributes.position.array;let worst=0,samples=0
  for(const D of [0,1])for(let n=0;n<p.length;n+=3){
   a.fromArray(p,n).sub(end);b.set(f(p[n]-f(end.x)),f(p[n+1]-f(end.y)),f(p[n+2]-f(end.z)))
   const behind=a.clone().applyQuaternion(inv).z>=0
   if(D===0&&behind)continue
   const x=project(a,D),y=project(b,D)
   if(!isFinite(x[0])||Math.abs(x[0])>W/2||Math.abs(x[1])>H/2)continue
   worst=Math.max(worst,Math.hypot(x[0]-y[0],x[1]-y[1]));samples++
  }
  return {samples,maxPx:worst}
 })
}
async function pace(id){
 const r=[]
 for(const n of [0,200,400,560,TURN]){
  const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');if(!ext)return null
  const q=gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,q);frame(n,id,{measure:false});gl.endQuery(ext.TIME_ELAPSED_EXT)
  gl.flush()
  for(let k=0;k<200&&!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE);k++)await new Promise(ok=>setTimeout(ok,5))
  r.push({n,gpuMs:gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6,disjoint:gl.getParameter(ext.GPU_DISJOINT_EXT)})
 }
 return r
}
function dispose(){
 for(const s of layers){s.points.geometry.dispose();s.points.material.dispose()}
 sky.full.dispose();sky.coarse.dispose();target.dispose();tone.dispose();screen.children[0].geometry.dispose()
 const m={...renderer.info.memory};renderer.dispose();return m
}
window.fixture={setup,size,frame,probeSky,precision,pace,dispose,TURN,LAST,FROM}
