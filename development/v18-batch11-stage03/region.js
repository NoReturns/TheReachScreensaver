import * as T from 'three'
import {Rng} from '../../../Universe/src/gen/SystemGenerator'
import {GalaxySprites} from '../../../Universe/src/render/GalaxySprites'
// V18 Stage 01 fork, rotated cells and complementary analytic profiles.
const N=10000,R=18000,step=210000,V=T.Vector3
const check=(ok,message)=>{if(!ok)throw Error(message)}
const gridAxes=new T.Quaternion().setFromEuler(new T.Euler(.51,.72,.38))
const bin=p=>p.toArray().map(x=>Math.floor(x/step)).join(',')
const key=p=>bin(p.clone().applyQuaternion(gridAxes))
function population(){
 const rng=new Rng(1801), u=()=>rng.next(), g=()=>u()+u()+u()+u()-2
 const fork=[[10,4,-3],[9,-4,2],[-11,-1,1]]
 const rows=[]
 for(let i=0;i<N;i++){
  const t=u(), arm=i%3
  let p=new V()
  if(i>0&&i<=5600){
   const w=.32+.24*Math.cos(t*16)**2
   p.fromArray(fork[arm]).multiplyScalar(t)
   p.add(new V(w*g(),w*g()+.61*Math.sin(t*6),w*g()+.94*Math.sin(t*8)))
  }else if(i>5600&&i<=9100){
   const k=i%10, w=.22+u()**2*1.1
   if(k>=6){
    const a=k===9?2:k-6, f=k===9?.82:.46
    p.fromArray(fork[a]).multiplyScalar(f)
    p.add(new V(0,.61*Math.sin(f*6),.94*Math.sin(f*8)))
   }
   p.add(new V(g(),g(),g()).multiplyScalar(w))
  }else if(i>9100) p.set(24*u()-12,13*u()-6.5,10*u()-5)
  // Keep a clear, finite corridor in front of the subject.
  if(i&&p.z>-.08&&Math.hypot(p.x,p.y)<.20+.12*Math.max(0,p.z))p.z=-.25-Math.abs(p.z)
  p.multiplyScalar(1e6)
  const angle=i?u()*Math.PI:.43,cos=i?.25+.75*u():.54
  const X=new V(Math.cos(angle),Math.sin(angle),0)
  const Y=new V(-X.y,X.x,0).multiplyScalar(Math.sqrt(1-cos*cos)).setZ(cos)
  const r=i?2200+7800*u()**2:R
  rows.push({id:i,p,X,Y,r,type:i&&u()<.35?0:2,arms:i?2+i%3:2,pitch:i?12+9*u():17,
   light:i?.13+1.3*(r/12000)**1.3:1.8,})
 }
 return rows
}
function grid(rows){
 const cells=new Map()
 for(const m of rows){
  const k=key(m.p)
  if(!cells.has(k))cells.set(k,{...m,p:new V(),light:0,ids:[],r:0,rgb:new V()})
  const a=cells.get(k)
  a.rgb.addScaledVector(m.type?new V(.92,.92,1):new V(1,.86,.68),m.light)
  a.ids.push(m.id);a.p.addScaledVector(m.p,m.light);a.light+=m.light
 }
 const seen=new Set()
 for(const [k,a] of cells){
  a.rgb.divideScalar(a.light);a.p.divideScalar(a.light)
  let variance=0,light=0
  for(const id of a.ids){
   const m=rows[id]
   check(!seen.has(id)&&key(m.p)===k,'cell ownership');seen.add(id)
   variance+=m.light*m.p.distanceToSquared(a.p);light+=m.light
  }
  check(Math.abs(light-a.light)<1e-8&&key(a.p)===k,'centroid')
  a.r=Math.sqrt(variance/light)
 }
 check(seen.size===N,'missing ID')
 for(const b of [-step,0,step]) for(const delta of [-.001,0,.001])
  check(bin(new V(b+delta,0,0))===[b/step-(delta<0?1:0),0,0].join(','),'boundary')
 return [...cells.values()]
}

function batch(rows,aggregate,scene,limit){
 const attr=(f,C=Float32Array)=>new C(rows.flatMap(f))
 const source={count:rows.length,catalogCount:0,positions:attr(m=>m.p.toArray()),radius:attr(m=>m.r),
  normal:attr(m=>m.Y.toArray()),major:attr(m=>m.X.toArray()),type:attr(m=>m.type,Uint8Array),
  pitch:attr(m=>m.pitch),arms:attr(m=>m.arms),seed:attr(m=>m.id+1801,Uint32Array),
  axisRatio:attr(m=>m.type?.09:.74),absMag:attr(m=>-21-2.5*Math.log10(m.light))}
 const s=new GalaxySprites(source,scene,limit)
 const mat=s.points.material
 // Same analytic profiles, with diagnostic exposure and complementary weights.
 function replace(a,b){
  check(mat.vertexShader.includes(a),'Unexpected Universe shader '+a)
  mat.vertexShader=mat.vertexShader.replace(a,b)
 }
 replace('float px = uPxPerRad * radius / d;', 'float px = uPxPerRad * radius / max(-mv.z*d/uSkyRadius, 1.0);')
 replace('float pxDraw = max(px, mix(1.0, 3.5, uBoost));',
  aggregate?`float pxDraw = sqrt(3.24+px*px*2.7);
    peak = pow(10.0,-0.4*(absMag+21.0))*uTierFade*1.4/(pxDraw*pxDraw);
    px=0.0;`:
  `float pxDraw = sqrt(3.24+px*px);
   float blend = smoothstep(1.5,5.0,px);
   float lum = pow(10.0,-0.4*(absMag+21.0));
   peak = lum*uTierFade*mix(1.4/(pxDraw*pxDraw),gtype<0.5?1.65:1.2,blend);
   `)

 replace('vScale = spritePx / pxDraw;', 'vScale = spritePx / (2.0*pxDraw);')
 replace('peak < 0.002','peak <= 0.0')

 if(aggregate){
  s.points.geometry.setAttribute('groupColor',new T.BufferAttribute(attr(m=>m.rgb.toArray()),3))
  replace('uniform vec3 uCamPc;', 'attribute vec3 groupColor; uniform vec3 uCamPc;')
  replace('vProc = gindex','vColor = groupColor; vProc = gindex')
  mat.fragmentShader=mat.fragmentShader.replace('col = mix(col, uTint.rgb, vProc);','col = vColor;')
 }else{
  mat.fragmentShader=mat.fragmentShader.replace('col = mix(col, uTint.rgb, vProc);','col = mix(col, vColor, small);')
 }
 mat.fragmentShader=mat.fragmentShader.replace('vec3(0.72, 0.8, 1.0)','vec3(0.38,0.65,1.0)')
  .replace('vec3(1.0, 0.85, 0.65)','vec3(1.0,0.74,0.44)')
 return s
}

export function region(scene,limit,rotation){
 const rows=population(), cells=grid(rows)
 for(const row of [...rows,...cells]){
  row.p.multiplyScalar(8).applyQuaternion(rotation)
  row.r*=8
  row.X=row.X.clone().applyQuaternion(rotation)
  row.Y=row.Y.clone().applyQuaternion(rotation)
 }
 return [batch(rows,false,scene,limit),batch(cells,true,scene,limit)]
}
