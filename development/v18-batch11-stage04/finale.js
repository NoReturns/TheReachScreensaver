import * as T from 'three'
import {GAL_X,GAL_Y,GAL_NORTH} from '../../../Universe/src/galaxy/frames'
import {TREATMENTS,HORIZON_GPC,LAST_SCATTERING_GPC} from './timeline.js'

// Generalised perspective. wide=0 is the production rectilinear view, wide=1 stereographic.
// Forward and inverse forms register sprites and the sky at every intermediate value.
export const shared={wide:{value:0},focal:{value:1},origin:{value:new T.Vector2()},half:{value:new T.Vector2()},
 chart:{value:0},chartPx:{value:1},structure:{value:0},look:{value:3},lookWidth:{value:2},lookGain:{value:1},floor:{value:0},finale:{value:0}}

/** Rank of smoothed local member density, 0 = void, 1 = densest. Presentation weight only. */
export function environment(src,cell){
 const p=src.positions,n=src.count,R=src.spec.rMax,m=Math.ceil(2*R/cell)+2,g=new Float32Array(m**3)
 const at=k=>((p[k]+R)/cell+1)|0
 for(let i=0;i<n;i++)g[at(3*i)+m*(at(3*i+1)+m*at(3*i+2))]++
 const score=new Float32Array(n)
 for(let i=0;i<n;i++){
  const x=at(3*i),y=at(3*i+1),z=at(3*i+2)
  let s=0
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){
   const X=x+a,Y=y+b,Z=z+c
   if(X<0||Y<0||Z<0||X>=m||Y>=m||Z>=m)continue
   const dx=(p[3*i]+R)/cell+1-X-.5,dy=(p[3*i+1]+R)/cell+1-Y-.5,dz=(p[3*i+2]+R)/cell+1-Z-.5
   s+=g[X+m*(Y+m*Z)]*Math.exp(-(dx*dx+dy*dy+dz*dz)/.9)
  }
  score[i]=s
 }
 const order=Uint32Array.from({length:n},(_,i)=>i).sort((a,b)=>score[a]-score[b]||a-b)
 const rank=new Float32Array(n)
 order.forEach((i,k)=>{rank[i]=k/(n-1)})
 return rank
}

/** Extends the Stage 03 sprite shader in place. At finale=0 and structure=0 every added factor is exactly one. */
export function extendSprites(sprites,env,edge=0){
 const mat=sprites.points.material,geo=sprites.points.geometry
 const n=geo.attributes.position.count
 mat.uniforms.f_edge={value:edge}
 geo.setAttribute('env',new T.BufferAttribute(env||new Float32Array(n).fill(.5),1))
 for(const k in shared)mat.uniforms['f_'+k]=shared[k]
 const put=(a,b)=>{if(!mat.vertexShader.includes(a))throw Error('shader drift: '+a);mat.vertexShader=mat.vertexShader.replace(a,b)}
 put('uniform vec3 uCamPc;',`attribute float env;uniform float f_wide,f_focal,f_chart,f_chartPx,f_structure,f_look,f_lookWidth,f_lookGain,f_finale,f_edge,f_floor;
 uniform vec2 f_origin,f_half;uniform vec3 uCamPc;`)
 put('gl_Position = projectionMatrix * mv;',`gl_Position = projectionMatrix * mv;
 float chartWeight=1.,moved=0.;
 if(f_finale>0.){
  vec3 q=mat3(modelViewMatrix)*dir;
  float den=f_wide-q.z,len=max(length(q.xy),1e-6);
  float r=den>1e-3?(1.+f_wide)*len/den:1e4;
  vec2 at=q.xy/len*min(r*f_focal,4e3);
  if(f_chart>0.){
   // Comoving section through the observer, perpendicular to the view. Positions are Sun-centred.
   vec3 s=mat3(modelViewMatrix)*position;
   float stagger=smoothstep(0.,1.,clamp(f_chart*1.45-.45*fract(seed*.371),0.,1.));
   at=mix(at,s.xy*f_chartPx,stagger);
   float section=2.1*exp(-pow(s.z/6.5e8,2.));
   // The finer web tier has a finite radius. Taper it so its data limit never draws an edge.
   if(f_edge>0.)section*=.25*(1.-smoothstep(.20,.92,length(s)/f_edge));
   moved=stagger*stagger;
   chartWeight=mix(1.,section,smoothstep(0.,.5,stagger));
  }
  gl_Position=vec4((at-f_origin)/f_half,0.,1.);
  if(f_chart<=0.&&den<=1e-3)gl_Position=vec4(2.,2.,2.,1.);
 }`)
 put('peak *= smoothstep(0.,.24,fill',`float selected=exp(-pow((d*1e-9-f_look)/f_lookWidth,2.));
  if(f_edge==0.)selected=max(selected,f_floor); // keeps directions away from the web volume populated
  // Lift ridges, thin voids, and restrict projection depth so sheets do not average away.
  float relief=.10+2.9*env*env*env;
  peak*=mix(1.,mix(selected*f_lookGain,1.,moved)*relief,f_structure)*chartWeight;
  peak *= smoothstep(0.,.24,fill`)
}

function cube(bytes,n){
 const data=new Uint16Array(bytes),faces=[]
 for(let f=0;f<6;f++)faces.push(new T.DataTexture(data.subarray(f*n*n,(f+1)*n*n),n,n,T.RedFormat,T.HalfFloatType))
 const c=new T.CubeTexture(faces,undefined,T.ClampToEdgeWrapping,T.ClampToEdgeWrapping,T.LinearFilter,T.LinearFilter,T.RedFormat,T.HalfFloatType)
 c.flipY=false;c.generateMipmaps=false;c.needsUpdate=true
 return c
}
export async function loadSky(){
 const get=async f=>(await fetch('/assets/'+f)).arrayBuffer()
 const [full,coarse]=await Promise.all([get('cmb-512.f16'),get('cmb-coarse-96.f16')])
 return {full:cube(full,512),coarse:cube(coarse,96),bytes:full.byteLength+coarse.byteLength}
}

/** One composite pass draws every treatment. It replaces Stage 03's tone pass and equals it at finale=0. */
export function composite(field,sky){
 // Rows map a scene direction to the Galactic frame of the stored sky.
 const toGal=new T.Matrix3().set(...GAL_X.toArray(),...GAL_Y.toArray(),...GAL_NORTH.toArray())
 const u={gain:{value:1},field:{value:field},full:{value:sky.full},coarse:{value:sky.coarse},toGal:{value:toGal},
  view:{value:new T.Matrix3()},cold:{value:new T.Vector3()},mid:{value:new T.Vector3()},hot:{value:new T.Vector3()},
  reveal:{value:0},resolve:{value:0},glow:{value:1},contrast:{value:1},waves:{value:0},clock:{value:0},rays:{value:0},
  pad:{value:0},height:{value:540}}
 for(const k of ['wide','focal','origin','half','chart','chartPx'])u['f_'+k]=shared[k]
 return new T.ShaderMaterial({uniforms:u,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 v;uniform sampler2D field;uniform samplerCube full,coarse;
  uniform float gain,f_wide,f_focal,f_chart,f_chartPx,reveal,resolve,glow,contrast,waves,clock,rays,height,pad;
  uniform vec2 f_origin,f_half;uniform mat3 toGal,view;uniform vec3 cold,mid,hot;
  float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  vec3 sky(){
   vec2 p=gl_FragCoord.xy-f_half+f_origin;
   float len=length(p),k=len/f_focal/(1.+f_wide);
   float theta=atan(k)+asin(clamp(f_wide*k/sqrt(1.+k*k),-1.,1.));
   float Gpc=len/f_chartPx*1e-9,annulus=1.;
   if(f_chart>0.){
    float c=f_chart*f_chart*(3.-2.*f_chart);
    // The observer's sky opens as an iris and settles at the great circle in the section plane.
    theta=mix(theta,.5707963+Gpc/${LAST_SCATTERING_GPC.toFixed(2)},c); // locally true angular scale at the ring
    float soft=mix(1.6,.16,pow(c,.6)),inner=mix(-1.5,${LAST_SCATTERING_GPC.toFixed(2)},pow(c,.42)); // clears the axis before it can pinch
    float outer=mix(60.,${LAST_SCATTERING_GPC.toFixed(2)},pow(c,.55));
    // Cold regions thin first, so the opening follows the measured sky instead of a drawn circle.
    vec2 e=len>1e-4?p/len:vec2(1.,0.);
    float early=texture(coarse,toGal*(view*vec3(e*sin(theta),-cos(theta)))).r;
    inner-=early*5.*(1.-c)*smoothstep(0.,.02,c);outer-=early*-2.2*(1.-c);
    annulus=exp(-pow(max(inner-Gpc,0.)/(soft*mix(1.,3.2,c)),2.))*exp(-pow(max(Gpc-outer,0.)/soft,2.));
   }
   vec2 a=len>1e-4?p/len:vec2(1.,0.);
   vec3 dir=toGal*(view*vec3(a*sin(theta),-cos(theta)));
   float lo=texture(coarse,dir).r,hi=texture(full,dir).r;
   // Stored in units of 100 uK. Display compresses smoothly beyond about 250 uK.
   float dT=mix(lo*1.35,hi,resolve);
   float x=contrast*dT/2.;x=x/sqrt(1.+.28*x*x);
   float amount=smoothstep(0.,1.,clamp(reveal*1.7-.7*smoothstep(-1.1,1.1,-lo),0.,1.));
   vec3 c=x<0.?mix(mid,cold,1.-pow(1.-min(-x,1.),1.6)):mix(mid,hot,pow(min(x,1.),1.35));
   if(waves>0.){
    // Successive arrivals, illustrated as broad inward modulations of the measured pattern itself.
    float r=log(1.+3.*len/height);
    float w=.5+.5*sin(6.2831853*(r*1.35+clock*.11+.16*lo));
    c*=mix(1.,.16+1.75*w*w*w,waves);
   }
   if(f_chart>0.)c*=mix(1.,2.2,f_chart);
   return c*amount*glow*annulus;
  }
  vec3 paths(){
   // Radial light paths begin at the model's causal limit and fade toward the observer.
   vec2 p=gl_FragCoord.xy-f_half+f_origin;
   float R=length(p)/f_chartPx*1e-9/${HORIZON_GPC.toFixed(2)},a=atan(p.y,p.x)/6.2831853*96.;
   float id=floor(a+.5),across=abs(a-id)/96.*6.2831853*length(p);
   float line=exp(-across*across*.9);
   float jit=hash(vec2(mod(id+96.,96.),7.));
   float phase=fract(R*.8+clock*.055+jit);
   float pulse=exp(-pow(max(phase-.5,0.)/.07,2.))*smoothstep(.485,.5,phase);
   float extent=smoothstep(1.,.985,R)*smoothstep(.02,.30,R);
   return vec3(.62,.72,.88)*line*extent*.055*pulse;
  }
  void main(){
   vec3 x=pad>0.?texelFetch(field,ivec2(gl_FragCoord.xy+pad),0).rgb:texture2D(field,v).rgb;
   x*=gain;
   if(reveal>0.)x+=sky();
   if(rays>0.)x+=rays*paths();
   gl_FragColor=vec4(1.-exp(-2.6*x),1.);
   #include <colorspace_fragment>
   // Fixed half-code noise prevents banding in dark gradients.
   if(reveal>0.)gl_FragColor.rgb+=(hash(gl_FragCoord.xy-f_half+f_origin+4096.)-.5)/255.;
  }`})
}
export function setTreatment(mat,id){
 const t=TREATMENTS[id]
 for(const k of ['cold','mid','hot'])mat.uniforms[k].value.set(...t[k])
}
