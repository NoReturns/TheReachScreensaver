import * as S from './scenic.js'
import {unit,cross} from './concepts.js'
const poses={
 overview:[[0,0,112],[0,-6,-9],[-1,0,0]],
 approach:[[-6,62,6],[-13,-55,-15],[0,0,1]],
 interior:[[0,0,0],[-12,-70,-16],[0,0,1]],
 oblique:[[76,19,39],[-12,-13,-16],[0,0,1]]
}
const style={...S.concepts.through.style,env:0}
function shot([eye,look,north]){
 const back=unit(eye.map((x,i)=>x-look[i])),right=unit(cross(north,back))
 return S.decision({eye,look,back,right,up:cross(back,right)},style,1)
}
let rows,views,ctx
const now=()=>performance.now()
async function build(n){
 const list=[]
 for(let i=0;i<n;i++){
  const view=new S.View(n,i,{name:'through',targetMpc:[0,0,0],rows,cells:[],outer:[]})
  await view.prepare();list.push(view)
 }
 return list
}
async function prepare(){
 const start=now(),heap=performance.memory.usedJSHeapSize
 S.size(5760,1080)
 const m=await (await fetch('/manifest')).json(),bytes=await S.fetchPack('field',m.hashes['field.bin'])
 rows=S.decode(bytes,0,m.rows,false,null)
 S.check(new Set(rows.map(o=>o.source)).size===m.rows&&rows.every(o=>o.count===1)&&bytes.byteLength===56*m.rows,'identity')
 const loaded=now()
 views=await build(3);ctx=S.canvas()
 const gl=views[0].gl
 return {loadDecode:loaded-start,ms:now()-start,heapBefore:heap,heapAfter:performance.memory.usedJSHeapSize,
  renderer:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
  slices:views.map(v=>({warm:v.ms,target:[v.target.width,v.target.height],
   attributes:Object.values(v.layers.members.points.geometry.attributes).reduce((n,a)=>n+a.array.byteLength,0)}))}
}
function cost(){
 const samples=[],decisions=Object.values(poses).map(shot)
 for(let i=0;i<48;i++){
  const d=decisions[i%4],start=now()
  for(const v of views)v.draw(d)
  for(const {gl} of views){
   gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
   S.check(!gl.getError(),'WebGL')
  }
  if(i>=8)samples.push(now()-start)
 }
 samples.sort((a,b)=>a-b)
 return {samples:samples.length,p50:samples[19],p95:samples[37],max:samples[39],
  calls:views.map(v=>v.renderer.info.render.calls),points:views.map(v=>v.renderer.info.render.points)}
}
async function compare(){
 const wide=await build(1),one=S.canvas(),metrics={},images={}
 const pixels=c=>c.getImageData(0,0,S.W,S.H).data
 for(const [name,p] of Object.entries(poses)){
  const d=shot(p)
  S.render(views,d,ctx);images[name]=ctx.canvas.toDataURL()
  S.render(wide,d,one)
  const a=pixels(ctx),b=pixels(one)
  let peak=0,seam=0,differ=0
  for(let i=0;i<a.length;i+=4){
   const e=Math.max(...[0,1,2].map(j=>Math.abs(a[i+j]-b[i+j])))
   if(e){
    peak=Math.max(e,peak);differ++
    const x=(i/4)%S.W
    if(Math.min(Math.abs(x-1920),Math.abs(x-3840))<=32)seam=Math.max(e,seam)
   }
  }
  S.render(views,d,ctx)
  const repeat=S.fingerprint(a)===S.fingerprint(pixels(ctx))
  S.check(repeat,'unstable '+name)
  metrics[name]={peak,seam,differ,repeat}
 }
 return {metrics,images,wideCleanup:wide[0].dispose()}
}
window.fixture={checks:true,prepare,cost,compare,close:()=>views.map(v=>v.dispose())}
