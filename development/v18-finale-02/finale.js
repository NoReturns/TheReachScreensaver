// Finale R3: one continuous zoom from Earth to the particle horizon and back, drawn by the real application. The application draws
// the Solar System, stars, Milky Way and galaxies; the accepted R2 web, microwave sky, horizon and fog join at their own distances.
// The voyage never starts: no destination is approached or observed.
import * as T from 'three'
import {createWeb} from '../v18-batch11-stage04/finale/web.js'
import {composite,HORIZON} from './sky.js'
import {CARDS,MPC_KM as MPC,START,S,aim,cardAt,createPath,endLog,exposure,layers,parseProfile,swing} from './path.js'

const V=T.Vector3,PAD=160,FADE=1.5,READY_BOUND=20,SETTLE=1.5 // s
// The view of R2's accepted ending: from the side of Earth opposite J0313-1806, the same way up (scene axes).
const AXIS=new V(...[-0.626803,0.569417,0.531866]).normalize(),UP=new V(...[0.203680,0.778604,-0.593540]).normalize()

export function createFinale(profile,panorama){
 const time=parseProfile(profile),primary=panorama?.isPrimaryDisplay!==false
 let clock=0,path=null,gl=null,ready=false,loading=null,frames=0,web=null,quad=null,targets=null,held=null,error=null,drawn=null,epoch=null
 let begun=false,waited=0,closed=false,disposed=0,centre=null,shows=exposure(START)
 const webScene=new T.Scene(),sparkScene=new T.Scene(),screen=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const camera=new T.PerspectiveCamera(),eye=new V(),from=new V(),look=new V(),toSun=new V(),m4=new T.Matrix4(),q=new T.Quaternion()
 const box=(css,parent=document.body)=>{const e=document.createElement('div');e.style.cssText=css;parent.appendChild(e);return e}
 const cover=box('position:fixed;inset:0;background:#000;pointer-events:none;z-index:15')
 const card=primary&&box('position:fixed;left:4vw;bottom:7vh;max-width:min(30em,40vw);color:#dfe6f2;font:15px/1.5 "Segoe UI",sans-serif;text-shadow:0 0 6px #000,0 1px 2px #000;opacity:0;padding:.8em 1.1em;border-radius:8px;background:rgba(5,9,18,.72);pointer-events:none;z-index:20')
 let shown=''
 // The primary waits for the other displays, so that all of them have the web and the sky before the journey begins.
 const channel=panorama&&new BroadcastChannel('reach-cosmic-'+panorama.sessionId),others=new Map()
 if(channel&&primary)channel.onmessage=({data})=>others.set(data.me,data.ready)
 const beat=channel&&!primary?setInterval(()=>channel.postMessage({me:panorama.viewportOffsetX+','+panorama.viewportOffsetY,ready:ready||!!error}),200):0

 async function load(){
  try{
   const get=async f=>{const r=await fetch('/cmb-journey/'+f);if(!r.ok)throw Error(f+' '+r.status);return r.arrayBuffer()}
   const [sky,particles,info]=await Promise.all([get('cmb-512.f16'),get('web.bin'),get('web.json')])
   if(closed)return
   web=createWeb(particles,JSON.parse(new TextDecoder().decode(info)),webScene,sparkScene)
   quad=composite(sky);screen.add(quad)
  }catch(e){error=String(e);console.error('Cosmic journey assets failed',e)}
 }
 /** Buffers for galaxies (full size) and for the web at 1, 1/2, 1/4 or 1/8 size. */
 function buffer(w,h,scale,name){
  if(targets?.w!==w||targets.h!==h){if(targets)for(const k in targets.list)targets.list[k].dispose();targets={w,h,list:{}}}
  // The viewport, not the target, is padded: a splat centred on the neighbouring display still draws here.
  return targets.list[name]??=(()=>{const W=Math.round(w*scale),H=Math.round(h*scale),p=PAD*scale,t=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,depthBuffer:false});t.viewport.set(-p,-p,W+2*p,H+2*p);return t})()
 }
 /** Frees every buffer, texture, target and program of the finale. A later seek into the journey loads them again. */
 function dispose(){
  if(!quad&&!web)return
  web?.dispose();web?.release();quad?.userData.dispose();if(targets)for(const k in targets.list)targets.list[k].dispose()
  web=quad=targets=loading=null;ready=false;disposed++
 }
 function close(){if(closed)return;closed=true;clearInterval(beat);channel?.close();dispose();cover.remove();card&&card.remove()}
 addEventListener('pagehide',close)
 const state=()=>path?.at(clock)

 const api={
  get seconds(){return clock},
  /** The finale's own image fills the view: the application's need not be drawn. */
  get covers(){return !!quad&&!error&&frames>0&&layers(Math.log10(eye.length())).keep===0},
  /** In place of the simulation clock. The primary owns the time; followers take it from its frames. */
  tick(dt,shared,app){
   if(shared){clock=shared.finale??0;return}
   if(app.panorama?.isPrimaryDisplay===false)return
   epoch??=window.__reachCosmicEpoch??app.time.jd
   if(!path){
    const v=app.panorama,tan=Math.tan(app.engine.camera.fov*Math.PI/360)*(v?v.viewportHeight/v.totalPanoramaHeight:1)
    path=createPath(time,endLog(HORIZON,tan));clock=time.start
   }
   if(!begun){waited+=dt
    begun=held!==null||waited>READY_BOUND||!!error||ready&&(!channel||waited>SETTLE&&![...others.values()].includes(false))
   }else if(held===null)clock+=dt*time.speed
   if(held!==null)clock=held
   app.time.jd=epoch+clock/86400
  },
  /** Places the camera on the primary. Followers receive the pose with the time. */
  move(app){
   if(!path)return
   const {log:l,angle}=state(),c=app.camera,earth=app.universe.get('earth').position,sun=app.universe.star.position,w=aim(l)
   // Leave over the sunlit side of Earth, about 50 degrees from the Sun, and swing onto the axis before the planets are small.
   toSun.copy(sun).sub(earth).normalize()
   const apart=toSun.angleTo(AXIS),lit=Math.min(1,.87/apart)
   const first=new T.Quaternion().setFromUnitVectors(toSun,AXIS),near=toSun.clone().applyQuaternion(new T.Quaternion().slerp(first,lit))
   const step=new T.Quaternion().slerp(new T.Quaternion().setFromUnitVectors(near,AXIS),swing(l))
   from.copy(near).applyQuaternion(step)
   if(angle)from.applyAxisAngle(UP,angle)
   const g=app.universe.galaxies.positions;centre??=[0,1].map(i=>new V(g[3*i],g[3*i+1],g[3*i+2]).multiplyScalar(MPC/1e6)) // Milky Way, M31
   look.set(0,0,0).addScaledVector(toSun,sun.distanceTo(earth)*w.sun).addScaledVector(centre[0],w.centre).addScaledVector(centre[1],w.andromeda)
   const D=10**l*MPC;c.position.copy(from).multiplyScalar(D)
   q.setFromRotationMatrix(m4.lookAt(look.clone().sub(c.position).normalize().negate(),new V(),UP))
   c.position.add(earth)
   // The host fixes the vertical slice: pitch the shared camera so that the axis meets the centre of the primary display.
   const v=app.panorama
   if(v){const f=v.totalPanoramaHeight/2/Math.tan(app.engine.camera.fov*Math.PI/360);q.multiply(new T.Quaternion().setFromAxisAngle(new V(1,0,0),Math.atan((v.viewportOffsetY+v.viewportHeight/2-v.totalPanoramaHeight/2)/f)))}
   c.quaternion.copy(q);c.target=app.universe.get('earth')??c.target;c.anchor=null
  },
  /** Strength of the orbit guide lines. */
  get lines(){return shows.lines},
  /** Before the application updates its stars and galaxies: their exposure for this distance, the same on every display. */
  sense(app){
   eye.copy(app.camera.position).sub(app.universe.get('earth').position).divideScalar(MPC)
   shows=exposure(Math.log10(Math.max(eye.length(),1e-18)));app.galaxyBoost=shows.boost
   for(const s of [app.galaxySprites,...app.farSprites]){const u=s.mat.uniforms.uBoostMag;u.base??=u.value;u.value=u.base+shows.shift}
   for(const m of [app.starPoints.mat,...app.procPoints.views.map(v=>v.mat)]){
    if(!m.uniforms.uExposure){ // one added term in the application's own star shader; zero leaves it as it was
     const line='5.0 * (log(d) / log(10.0)) - 5.0;';if(m.vertexShader.split(line).length!==2)throw Error('star shader')
     m.vertexShader=m.vertexShader.replace(line,line.replace(';',' - uExposure;')).replace('uniform float uMagLimit;','uniform float uMagLimit;uniform float uExposure;');m.uniforms.uExposure={value:0};m.needsUpdate=true}
    m.uniforms.uExposure.value=shows.stars}
  },
  /** After the application's own image is on the canvas. */
  draw(app){
   if(closed)return
   const r=app.engine.renderer;gl=r;frames++
   const D=eye.length(),l=Math.log10(D),total=time.outward+time.observation+time.back,over=clock>=total
   if(over){if(quad)dispose()}else loading??=load()
   cover.style.opacity=begun||!primary&&clock>0?Math.max(0,1-(clock-time.start)/FADE/Math.max(1,time.speed)):1
   if(held!==null||over)cover.style.opacity=0
   if(primary)cards(l)
   if(!quad||error||over)return
   const warm=!ready,k1=layers(warm?2:l)
   if(!warm&&!(k1.galaxies||k1.web||k1.cmb))return // nothing of the finale at this distance: no work at all
   const e=app.engine.camera,m=quad.material.uniforms,size=r.getDrawingBufferSize(new T.Vector2())
   // Pixels per unit of the view. The host's panorama is already in pixels, whatever the display's scaling; R2 missed this at 150%.
   const k=size.y/(e.view?.enabled?e.view.height:app.engine.height)
   const full=e.view?.enabled?e.view:{fullWidth:app.engine.width,fullHeight:app.engine.height,offsetX:0,offsetY:0}
   camera.fov=e.fov;camera.near=1;camera.far=1e9;camera.aspect=full.fullWidth/full.fullHeight
   camera.setViewOffset(full.fullWidth*k,full.fullHeight*k,full.offsetX*k-PAD,full.offsetY*k-PAD,size.x+2*PAD,size.y+2*PAD)
   camera.quaternion.copy(app.camera.quaternion);camera.updateMatrixWorld()
   const at=warm?new V(0,0,300).applyQuaternion(camera.quaternion):eye,dist=at.length()
   const P=full.fullHeight*k/720,F=full.fullHeight*k/2/Math.tan(e.fov*Math.PI/360)
   const saved=[r.getRenderTarget(),r.autoClear,r.getClearAlpha(),r.getClearColor(new T.Color())]
   // The nearer the web, the larger its finest detail in pixels, and the smaller the buffer that holds it without loss (R2).
   const detail=Math.max(web.detail(dist,F),.62*P),scale=detail>12?.125:detail>6?.25:detail>1.8?.5:1
   if(warm)for(const s of [.125,.25,.5,1]){r.setRenderTarget(buffer(size.x,size.y,s,'web'+s));r.clear()} // allocate now, not mid-flight
   const webTarget=buffer(size.x,size.y,scale,'web'+scale),sparkTarget=buffer(size.x,size.y,1,'spark')
   drawn=[web.update(0,at,camera,F*scale,P*scale,k1.web>0,2*PAD*scale),web.update(1,at,camera,F,P,k1.galaxies>0&&Math.log10(dist)<3.1,2*PAD),scale]
   if(k1.galaxies>0){web.spark.uniforms.gain.value=.42*k1.galaxies*(1-S(2.3,3.1,Math.log10(dist)))
    r.autoClear=false;r.setClearColor(0,0)
    for(const [to,scene] of [[webTarget,webScene],[sparkTarget,sparkScene]]){r.setRenderTarget(to);r.clear();r.render(scene,camera)}}
   m.web.value=webTarget.texture;m.spark.value=sparkTarget.texture
   m.webVis.value=k1.web;m.galaxies.value=k1.galaxies>0?1:0;m.cmb.value=warm?1:k1.cmb;m.horizon.value=warm?.5:k1.horizon;m.fog.value=warm?.5:k1.fog;m.time.value=clock
   m.keep.value=warm?1:k1.keep
   m.proj.value.copy(e.projectionMatrix);m.rot.value.setFromMatrix4(camera.matrixWorld)
   m.eye.value.copy(eye).divideScalar(1e3)
   // The first pass draws one pixel of the canvas behind the cover: the canvas needs its own program, which would otherwise compile in flight.
   r.autoClear=false;r.setRenderTarget(null);if(warm){r.setScissor(0,0,1,1);r.setScissorTest(true)}
   r.render(screen,flat);if(warm)r.setScissorTest(false)
   r.setRenderTarget(saved[0]);r.autoClear=saved[1];r.setClearColor(saved[3],saved[2])
   if(warm){ready=true;web.release()} // the particles are on the GPU now: drop the 67 MB copy
  },
 }
 function cards(l){
  for(const id of ['reach-countdown','reach-odometer']){const e=document.getElementById(id);if(e)e.style.opacity=0} // they name the planner's idle jump
  const {i,opacity}=cardAt(l),s=state(),brief=i<CARDS.length-1&&(s?.phase==='return'||s?.phase==='complete') // the way back repeats the names only; the last card is still up when it begins
  const id=i+(brief?'b':'')
  if(i>=0&&id!==shown){shown=id;card.replaceChildren(...CARDS[i].slice(2,brief?3:4).map((t,k)=>{const e=document.createElement('div');e.textContent=t;if(!k)e.style.cssText='font-size:1.35em;font-weight:600';return e}))}
  card.style.opacity=i<0?0:opacity
 }
 Object.defineProperty(window,'__reachCosmic',{value:{
  status:()=>{const D=eye.length(),l=Math.log10(D);return {ready,error,clock,begun,time,total:time.outward+time.observation+time.back,...state(),D,l,layers:layers(l),end:path?.end,frames,drawn,disposed,
   lost:gl?.getContext().isContextLost()??false,memory:gl&&{...gl.info.memory},programs:gl?.info.programs.filter(p=>p.diagnostics).map(p=>p.diagnostics.fragmentShader.log||p.diagnostics.programLog)}},
  /** Validation only (primary): hold the clock at t seconds, or null to resume. */
  hold(t){held=t;if(t!==null)clock=t;return true},
  axes:()=>({eye:eye.clone().normalize().toArray()}),
  dispose:close,
 }})
 return api
}
