// Focused Stage 04B checks. Alignment, shared decision, reversal, restoration, handoff.
import * as S from './scenic.js'
const {check}=S
function compare(a,b){
 const w=S.W,h=S.H,x=a.getImageData(0,0,w,h).data,y=b.getImageData(0,0,w,h).data
 let peak=0,seamPeak=0,differ=0,hash=2166136261,light=0
 for(let i=0;i<x.length;i+=4){
  const e=Math.max(Math.abs(x[i]-y[i]),Math.abs(x[i+1]-y[i+1]),Math.abs(x[i+2]-y[i+2])),c=(i/4)%w
  if(e){differ++;peak=Math.max(peak,e);if(Math.min(Math.abs(c-w/3),Math.abs(c-2*w/3))<=32)seamPeak=Math.max(seamPeak,e)}
  light+=y[i+1];hash=Math.imul(hash^(y[i]+(y[i+1]<<8)+(y[i+2]<<16)),16777619)
 }
 return {peak,seamPeak,differ,mean:light/(w*h),hash:hash>>>0}
}
async function checks(){
 const images={},log=[],handoff=[],cleanup=[],restored=[],reversed=[]
 for(const name of Object.keys(S.concepts)){
  S.size(name==='through'?5760:3840,name==='through'?1080:720)
  const c=S.concepts[name],region=await S.load(name)
  const wide=await S.setup(1,region);let tiles=await S.setup(3,region)
  const one=S.canvas(),three=S.canvas()
  const probe=(label,p,members)=>{
   const d=S.decision(p,c.style,members)
   S.render(wide,d,one);S.render(tiles,d,three)
   const e=compare(one,three);check(e.peak<=1,'panorama '+name+label+JSON.stringify(e))
   log.push({name,label,members:d.members,...e});return e
  }
  const times=[0,10,30,90,240,470],seen={}
  for(const t of times)seen[t]=probe('t'+t,S.pose(c,t)).hash
  for(const t of [...times].reverse())reversed.push(probe('reverse'+t,S.pose(c,t)).hash===seen[t])
  // The scenic approaches start inside the member range. Extend the same approach line
  // outward to exercise the aggregate handoff that a longer approach would cross.
  const base=S.pose(c,0),n=24
  let last
  for(let i=0;i<=n;i++){
   const r=640*(330/640)**(i/n),eye=base.look.map((x,k)=>x+base.back[k]*r)
   const p={...base,eye},mixed=probe('handoff'+i,p),full=i%6?null:probe('members'+i,p,1)
   handoff.push({name,i,range:r,members:S.decision(p,c.style).members,mean:mixed.mean,step:last===undefined?0:Math.abs(mixed.mean-last),full:full?.mean})
   last=mixed.mean
  }
  cleanup.push(...tiles.map(v=>v.dispose()))
  tiles=await S.setup(3,region)
  for(const t of [10,240])restored.push(probe('restore'+t,S.pose(c,t)).hash===seen[t])
  if(name==='through'){
   const pair=document.createElement('canvas');pair.width=1200;pair.height=1080
   const g=pair.getContext('2d');g.drawImage(one.canvas,S.W/3-600,0,1200,540,0,0,1200,540);g.drawImage(three.canvas,S.W/3-600,0,1200,540,0,540,1200,540)
   images.seam=pair.toDataURL()
  }
  cleanup.push(...tiles.map(v=>v.dispose()),...wide.map(v=>v.dispose()))
 }
 check(reversed.every(Boolean)&&restored.every(Boolean),'determinism')
 return {images,log,handoff,reversed,restored,cleanup,summary:{probes:log.length,peak:Math.max(...log.map(x=>x.peak)),
  seamPeak:Math.max(...log.map(x=>x.seamPeak)),reversed:reversed.length,restored:restored.length,maxHandoffStep:Math.max(...handoff.map(x=>x.step))}}
}
window.fixture.checks=checks
