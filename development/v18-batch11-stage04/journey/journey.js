import * as T from 'three'
import {GalaxyIndex} from '../../../../Universe/src/galaxy/galaxies'
import {FarUniverse} from '../../../../Universe/src/galaxy/FarUniverse'
import {POPULATION_COLOR} from '../../../../Universe/src/galaxy/GalaxyModel'
import {Rng} from '../../../../Universe/src/gen/SystemGenerator'
import {REACH_CONSOLIDATED_CATALOGUE} from '../../../../Universe/src/reach/ReachExtendedCatalogue'
import order from '../../../../Universe/src/reach/ReachAudit02Order.json'
import {V18_PLACEMENTS} from '../../../../Universe/src/reach/ReachV18Registry'
import {GAL_X,GAL_Y,GAL_NORTH} from '../../../../Universe/src/galaxy/frames'
import {state,TURN,LAST,LAST_SCATTERING_GPC,FIRST_GALAXIES_GPC} from './timeline.js'

// The production roster is read, never changed: the journey is a finale presentation, not a destination.
const route=V18_PLACEMENTS.reduce((ids,p)=>{
 const i=ids.indexOf(p.before)
 if(ids[i+1]!==p.after)throw Error('neighbours')
 return [...ids.slice(0,i+1),...p.ids,...ids.slice(i+1)]
},order)
if(route.length!==259||route.at(-1)!=='l-v14-herculesa'||!REACH_CONSOLIDATED_CATALOGUE)throw Error('frozen roster')

const V=T.Vector3,MPC=1e6,S=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
// The Reach host page supplies canvas#scene; the headless fixture page has none and reads its pixels back.
const hosted=document.getElementById('scene')
const renderer=new T.WebGLRenderer(hosted?{canvas:hosted,antialias:false,alpha:false,powerPreference:'high-performance'}:{preserveDrawingBuffer:true,antialias:false})
const gl=renderer.getContext(),limit=Math.min(512,gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1])
const scene=new T.Scene(),screen=new T.Scene(),camera=new T.PerspectiveCamera(50,16/9,1e-7,1e13)
// The reviewed 16:9 view at reduced size. Its mean web column normalises every slice alike, so a wide
// panorama keeps the contrast the 16:9 view was tuned for.
const overview=new T.PerspectiveCamera(50,16/9,1e-7,1e13),OVERVIEW_W=640
// Pixel sizes and fluxes were tuned at 720 lines. P = lines of the whole view / 720 keeps the same angular
// size and surface brightness at any resolution.
const LINES=720
let W,H,P=1,pad=0,total=0,target,webTarget,meanTarget,tone,sky,skyPass,layers=[],clouds=[],pixels,index
const webScene=new T.Scene()

/* ---------------------------------------------------------------- points */
// One material family. Positions are Sol-centred parsecs; the camera is subtracted in float32
// from a Sol-centred eye, so precision follows the camera's own scale.
const VERT=`
attribute float flux;attribute vec3 tint;attribute vec3 axisA,axisB,axisC;attribute float gid;
uniform vec3 eye;uniform float px2,post,F,gain,gamma,sigma0,maxPx,front,peakMax,nearR,redden,cut,blurPx,capPx;
uniform vec4 cloudId,cloudW;uniform vec2 band;
varying vec3 vCol;varying vec3 vInv;varying float vSize;
void main(){
 vec3 rel=position-eye;
 vec3 c=(modelViewMatrix*vec4(rel,1.)).xyz;
 float z=-c.z,r=length(rel),dSol=length(position);
 gl_Position=vec4(2.,2.,2.,1.);
 if(z<=0.)return;
 float w=gain*(1.-smoothstep(front*.5,front,dSol));
 w*=smoothstep(band.x,band.y,dSol);                  // radial hand-over between tiers
 w*=1.-smoothstep(cut*.92,cut,dSol);
 #ifdef SPRITE
  for(int k=0;k<4;k++)if(abs(gid-cloudId[k])<.5)w*=1.-cloudW[k];
 #endif
 // Pixel footprint of each body axis: derivative of the perspective projection at the centre.
 vec3 a=(modelViewMatrix*vec4(axisA,0.)).xyz,b=(modelViewMatrix*vec4(axisB,0.)).xyz,e=(modelViewMatrix*vec4(axisC,0.)).xyz;
 vec2 pa=F*(a.xy/z+c.xy*a.z/(z*z)),pb=F*(b.xy/z+c.xy*b.z/(z*z)),pe=F*(e.xy/z+c.xy*e.z/(z*z));
 float s0=sigma0;
 // Angular cap: near web filaments pass as threads; nearby galactic star light resolves into points.
 mat2 Sa=outerProduct(pa,pa)+outerProduct(pb,pb)+outerProduct(pe,pe);
 float ta=Sa[0][0]+Sa[1][1],da=Sa[0][0]*Sa[1][1]-Sa[0][1]*Sa[1][0],la=sqrt(max(.5*ta+sqrt(max(.25*ta*ta-da,0.)),1e-9));
 float shrink=min(1.,capPx/la);pa*=shrink;pb*=shrink;pe*=shrink;
 #ifdef SURFACE
  // Diffuse medium: constant surface brightness, so the column through the web sets the glow.
  float peak=w;
  peak*=smoothstep(nearR*3.,nearR*9.,r);
  peak/=1.+pow(r/(2.2*length(eye)+1.),1.5); // aerial perspective: structure beyond the camera's scale recedes
 #else
  float phi=flux/(r*r)*w;
  #ifdef STAR
   phi=pow(phi,gamma)*post;s0*=1.+.42*log2(1.+phi); // fades act after the exposure curve
  #endif
  float peak=phi*px2;
  peak*=smoothstep(nearR*2.,nearR*6.,r);
 #endif
 mat2 Sg=mat2(s0*s0,0.,0.,s0*s0)+outerProduct(pa,pa)+outerProduct(pb,pb)+outerProduct(pe,pe);
 float det=max(Sg[0][0]*Sg[1][1]-Sg[0][1]*Sg[1][0],1e-6);
 #ifndef SURFACE
  peak/=6.2831853*sqrt(det);
 #endif
 peak=peak/(1.+peak/peakMax);
 float tr=Sg[0][0]+Sg[1][1],lmax=.5*tr+sqrt(max(.25*tr*tr-det,0.));
 // Resolved star light only where it stays grainy; nearby stars belong to the catalogue layer.
 peak*=1.-smoothstep(blurPx*.35,blurPx,sqrt(lmax));
 float size=2.*2.7*sqrt(lmax)+1.;
 if(peak<1e-5)return;
 if(size>maxPx){peak*=1.-smoothstep(.75,1.,size/maxPx/1.35);size=maxPx;if(peak<1e-5)return;}
 #ifdef STAR
  size=min(size*2.2,maxPx); // room for a faint halo around bright stars
 #endif
 vInv=vec3(Sg[1][1],-Sg[0][1],Sg[0][0])/det;
 vSize=size;
 vCol=tint*peak*mix(vec3(1.),vec3(1.,.62,.42),redden*smoothstep(1e9,9e9,dSol));
 gl_Position=projectionMatrix*vec4(c,1.);gl_Position.z=0.; // no depth: additive light only
 gl_PointSize=size;
}`
const FRAG=`varying vec3 vCol;varying vec3 vInv;varying float vSize;
void main(){
 vec2 d=(gl_PointCoord-.5)*vSize;d.y=-d.y;
 float q=vInv.x*d.x*d.x+2.*vInv.y*d.x*d.y+vInv.z*d.y*d.y;
 #ifdef STAR
  if(q>35.)discard;
  float a=exp(-.5*q)+.045*exp(-.5*q/4.84);
 #else
 if(q>7.3)discard;
 #endif
 #ifdef SPRITE
  float a=.8*exp(-.5*q)+.9*exp(-4.*q); // disc plus a compact bulge
 #elif !defined(STAR)
  float a=exp(-.5*q);
 #endif
 gl_FragColor=vec4(vCol*a,1.);
}`
function layer(name,n,fill,kind,u={}){
 const g=new T.BufferGeometry(),pos=new Float32Array(n*3),flux=new Float32Array(n),tint=new Float32Array(n*3)
 const A=new Float32Array(n*3),B=new Float32Array(n*3),C=new Float32Array(n*3),gid=new Float32Array(n).fill(-1)
 fill({pos,flux,tint,A,B,C,gid})
 for(const [k,a,s] of [['position',pos,3],['flux',flux,1],['tint',tint,3],['axisA',A,3],['axisB',B,3],['axisC',C,3],['gid',gid,1]])g.setAttribute(k,new T.BufferAttribute(a,s))
 const uniforms={px2:{value:1},post:{value:1},eye:{value:new V()},F:{value:1},gain:{value:1},gamma:{value:1},sigma0:{value:.62},maxPx:{value:limit},front:{value:1e12},
  peakMax:{value:2},nearR:{value:0},blurPx:{value:1e9},capPx:{value:1e9},redden:{value:0},cut:{value:1e12},band:{value:new T.Vector2(-2,-1)},
  cloudId:{value:new T.Vector4(-9,-9,-9,-9)},cloudW:{value:new T.Vector4()}}
 for(const k in u)uniforms[k].value=u[k]
 const m=new T.ShaderMaterial({vertexShader:VERT,fragmentShader:FRAG,uniforms,defines:{[kind]:1},
  transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending})
 const p=new T.Points(g,m);p.frustumCulled=false;p.name=name;p.userData={sigma0:uniforms.sigma0.value,capPx:uniforms.capPx.value,maxPx:uniforms.maxPx.value,blurPx:uniforms.blurPx.value};(kind==='SURFACE'?webScene:scene).add(p);layers.push(p)
 return p
}
const BV=[[-.3,.62,.71,1],[0,.80,.85,1],[.3,.95,.95,1],[.6,1,.95,.86],[.9,1,.87,.70],[1.2,1,.79,.56],[1.7,1,.68,.42]]
function bvColour(bv,out,o){
 let i=0;while(i<BV.length-2&&bv>BV[i+1][0])i++
 const t=Math.min(1,Math.max(0,(bv-BV[i][0])/(BV[i+1][0]-BV[i][0])))
 for(let k=1;k<4;k++)out[o+k-1]=BV[i][k]+(BV[i+1][k]-BV[i][k])*t
}

/* ---------------------------------------------------------------- data */
async function stars(){
 const buf=await (await fetch('/data/stars.bin')).arrayBuffer(),dv=new DataView(buf),n=dv.getUint32(8,true)
 if(String.fromCharCode(...new Uint8Array(buf,0,4))!=='YEST')throw Error('stars.bin')
 return layer('stars',n,({pos,flux,tint})=>{
  for(let i=0;i<n;i++){
   const o=12+i*24,x=dv.getFloat32(o,true),y=dv.getFloat32(o+4,true),z=dv.getFloat32(o+8,true)
   const d=Math.hypot(x,y,z),mag=dv.getInt16(o+12,true)/100,ci=dv.getInt16(o+14,true)
   const M=i===0?4.83:mag-5*Math.log10(Math.max(d,1e-6)/10)
   pos.set([x,y,z],i*3);flux[i]=10**(-.4*(M-4.83));bvColour(ci===-32768?.65:ci/1000,tint,i*3)
  }
 },'STAR',{gamma:.5,peakMax:8})
}
/** Resolved star light of the nearest large galaxies, sampled from the production analytic models. */
function cloud(gi,n){
 const model=index.model(gi),rng=new Rng(model.p.seed^0x51c0),v=new V(),blob=model.radius/420
 const per=model.luminosity/n
 const p=layer('cloud-'+gi,n,({pos,flux,tint,A,B,C})=>{
  for(let i=0;i<n;i++){
   const pop=model.sample(rng,v);model.toScene(v,v)
   pos.set([v.x,v.y,v.z],i*3);flux[i]=per*rng.range(.6,1.4)*(pop==='hii'?1.4:1)
   const c=POPULATION_COLOR[pop];tint.set(c,i*3)
   A[i*3]=blob;B[i*3+1]=blob;C[i*3+2]=blob
  }
 },'CLOUD',{nearR:blob,peakMax:1.2,blurPx:9})
 clouds.push({gi,p,R:model.radius,centre:model.center.clone()})
}
function galaxies(){
 const n=index.count-1,tmp=new V(),nrm=new V(),maj=new V()
 return layer('galaxies',n,({pos,flux,tint,A,B,C,gid})=>{
  for(let k=0;k<n;k++){
   const i=k+1,t=index.type[i],R=index.radius[i]*.45,q=index.axisRatio[i]
   pos.set(index.position(i,tmp).toArray(),k*3);flux[k]=10**(-.4*(index.absMag[i]-4.83));gid[k]=i
   nrm.fromArray(index.normal,i*3);maj.fromArray(index.major,i*3)
   const b=nrm.clone().cross(maj),elliptical=t<=1
   maj.toArray(A,k*3);A[k*3]*=R;A[k*3+1]*=R;A[k*3+2]*=R
   const qb=elliptical?Math.max(q,.6):1,qc=elliptical?q:.12
   B.set([b.x*R*qb,b.y*R*qb,b.z*R*qb],k*3);C.set([nrm.x*R*qc,nrm.y*R*qc,nrm.z*R*qc],k*3)
   tint.set(t===0?[1,.86,.68]:t===1?[1,.9,.76]:t===4?[.78,.86,1]:[.92,.93,1],k*3)
  }
 },'SPRITE',{peakMax:1.6})
}
/** Principal axis of each point's neighbourhood (grid search, power iteration). Elongates web
 *  splats along filaments; isolated or isotropic neighbourhoods stay round. Deterministic. */
function filaments(pos,n,reach){
 const cell=reach,grid=new Map(),key=(x,y,z)=>x*73856093^y*19349663^z*83492791,out=new Float32Array(n*4)
 for(let i=0;i<n;i++){const k=key(Math.floor(pos[i*3]/cell),Math.floor(pos[i*3+1]/cell),Math.floor(pos[i*3+2]/cell));let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(i)}
 const c=new Float64Array(9)
 for(let i=0;i<n;i++){
  const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],cx=Math.floor(x/cell),cy=Math.floor(y/cell),cz=Math.floor(z/cell)
  c.fill(0);let m=0
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let d=-1;d<=1;d++){
   const list=grid.get(key(cx+a,cy+b,cz+d));if(!list)continue
   for(const j of list){const dx=pos[j*3]-x,dy=pos[j*3+1]-y,dz=pos[j*3+2]-z,r2=dx*dx+dy*dy+dz*dz
    if(j===i||r2>reach*reach)continue
    c[0]+=dx*dx;c[1]+=dx*dy;c[2]+=dx*dz;c[4]+=dy*dy;c[5]+=dy*dz;c[8]+=dz*dz;m++}
  }
  let vx=1,vy=.5,vz=.25,l=0
  for(let it=0;it<12;it++){const ax=c[0]*vx+c[1]*vy+c[2]*vz,ay=c[1]*vx+c[4]*vy+c[5]*vz,az=c[2]*vx+c[5]*vy+c[8]*vz;l=Math.hypot(ax,ay,az)||1;vx=ax/l;vy=ay/l;vz=az/l}
  const tr=c[0]+c[4]+c[8],e=m>=3&&tr>0?Math.min(1,Math.max(0,(3*l/tr-1)/2)):0 // 0 isotropic .. 1 a line
  out.set([vx,vy,vz,e],i*4)
 }
 return out
}
/** Aggregated far-universe points: small luminous groups, and the same points as a diffuse web. */
function far(src,name,kind,R,u,colour,reach=0){
 const n=src.count,f=reach?filaments(src.positions,n,reach):null
 return layer(name,n,({pos,flux,tint,A,B,C})=>{
  for(let i=0;i<n;i++){
   pos[i*3]=src.positions[i*3];pos[i*3+1]=src.positions[i*3+1];pos[i*3+2]=src.positions[i*3+2]
   flux[i]=10**(-.4*(src.absMag[i]-4.83))
   const r=R||Math.min(src.radius[i]*.45,.5*MPC) // aggregated groups render as compact points
   if(f)orient(f,i,r,A,B,C);else{A[i*3]=r;B[i*3+1]=r;C[i*3+2]=r}
   tint.set(colour,i*3)
  }
 },kind,u)
}
// Along the filament the splat stretches up to 3x; across it narrows, so total column is kept.
function orient(f,i,r,A,B,C){
 const v=new V(f[i*4],f[i*4+1],f[i*4+2]),e=f[i*4+3],long=r*(1+2*e),thin=r*(1-.45*e)
 const p=Math.abs(v.x)<.9?new V(1,0,0):new V(0,1,0),b=p.cross(v).normalize(),c=v.clone().cross(b)
 A.set(v.multiplyScalar(long).toArray(),i*3);B.set(b.multiplyScalar(thin).toArray(),i*3);C.set(c.multiplyScalar(thin).toArray(),i*3)
}
function localWeb(){
 // Production procedural galaxies beyond the catalogue: the local cosmic web out to 250 Mpc.
 const first=index.catalogCount,n=index.count-first,f=filaments(index.positions.subarray(first*3),n,5*MPC)
 return layer('web-local',n,({pos,flux,tint,A,B,C})=>{
  for(let k=0;k<n;k++){const i=first+k;pos.set(index.positions.subarray(i*3,i*3+3),k*3);flux[k]=1
   orient(f,k,1.2*MPC,A,B,C);tint.set(NEAR,k*3)}
 },'SURFACE',{nearR:1.2*MPC,maxPx:160,capPx:8})
}
// Web buffer channels: red = all matter column, green = the part beyond 2.6 Gpc (large lookback).
const NEAR=[1,0,0],DEEP=[1,1,0]

/* ---------------------------------------------------------------- sky */
function cube(bytes,n){
 const data=new Uint16Array(bytes),faces=[]
 for(let f=0;f<6;f++)faces.push(new T.DataTexture(data.subarray(f*n*n,(f+1)*n*n),n,n,T.RedFormat,T.HalfFloatType))
 const c=new T.CubeTexture(faces,undefined,T.ClampToEdgeWrapping,T.ClampToEdgeWrapping,T.LinearFilter,T.LinearFilter,T.RedFormat,T.HalfFloatType)
 c.flipY=false;c.generateMipmaps=false;c.needsUpdate=true;return c
}
// sRGB palette targets, converted to pre-tone linear values so the displayed colour is exact at full glow.
const pre=c=>c.map(v=>{const l=v<=.04045?v/12.92:((v+.055)/1.055)**2.4;return -Math.log(1-Math.min(l,.995))})
const PALETTE={cold:pre([.50,.05,.30]),mid:pre([.95,.46,.10]),hot:pre([1,.86,.56])}
function microwaveSky(full,coarse){
 const toGal=new T.Matrix3().set(...GAL_X.toArray(),...GAL_Y.toArray(),...GAL_NORTH.toArray())
 const m=new T.ShaderMaterial({uniforms:{full:{value:full},coarse:{value:coarse},toGal:{value:toGal},
  proj:{value:new T.Matrix4()},rot:{value:new T.Matrix3()},eye:{value:new V()},glow:{value:0},focus:{value:0},
  cold:{value:new V(...PALETTE.cold)},mid:{value:new V(...PALETTE.mid)},hot:{value:new V(...PALETTE.hot)},size:{value:new T.Vector2()},pad:{value:0}},
  depthTest:false,depthWrite:false,
  vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform samplerCube full,coarse;uniform mat3 toGal,rot;uniform mat4 proj;uniform vec3 eye,cold,mid,hot;
  uniform float glow,focus,pad;uniform vec2 size;
  void main(){
   // View ray from the projection terms directly (an inverse at extreme near/far loses precision).
   vec2 ndc=(gl_FragCoord.xy+pad)/size*2.-1.;
   vec3 d=normalize(rot*vec3((ndc.x+proj[2][0])/proj[0][0],(ndc.y+proj[2][1])/proj[1][1],-1.));
   // Ray from the eye to the Sol-centred last-scattering sphere (Gpc): true parallax, no drawn edge.
   float b=dot(eye,d),t=-b+sqrt(b*b-dot(eye,eye)+${(LAST_SCATTERING_GPC**2).toFixed(4)});
   vec3 g=toGal*normalize(eye+t*d);
   float dT=mix(texture(coarse,g).r*1.35,texture(full,g).r,focus); // 100 uK units
   float x=dT/2.1;x=x/sqrt(1.+x*x);
   vec3 c=x<0.?mix(mid,cold,pow(-x,.85)):mix(mid,hot,pow(x,1.05));
   // Kindling, not a cross-fade: the hottest regions of the measured sky light first and the
   // glow spreads down the temperature scale, so partial states are black and gold, never murky.
   float lo=texture(coarse,g).r;
   float order=.5-.5*clamp((.1*lo+.9*dT)/1.6,-1.,1.);   // 0 hottest .. 1 coldest
   c*=smoothstep(order-.05,order+.35,glow*1.40-.05);
   gl_FragColor=vec4(c,1.);
  }`})
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),m);mesh.frustumCulled=false;mesh.renderOrder=-1
 return mesh
}

/* ---------------------------------------------------------------- frame */
// w,h: canvas pixels. slice (optional) places them in a larger view: {total,totalH,x,y,pad}, same pixels.
function size(w,h,slice){
 W=w;H=h;pad=slice?.pad||0;total=slice?.total||w
 const totalH=slice?.totalH||h;P=totalH/LINES
 renderer.setSize(W,H,!hosted);target?.dispose();webTarget?.dispose();meanTarget??=new T.WebGLRenderTarget(OVERVIEW_W,OVERVIEW_W*9/16,
  {type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 // Points are clipped by their centre. The viewport (not the target) is padded, so a splat centred on the
 // neighbouring display still draws here, at no extra pixel cost.
 const make=()=>{const t=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,depthBuffer:false});t.viewport.set(-pad,-pad,W+2*pad,H+2*pad);return t}
 target=make();webTarget=make() // scene light; web column density
 camera.aspect=total/totalH
 if(slice)camera.setViewOffset(total,totalH,(slice.x||0)-pad,(slice.y||0)-pad,W+2*pad,H+2*pad);else camera.clearViewOffset()
 camera.updateProjectionMatrix();pixels=hosted?null:new Uint8Array(W*H*4)
 if(tone){const u=tone.uniforms;u.field.value=target.texture;u.web.value=webTarget.texture}
}
async function setup(w=1280,h=720,slice){
 const t0=performance.now()
 size(w,h,slice)
 index=new GalaxyIndex(undefined,true,true);const universe=new FarUniverse(),[web,deep]=universe.tiers
 const tData=performance.now()-t0
 await stars()
 const find=re=>{for(let i=1;i<index.catalogCount;i++)if(re.test(index.rawName(i)))return i;throw Error(String(re))}
 cloud(0,1_200_000);cloud(find(/M31/),450_000);cloud(find(/M33/),140_000)
 galaxies();localWeb()
 // Same far points, two identities: compact luminous groups, and the violet web they trace.
 far(web,'groups-web','CLOUD',0,{nearR:3*MPC,redden:1,peakMax:1.2},[1,.9,.78])
 far(web,'web','SURFACE',12*MPC,{nearR:12*MPC,maxPx:220,capPx:8},NEAR,40*MPC)
 far(deep,'groups-deep','CLOUD',0,{nearR:30*MPC,redden:1,peakMax:1,cut:FIRST_GALAXIES_GPC*1e9},[1,.9,.78])
 far(deep,'web-deep','SURFACE',90*MPC,{nearR:90*MPC,maxPx:220,capPx:8,cut:FIRST_GALAXIES_GPC*1e9},DEEP)
 const t1=performance.now()
 const get=async f=>(await fetch((hosted?'/cmb-journey/':'/assets/')+f)).arrayBuffer()
 const [full,coarse]=await Promise.all([get('cmb-512.f16'),get('cmb-coarse-96.f16')])
 sky={full:cube(full,512),coarse:cube(coarse,96),bytes:full.byteLength+coarse.byteLength}
 skyPass=microwaveSky(sky.full,sky.coarse);scene.add(skyPass)
 tone=new T.ShaderMaterial({uniforms:{field:{value:target.texture},web:{value:webTarget.texture},mean:{value:meanTarget.texture},top:{value:Math.floor(Math.log2(OVERVIEW_W))},
  webVis:{value:0},webHue:{value:new V(...pre([.44,.38,.95]))},webHot:{value:new V(...pre([.86,.88,1]))},deepHue:{value:new V(...pre([.20,.24,.62]))}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 v;uniform sampler2D field,web,mean;uniform float top,webVis;uniform vec3 webHue,webHot,deepHue;
  float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  void main(){
   vec3 x=texture2D(field,v).rgb;
   vec2 wd=texture2D(web,v).rg;
   float w=wd.x,old=wd.y/max(w,1e-9);
   float m=max(textureLod(mean,vec2(.5),top).r,1e-6);
   // Filaments, not fog: column density relative to the frame mean, raised to steepen ridges over voids.
   float k=max(w/m-.5,0.);k=pow(k,1.5);k=k/(1.+.10*k); // voids stay black
   // Light from the young universe shifts to a dim indigo: lookback, not a new texture.
   // Dense knots run toward blue-white, filaments stay violet, so the web has its own light.
   x+=mix(mix(webHue,webHot,smoothstep(1.,6.,k)),deepHue,old)*.10*k*webVis;
   gl_FragColor=vec4(1.-exp(-x),1.);
   #include <colorspace_fragment>
   gl_FragColor.rgb+=(hash(gl_FragCoord.xy+4096.)-.5)/255.;
  }`})
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),tone))
 frame(TURN,{all:true});frame(0,{all:true}) // compile and upload every layer before the first visible pose
 const ext=gl.getExtension('WEBGL_debug_renderer_info')
 return {gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),dataMs:tData,skyMs:performance.now()-t1,readyMs:performance.now()-t0,
  roster:route.length,lastAnchor:route.at(-1),points:Object.fromEntries(layers.map(p=>[p.name,p.geometry.attributes.position.count])),
  bufferBytes:layers.reduce((n,p)=>n+Object.values(p.geometry.attributes).reduce((m,a)=>m+a.array.byteLength,0),0),
  skyBytes:sky.bytes,targetBytes:W*H*8,limit,
  programErrors:renderer.info.programs.filter(p=>p.diagnostics).map(p=>p.diagnostics)}
}
const eye=new V(),dir=new V()
// log10 exposure for galaxies and resolved star light against camera scale. Rises roughly as D^1.5
// beyond the Local Group, so distant galaxies remain visible without a white-out of near ones.
const EXPO=x=>{const k=[[5.2,0],[6,1.5],[6.7,2.6],[7.5,3.2],[8.5,4.0],[9.2,4.6]];if(x<=k[0][0])return 0
 for(let i=0;i<k.length-1;i++)if(x<=k[i+1][0]){const t=(x-k[i][0])/(k[i+1][0]-k[i][0]),u=t*t*(3-2*t);return k[i][1]+(k[i+1][1]-k[i][1])*(.5*t+.5*u)}
 return k.at(-1)[1]}
function frame(n,options={}){
 const s=state(n),D=s.D
 if(options.turn)s.az+=options.turn // observation drift about Galactic north (host.js)
 // The camera stays inside the observable universe: at most ~1.3 Gpc from Sol, always looking back at it.
 dir.copy(GAL_NORTH).multiplyScalar(Math.cos(s.el))
  .addScaledVector(GAL_X,-Math.sin(s.el)*Math.cos(s.az)).addScaledVector(GAL_Y,Math.sin(s.el)*Math.sin(s.az))
 eye.copy(dir).multiplyScalar(D)
 camera.position.set(0,0,0);camera.up.copy(GAL_NORTH);camera.lookAt(dir.clone().negate())
 overview.quaternion.copy(camera.quaternion);overview.updateMatrixWorld()
 if(options.pitch)camera.rotateX(options.pitch) // one shared pitch centres the composition on the primary display (host.js)
 camera.updateMatrixWorld()
 const F=camera.projectionMatrix.elements[5]*(H+2*pad)/2
 const logD=Math.log10(D),expo=10**EXPO(logD)
 // Exposure adapts to the brightest source: once the microwave sky is up, foreground light steps back.
 const veil=1-.72*s.cmb
 // Point-source exposure for the star catalogue: stars near the camera's own scale stay visible.
 const starExpo=Math.max(1,D)**1.2*22
 for(const p of layers){
  const u=p.material.uniforms,b=p.userData
  u.eye.value.copy(eye);u.F.value=F;u.front.value=s.front
  u.px2.value=P*P;u.sigma0.value=b.sigma0*P;u.capPx.value=b.capPx*P;u.blurPx.value=b.blurPx*P;u.maxPx.value=Math.min(limit,b.maxPx*P)
 }
 const L=Object.fromEntries(layers.map(p=>[p.name,p.material.uniforms]))
 L.stars.gain.value=starExpo;L.stars.post.value=1-S(1.7,2.75,logD) // before the catalogue's own extent can show
 // Galaxies and resolved star light share one exposure, so surface brightness is continuous.
 const K=2000*expo
 for(const c of clouds){
  // Resolved clouds stay on at every scale (their sprites are suppressed), so no swap is ever visible.
  // Inside the disc only the distant band remains; diffuse nearby light would read as a murky veil.
  // A distant cloud draws a prefix of its (randomly ordered) samples in proportion to its apparent
  // area, with flux scaled to match, so a galaxy a few pixels wide does not cost a million points.
  const r=eye.distanceTo(c.centre),px=c.R/Math.max(r,1)*F/P,N=c.p.geometry.attributes.position.count
  const draw=Math.min(N,Math.max(20000,Math.ceil(N*(px/400)**2)));c.p.geometry.setDrawRange(0,draw)
  L['cloud-'+c.gi].gain.value=K*(c.gi===0?S(1.75,2.7,logD):1)*N/draw;c.w=1
  // Once above the disc, nearby star light may stay soft without becoming a veil.
  L['cloud-'+c.gi].blurPx.value=1e9;L['cloud-'+c.gi].capPx.value=(1.1+1e3*S(3.9,4.5,logD))*P
 }
 L.galaxies.cloudId.value.set(...clouds.map(c=>c.gi),-9);L.galaxies.cloudW.value.set(...clouds.map(c=>c.w),0)
 // Local catalogue volume (250 Mpc) hands over to the production web tier as the camera passes ~400 Mpc.
 // Individual galaxies hand over to aggregated groups earlier than the fine local web hands over
 // to the coarse web tier. Gains equalise the mean column of the two web samplings (n*sigma^2).
 const local=S(7.9,8.35,logD),localWeb=S(8.4,8.9,logD)
 const open=(f,a,b)=>[a*(1-f)-2*f,b*(1-f)-1*f]
 L.galaxies.gain.value=K*(1-local)*veil;L.galaxies.cut.value=250*MPC
 L['web-local'].gain.value=.0021*(1-localWeb)*S(7.0,7.8,logD);L['web-local'].cut.value=250*MPC
 L['groups-web'].gain.value=K*.010*veil;L['groups-web'].band.value.set(...open(local,170*MPC,250*MPC));L['groups-web'].cut.value=2.6e9
 L.web.gain.value=.010;L.web.band.value.set(...open(localWeb,170*MPC,250*MPC));L.web.cut.value=2.6e9
 L['groups-deep'].gain.value=K*.0010*veil;L['groups-deep'].band.value.set(1.9e9,2.6e9)
 L['web-deep'].gain.value=.010;L['web-deep'].band.value.set(1.9e9,2.6e9)
 tone.uniforms.webVis.value=S(7.3,8.0,logD)*(1-.85*s.cmb)
 const u=skyPass.material.uniforms
 u.proj.value.copy(camera.projectionMatrix);u.rot.value.setFromMatrix4(camera.matrixWorld)
 u.eye.value.copy(eye).multiplyScalar(1e-9);u.glow.value=s.cmb;u.focus.value=s.focus;u.size.value.set(W+2*pad,H+2*pad);u.pad.value=pad
 skyPass.visible=s.cmb>0
 if(options.cmbOnly){for(const p of layers)p.visible=false}else for(const p of layers){
  // A layer whose gain is zero, or that starts beyond the visible depth, adds no light: skip its vertices.
  const u=p.material.uniforms;p.visible=!!options.all||u.gain.value!==0&&u.post.value!==0&&u.front.value>u.band.value.x
 }
 if(options.hide)for(const p of layers)if(options.hide.includes(p.name))p.visible=false
 if(options.cmbOnly)tone.uniforms.webVis.value=0
 renderer.setClearColor(0,1)
 const web=options.all||tone.uniforms.webVis.value>0
 const ratio=meanTarget.height/LINES,px=['F','sigma0','capPx','maxPx'],keep=layers.map(p=>px.map(k=>p.material.uniforms[k].value))
 for(const p of layers){const u=p.material.uniforms,b=p.userData;u.F.value=overview.projectionMatrix.elements[5]*meanTarget.height/2;for(const k of ['sigma0','capPx','maxPx'])u[k].value=b[k]*ratio}
 if(web){renderer.setRenderTarget(meanTarget);renderer.clear();renderer.render(webScene,overview)}
 layers.forEach((p,i)=>px.forEach((k,j)=>p.material.uniforms[k].value=keep[i][j]))
 if(web){renderer.setRenderTarget(webTarget);renderer.clear();renderer.render(webScene,camera)}
 renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,camera);renderer.setRenderTarget(null)
 renderer.render(screen,camera)
 return {n,state:s,eye:eye.toArray(),px:options.measure===false||!pixels?null:measure(),
  geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,
  image:options.capture&&renderer.domElement.toDataURL('image/png').split(',')[1]}
}
const linear=Array.from({length:256},(_,i)=>i<=10?i/3294.6:((i/255+.055)/1.055)**2.4)
function measure(){
 gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
 let y=0,lit=0,hot=0,hash=2166136261,black=0
 for(let k=0;k<pixels.length;k+=4){
  const r=pixels[k],g=pixels[k+1],b=pixels[k+2]
  hash=Math.imul(hash^(r|(g<<8)|(b<<16)),16777619)
  const Y=.2126*linear[r]+.7152*linear[g]+.0722*linear[b],v=.2126*r+.7152*g+.0722*b
  y+=Y;if(v>=36)lit++;if(v>=245)hot++;if(v<=2)black++
 }
 const N=W*H;return {Y:y/N,coverage:lit/N,hot:hot/N,black:black/N,hash:hash>>>0}
}
async function pace(){
 const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');if(!ext)return null
 const r=[]
 for(const n of [0,300,560,800,1000,1150,1400,1650,TURN]){
  const q=gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,q);frame(n,{measure:false});gl.endQuery(ext.TIME_ELAPSED_EXT);gl.flush()
  for(let k=0;k<400&&!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE);k++)await new Promise(ok=>setTimeout(ok,5))
  r.push({n,gpuMs:gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6,disjoint:gl.getParameter(ext.GPU_DISJOINT_EXT)})
 }
 return r
}
function dispose(){
 for(const p of layers){p.geometry.dispose();p.material.dispose()}
 sky.full.dispose();sky.coarse.dispose();skyPass.geometry.dispose();skyPass.material.dispose()
 target.dispose();webTarget.dispose();meanTarget.dispose();tone.dispose();screen.children[0].geometry.dispose()
 const m={...renderer.info.memory};renderer.dispose();return m
}
/** GPU time of one frame with each layer hidden in turn (development diagnostic). */
async function profile(n){
 const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2'),r={}
 for(const hide of ['',...layers.map(p=>p.name)]){
  let best=1e9
  for(let k=0;k<3;k++){const q=gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,q);frame(n,{measure:false,hide:[hide]});gl.endQuery(ext.TIME_ELAPSED_EXT);gl.flush()
   for(let i=0;i<400&&!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE);i++)await new Promise(ok=>setTimeout(ok,5))
   best=Math.min(best,gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6)}
  r[hide||'all']=+best.toFixed(1)
 }
 return r
}
/** Drop the CPU copies once the GPU has them (host only): about half of each display's private memory. */
function release(){for(const p of layers){if(!p.geometry.boundingSphere)p.geometry.computeBoundingSphere();for(const a of Object.values(p.geometry.attributes))a.array=new Float32Array(0)}index=null}
/** GPU milliseconds of one draw (validation). */
async function gpuTime(draw){
 const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');if(!ext)return null
 const q=gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,q);draw();gl.endQuery(ext.TIME_ELAPSED_EXT);gl.flush()
 for(let k=0;k<400&&!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE);k++)await new Promise(ok=>setTimeout(ok,5))
 const ms=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;gl.deleteQuery(q);return gl.getParameter(ext.GPU_DISJOINT_EXT)?null:ms
}
/** The unpadded slice the camera really applies, in view pixels. */
function applied(){
 const v=camera.view
 return v?.enabled?{fullWidth:v.fullWidth,fullHeight:v.fullHeight,offsetX:v.offsetX+pad,offsetY:v.offsetY+pad,width:v.width-2*pad,height:v.height-2*pad}:null
}
export const journey={setup,size,frame,dispose,release,applied,gpuTime,camera,renderer,TURN,state}
if(!hosted)window.fixture={setup,size,frame,pace,profile,dispose,TURN,LAST}
