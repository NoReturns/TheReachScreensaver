// The cosmic web: particles of an original gravity simulation (../web/Program.cs), repeated periodically about the quasar.
// Each particle is splatted with a smoothing length set by its local density, so strands stay thin and knots stay sharp.
import * as T from 'three'
// View-depth window in units of the camera's distance from the quasar. A view through the whole volume would pile every filament
// on top of every other; a slab around the quasar, fading with depth, keeps the strands separate and gives near, middle and far.
const FRONT=[-.62,-.22],REACH=.95
const VERT=`precision highp float;precision highp int;
in vec4 position;uniform mat4 modelViewMatrix,projectionMatrix;
uniform vec3 origin;uniform float size,cell,q,near,fall,F,D,sigMin,maxPx,seed,gain;
out vec3 vCol;out float vSize;
float hash(vec3 p){p=fract(p*vec3(443.897,441.423,437.195));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
void main(){
 gl_Position=vec4(2.,2.,0.,1.);gl_PointSize=0.;vCol=vec3(0.);vSize=1.;
 vec3 local=position.xyz*size,c=(modelViewMatrix*vec4(local,1.)).xyz;float z=-c.z;if(z<=0.)return;
 float tag=floor(position.w*65535.+.5),density=mod(tag,256.),lot=floor(tag/256.),rho=exp2((density-64.)/12.);
 float dz=(z-D)/D,win=smoothstep(${FRONT[0]},${FRONT[1]},dz)*exp(-max(dz,0.)*3.2)*(1.-smoothstep(.75,${REACH},dz));
 if(win<.002)return;
 float far=clamp(.5+dz*1.3,0.,1.);
#ifdef SPARK
 // Galaxies: a fair sample of the matter in collapsed regions, so they string along filaments and crowd in clusters.
 vec3 id=vec3(lot,density,seed*97.)*.0137;float u=hash(id),v=hash(id.zxy+.37);
 float dense=.22*smoothstep(4.,16.,rho);if(v>dense)return;
 float lum=.30*min(pow(u+.004,-1.),60.);
 float s=sigMin*(1.+.16*log2(1.+lum));
 vCol=mix(vec3(1.,.80,.56),vec3(.80,.88,1.),step(.62,hash(id.yxz+.11)))*gain*lum*win*pow(D/z,1.6)/(s*s)*sigMin*sigMin;
#else
 float rate=min(q,min(1.,pow(near/max(length(origin+local),1.),fall)));
 float h=clamp(.66*cell*pow(rate*rho,-.33333),.16*cell,9.*cell),s=h*F/z;
 float m=cell*cell*cell/rate;
 // Matter in voids carries almost no light; collapsed matter carries most of it.
 float e=smoothstep(.2,2.8,log2(rho))*pow(max(rho/4.,1.),-.42);
 float keep=1.-smoothstep(.6,1.,s/maxPx);if(keep<=0.||e<.004)return;
 s=max(s,sigMin);
 float area=6.2832*s*s*z*z/(F*F),col=m*e*win*keep/area/(.45*D);
 vCol=vec3(col,col*far,col*smoothstep(5.2,8.6,log2(rho)));
#endif
 vSize=2.*2.6*s+1.;gl_Position=projectionMatrix*vec4(c,1.);gl_Position.z=0.;gl_PointSize=vSize;
}`
const FRAG=`precision highp float;in vec3 vCol;in float vSize;out vec4 o;
void main(){vec2 d=(gl_PointCoord-.5)*vSize;float s=(vSize-1.)/5.2,r=dot(d,d)/(s*s);if(r>6.76)discard;o=vec4(vCol*exp(-.5*r),0.);}`
export function createWeb(buffer,info,target,sparkTarget){
 const C=info.chunks,L=info.box,size=L/C,cell=L/info.grid
 const records=new T.InterleavedBuffer(new Uint16Array(buffer),4),attribute=new T.InterleavedBufferAttribute(records,4,0,true)
 // A generic orientation: no view down the axes of the periodic box.
 const turn=new T.Quaternion().setFromEuler(new T.Euler(.83,1.97,.41)),inverse=turn.clone().invert()
 const material=spark=>new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:VERT,fragmentShader:FRAG,defines:spark?{SPARK:1}:{},
  depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,uniforms:{origin:{value:new T.Vector3()},size:{value:size},cell:{value:cell},q:{value:1},
   near:{value:info.near},fall:{value:info.fall},F:{value:1},D:{value:1},sigMin:{value:.6},maxPx:{value:200},seed:{value:.123},gain:{value:1}}})
 const mats=[material(false),material(true)],pools=[[],[]],scenes=[target,sparkTarget]
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',attribute);geometry.boundingSphere=new T.Sphere() // known, or Three.js would scan every point
 const take=(k,i)=>pools[k][i]??=(()=>{const p=new T.Points(geometry,mats[k]);p.frustumCulled=false;p.name=k?'web-spark':'web';p.quaternion.copy(turn)
  p.onBeforeRender=()=>{const u=mats[k].uniforms;u.q.value=p.userData.q;u.origin.value.copy(p.userData.origin);u.size.value=p.userData.size;geometry.setDrawRange(p.userData.start,p.userData.count);mats[k].uniformsNeedUpdate=true}
  p.userData.origin=new T.Vector3();scenes[k].add(p);return p})()
 const prefix=(row,q)=>{const e=Math.max(0,32+4*Math.log2(q));if(q<2**-8)return Math.ceil(row[1]*q*256);const i=Math.min(31,Math.floor(e));return Math.round(row[1+i]+(row[2+i]-row[1+i])*Math.min(1,e-i))}
 const planes=new T.Frustum(),m4=new T.Matrix4(),ball=new T.Sphere(),v=new T.Vector3(),axis=new T.Vector3(),eyeBox=new T.Vector3()
 const RATE=[2.2e6,9e5],list=[] // sampling rate times distance cubed (Mpc), for the web and for its galaxies
 // Larger blocks beyond these distances. The stored runs cover the rates used there.
 const OCTANTS=Math.max(700,Math.cbrt(RATE[0]/info.far)),BOXES=Math.max(1300,Math.cbrt(8*RATE[0]/info.far))
 let drawn=[0,0]
 return {
  bytes:buffer.byteLength,spark:mats[1],
  /** Finest detail at distance D, in pixels: the caller may draw at a lower resolution while this is large. */
  detail:(D,F)=>.16*cell*F/(D*(1+FRONT[1])),
  /** eye in Mpc from the quasar. F: pixels per unit tangent, P: lines / 720, limit: largest splat; k=0 web, k=1 galaxies. */
  update(k,eye,camera,F,P,on,limit){
   const D=eye.length();let used=0;drawn[k]=0
   if(on){
    const u=mats[k].uniforms;u.F.value=F;u.D.value=D;u.sigMin.value=k?.40*P:Math.max(.6,.62*P);u.maxPx.value=limit/5.4
    // Frustum in eye-relative box axes.
    planes.setFromProjectionMatrix(m4.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(new T.Matrix4().makeRotationFromQuaternion(turn)))
    eyeBox.copy(eye).applyQuaternion(inverse);axis.set(0,0,-1).applyQuaternion(camera.quaternion).applyQuaternion(inverse)
    const sees=(x,y,z,r)=>{ball.center.set(x,y,z).sub(eyeBox);ball.radius=r;const d=ball.center.dot(axis)
     if(d+r<D*(1+FRONT[0])||d-r>D*(1+REACH))return false;for(let i=0;i<4;i++)if(planes.planes[i].distanceToPoint(ball.center)<-r)return false;return true}
    const r3=Math.sqrt(3)/2,reach=Math.min(16,Math.ceil(D*2.6/L+.5)),add=(row,x,y,z,ox,oy,oz,s)=>list.push({row,x,y,z,ox,oy,oz,s})
    // One rate for every block and every display: it depends on D alone and keeps the number of points in view steady.
    const q=Math.min(k?.5:1,RATE[k]/D**3);list.length=0
    const n=D>BOXES?1:D>OCTANTS?2:C,t=L/n,rows=n===1?[info.distant[8]]:n===2?info.distant:info.index
    for(let a=-reach;a<=reach;a++)for(let b=-reach;b<=reach;b++)for(let c=-reach;c<=reach;c++){
     if(!sees(a*L,b*L,c*L,L*r3))continue
     for(let i=0;i<n**3;i++){const ox=Math.floor(i/n/n)*t-L/2,oy=Math.floor(i/n)%n*t-L/2,oz=i%n*t-L/2
      if(sees(a*L+ox+t/2,b*L+oy+t/2,c*L+oz+t/2,t*r3))add(rows[i],a*L+ox,b*L+oy,c*L+oz,ox,oy,oz,t)}
    }
    for(const e of list){const count=prefix(e.row,q);if(!count)continue
     const p=take(k,used++);p.visible=true;p.userData.q=q;p.userData.size=e.s;p.userData.origin.set(e.ox,e.oy,e.oz)
     p.position.copy(v.set(e.x,e.y,e.z).applyQuaternion(turn).sub(eye));p.updateMatrixWorld();p.userData.start=e.row[0];p.userData.count=count;drawn[k]+=count}
   }
   for(let i=used;i<pools[k].length;i++)pools[k][i].visible=false
   return {blocks:used,points:drawn[k]}
  },
  release(){records.array=new Uint16Array(4)},
  stats:()=>drawn,
  dispose(){for(const pool of pools)for(const p of pool)p.removeFromParent();geometry.dispose();for(const m of mats)m.dispose()},
 }
}
