// V18 development host page for the Sol-to-CMB journey: outward journey, observation at the microwave sky, loop.
// Runs inside the integration planner's index.html when the native host passes the development profile id
// cmb-journey-<journey seconds>-<observation seconds>. It reads no itinerary, checkpoint or timing file and
// writes no browser storage. The primary display owns the clock; the others draw the time it publishes.
import {journey} from './journey.js'
import {readReachPanorama} from '../../../../Universe/src/reach/ReachPanorama'
import {formatCountdown,readCountdownContract,resolveCountdownPosition} from '../../../../Universe/src/reach/ReachCountdownOverlay'

const DEG=Math.PI/180,FADE_IN=1.5,FADE_OUT=2
const DRIFT=.1*DEG,DRIFT_EASE=40      // the accepted Saturn observation drift: 0.1 deg/s, eased in over 40 s
const PAD=256                         // half the largest splat, in canvas pixels
const READY_BOUND=20000,SETTLE=1500   // bounded wait for the other displays
const params=new URLSearchParams(location.search)
const id=/^cmb-journey-(\d{2,4})-(\d{1,4})$/.exec(params.get('reachTimingProfile')??'')
// Canvas pixels per display pixel (development override for measurement: reachCmbScale).
const K=Math.min(1,Math.max(.25,Number(params.get('reachCmbScale'))||1))

const fail=error=>{
 console.error('CMB journey failed',error)
 document.documentElement.classList.add('reach-load-error')
 const text=document.querySelector('#loader .loader-text')
 if(text)text.textContent='The CMB journey could not start: '+(error?.message??error)
}
try{start().catch(fail)}catch(error){fail(error)}

async function start(){
 if(!id)throw Error('expected cmb-journey-<journey seconds>-<observation seconds>')
 const J=Number(id[1]),O=Number(id[2])
 if(J<20||J>1800||O<5||O>3600)throw Error('duration out of range')
 const CYCLE=J+O+FADE_OUT
 document.body.classList.add('reach-mode')
 document.getElementById('ui')?.setAttribute('inert','')
 document.title='The Reach Screensaver'
 const panorama=readReachPanorama(),primary=panorama?.isPrimaryDisplay!==false
 const canvas=journey.renderer.domElement
 canvas.style.opacity='0'
 document.documentElement.style.background=document.body.style.background='#000'
 // Composition: Sol and the axis of travel stand at the centre of the primary display, as for every destination.
 let shift=panorama&&primary?panorama.viewportOffsetX+panorama.viewportWidth/2-panorama.totalPanoramaWidth/2:0
 // The host fixes the vertical slice, so where the primary is not level with the middle of the desktop the shared
 // camera is pitched instead; otherwise the Milky Way's centre falls above the owner's centre display.
 let pitch=panorama&&primary?Math.atan((panorama.viewportOffsetY+panorama.viewportHeight/2-panorama.totalPanoramaHeight/2)
  /(panorama.totalPanoramaHeight/2/Math.tan(journey.camera.fov*DEG/2))):0
 const slice=()=>panorama&&{total:panorama.totalPanoramaWidth*K,totalH:panorama.totalPanoramaHeight*K,
  x:(panorama.viewportOffsetX-shift)*K,y:panorama.viewportOffsetY*K,pad:PAD}
 const dims=()=>panorama?[panorama.viewportWidth,panorama.viewportHeight].map(v=>Math.round(v*K))
  :[innerWidth,innerHeight].map(v=>Math.max(1,Math.round(v*Math.min(devicePixelRatio||1,2)*K)))

 const hud=hudFor()
 let sequence=0,t=-1,shown=null,frames=0,ready=false,started=false,closed=false,cycle=0,last=0,held=null,paused=false,lost=0,setup=null
 const intervals=[]
 canvas.addEventListener('webglcontextlost',()=>{lost++;console.error('CMB journey: WebGL context lost')})

 // Native startup validation reads this five seconds after navigation; it must report the slice really applied.
 if(panorama)Object.defineProperty(window,'__reachPanoramaStatus',{configurable:false,value:()=>{
  const v=journey.applied(),gl=journey.renderer.getContext()
  return {primary,sequence,countdown:document.getElementById('reach-countdown')!==null,viewport:[innerWidth,innerHeight],
   viewOffset:v&&{enabled:true,fullWidth:Math.round(v.fullWidth/K),fullHeight:Math.round(v.fullHeight/K),offsetX:v.offsetX/K,
    offsetY:Math.round(v.offsetY/K),width:Math.round(v.width/K),height:Math.round(v.height/K)},
   compositionShiftX:shift,compositionPitch:pitch,canvas:[canvas.width,canvas.height],
   drawingBuffer:{width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,viewport:[...gl.getParameter(gl.VIEWPORT)],scissor:[...gl.getParameter(gl.SCISSOR_BOX)]},
   contract:panorama,developerProjection:null}
 }})
 Object.defineProperty(window,'__reachCmbJourney',{configurable:false,value:{
  status:()=>({ready,started,t,cycle,frames,sequence,journeySeconds:J,observationSeconds:O,primary,lost,shown,setup,
   memory:{...journey.renderer.info.memory},
   storage:Object.keys(localStorage).length}),
  /** Validation only (primary): hold the clock at t seconds, or null to resume. */
  hold(at){held=at;return true},
  /** Composition of another layout, so one full-desktop render can be compared with the display slices. */
  compose(x,angle){shift=x;pitch=angle;journey.size(...dims(),slice());return true},
  /** Redraw the current state n times and return each GPU time; drawing on this page pauses meanwhile. */
  async gpu(n=8){const r=[];paused=true;for(let i=0;i<n;i++)r.push(await journey.gpuTime(()=>draw(t)));paused=false;return r},
  pause(on){paused=on;return true},
  intervals(){return intervals.splice(0)},
 }})

 const channel=panorama&&new BroadcastChannel('reach-cmb-journey-'+panorama.sessionId)
 const me=panorama?panorama.viewportOffsetX+','+panorama.viewportOffsetY:'0,0',others=new Map()
 let received=null
 if(channel)channel.onmessage=({data:m})=>{
  if(primary){if(m.kind==='display')others.set(m.me,m.ready);return}
  if(m.kind==='frame'&&m.sequence>sequence)received=m
 }
 const announce=()=>{if(!closed&&!primary&&!received)channel.postMessage({kind:'display',me,ready})}
 announce();const beat=primary?0:setInterval(announce,200)

 const stop=()=>{
  if(closed)return
  closed=true;clearInterval(beat);channel?.close()
  if(ready){journey.dispose();journey.renderer.forceContextLoss()}
 }
 addEventListener('pagehide',stop)

 const begun=performance.now()
 setup=await journey.setup(...dims(),slice()||undefined)
 if(closed)return
 if(setup.programErrors.length)throw Error('shader program: '+JSON.stringify(setup.programErrors).slice(0,400))
 journey.release()
 if(!panorama)addEventListener('resize',()=>{if(!closed)journey.size(...dims())})
 ready=true;announce()
 document.getElementById('loader')?.classList.add('done')
 if(primary&&panorama){
  const bound=performance.now()+READY_BOUND
  while(performance.now()<bound&&(performance.now()-begun<SETTLE||[...others.values()].includes(false)))await new Promise(ok=>setTimeout(ok,50))
  if([...others.values()].includes(false))console.warn('CMB journey: started before every display was ready')
 }
 requestAnimationFrame(loop)

 function loop(now){
  if(closed)return
  requestAnimationFrame(loop)
  if(paused){last=now;return}
  if(last){intervals.push(now-last);if(intervals.length>20000)intervals.splice(0,10000)}
  if(primary){
   // One clock. A stall advances it by at most 100 ms, so playback never jumps.
   if(held!==null)t=held
   else if(!started)t=0
   else t+=Math.min(.1,(now-last)/1000)
   if(t>=CYCLE){t=0;cycle++}
   started=true;sequence++
   channel?.postMessage({kind:'frame',sequence,t,cycle,shift,pitch})
  }else{
   if(!received||received.sequence===sequence){last=now;return}
   sequence=received.sequence;t=received.t;cycle=received.cycle;pitch=received.pitch;started=true
   if(received.shift!==shift){shift=received.shift;journey.size(...dims(),slice())}
  }
  last=now;draw(t)
 }
 function draw(t){
  const n=journey.TURN*Math.min(1,Math.max(0,t/J)),s=Math.max(0,t-J),u=Math.min(1,s/DRIFT_EASE)
  const turn=DRIFT*(DRIFT_EASE*(u**3-u**4/2)+Math.max(0,s-DRIFT_EASE))
  const r=journey.frame(n,{measure:false,turn,pitch})
  shown={n,D:r.state.D,cmb:r.state.cmb,turn,eye:r.eye};frames++
  canvas.style.opacity=String(Math.min(1,t/FADE_IN,Math.max(0,(CYCLE-t)/FADE_OUT)))
  hud?.(t,r.state)
 }
 function hudFor(){
  const contract=primary&&readCountdownContract(!panorama)
  if(!contract)return null
  const position=resolveCountdownPosition(contract.position,0),text={}
  const add=(name,at)=>{const e=document.createElement('div');e.id=name;e.dataset.position=at;e.setAttribute('aria-hidden','true');document.body.append(e);text[name]=e}
  add('reach-countdown',position);add('reach-odometer',(position.startsWith('top')?'bottom':'top')+position.slice(position.indexOf('-')))
  return (t,state)=>{
   const out=t<J,a=`${out?'CRUISE':'OBSERVE'}: COSMIC MICROWAVE BACKGROUND ${formatCountdown(out?J-t:J+O-t)}`
   const b=`${distance(state.D)} FROM SOL`+(state.cmb>0?'\nIllustrative scale journey. Observed CMB (WMAP), symbolic colour.':'\nIllustrative scale journey from Sol.')
   if(text['reach-countdown'].textContent!==a)text['reach-countdown'].textContent=a
   if(text['reach-odometer'].textContent!==b)text['reach-odometer'].textContent=b
  }
 }
}
function distance(pc){
 if(pc<.05)return Math.round(pc*206264.8).toLocaleString('en-US')+' AU'
 for(const [unit,size] of [['Gpc',1e9],['Mpc',1e6],['kpc',1e3],['pc',1]])if(pc>=size||unit==='pc')return (pc/size).toPrecision(2)*1+' '+unit
}
