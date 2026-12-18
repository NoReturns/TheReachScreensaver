// The accepted R2 composite: microwave sky, horizon shell, fog and web colours. The shader is copied unchanged from
// ../v18-batch11-stage04/finale/finale.js; test.mjs fails if the two differ. Only disposal is added.
import * as T from 'three'
import {GAL_X,GAL_Y,GAL_NORTH} from '../../../Universe/src/galaxy/frames'
const V=T.Vector3
export const LAST_SCATTERING=13.86,HORIZON=14.14 // Gpc, present comoving radii
const lin=c=>c.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
export function composite(bytes){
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
 const p=new T.Mesh(new T.PlaneGeometry(2,2),m);p.frustumCulled=false
 p.userData.dispose=()=>{sky.dispose();fogMap.dispose();m.dispose();p.geometry.dispose();p.removeFromParent()}
 return p
}
