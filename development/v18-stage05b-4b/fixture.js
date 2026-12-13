// Isolated stills fixture. Accepted 04B View and accepted 05B-3B analytic sprites, new populations and poses.
import {T,View,size,canvas,render,check,decision,F,W,H} from './scenic.js'
import {scenicSprites,tone,hash,EXTENT} from './coma.js'
import {base,compositions} from './compositions.js'
const V=T.Vector3,clamp=T.MathUtils.clamp
let st
const rand=(s,k)=>((Math.imul(s^(k*0x9e3779b1),0x85ebca6b)>>>0)/4294967296)
function anyNormal(s){const z=2*rand(s,1)-1,a=2*Math.PI*rand(s,2),q=Math.sqrt(1-z*z);return new V(q*Math.cos(a),q*Math.sin(a),z)}
// X is the in-plane axis, Y the disc normal.
function frame3(Y,major,s){
 let X=major?.clone()
 if(!X){const h=Math.abs(Y.z)<.9?new V(0,0,1):new V(1,0,0);X=new V().crossVectors(h,Y).normalize().applyAxisAngle(Y,2*Math.PI*rand(s,3))}
 X.addScaledVector(Y,-X.dot(Y)).normalize()
 return {X,Y,basis:new T.Matrix3().setFromMatrix4(new T.Matrix4().makeBasis(X,Y,new V().crossVectors(X,Y)))}
}
const common=s=>({seed:s,arms:2+s%3===4?4:2+s%2,pitch:13+s%11})
function sheet(raw){
 const lum=r=>10**(-.4*(r.mks+23.5)),sb=raw.map(r=>lum(r)/r.diameterKpc**2),mid=[...sb].sort((a,b)=>a-b)[raw.length>>1]
 return raw.map((m,i)=>{
  const Y=m.normal?new V(...m.normal).normalize():anyNormal(m.seed)
  return {id:i,key:m.key,p:new V(...m.p).multiplyScalar(1e6),...frame3(Y,null,m.seed),...common(m.seed),type:m.kind,
   // Catalogue diameter D25 converted to the accepted unit of three half-light radii for an exponential disc.
   r:m.diameterKpc*500*1.57,light:lum(m)**.55,rgb:tone(1.02*(m.bv??.6)-.22),n:m.kind===0?4:1,sb:clamp((sb[i]/mid)**.4,.55,2.2),axis:.8,env:1}
 })
}
function filament(raw){
 const los=new V(0,0,-1),rows=raw.members.map((m,i)=>{
  const a=m.pa*Math.PI/180,q=m.inc*Math.PI/180,major=new V(-Math.sin(a),Math.cos(a),0)
  // Published position angle and inclination. Which side is nearer is not published, so it is a fixed illustrative choice.
  const perp=new V().crossVectors(major,los),Y=los.clone().multiplyScalar(Math.cos(q)).addScaledVector(perp,(m.seed&1?1:-1)*Math.sin(q)).normalize()
  const mass=m.logMstar??m.logMhi
  return {id:i,key:m.key,p:new V(...m.p).multiplyScalar(1e6),...frame3(Y,major,m.seed),...common(m.seed),type:mass<8.45?4:2,r:3000*m.reKpc,
   light:(10**(mass-9.5))**.4,rgb:tone(m.gr??.32+.1*(mass-8.5)),n:1,sb:clamp((10**(mass-9.2)/(m.reKpc/3)**2)**.22,.6,1.7),axis:.8,env:1}
 })
 const L=m=>m.flux*(m.z/.032)**2,mid=[...raw.context].map(m=>L(m)/m.reKpc**2).sort((a,b)=>a-b)[raw.context.length>>1]
 raw.context.forEach(m=>{
  const e=m.gr>.68||m.morph==='DEV'
  rows.push({id:rows.length,key:m.key,context:true,p:new V(...m.p).multiplyScalar(1e6),...frame3(anyNormal(m.seed),null,m.seed),...common(m.seed),
   type:e?0:m.gr<.3?4:2,r:3000*clamp(m.reKpc,.5,12),light:(L(m)/200)**.45,rgb:tone(m.gr),n:e?3.5:1,sb:clamp((L(m)/m.reKpc**2/mid)**.4,.55,2.2),axis:.55+.4*rand(m.seed,4),env:1})
 })
 return rows
}
// Stills-only surface detail for large discs: the same arms and light profile, broken up along the spiral.
const must=(s,x,y)=>{check(s.split(x).length===2,'shader boundary '+x);return s.replace(x,()=>y)}
function texture(v){
 const m=v.layers.members.points.material
 let f=must(m.fragmentShader,'void main() {',`float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
 float v3(vec3 p){vec3 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),u.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),u.x),u.y),
   mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),u.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),u.x),u.y),u.z);}
 void main() {`)
 f=must(f,'float arm = exp(',`float big = vEdge*smoothstep(22., 80., vPx), wind = theta - log(max(rho,.03))/max(vSpiral.y,.05);
    vec3 w = vec3(cos(wind), sin(wind), 0.), id = vec3(0., 0., vSeed*3.7);
    float streak = v3(w*2.1 + id + vec3(0.,0.,log(max(rho,.03))*3.1))*.62 + v3(w*5.3 + id + vec3(0.,0.,log(max(rho,.03))*8.))*.38;
    float fine = v3(vec3(uv*15., vSeed + 4.))*.6 + v3(vec3(uv*34., vSeed + 9.))*.4;
    da = abs(da + (streak - .5)*1.5*big*smoothstep(.05, .25, rho));
    float arm = exp(`)
 f=must(f,'// bar along the local x axis',`float lane = smoothstep(.50, .74, 1. - streak)*smoothstep(.10, .30, rho)*(1. - smoothstep(.55, 1.1, rho))*big*(vType > 1.5 ? 1. : .35);
    disc *= (1. + (fine - .5)*.75*big)*(1. - .5*lane);
    float knot = pow(smoothstep(.60, .92, fine), 2.)*arm*big*(vType > 1.5 ? 1. : 0.)*smoothstep(.1, .25, rho);
    disc *= 1. + 1.3*knot;
    // bar along the local x axis`)
 f=must(f,'// dust lane for near-edge-on discs','col *= mix(vec3(1.), vec3(1.06, .95, .82), lane); col = mix(col, vec3(.92, .90, 1.08), .45*min(knot, 1.));\n    // dust lane for near-edge-on discs')
 // The shared irregular profile is six round clumps that ignore tilt. Use one tilted, patchy body instead.
 const a=f.indexOf('// Irregulars need separated'),b=f.indexOf('col = mix(vColor, vec3(1.0, 0.73, 0.78)')
 check(a>0&&b>a,'irregular')
 f=f.slice(0,a)+`float id4 = vSeed*5.3, show = smoothstep(6., 30., vPx);
    vec2 pw = p + .16*(vec2(v3(vec3(p*2.6, id4)), v3(vec3(p*2.6, id4 + 7.))) - .5);
    float sw = sqrt(max(dot(pw, invSig*pw), 0.)), body = exp(-1.15*(3.*sw - 1.));
    mat2 turn = mat2(.8, .6, -.6, .8); vec2 p1 = turn*p, p2 = turn*p1, p4 = turn*p2;
    float patchy = v3(vec3(p1*4.1, id4 + 2.))*.40 + v3(vec3(p2*8.7, id4 + 3.))*.28 + v3(vec3(p4*18., id4 + 4.))*.19 + v3(vec3(turn*p4*37., id4 + 5.))*.13;
    float young = pow(smoothstep(.50, .78, patchy), 2.)*show;
    b = .62*body*mix(1., .40 + 1.15*patchy + 1.7*young, show);
    young *= b;
    `+f.slice(b)
 f=must(f,'col = mix(vColor, vec3(1.0, 0.73, 0.78), 0.15 + 0.2 *','col = mix(vColor, vec3(.86, .86, 1.04), 0.1 + 0.3 *')
 m.fragmentShader=f;m.needsUpdate=true
}
async function views(n,rows){
 const list=[]
 for(let i=0;i<n;i++){
  const v=new View(n,i,{name:'through',targetMpc:[0,0,0],rows,cells:[],outer:[]})
  await v.prepare();scenicSprites(v,rows);texture(v)
  v.renderer.setRenderTarget(v.target);await v.renderer.compileAsync(v.scene,v.camera);v.renderer.setRenderTarget(null)
  list.push(v)
 }
 return list
}
const unit=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export function pose(c){
 const back=unit(c.eye.map((x,k)=>x-c.look[k])),right=unit(cross(c.up,back))
 return {t:0,eye:c.eye,look:c.look,right,up:cross(back,right),back}
}
const at=c=>decision(pose(c),{...base,...c.style},1)
async function open({set,w=5760,h=1080,n=3}){
 size(w,h);const raw=await (await fetch('/'+set)).json()
 const rows=set==='sheet'?sheet(raw):filament(raw)
 st={set,rows,ctx:canvas(),views:await views(n,rows)}
 return {rows:rows.length,limit:st.views[0].limit}
}
const pick=(k,o)=>{const c={...compositions[k],...o};c.style={...compositions[k].style,...o?.style};check(c.set===st.set,'set');return c}
function frame(k,o={}){render(st.views,at(pick(k,o.pose)),st.ctx);return st.ctx.canvas.toDataURL(o.type??'image/jpeg',.95)}
// Every galaxy on screen: pixel, radius, distance. Used for composition records and labels.
function project(k,o){
 const c=pick(k,o),d=pose(c),s=c.style.grow??1
 return st.rows.map(m=>{
  const rel=m.p.clone().multiplyScalar(1e-6).sub(new V(...d.eye)),z=-rel.dot(new V(...d.back))
  const x=W/2+F*rel.dot(new V(...d.right))/z,y=H/2-F*rel.dot(new V(...d.up))/z
  return {key:m.key,context:!!m.context,x:Math.round(x),y:Math.round(y),px:+(F*s*m.r*1e-6/z).toFixed(1),mpc:+rel.length().toFixed(3),
   tilt:Math.round(Math.acos(Math.min(1,Math.abs(m.Y.dot(rel.normalize()))))*180/Math.PI),visible:z>0&&x>=0&&x<W&&y>=0&&y<H}
 }).filter(m=>m.visible).sort((a,b)=>b.px-a.px)
}
// One undivided 5760 px view against the three stitched displays, a repeat, a rebuild, and GPU rows against the input file.
async function verify(keys){
 const raw=await (await fetch('/'+st.set)).json(),list=st.set==='sheet'?raw:[...raw.members,...raw.context]
 const gpu=st.views.map(v=>{const a=v.layers.members.points.geometry.attributes;let p=0,n=0
  list.forEach((m,i)=>{p+=[0,1,2].every(k=>a.position.array[3*i+k]===Math.fround(m.p[k]*1e6));if(m.normal)n+=[0,1,2].reduce((s,k)=>s+a.gnormal.array[3*i+k]*m.normal[k],0)>.99999})
  return {count:a.position.count,position:p,measuredNormal:n}})
 const px=(vs,k)=>{render(vs,at(pick(k)),st.ctx);return st.ctx.getImageData(0,0,W,H).data}
 const one=await views(1,st.rows),first={},out={}
 for(const k of keys){
  const b=px(st.views,k),a=px(one,k);first[k]=hash(b);let peak=0,seam=0,differ=0,clipped=0,lit=0
  for(let i=0;i<a.length;i+=4){const e=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2])),x=(i/4)%W
   if(b[i]>=254&&b[i+1]>=254&&b[i+2]>=254)clipped++;if(b[i+1]>24)lit++
   if(e){differ++;peak=Math.max(peak,e);if(Math.min(Math.abs(x-W/3),Math.abs(x-2*W/3))<=64)seam=Math.max(seam,e)}}
  out[k]={peak,seam,differ,clipped,litPercent:+(100*lit/(W*H)).toFixed(2)}
 }
 for(const k of [...keys].reverse())out[k].repeat=hash(px(st.views,k))===first[k]
 for(const v of [...one,...st.views])v.dispose()
 st.views=await views(3,st.rows)
 for(const k of keys)out[k].rebuild=hash(px(st.views,k))===first[k]
 return {gpu,compositions:out}
}
const close=()=>{const r=st.views.map(v=>v.dispose());st=null;return r}
window.fixture={checks:true,open,frame,project,verify,close}
