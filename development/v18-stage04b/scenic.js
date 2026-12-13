// Stage 04B scenic renderer fixture. Same sprite batches, cloud-free layer stack, guarded
// slices, half-float targets and shared decision as the accepted stages. Adds camera
// orientation, measured colour and a distance response. Prepared resources only.
import * as T from 'three'
import {spriteBatch} from './accepted.js'
import {applyPanoramaView,parseReachPanorama} from './panorama.js'
import {concepts,pose} from './concepts.js'

const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
const PAD=192
let W,H,F
function size(w,h){W=w;H=h;F=H/2/Math.tan(Math.PI/8)}
function fingerprint(data){
 let h=2166136261
 for(const x of data)h=Math.imul(h^x,16777619)
 return h>>>0
}
async function fetchPack(name,expected){
 const buffer=await (await fetch('/pack/'+name)).arrayBuffer()
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buffer)),b=>b.toString(16).padStart(2,'0')).join('')
 check(hash===expected,'pack '+name)
 return buffer
}
const stride=14
function decode(buffer,offset,count,aggregate,target){
 const f=new Float32Array(buffer),u=new Uint32Array(buffer),rows=[]
 for(let i=0;i<count;i++,offset+=stride){
  const source=new DataView(buffer,offset*4,8).getBigInt64(0,true)
  const seed=fingerprint(new Uint8Array(buffer,offset*4,8))
  // Illustrative orientation, uniform over the sphere. Inclination is not measured here.
  const h=k=>((Math.imul(seed^(k*0x9e3779b1),0x85ebca6b)>>>0)/4294967296)
  const cz=2*h(1)-1,az=2*Math.PI*h(2),spin=2*Math.PI*h(3),sz=Math.sqrt(1-cz*cz)
  const Y=new T.Vector3(sz*Math.cos(az),sz*Math.sin(az),cz)
  const side=new T.Vector3(-Math.sin(az),Math.cos(az),0),other=new T.Vector3().crossVectors(Y,side)
  const X=side.multiplyScalar(Math.cos(spin)).addScaledVector(other,Math.sin(spin)).normalize()
  rows.push({source,seed,id:i,p:new T.Vector3().fromArray(f,offset+2),X,Y,r:f[offset+5],light:f[offset+6],
   count:u[offset+7],rgb:new T.Vector3().fromArray(f,offset+8),type:aggregate?2:f[offset+11],env:f[offset+12],
   arms:2+seed%3,pitch:11+seed%13,axis:.55+.42*h(4),target:!aggregate&&source.toString()===target})
 }
 return rows
}
async function load(name){
 const meta=await (await fetch('/manifest')).json(),info=meta.packs[name]
 const buffer=await fetchPack(name,info.sha256)
 const [magic,n,a,b]=new Uint32Array(buffer,0,4)
 check(magic===0x53475732&&n===info.resident&&a===info.residentCells&&b===info.outerCells,'header')
 const cells=decode(buffer,4,a,true),outer=decode(buffer,4+a*stride,b,true)
 const rows=decode(buffer,4+(a+b)*stride,n,false,meta.target)
 const sum=(r,k)=>r.reduce((s,m)=>s+m[k],0)
 check(new Set(rows.map(m=>m.source)).size===n&&new Set([...cells,...outer].map(m=>m.source)).size===a+b,'identity')
 check(sum(cells,'count')===n&&n+sum(outer,'count')===meta.unique,'membership')
 check(Math.abs(sum(rows,'light')-sum(cells,'light'))<.02,'light')
 return {name,cells,outer,rows,hash:fingerprint(new Uint8Array(buffer)),targetMpc:meta.targetMpc}
}
async function loadContext(){
 const meta=(await (await fetch('/manifest')).json()).context
 const buffer=await fetchPack('context',meta.sha256)
 return decode(buffer,4,meta.cells,true)
}
// Layer materials. Each edit is a scenic choice listed in REPORT.md.
function layer(scene,limit,rows,aggregate){
 const s=spriteBatch(scene,limit,rows,aggregate),m=s.points.material,g=s.points.geometry
 const set=(k,f,n)=>g.setAttribute(k,new T.BufferAttribute(new Float32Array(rows.flatMap(f)),n))
 set('tone',r=>r.rgb.toArray(),3);set('env',r=>[r.env],1);set('shine',r=>[r.light],1)
 if(!aggregate)set('axisRatio',r=>[r.type===0?r.axis:r.type===4?.5:.1],1)
 const from=m.vertexShader.indexOf('float px = uPxPerRad'),lod=m.vertexShader.indexOf('float ratio = d / radius;')
 const a=m.vertexShader.indexOf('float pxDraw ='),b=m.vertexShader.indexOf('float spritePx =')
 check(from>0&&lod>from&&a>lod&&b>a,'vertex boundary')
 let v=m.vertexShader
 v=v.slice(0,from)+`float span = max(-mv.z*d/uSkyRadius, 1.0);
  float px = uPxPerRad*radius*${aggregate?'1.0':'uGrow'}/span;
  `+v.slice(lod,a)+`
  // Intrinsic display light, environment emphasis and a compressed distance response.
  float glow = shine*mix(1.0, env, uEnv)*pow(uRef/max(d, uNear), uFall);
  float dot0 = uDot*clamp(pow(glow, 0.2), 0.8, 2.0);
  ${aggregate?`float pxDraw = sqrt(dot0*dot0 + px*px*2.7*uTight);
  float core = uGain*glow*uDot*uDot/(pxDraw*pxDraw);
  peak = uTierFade*core/(1.0 + core/1.15);
  px = 0.0;`:`float pxDraw = sqrt(dot0*dot0 + px*px);
  float blend = smoothstep(1.5, 5.0, px);
  float core = uGain*glow*uDot*uDot/(pxDraw*pxDraw);
  peak = uTierFade*mix(core/(1.0 + core/1.15), uDisc*pow(shine, 0.3)*(gtype<0.5?1.25:1.0), blend);`}
  `+v.slice(b)
 const tint=v.lastIndexOf(aggregate?'vColor = groupColor;':'vProc = gindex')
 check(tint>0,'tint boundary')
 v=v.slice(0,tint)+'vColor = mix(vec3(.95, .91, .89), tone, uTone); '+v.slice(tint).replace('vColor = groupColor;','')
 m.vertexShader=v.replace('uniform vec3 uCamPc;',`attribute vec3 tone; attribute float env; attribute float shine;
  uniform float uGrow, uEnv, uRef, uFall, uNear, uDot, uGain, uDisc, uTight, uTone; uniform vec3 uCamPc;`)
 if(!aggregate){
  const was='col = mix(col, vColor, small);'
  check(m.fragmentShader.includes(was),'fragment boundary')
  m.fragmentShader=m.fragmentShader.replace(was,'col = mix(mix(col, col*vColor*1.12, 0.8), vColor, small);')
  // Concentrated profiles still carry light at the sprite rim. Roll it off when resolved.
  const rim='smoothstep(0.85, 1.0, length(gl_PointCoord * 2.0 - 1.0))'
  check(m.fragmentShader.includes(rim),'rim boundary')
  m.fragmentShader=m.fragmentShader.replace(rim,'smoothstep(mix(0.12, 0.85, small), 1.0, length(gl_PointCoord * 2.0 - 1.0))')
 }
 for(const [k,value] of Object.entries({uGrow:1,uEnv:0,uRef:1e8,uFall:1,uNear:3e6,uDot:1.9,uGain:1,uDisc:.95,uTight:1,uTone:1}))m.uniforms[k]={value}
 return s
}
class View{
 constructor(n,i,region){
  this.left=W*i/n;this.width=W/n;this.region=region
  this.contract=parseReachPanorama({schema:1,sessionId:'b'.repeat(32),isPrimaryDisplay:i===Math.floor(n/2),
   monitorBounds:{x:this.left-W/2,y:0,width:this.width,height:H},
   virtualDesktopBounds:{x:-W/2,y:0,width:W,height:H},viewportOffsetX:this.left,viewportOffsetY:0,
   viewportWidth:this.width,viewportHeight:H,totalPanoramaWidth:W,totalPanoramaHeight:H,devicePixelRatio:1})
  this.renderer=new T.WebGLRenderer({preserveDrawingBuffer:true,logarithmicDepthBuffer:true})
  this.renderer.setSize(this.width,H);this.renderer.info.autoReset=false
  this.gl=this.renderer.getContext()
  this.limit=this.gl.getParameter(this.gl.ALIASED_POINT_SIZE_RANGE)[1]
  this.camera=new T.PerspectiveCamera(45,W/H,.001,1e13)
  this.target=new T.WebGLRenderTarget(this.width+2*PAD,H,{type:T.HalfFloatType,depthBuffer:false})
  this.screen=new T.Scene()
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms:{source:{value:this.target.texture},pad:{value:PAD},expo:{value:2.35}},
   vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`uniform sampler2D source; uniform int pad; uniform float expo;
   void main(){
    vec3 x=texelFetch(source,ivec2(gl_FragCoord.xy)+ivec2(pad,0),0).rgb;
    // Compress the strongest channel and keep the ratio, so dense knots hold their colour.
    float top=max(x.r,max(x.g,x.b)),y=1.-exp(-expo*top);
    vec3 col=top>0.?mix(x/top,vec3(1.),.22*y*y*y)*y:vec3(0.);
    gl_FragColor=vec4(vec3(.007,.010,.020)+.98*col,1.);
   }`}))
  quad.frustumCulled=false;this.screen.add(quad);this.scene=new T.Scene();this.prep=[]
  this.layers={}
 }
 async prepare(extra){
  const start=performance.now(),{cells,outer,rows}=this.region
  this.layers.coarse=layer(this.scene,this.limit,cells,true)
  this.layers.outer=layer(this.scene,this.limit,outer,true)
  this.layers.members=layer(this.scene,this.limit,rows,false)
  if(extra)this.layers.context=layer(this.scene,this.limit,extra,true)
  const r=this.renderer
  r.setRenderTarget(this.target);await r.compileAsync(this.scene,this.camera)
  r.setRenderTarget(null);await r.compileAsync(this.screen,this.camera)
  // First use of both representations happens before any displayed frame.
  const d=decision(pose(concepts[this.region.name],0),concepts[this.region.name].style)
  this.draw({...d,members:.5});this.gl.readPixels(0,0,1,1,this.gl.RGBA,this.gl.UNSIGNED_BYTE,new Uint8Array(4))
  check(this.gl.getError()===0,'warmup');this.ms=performance.now()-start
 }
 draw(d){
  const eye=new T.Vector3().fromArray(d.eye).sub(new T.Vector3().fromArray(this.region.targetMpc)).multiplyScalar(1e6)
  applyPanoramaView(this.camera,{...this.contract,viewportOffsetX:this.left-PAD,viewportWidth:this.width+2*PAD},0)
  this.camera.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(...[d.right,d.up,d.back].map(v=>new T.Vector3(...v))))
  this.camera.updateMatrixWorld(true)
  const weight={coarse:1-d.members,outer:1,members:d.members,context:d.context??.4}
  for(const [k,s] of Object.entries(this.layers)){
   s.update(eye,F,1,0,-1);s.setFade(weight[k]);s.points.visible=weight[k]>0
   const u=s.points.material.uniforms,y=d.style
   u.uGrow.value=y.grow;u.uEnv.value=y.env;u.uRef.value=y.ref*1e6;u.uFall.value=y.fall;u.uGain.value=y.gain
   u.uNear.value=(y.near??8)*1e6;u.uDot.value=y.dot*Math.max(.74,H/1080);u.uDisc.value=y.disc??.95;u.uTone.value=y.tone??1
   // Permanently aggregated cells draw tighter at equal light. The near slab keeps full spread.
   u.uTight.value={outer:.12,context:.004}[k]??1
  }
  this.screen.children[0].material.uniforms.expo.value=d.style.expo
  const r=this.renderer;r.info.reset()
  r.setRenderTarget(this.target);r.render(this.scene,this.camera)
  r.setRenderTarget(null);r.render(this.screen,this.camera)
  return {eye:this.layers.members.points.material.uniforms.uCamPc.value.toArray(),
   q:this.camera.quaternion.toArray(),member:this.layers.members.points.material.uniforms.uTierFade.value,points:r.info.render.points}
 }
 dispose(){
  for(const s of Object.values(this.layers)){this.scene.remove(s.points);s.points.geometry.dispose();s.points.material.dispose()}
  const q=this.screen.children[0];q.geometry.dispose();q.material.dispose();this.target.dispose()
  const {geometries,textures}=this.renderer.info.memory,left={geometries,textures,programs:this.renderer.info.programs.length}
  check(!Object.values(left).some(Boolean),'disposal');this.renderer.dispose();this.renderer.forceContextLoss();return left
 }
}
// One decision per frame from the common pose. A 3 Mpc cell at the nearest point of the
// look target sets the aggregate to member weight, as in Stage 04A but in true 3D distance.
function decision(p,style,members){
 const range=Math.hypot(...p.eye.map((x,k)=>x-p.look[k]))
 const px=3*1303.7/range            // reference height 1080, so resolution does not move the handoff
 return {...p,style,range,cellPx:px,members:members??smooth(6.5,11,px)}
}
const canvas=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c.getContext('2d',{willReadFrequently:true})}
function render(views,d,ctx){
 const out=views.map(v=>{const r=v.draw(d);ctx.drawImage(v.renderer.domElement,v.left,0);return r})
 for(const r of out)check(r.member===d.members&&r.eye.every((x,k)=>x===out[0].eye[k])&&r.q.every((x,k)=>x===out[0].q[k]),'divergent views')
 return out
}
async function setup(n,region,extra){
 const list=[]
 for(let i=0;i<n;i++){const v=new View(n,i,region);await v.prepare(extra);list.push(v)}
 return list
}
let state={}
async function open(name,{w=3840,h=720,n=3,context=false}={}){
 size(w,h)
 const region=await load(name),extra=context?await loadContext():undefined
 state={name,region,views:await setup(n,region,extra),ctx:canvas()}
 return {hash:region.hash,ms:state.views.map(v=>v.ms)}
}
const close=()=>{const r=state.views.map(v=>v.dispose());state={};return r}
function frame(t,{style={},members,type='image/jpeg',custom,context}={}){
 const c=concepts[state.name],d=decision(custom??pose(c,t),{...c.style,...style},members)
 if(context!==undefined)d.context=context
 render(state.views,d,state.ctx)
 return state.ctx.canvas.toDataURL(type,.95)
}
window.fixture={open,close,frame}
export {T,F,W,H,size,load,loadContext,setup,render,canvas,decision,check,fingerprint,concepts,pose,smooth,View}
