// The finale, drawn by the real application after its own flight from Earth to J0313-1806, the furthest stop.
// From the quasar the camera only moves backward, along the line to Earth: out through the cosmic web, back to Earth's
// place, where the measured microwave sky has slowly covered the view, then a little further, until that sky is a globe
// with the particle horizon just outside it. Nothing here replaces the voyage's camera, renderer or Solar System.
import * as T from 'three'
import {GAL_X,GAL_Y,GAL_NORTH} from '../../../../Universe/src/galaxy/frames'
import {PARSEC_KM} from '../../../../Universe/src/core/constants'
import {createWeb} from './web.js'

const V=T.Vector3,MPC=PARSEC_KM*1e6,PAD=160
// Flat Planck-like model, present comoving radii (../REPORT.md): last scattering and particle horizon.
const LAST_SCATTERING=13.86,HORIZON=14.14
const REST=4 // s of the quasar's finished view before the pull-back
const S=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*t*(t*(6*t-15)+10)}
const lin=c=>c.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
function pchip(k){ // monotone cubic through [x,y]
 const n=k.length,h=[],d=[],m=[];for(let i=0;i<n-1;i++){h[i]=k[i+1][0]-k[i][0];d[i]=(k[i+1][1]-k[i][1])/h[i]}
 m[0]=0;m[n-1]=0;for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:3*(h[i-1]+h[i])/((2*h[i]+h[i-1])/d[i-1]+(h[i]+2*h[i-1])/d[i])
 return x=>{if(x<=k[0][0])return k[0][1];if(x>=k[n-1][0])return k[n-1][1];let i=0;while(x>k[i+1][0])i++
  const t=(x-k[i][0])/h[i],a=t*t*(3-2*t),b=t*(1-t)*(1-t),c=t*t*(t-1);return k[i][1]*(1-a)+k[i+1][1]*a+h[i]*(b*m[i]+c*m[i+1])}
}
const CARDS=[
 [.30,.60,'The cosmic web','Modelled: gravity acting on dark matter. It shows how galaxies gather, not the real map of this region.'],
 [.74,.88,'The cosmic microwave background','Observed: the oldest light, measured by WMAP. Colours mark differences of about one part in 100,000.'],
 [.93,9,'The particle horizon','Modelled: 46.1 billion light-years from Earth today, just beyond the microwave background at 45.2. Nothing further has had time to reach us. The fog beyond is illustrative.']]

export function createFinale(seconds,primary){
 let clock=0,path=null,gl=null,ready=false,loading=false,frames=0,web=null,held=null,error=null,drawn=null,begun=0,settle=0
 const webScene=new T.Scene(),sparkScene=new T.Scene(),screen=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const camera=new T.PerspectiveCamera(),eye=new V(),earth=new V(),q=new T.Quaternion()
 let targets=null,quad=null
 const u=()=>clock/seconds
 const card=document.createElement('div');let shown=-1
 if(primary){card.style.cssText='position:fixed;left:4vw;bottom:7vh;max-width:min(30em,40vw);color:#dfe6f2;font:15px/1.5 "Segoe UI",sans-serif;text-shadow:0 0 6px #000,0 1px 2px #000;opacity:0;padding:.8em 1.1em;border-radius:8px;background:rgba(5,9,18,.72);pointer-events:none;z-index:20'
  document.body.appendChild(card)}

 async function load(){
  loading=true
  try{
   const get=async f=>{const r=await fetch('/cmb-journey/'+f);if(!r.ok)throw Error(f+' '+r.status);return r.arrayBuffer()}
   const [sky,particles,info]=await Promise.all([get('cmb-512.f16'),get('web.bin'),get('web.json')])
   web=createWeb(particles,JSON.parse(new TextDecoder().decode(info)),webScene,sparkScene)
   quad=composite(sky);screen.add(quad)
  }catch(e){error=String(e);console.error('CMB finale assets failed',e)}
 }
 function composite(bytes){
  const data=new Uint16Array(bytes),n=512,faces=Array.from({length:6},(_,f)=>new T.DataTexture(data.subarray(f*n*n,(f+1)*n*n),n,n,T.RedFormat,T.HalfFloatType))
  const sky=new T.CubeTexture(faces,undefined,T.ClampToEdgeWrapping,T.ClampToEdgeWrapping,T.LinearFilter,T.LinearMipmapLinearFilter,T.RedFormat,T.HalfFloatType)
  sky.flipY=false;sky.generateMipmaps=true;sky.needsUpdate=true
  // Temperature scale of the published all-sky maps: blue cold, pale mean, orange to red hot. Equal steps of dT.
  const ramp=[[.02,.07,.36],[.04,.27,.68],[.30,.62,.88],[.80,.89,.90],[.97,.83,.58],[.93,.48,.17],[.55,.08,.05]].map(c=>new V(...lin(c)))
  // Repeating random lattice for the fog. The seed is fixed, so every display has the same one.
  let seed=20261218;const lattice=new Uint8Array(64**3).map(()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return (t^t>>>14)>>>24})
  const fogMap=new T.Data3DTexture(lattice,64,64,64);Object.assign(fogMap,{format:T.RedFormat,unpackAlignment:1,minFilter:T.LinearFilter,magFilter:T.LinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,wrapR:T.RepeatWrapping,needsUpdate:true})
  const m=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,toneMapped:false,
   blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
   uniforms:{web:{value:null},spark:{value:null},sky:{value:sky},ramp:{value:ramp},toGal:{value:new T.Matrix3().set(...GAL_X.toArray(),...GAL_Y.toArray(),...GAL_NORTH.toArray())},
    proj:{value:new T.Matrix4()},rot:{value:new T.Matrix3()},eye:{value:new V()},webVis:{value:0},galaxies:{value:0},cmb:{value:0},horizon:{value:0},keep:{value:1},fog:{value:0},time:{value:0},fogMap:{value:fogMap},
    thin:{value:new V(...lin([.24,.18,.64]))},strand:{value:new V(...lin([.50,.42,.98]))},knot:{value:new V(...lin([.95,.94,1]))},distant:{value:new V(...lin([.12,.22,.55]))}},
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 v;uniform sampler2D web,spark;uniform samplerCube sky;uniform vec3 ramp[7],eye,thin,strand,knot,distant;
   uniform mat3 toGal,rot;uniform mat4 proj;uniform float webVis,galaxies,cmb,horizon,keep,fog,time;uniform highp sampler3D fogMap;
   float lump(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture(fogMap,(i+f+.5)/64.).r;}
   float billow(vec3 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*lump(p);p=p.yzx*2.03+vec3(7.3,1.9,4.7)+time*.012;a*=.5;}return s;}
   float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}
   void main(){
    vec3 x=vec3(0.);
    if(galaxies>0.){
     // Projected density relative to the mean column: faint strands violet, dense ones lighter, knots white.
     vec3 w=texture2D(web,v).rgb;float col=w.r,old=w.g/max(col,1e-6),hot=w.b/max(col,1e-6),k=pow(max(col-.10,0.),1.35);
     vec3 hue=mix(mix(thin,strand,smoothstep(.1,1.6,k)),knot,clamp(hot*smoothstep(.5,5.,k),0.,1.));
     hue=mix(hue,distant,.75*smoothstep(.45,1.,old)*(1.-.6*hot));
     x=1.-exp(-(hue*(pow(k,1.25)/(1.+.10*k))*.17*webVis+texture2D(spark,v).rgb));
    }
    float cover=0.,far=0.;vec3 fogAt=vec3(0.),fogDir=vec3(0.);
    if(cmb>0.){
     // The microwave sky is a sphere about Earth. Each ray meets its far side, from inside and from outside alike.
     vec2 n=v*2.-1.;vec3 d=normalize(rot*vec3((n.x+proj[2][0])/proj[0][0],(n.y+proj[2][1])/proj[1][1],-1.));
     float along=dot(eye,d),b2=max(dot(eye,eye)-along*along,0.),b=sqrt(b2);
     const float R=${LAST_SCATTERING.toFixed(2)},H=${HORIZON.toFixed(2)};
     float root=sqrt(max(R*R-b2,0.)),e=max(fwidth(b),1e-4),on=root-along>0.?1.-smoothstep(R-1.5*e,R+.5*e,b):0.;
     vec3 at=(eye+(root-along)*d)/R;
     float dT=texture(sky,toGal*at).r; // 100 uK
     // One even glow: the whole sky comes up together, already in its measured pattern.
     float g=clamp(.5+dT/3.*.5*(.55+.45*smoothstep(0.,.5,cmb)),0.,1.)*6.;int i=int(min(floor(g),5.));
     vec3 c=mix(ramp[i],ramp[i+1],g-float(i));
     float outside=smoothstep(R,R*1.6,length(eye)),rim=root/R;
     c*=mix(.86,.22+.70*rim,outside); // the bowl darkens toward its rim, so it reads as a volume
     x=mix(x,c,cmb*on);cover=cmb*on;
     far=(1.-on)*smoothstep(H*1.002,H*1.15,b)*(.30+.70*exp(-max(b/H-1.,0.)*.6));fogAt=eye-along*d;fogDir=d;
     if(horizon>0.){
      // The thin shell between last scattering and the horizon, brightest where the line of sight runs along it.
      float shell=(sqrt(max(H*H-b2,0.))-root)/sqrt(H*H-R*R);
      x+=vec3(.42,.62,1.)*pow(shell,2.4)*mix(1.,.28,on)*horizon*(root-along>0.||b>R?1.:0.);
     }
    }
    if(fog>0.&&far>0.){
     // Fog outside the horizon only: no ray that meets the globe or its rim passes through this branch.
     float thick=0.,lit=0.;
     for(int i=0;i<3;i++){
      vec3 p=fogAt+fogDir*(float(i)-1.)*9.;p/=9.;
      p+=1.5*(vec3(lump(p*.6+time*.035),lump(p.zxy*.6+9.-time*.03),lump(p.yzx*.6+21.+time*.025))-.5);
      float a=smoothstep(.36,.78,billow(p+vec3(.028,.011,-.017)*time))*(1.-thick);
      thick+=a*.62;lit+=a*(1.-.28*float(i));
     }
     x+=mix(vec3(.022,.038,.090),vec3(.115,.160,.260),clamp(lit,0.,1.))*lit*far*fog;
    }
    float stay=keep*(1.-cover);
    x=srgb(min(x,1.))+(hash(gl_FragCoord.xy+4096.)-.5)/255.*step(1e-5,cmb+galaxies);
    gl_FragColor=vec4(x,1.-stay);
   }`})
  const p=new T.Mesh(new T.PlaneGeometry(2,2),m);p.frustumCulled=false;return p
 }

 /** Buffers for galaxies (full size) and for the web at 1, 1/2, 1/4 or 1/8 size, each made when first needed. */
 function buffer(w,h,scale,name){
  if(targets?.w!==w||targets.h!==h){if(targets)for(const k in targets.list)targets.list[k].dispose();targets={w,h,list:{}}}
  // The viewport, not the target, is padded: a splat centred on the neighbouring display still draws here.
  return targets.list[name]??=(()=>{const W=Math.round(w*scale),H=Math.round(h*scale),p=PAD*scale,t=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,depthBuffer:false});t.viewport.set(-p,-p,W+2*p,H+2*p);return t})()
 }
 function start(voyage,view,app){
  const anchor=voyage.anchor?.position;if(!anchor)return
  const at=voyage.position.clone().sub(anchor),home=app.universe.star.position.clone().sub(anchor),span=home.length()/MPC
  // The outside view ends with the horizon at 78% of the primary display's height.
  const view0=app.panorama,total=view0?.totalPanoramaHeight??1,own=view0?.viewportHeight??1,f=total/2/Math.tan(view.fov*Math.PI/360)
  const end=span+1e3*HORIZON/Math.sin(Math.atan(.78*own/2/f)),lead=Math.log10(at.length()/MPC),L=Math.log10
  const dir=at.clone().normalize(),up=new V(0,1,0).applyQuaternion(voyage.quaternion)
  // Pass 20 Mpc beside Earth rather than through the Solar System, which would load it unseen. On this sky that is nothing.
  const aim=home.clone().addScaledVector(up.clone().cross(home).normalize(),20*MPC).normalize()
  path={anchor:anchor.clone(),dir,aim,q0:voyage.quaternion.clone(),span,end,
   q1:new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(dir,new V(),up)), // looking straight at the quasar
   turn:new T.Quaternion().setFromUnitVectors(dir,aim),
   pitch:view0?Math.atan((view0.viewportOffsetY+own/2-total/2)/f):0, // the axis to the centre of the primary display
   log:pchip([[0,lead],[.10,L(.2)],[.20,.95],[.29,1.85],[.40,2.18],[.54,2.60],[.64,3.08],[.74,3.62],[.82,L(span)],[.87,L(span+1600)],[.97,L(end)-.02],[1,L(end)]])}
 }
 function cards(){
  const x=u(),i=CARDS.findIndex(c=>x>=c[0]&&x<c[1])
  if(i>=0&&i!==shown){shown=i;card.replaceChildren(...CARDS[i].slice(2).map((t,k)=>{const e=document.createElement('div');e.textContent=t;if(!k)e.style.cssText='font-size:1.35em;font-weight:600';return e}))}
  card.style.opacity=i<0?0:Math.min(1,(x-CARDS[i][0])/.025,(CARDS[i][1]-x)/.025)
  for(const id of ['reach-countdown','reach-odometer']){const e=document.getElementById(id);if(e)e.style.opacity=clock>0?1-S(0,.05,x):''}
 }
 const api={
  get seconds(){return clock},
  get cardOpacity(){return 1-S(0,.05,u())},
  get centred(){return clock>0},
  /** The microwave sky hides everything: the application's own image need not be drawn. */
  get covers(){return quad&&!error&&clock>0&&u()>=.8},
  /** After the voyage has placed the camera. The primary owns the clock; followers take it, and the pose, from its frames. */
  move(dt,shared,app){
   if(shared){clock=shared.finale??0;return}
   if(!app.reach)return
   if(!path){
    settle=app.reach.terminalObservation&&app.reach.encounterProgress>=1?settle+dt:0
    if((settle<REST&&held===null)||!ready||!app.reach.terminalObservation)return
    start(app.camera,app.engine.camera,app);if(!path)return
   }
   clock=held??clock+dt;const x=u(),s=S(0,.34,x)
   const c=app.camera,turn=new T.Quaternion().slerp(path.turn,s)
   q.copy(path.q0).slerp(path.q1,s).premultiply(turn)
   c.position.copy(path.dir).applyQuaternion(turn).multiplyScalar(10**path.log(x)*MPC)
   // At the end the view keeps turning slowly about Earth (0.1 degree a second), so nothing ever stands still.
   const rest=Math.max(0,clock-seconds),angle=.1*Math.PI/180*(rest<40?rest*rest/80:rest-20)
   c.position.add(path.anchor)
   if(angle){const r=new T.Quaternion().setFromAxisAngle(new V(0,1,0).applyQuaternion(q),angle),o=app.universe.star.position;c.position.sub(o).applyQuaternion(r).add(o);q.premultiply(r)}
   c.quaternion.copy(q).multiply(new T.Quaternion().setFromAxisAngle(new V(1,0,0),path.pitch*s))
  },
  /** After the application's own image is on the canvas. */
  draw(app){
   const r=app.engine.renderer;gl=r;frames++
   if(!loading&&frames>90)load()
   if(primary)cards()
   if(!quad||error)return
   const warm=!ready
   if(!warm&&clock<=0)return
   const x=warm?.5:u(),e=app.engine.camera,m=quad.material.uniforms,size2=r.getDrawingBufferSize(new T.Vector2()),k=size2.y/app.engine.height
   const full=e.view?.enabled?e.view:{fullWidth:app.engine.width,fullHeight:app.engine.height,offsetX:0,offsetY:0}
   camera.fov=e.fov;camera.near=1;camera.far=1e9;camera.aspect=full.fullWidth/full.fullHeight
   camera.setViewOffset(full.fullWidth*k,full.fullHeight*k,full.offsetX*k-PAD,full.offsetY*k-PAD,size2.x+2*PAD,size2.y+2*PAD)
   camera.quaternion.copy(app.camera.quaternion);camera.updateMatrixWorld()
   const anchor=app.camera.anchor?.position;if(!anchor&&!warm)return
   if(warm)eye.set(0,0,300).applyQuaternion(camera.quaternion);else eye.copy(app.camera.position).sub(anchor).divideScalar(MPC)
   const D=eye.length(),P=full.fullHeight*k/720,F=full.fullHeight*k/2/Math.tan(e.fov*Math.PI/360)
   const l=Math.log10(D),near=S(-.2,1.15,l)*(1-S(.62,.75,x)),vis=S(1.6,2.2,l)*(1-S(.62,.75,x)),cmb=warm?1:S(.59,.79,x)
   const saved=[r.getRenderTarget(),r.autoClear,r.getClearAlpha(),r.getClearColor(new T.Color())]
   // The nearer the web, the larger its finest detail in pixels, and the smaller the buffer that holds it without loss.
   // Splats are never narrower than .62 P, so a large panorama does not need the full-size buffer, which is what costs most.
   const detail=Math.max(web.detail(D,F),.62*P),scale=detail>12?.125:detail>6?.25:detail>1.8?.5:1
   if(warm)for(const k of [.125,.25,.5,1]){r.setRenderTarget(buffer(size2.x,size2.y,k,'web'+k));r.clear()} // allocate now, not mid-flight
   const webTarget=buffer(size2.x,size2.y,scale,'web'+scale),sparkTarget=buffer(size2.x,size2.y,1,'spark')
   drawn=[web.update(0,eye,camera,F*scale,P*scale,vis>0,2*PAD*scale),web.update(1,eye,camera,F,P,near>0&&l<3.1,2*PAD),scale]
   if(near>0){web.spark.uniforms.gain.value=.42*near*(1-S(2.3,3.1,l))
    r.autoClear=false;r.setClearColor(0,0)
    for(const [to,scene] of [[webTarget,webScene],[sparkTarget,sparkScene]]){r.setRenderTarget(to);r.clear();r.render(scene,camera)}}
   m.web.value=webTarget.texture;m.spark.value=sparkTarget.texture
   m.webVis.value=vis;m.galaxies.value=near>0?1:0;m.cmb.value=cmb;m.horizon.value=.95*S(.925,.985,x);m.fog.value=S(.885,.955,x);m.time.value=clock
   m.keep.value=warm?1:api.covers?0:(1-.55*S(.15,.35,x)) // the survey's own distant galaxies stay behind the web, dimmer
   m.proj.value.copy(e.projectionMatrix);m.rot.value.setFromMatrix4(camera.matrixWorld)
   m.eye.value.copy(app.camera.position).sub(app.universe.star.position).divideScalar(MPC*1e3)
   r.autoClear=false;r.setRenderTarget(warm?buffer(size2.x,size2.y,.0625,'warm'):null);r.render(screen,flat)
   r.setRenderTarget(saved[0]);r.autoClear=saved[1];r.setClearColor(saved[3],saved[2])
   if(warm)ready=true
  },
 }
 Object.defineProperty(window,'__reachFinale',{value:{
  status:()=>({ready,error,clock,u:u(),frames,drawn,path:path&&{span:path.span,end:path.end,pitch:path.pitch},
   lost:gl?.getContext().isContextLost()??false,memory:gl&&{...gl.info.memory},programs:gl?.info.programs.filter(p=>p.diagnostics).map(p=>p.diagnostics.fragmentShader.log||p.diagnostics.programLog)}),
  /** Validation only (primary): hold the clock at t seconds, or null to resume. */
  hold(t){held=t;return true},
 }})
 return api
}
