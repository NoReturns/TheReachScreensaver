// Isolated Boötes scenic fixture. Accepted 04B View and materials, accepted 05B-2A pack, one population for every view.
import * as S from './scenic.js'
import * as P from './path.js'
const now=()=>performance.now()
let rows,st
async function views(n){
 const list=[]
 for(let i=0;i<n;i++){const v=new S.View(n,i,{name:'through',targetMpc:[0,0,0],rows,cells:[],outer:[]});await v.prepare();list.push(v)}
 return list
}
async function open({w=5760,h=1080,n=3,route={},style={}}={}){
 const start=now();S.size(w,h)
 const m=await (await fetch('/manifest')).json(),bytes=await S.fetchPack('field',m.hashes['field.bin'])
 rows=S.decode(bytes,0,m.rows,false,null)
 S.check(rows.length===16860&&new Set(rows.map(o=>o.source)).size===m.rows&&rows.every(o=>o.count===1),'identity')
 const loaded=now()
 st={route:{...P.route,...route},style:{...P.style,...style},views:await views(n),ctx:S.canvas()}
 return {loadDecode:loaded-start,ms:now()-start,warm:st.views.map(v=>v.ms)}
}
const at=(t,{route,style}={})=>S.decision(P.pose(t,{...st.route,...route}),{...st.style,...style},1)
function frame(t,o={}){S.render(st.views,at(t,o),st.ctx);return st.ctx.canvas.toDataURL(o.type??'image/jpeg',.95)}
const close=()=>{const r=st.views.map(v=>v.dispose());st=null;return r}
function pixels(list,d,ctx){S.render(list,d,ctx);return ctx.getImageData(0,0,S.W,S.H).data}
function hash(x){let h=2166136261;for(const v of new Uint32Array(x.buffer))h=Math.imul(h^v,16777619);return h>>>0}
// Every galaxy on the GPU must still hold the accepted pack's bytes, in pack order.
async function attributes(){
 const m=await (await fetch('/manifest')).json(),b=await S.fetchPack('field',m.hashes['field.bin']),f=new Float32Array(b)
 const out=st.views.map(v=>{
  const g=v.layers.members.points.geometry,names=Object.keys(g.attributes),n=g.attributes.position.count,a=g.attributes.position.array
  let same=0
  for(let i=0;i<n;i++)if([0,1,2].every(k=>a[3*i+k]===f[14*i+2+k]))same++
  return {names,count:n,same}
 })
 return out
}
async function compare(times){
 const wide=await views(1),one=S.canvas(),metrics=[],seen={}
 for(const t of times){
  const d=at(t),b=pixels(st.views,d,st.ctx);seen[t]=hash(b)
  const a=pixels(wide,d,one);let peak=0,seam=0,differ=0;const light=[0,0,0]
  for(let i=0;i<a.length;i+=4){
   const e=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2])),x=(i/4)%S.W
   light[Math.floor(3*x/S.W)]+=b[i+1]
   if(e){peak=Math.max(peak,e);differ++;if(Math.min(Math.abs(x-S.W/3),Math.abs(x-2*S.W/3))<=32)seam=Math.max(seam,e)}
  }
  metrics.push({t,peak,seam,differ,light:light.map(x=>x/(S.W*S.H/3))})
 }
 const reversed=[...times].reverse().map(t=>hash(pixels(st.views,at(t),st.ctx))===seen[t])
 const cleanup=[...wide,...st.views].map(v=>v.dispose())
 st.views=await views(3)
 const restored=times.map(t=>hash(pixels(st.views,at(t),st.ctx))===seen[t])
 return {metrics,reversed,restored,cleanup}
}
function cost(){
 const ms=[];let last
 for(let i=-10;i<240;i++){
  const s=now(),d=at(Math.max(0,i)*P.seconds/239);last=st.views.map(v=>v.draw(d))
  for(const {gl} of st.views){gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));S.check(!gl.getError(),'gl')}
  if(i>=0)ms.push(now()-s)
 }
 const slow=ms.map((x,i)=>[i,+x.toFixed(1)]).filter(x=>x[1]>4)
 ms.sort((a,b)=>a-b)
 const bytes=st.views.map(v=>Object.values(v.layers.members.points.geometry.attributes).reduce((a,b)=>a+b.array.byteLength,0))
 return {slow,frames:ms.length,p50:ms[120],p95:ms[228],max:ms[239],bytes,points:last.map(x=>x.points),
  calls:st.views.map(v=>v.renderer.info.render.calls),heap:performance.memory.usedJSHeapSize}
}
window.fixture={checks:true,open,frame,close,compare,cost,attributes}
