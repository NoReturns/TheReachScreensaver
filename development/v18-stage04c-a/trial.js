import * as S from './scenic.js'
const c=S.concepts.through,now=()=>performance.now(),heap=()=>performance.memory.usedJSHeapSize
let views,mode,meta
const selected=['grid','hybrid','all','neutral']
async function rows(key,aggregate=false){
 const info=index[key],data=await S.fetchPack(key,info.sha256)
 return S.decode(data,0,info.rows,aggregate,meta.target)
}
async function setup(n){
 const original=['control','proposal'].includes(mode),joint=['equal',...selected].includes(mode)
 const region=original?await S.load('through'):{name:'through',cells:[],outer:[],targetMpc:meta.targetMpc,rows:await rows(joint?'joint':'region')}
 const shared=['dim','proposal'].includes(mode)?await S.loadContext():mode==='equal'||mode==='grid'&&n===1?await rows('equal',true):null
 const list=[],stats=[]
 for(let i=0;i<n;i++){
  const start=now(),label=n===1?'wide':['left','center','right'][i]
  const extra=shared??(mode==='grid'?await rows(label,true):mode==='hybrid'?await rows(label+'far',true):null)
  const detail=mode==='hybrid'?await rows(label+'near'):['neutral','all'].includes(mode)?await rows(n===1?'complete':label+'all'):[]
  const ready=now(),v=new S.View(n,i,{...region,rows:detail.length?region.rows.concat(detail):region.rows})
  await v.prepare(extra)
  const bytes=Object.values(v.layers).reduce((sum,s)=>sum+Object.values(s.points.geometry.attributes).reduce((a,b)=>a+b.array.byteLength,0),0)
  stats.push({load:ready-start,view:now()-ready,warm:v.ms,bytes,heap:heap()})
  list.push(v)
 }
 return {list,stats}
}
const at=t=>({...S.decision(S.pose(c,t),mode==='neutral'?{...c.style,env:0}:c.style),context:['dim','proposal'].includes(mode)?.4:1})
async function prepare(k){
 mode=k;S.size(5760,1080)
 const start=now(),before=heap()
 meta=await (await fetch('/manifest')).json()
 const {list,stats}=await setup(3)
 views=list
 const gl=list[0].gl
 return {total:now()-start,before,after:heap(),renderer:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),stats}
}
function sync(list){
 for(const {gl} of list){
  gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
  S.check(!gl.getError(),'gl')
 }
}
async function play(){
 const raf=[],blocked=[],cpu=[],counts=[],calls=[]
 for(let i=-12;i<180;i++){
  await new Promise(requestAnimationFrame)
  const start=now(),d=at(Math.max(0,i)*480/179)
  S.check(d.members===1,'unexpected transition')
  const r=views.map(v=>v.draw(d))
  if(i>=0){
   raf.push(start);cpu.push(now()-start);counts.push(r.map(x=>x.points))
   calls.push(views.map(v=>v.renderer.info.render.calls))
  }
 }
 sync(views)
 for(let i=-8;i<120;i++){
  const start=now(),d=at(Math.max(i,0)*480/119)
  for(const v of views)v.draw(d)
  sync(views)
  if(i>=0)blocked.push(now()-start)
  if(i%10===0)await new Promise(resolve=>setTimeout(resolve,0))
 }
 return {heap:heap(),counts:counts[0],calls:calls[0],raf:raf.slice(1).map((x,i)=>x-raf[i]),cpu,blocked}
}
async function compare(){
 const wide=(await setup(1)).list,one=S.canvas(),three=S.canvas(),images={},metrics=[]
 for(const t of [0,10,30,90,200,470,480]){
  const d=at(t)
  S.render(wide,d,one);S.render(views,d,three)
  const a=one.getImageData(0,0,S.W,S.H).data,b=three.getImageData(0,0,S.W,S.H).data
  let peak=0,seam=0,differ=0
  for(let i=0;i<a.length;i+=4){
   const e=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))
   if(e){
    peak=Math.max(peak,e);differ++
    const x=(i/4)%S.W
    if(Math.min(Math.abs(x-1920),Math.abs(x-3840))<=32)seam=Math.max(seam,e)
   }
  }
  metrics.push({t,peak,seam,differ})
  if([10,200,470].includes(t))images[t]=three.canvas.toDataURL()
 }
 return {metrics,images,cleanup:wide.map(v=>v.dispose())}
}
async function probe(){
 const results=[]
 for(const name of Object.keys(S.concepts)){
  const c=S.concepts[name],base=S.pose(c,0)
  S.size(name==='through'?5760:3840,name==='through'?1080:720)
  const list=await S.setup(1,await S.load(name)),ctx=S.canvas()
  for(const i of [0,3,6,9,12,15,18,21,24]){
   const range=640*(330/640)**(i/24),eye=base.look.map((x,k)=>x+base.back[k]*range)
   const d=S.decision({...base,eye},c.style)
   function measure(params){
    S.render(list,{...d,...params},ctx)
    const pixels=ctx.getImageData(0,0,S.W,S.H).data
    let sum=0,area=0,bright=0
    for(let j=1;j<pixels.length;j+=4){sum+=pixels[j];area+=pixels[j]>3;bright+=pixels[j]>200}
    return {mean:sum/(S.W*S.H),area,bright}
   }
   results.push({name,i,m:d.members,full:measure({members:1}),mixed:measure({}),coarse:measure({members:0}),
    narrow:measure({tight:.12}),zero:measure({tight:0}),late:measure({members:1-(1-d.members)*.1})})
  }
  list[0].dispose()
 }
 return results
}
window.fixture={checks:true,prepare,play,compare,close:()=>views.map(v=>v.dispose()),probe}
