// Candidate fixture. Accepted 04B View and materials, 04C-A prepared individual populations.
import * as S from './scenic.js'
import * as P from './path.js'
const style=P.original.style
// env is the weight of the density-dependent gain. Exposure, layer gain and every other response stay fixed.
export const looks={baseline:{},modest:{env:.85},off:{env:0}}
const now=()=>performance.now()
let meta,st
async function rows(key){const i=index[key];return S.decode(await S.fetchPack(key,i.sha256),0,i.rows,false,meta.target)}
// population: original = 04B pack with aggregates. old = 04C-A selection. new = this stage's selection. full = all 153,806.
async function views(n,population,once={}){
 if(population==='original'){const region=await S.load('through');return S.setup(n,region)}
 const joint=once.joint??=await rows('oldjoint'),list=[]
 for(let i=0;i<n;i++){
  const key=population==='full'?'oldcomplete':population+['left','center','right'][i]+(population==='old'?'all':'')
  if(!/full|region/.test(population)&&n!==3)throw Error('sliced population')
  const extra=population==='region'?[]:population==='full'?(once.full??=await rows(key)):await rows(key)
  const v=new S.View(n,i,{name:'through',cells:[],outer:[],targetMpc:meta.targetMpc,rows:joint.concat(extra)})
  await v.prepare();list.push(v)
 }
 return list
}
async function open({w=5760,h=1080,n=3,population='new',camera='refined',look='baseline'}={}){
 meta=await (await fetch('/manifest')).json();S.size(w,h)
 const start=now();st={camera,look,population,views:await views(n,population),ctx:S.canvas()}
 return {ms:now()-start,points:st.views.map(v=>Object.values(v.layers).reduce((s,l)=>s+l.points.geometry.attributes.position.count,0))}
}
function at(t,{camera=st.camera,look=st.look,custom,add}={}){
 const p=custom?P.pose(t,{...P.reveal,...custom}):camera==='original'?P.originalPose(t):P.pose(t)
 const d=S.decision(p,{...style,...looks[look],...add})
 S.check(d.members===1,'aggregate regime at '+t+' range '+d.range);return d
}
function frame(t,o={}){S.render(st.views,at(t,o),st.ctx);return st.ctx.canvas.toDataURL(o.type??'image/jpeg',.95)}
const close=()=>{const r=st.views.map(v=>v.dispose());st=null;return r}
function pixels(list,d,ctx){S.render(list,d,ctx);return ctx.getImageData(0,0,S.W,S.H).data}
function hash(x){let h=2166136261;const u=new Uint32Array(x.buffer);for(const v of u)h=Math.imul(h^v,16777619);return h>>>0}
// Selected slices against one wide render of all 153,806 galaxies, then repeat and rebuild.
async function compare(times){
 const wide=await views(1,'full'),one=S.canvas(),metrics=[],seen={},images={}
 for(const t of times){
  const d=at(t),b=pixels(st.views,d,st.ctx);seen[t]=hash(b)
  const a=pixels(wide,d,one)
  let peak=0,seam=0,differ=0,light=0
  for(let i=0;i<a.length;i+=4){
   const e=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));light+=b[i+1]
   if(e){peak=Math.max(peak,e);differ++;const x=(i/4)%S.W;if(Math.min(Math.abs(x-S.W/3),Math.abs(x-2*S.W/3))<=32)seam=Math.max(seam,e)}
  }
  metrics.push({t,peak,seam,differ,mean:light/(S.W*S.H)})
 }
 const t=44,crop=document.createElement('canvas');crop.width=1280;crop.height=800
 pixels(st.views,at(t),st.ctx);pixels(wide,at(t),one);const g=crop.getContext('2d')
 g.drawImage(one.canvas,S.W/3-640,340,1280,395,0,0,1280,395);g.drawImage(st.ctx.canvas,S.W/3-640,340,1280,395,0,405,1280,395)
 images.seam=crop.toDataURL()
 const reversed=[...times].reverse().map(t=>hash(pixels(st.views,at(t),st.ctx))===seen[t])
 const cleanup=[...wide,...st.views].map(v=>v.dispose())
 st.views=await views(3,st.population)
 const restored=times.map(t=>hash(pixels(st.views,at(t),st.ctx))===seen[t])
 return {metrics,reversed,restored,cleanup,images}
}
function cost(){
 const sync=()=>{for(const {gl} of st.views){gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));S.check(!gl.getError(),'gl')}}
 const ms=[];let last
 for(let i=-10;i<240;i++){const s=now(),d=at(Math.max(0,i)*480/239);last=st.views.map(v=>v.draw(d));sync();if(i>=0)ms.push(now()-s)}
 ms.sort((a,b)=>a-b)
 const bytes=st.views.map(v=>Object.values(v.layers).reduce((n,l)=>n+Object.values(l.points.geometry.attributes).reduce((a,b)=>a+b.array.byteLength,0),0))
 return {frames:ms.length,p50:ms[120],p95:ms[228],max:ms[239],bytes,points:last.map(x=>x.points),calls:st.views.map(v=>v.renderer.info.render.calls),warm:st.views.map(v=>v.ms),heap:performance.memory.usedJSHeapSize}
}
window.fixture={checks:true,open,frame,close,compare,cost}
