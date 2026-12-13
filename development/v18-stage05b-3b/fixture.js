// Isolated Coma scenic fixture. Accepted 04B View and 05B-3A population, seed 67, one shared pose for every view.
import {T,View,size,canvas,render,check,fingerprint,decision,F,W,H,PAD,PADY,smooth} from './scenic.js'
import {GalaxyModel} from './galaxy/GalaxyModel'
import {GalaxyCloud} from './render/GalaxyCloud'
import * as Pilot from './pilot.js'
import * as P from './path.js'

const V=T.Vector3,now=()=>performance.now()
const EXTENT=2.2    // sprite reach in accepted radii. One accepted radius is three half-light radii.
const STRETCH=.72   // display compression of the measured profile, the same for every galaxy
let st
const must=(s,x,y)=>{check(s.split(x).length===2,'shader boundary '+x);return s.replace(x,()=>y)}
// Restrained colour from measured g-r: pale blue, ivory, warm ivory.
const ramp=[[.3,[.66,.80,1]],[.56,[.97,.95,.93]],[.7,[1,.885,.755]],[.86,[1,.80,.60]]]
function tone(c){
 let i=0;while(i<ramp.length-2&&c>ramp[i+1][0])i++
 const [a,x]=ramp[i],[b,y]=ramp[i+1]
 return new V(...x).lerp(new V(...y),T.MathUtils.clamp((c-a)/(b-a),0,1))
}
async function population(){
 const raw=await (await fetch('/manifest')).json(),look=await (await fetch('/look')).json()
 check(raw.length===1094&&new Set(raw.map(m=>m.key)).size===1094,'population')
 const sb=raw.map(m=>m.flux/(m.size*m.size*m.q)),mid=[...sb].sort((a,b)=>a-b)[547]
 // The pilot decode supplies identity, position, basis, extent, class and seed. Only display fields are added.
 return raw.map((m,i)=>({...Pilot.decode(m,i),flux:m.flux,rgb:tone(m.color),n:T.MathUtils.clamp(look[m.key],.8,5),
  sb:T.MathUtils.clamp(Math.pow(sb[i]/mid,.4),.55,2.2)}))
}
// Sersic exponent used by both the sprite and the detailed cloud.
const steep=n=>STRETCH*(2*n-1/3+.009876/n)
const limb=s=>1-smooth(.35,1,s/EXTENT)
const profile=(s,n)=>Math.exp(-steep(n)*(Math.pow(Math.sqrt(9*s*s+.0036),1/n)-1))*limb(s)
function scenicSprites(v,rows){
 const p=v.layers.members.points,g=p.geometry,m=p.material
 // The shader is at the 16 attribute limit. The unused environment slot carries detail weight, index and brightness.
 g.setAttribute('env',new T.BufferAttribute(new Float32Array(rows.flatMap(r=>[0,r.n,r.sb])),3))
 let s='varying float vN, vRim; varying vec2 vK;\n'+must(m.vertexShader,'attribute float env;','attribute vec3 env;')
 s=must(s,'mix(1.0, env, uEnv)','1.0')
 s=must(s,'float sxx =',`float flat0 = A.x*A.x + N.x*N.x + C.x*C.x, flat1 = A.x*A.y + N.x*N.y + C.x*C.y, flat2 = A.y*A.y + N.y*N.y + C.y*C.y;
  // First-order pinhole projection around each centre, as in the pilot, for every resolved class.
  vK = mv.xy/max(1., -mv.z)*smoothstep(1.5, 5., px);
  A += vK*a.z; N += vK*n.z*t; C += vK*c.z; vN = env.y;
  float sxx =`)
 s=must(s,'uDisc*pow(shine, 0.3)*(gtype<0.5?1.25:1.0)','uDisc*env.z')
 s=must(s,'pxDraw * 2.1',`pxDraw * ${(2*EXTENT).toFixed(2)} * sqrt(1. + dot(vK, vK))`)
 s=must(s,'vPx = px;',`vPx = px; vRim = min(${EXTENT.toFixed(2)}, vScale/sqrt(1. + dot(vK, vK)));`)
 // Surface brightness follows the viewed depth of the spheroid and is not diluted by the off-axis stretch.
 s=must(s,'vAlpha = peak;','vAlpha = peak*(1. - env.x)*(gtype < .5 ? mix(1., axisRatio/sqrt(max(flat0*flat2 - flat1*flat1, 1e-5)), smoothstep(1.5, 5., px)) : 1.);')
 m.vertexShader=s
 let f='varying float vN, vRim; varying vec2 vK;\n'+m.fragmentShader
 const a=f.indexOf('// elliptical: S'),b=f.indexOf('} else if (vType > 3.5)'),c=f.indexOf('// disc: exponential'),d=f.indexOf('float disc = exp(-3.2 * s);')
 check(a>0&&b>a&&c>b&&d>c,'profiles')
 f=f.slice(0,a)+`// Measured-index Sersic profile with a half-pixel core, so small galaxies do not sparkle.
    float x = sqrt(9.*s*s + .0036 + 2.2/(vPx*vPx));
    float bn = ${STRETCH.toFixed(2)}*(2.*vN - .3333 + .009876/vN);
    b = exp(-bn*(pow(x, 1./vN) - 1.));
    col = vColor*mix(vec3(1.), vec3(.95, 1.0, 1.09), smoothstep(.15, 1.5, s));
  `+f.slice(b)
 f=must(f,'float disc = exp(-3.2 * s);',`float disc = exp(-${(STRETCH*1.678).toFixed(4)}*(3.*s - 1.));`)
 f=must(f,'float bulgeW = vType < 1.5 ? 0.9 : 0.55;','float bulgeW = vType < 1.5 ? 7.0 : 3.5; float kp = dot(vK, p); float rb = sqrt(max(rr*rr - kp*kp/(1. + dot(vK, vK)), 0.) + .25/(vPx*vPx));')
 f=must(f,'exp(-rr * (vType < 1.5 ? 5.0 : 9.0))','exp(-rb * (vType < 1.5 ? 9.0 : 13.0))')
 f=must(f,'b = min(1.0, disc * 0.6 + bulge);','b = disc + bulge;')
 // Only the spiral-like class shows arms. The shared shader gives lenticulars a faint pattern.
 f=must(f,'(vType > 1.5 ? 0.85 : 0.2)','(vType > 1.5 ? 0.85 : 0.0)')
 f=must(f,'(2.0 * 0.34 * 0.34)','(2.0 * 0.5 * 0.5)')
 f=must(f,'smoothstep(3.0, 14.0, vPx)','smoothstep(6.0, 26.0, vPx)')
 f=must(f,'vec3(0.38,0.65,1.0)','vec3(0.62,0.79,1.0)')
 f=must(f,'vec3(1.0,0.74,0.44)','vec3(1.0,0.86,0.68)')
 f=must(f,'col = mix(mix(col, col*vColor*1.12, 0.8), vColor, small);','col = mix(vType < .5 ? col : sqrt(col*vColor), vColor, small);')
 f=must(f,'smoothstep(mix(0.12, 0.85, small), 1.0, length(gl_PointCoord * 2.0 - 1.0))','smoothstep(.85, 1., length(gl_PointCoord*2. - 1.))')
 f=must(f,'float a = b * vAlpha * edge;','float a = b*vAlpha*edge*mix(1. - smoothstep(.35, 1., s/vRim), 1., small);')
 m.fragmentShader=f;m.needsUpdate=true
 // One display code of fixed noise, keyed to the panorama pixel, keeps faint halos from banding.
 const q=v.screen.children[0].material
 q.uniforms.left={value:v.left}
 q.fragmentShader=must('uniform float left; float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}\n'+q.fragmentShader,
  '+.98*col,1.);','+.98*col+(h1(gl_FragCoord.xy+vec2(left,0.))-h1(gl_FragCoord.xy+vec2(left+7919.,311.)))/255.,1.);')
 // A slower shoulder than the 04B exposure keeps gradation inside the bright cores.
 q.fragmentShader=must(q.fragmentShader,'y=1.-exp(-expo*top)','y=expo*top/(1.+expo*top)')
 q.needsUpdate=true
 return g.getAttribute('env')
}
// The giant's projected light, deprojected with the Abel integral, gives the cloud the sprite's own falloff.
function radii(n,count){
 const N=700,r=Float64Array.from({length:N},(_,i)=>.002*Math.pow(EXTENT/.002,i/(N-1))),mass=new Float64Array(N)
 for(let i=1;i<N;i++){
  let rho=0
  const x=r[i],top=Math.acosh(Math.max(1,EXTENT/x)),k=160
  for(let j=0;j<k;j++){const R=x*Math.cosh((j+.5)*top/k),e=R*1e-4;rho-=(profile(R+e,n)-profile(R-e,n))/(2*e)*top/k}
  mass[i]=mass[i-1]+Math.max(0,rho)*x*x*(r[i]-r[i-1])
 }
 const out=new Float32Array(count)
 for(let i=0,j=1;i<count;i++){
  const m=(i+.5)/count*mass[N-1];while(mass[j]<m)j++
  out[i]=r[j-1]+(r[j]-r[j-1])*(m-mass[j-1])/(mass[j]-mass[j-1])
 }
 return out
}
// Comparison only. The recommended candidate draws both giants as sprites and never calls this.
function detailed(v,m){
 check(m.type===0&&!v.clouds.some(c=>c.galaxyIndex===m.id),'unique elliptical')
 const model=new GalaxyModel({id:m.key,name:m.key,type:'E',center:m.p,basis:m.basis,radius:m.r,seed:m.seed,
  absMag:-21-2.5*Math.log10(m.light),arms:m.arms,pitchDeg:m.pitch,axisRatio:m.axis,catalog:true,distancePc:96e6})
 const c=new GalaxyCloud(m.id,model,v.scene,150000,v.limit),{position,color,weight}=c.points.geometry.attributes
 const n=weight.count,own=Float32Array.from({length:n},(_,i)=>Math.hypot(position.getX(i),position.getY(i)/m.axis,position.getZ(i)))
 const order=Array.from({length:n},(_,i)=>i).sort((a,b)=>own[a]-own[b]||a-b),r=radii(m.n,n)
 order.forEach((i,k)=>{
  const s=r[k]*m.r/Math.max(own[i],1),h=smooth(.15,1.5,r[k])
  position.setXYZ(i,position.getX(i)*s,position.getY(i)*s,position.getZ(i)*s)
  color.setXYZ(i,m.rgb.x*(1-.05*h),m.rgb.y,m.rgb.z*(1+.09*h));weight.array[i]=.8+.4*(weight.array[i]/1.3-.6)/.8
 })
 const mat=c.points.material
 mat.uniforms.uAlpha.value=.1;mat.uniforms.uBlobRadius.value=c.blobRadius*st.blob
 mat.vertexShader=must(must(mat.vertexShader,'a < 0.0005','a <= 0.0'),'uBlobRadius / d;','uBlobRadius / max(-mv.z*d/uSkyRadius,1.);')
 c.base=.1;v.clouds.push(c)
}
// Blend weight grows with apparent size, so the cloud arrives long after the galaxy is resolved.
const near=px=>smooth(22,70,px)
async function views(n,giants=true){
 const list=[]
 for(let i=0;i<n;i++){
  const v=new View(n,i,{name:'through',targetMpc:[0,0,0],rows:st.rows,cells:[],outer:[]})
  await v.prepare();v.clouds=[]
  const attr=scenicSprites(v,st.rows)
  v.detail=(eye,d)=>{
   for(const c of v.clouds){
    const z=c.center.clone().sub(eye).dot(new V(...d.back))*-1,x=c.center.clone().sub(eye),k2=Math.max(0,x.lengthSq()/(z*z)-1)
    const w=c.ready===false||z<=0?0:(d.w??0)*(d.force?1:near(F*c.model.radius/z))
    c.update(eye,F,1,true);const u=c.points.material.uniforms
    u.uFade.value=w;u.uAlpha.value=c.base*Math.sqrt(1+k2);c.points.visible=w>0
    attr.array[3*c.galaxyIndex]=w
   }
   if(v.clouds.length)attr.needsUpdate=true
  }
  if(giants)for(const m of st.rows.slice(0,2))detailed(v,m)
  v.renderer.setRenderTarget(v.target);await v.renderer.compileAsync(v.scene,v.camera)
  v.renderer.setRenderTarget(null);await v.renderer.compileAsync(v.screen,v.camera)
  list.push(v)
 }
 return list
}
function read1(v){v.gl.readPixels(0,0,1,1,v.gl.RGBA,v.gl.UNSIGNED_BYTE,new Uint8Array(4));check(!v.gl.getError(),'GL')}
// Linear light of one galaxy with nothing else drawn, before exposure.
function energy(v,m,w,pose,px=1){
 const g=v.layers.members.points.geometry,other=v.clouds.filter(c=>c.galaxyIndex!==m.id)
 g.setDrawRange(m.id,1);for(const c of other)c.ready=false
 const q=px*F*m.r*1e-6/130,p=m.p.clone().multiplyScalar(1e-6)
 const d=pose?{...pose,w,force:true}:{...decision({eye:[p.x,p.y,p.z+q],look:p.toArray(),right:[1,0,0],up:[0,1,0],back:[0,0,1]},st.style,1),w,force:true}
 v.draw(d);g.setDrawRange(0,Infinity);for(const c of other)c.ready=true
 const X=v.target.width,Y=v.target.height,a=new Uint16Array(X*Y*4);v.renderer.readRenderTargetPixels(v.target,0,0,X,Y,a)
 let sum=0,x=0,y=0,xx=0,yy=0,xy=0
 for(let i=0,j=0;i<a.length;i+=4,j++){
  if(!a[i+1])continue
  const e=T.DataUtils.fromHalfFloat(a[i+1]),r=j%X,s=Math.floor(j/X);sum+=e;x+=e*r;y+=e*s;xx+=e*r*r;yy+=e*s*s;xy+=e*r*s
 }
 xx=xx/sum-(x/sum)**2;yy=yy/sum-(y/sum)**2;xy=xy/sum-x*y/sum/sum
 const D=Math.hypot(xx-yy,2*xy)
 return {sum,axis:Math.sqrt((xx+yy-D)/(xx+yy+D)),angle:Math.atan2(2*xy,xx-yy)*90/Math.PI,x:x/sum,y:y/sum}
}
async function open({w=5760,h=1080,n=3,route={},style={},giants=false,weight=giants?.22:0,blob=5}={}){
 const start=now();size(w,h)
 st={route:{...P.route,...route},style:{...P.style,...style},weight,blob,ctx:canvas()}
 st.rows=await population();const decoded=now()
 st.views=await views(n,giants);const built=now()
 if(giants){
  // One gain per giant equalizes cloud and sprite light. It is computed once and shared by all views.
  st.gain=st.rows.slice(0,2).map(m=>.1*energy(mid(),m,0).sum/energy(mid(),m,1).sum)
  apply(st.views)
 }
 const calibrated=now()
 const d=at(0),first=[];for(const v of st.views){const s=now();v.draw(d);read1(v);first.push(now()-s)}
 return {decode:decoded-start,build:built-decoded,calibrate:calibrated-built,first,total:now()-start,gain:st.gain,heap:performance.memory.usedJSHeapSize}
}
const mid=()=>st.views[st.views.length>>1]
const apply=list=>{for(const v of list)for(const c of v.clouds)c.base=st.gain[c.galaxyIndex]}
const at=(t,o={})=>({...decision(P.pose(t,{...st.route,...o.route}),{...st.style,...o.style},1),w:o.weight??st.weight})
function frame(t,o={}){render(st.views,at(t,o),st.ctx);return st.ctx.canvas.toDataURL(o.type??'image/jpeg',.95)}
const shut=v=>{for(const c of v.clouds)c.dispose(v.scene);v.clouds=[];return v.dispose()}
const close=()=>{const r=st.views.map(shut);st=null;return r}
const pixels=(list,d,ctx)=>{render(list,d,ctx);return ctx.getImageData(0,0,W,H).data}

const hash=x=>{let h=2166136261;for(const v of new Uint32Array(x.buffer))h=Math.imul(h^v,16777619);return h>>>0}
// The accepted 05B-3A pilot, unmodified, seen from this stage's camera. Its recorded gains and 22% blend.
async function baseline(times){
 Pilot.size(W,H)
 const raw=await (await fetch('/manifest')).json(),gains=await (await fetch('/gains')).json(),rows=raw.map(Pilot.decode),images={}
 Pilot.use(rows);const list=await Pilot.build(3)
 for(const v of list)for(const i of [0,1]){const c=Pilot.add(v,rows[i]);c.ready=true;c.points.material.uniforms.uAlpha.value=gains[i]}
 const ctx=Pilot.canvas()
 for(const t of times){Pilot.render(list,{...P.pose(t,st.route),members:1,style:Pilot.style,w:.22},ctx);images['baseline'+t]=ctx.canvas.toDataURL()}
 for(const v of list)shut(v)
 return {images}
}
// Every buffer must hold the accepted scene: order, seed 67 positions, extents, axes and class.
async function attributes(){
 const raw=await (await fetch('/manifest')).json(),eq=(a,b)=>a===Math.fround(b)
 return st.views.map(v=>{
  const a=v.layers.members.points.geometry.attributes
  let position=0,radius=0,kind=0,axis=0
  raw.forEach((m,i)=>{
   position+=[0,1,2].every(k=>eq(a.position.array[3*i+k],m[67][k]*1e6));radius+=eq(a.radius.array[i],3*m.size*96e6/206265)
   kind+=a.gtype.array[i]===m.kind
   const d=m.pa*Math.PI/180;axis+=eq(a.gmajor.array[3*i],-Math.sin(d))&&eq(a.gmajor.array[3*i+1],Math.cos(d))
  })
  return {count:a.position.count,position,radius,kind,axis}
 })
}
async function compare(times){
 const wide=await views(1,st.views[0].clouds.length>0),one=canvas(),metrics=[],seen={}
 if(st.gain)apply(wide)
 for(const t of times){
  const d=at(t),b=pixels(st.views,d,st.ctx);seen[t]=hash(b)
  const a=pixels(wide,d,one);let peak=0,seam=0,differ=0;const light=[0,0,0]
  for(let i=0;i<a.length;i+=4){
   const e=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2])),x=(i/4)%W
   light[Math.floor(3*x/W)]+=b[i+1]
   if(e){peak=Math.max(peak,e);differ++;if(Math.min(Math.abs(x-W/3),Math.abs(x-2*W/3))<=64)seam=Math.max(seam,e)}
  }
  metrics.push({t,peak,seam,differ,light:light.map(x=>x/(W*H/3))})
 }
 const reversed=[...times].reverse().map(t=>hash(pixels(st.views,at(t),st.ctx))===seen[t])
 const some=st.views[0].clouds.length>0,cleanup=[...wide,...st.views].map(shut)
 st.rows=await population();st.views=await views(3,some);if(st.gain)apply(st.views)
 return {metrics,reversed,restored:times.map(t=>hash(pixels(st.views,at(t),st.ctx))===seen[t]),cleanup}
}
// Sprite against cloud for each giant at real camera poses, plus the same poses yawed toward a side display.
function handoff(times){
 const out=[]
 for(const yaw of [0,50])for(const t of times)for(const m of st.rows.slice(0,2)){
  let d=at(t)
  if(yaw){const a=yaw*Math.PI/180,f=(x,y,s)=>x.map((v,k)=>v*Math.cos(a)+s*y[k]*Math.sin(a));d={...d,right:f(d.right,d.back,1),back:f(d.back,d.right,-1)}}
  const r=m.p.clone().multiplyScalar(1e-6).sub(new V(...d.eye)),z=-r.dot(new V(...d.back)),x=F*r.dot(new V(...d.right))/z
  if(z<=0||Math.abs(x)>=W/2)continue
  const v=st.views[Math.floor((x+W/2)/(W/3))],e=[0,.22,.5,1].map(w=>energy(v,m,w,d))
  out.push({key:m.key,t,yaw,offAxisDeg:Math.atan(Math.abs(x)/F)*180/Math.PI,px:F*m.r*1e-6/z,light:e.map(o=>o.sum/e[0].sum),axis:e.map(o=>o.axis),
   turn:((e[3].angle-e[0].angle+90)%180+180)%180-90,shift:Math.hypot(e[3].x-e[0].x,e[3].y-e[0].y)})
 }
 return out
}
function cost(){
 const pass=()=>{
  const ms=[];let last
  for(let i=0;i<240;i++){
   const s=now(),d=at(i*P.seconds/239);last=st.views.map(v=>v.draw(d));st.views.forEach(read1);ms.push(now()-s)
  }
  const slow=ms.map((x,i)=>[i,+x.toFixed(1)]).filter(x=>x[1]>8),o=[...ms].sort((a,b)=>a-b)
  return {slow,p50:o[120],p95:o[228],max:o[239],points:last.map(x=>x.points)}
 }
 const first=pass(),second=pass()
 const bytes=st.views.map(v=>v.scene.children.reduce((a,o)=>a+Object.values(o.geometry.attributes).reduce((x,b)=>x+b.array.byteLength,0),0))
 return {first,second,bytes,calls:st.views.map(v=>v.renderer.info.render.calls),target:st.views.map(v=>v.target.width*v.target.height*8),limit:st.views[0].limit,heap:performance.memory.usedJSHeapSize}
}
window.fixture={checks:true,open,frame,close,baseline,attributes,compare,handoff,cost}
