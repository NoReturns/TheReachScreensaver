import {readFileSync as read,writeFileSync as write,mkdirSync,mkdtempSync,rmSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {spawn,spawnSync} from 'node:child_process'
import {createServer} from 'node:http'
import {fileURLToPath} from 'node:url'
import {rolldown} from '../../../../Universe/node_modules/rolldown/dist/index.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
// node run.mjs still 0,400,900 [w,h] | motion | checks | memory
const [mode,list='',dims='']=process.argv.slice(2)
if(!['still','motion','checks','memory','pace'].includes(mode))throw Error('unknown mode')
mkdirSync('evidence',{recursive:true});mkdirSync('../private/journey',{recursive:true})
const U='../../../../Universe/'
const bundle=await rolldown({input:'journey.js',platform:'browser',
 resolve:{alias:{three:resolve(U+'node_modules/three/build/three.module.js')}},
 transform:{define:Object.fromEntries(['BATCH1','BATCH2','BATCH3','INTEGRATION_COMA','INTEGRATION_SATURN','INTEGRATION_CANDIDATE'].map(k=>['__REACH_V18_'+k+'__','true']))},
 plugins:[{name:'raw',load(id){if(id.endsWith('?raw'))return 'export default '+JSON.stringify(read(id.slice(0,-4),'utf8'))}}]})
const code=(await bundle.generate({format:'es',codeSplitting:false})).output[0].code
await bundle.close()
const files=new Map([['/journey.js','import.meta.env={DEV:false};import.meta.glob=()=>({});'+code],['/','<script type=module src="/journey.js"></script>'],
 ['/data/stars.bin',read(U+'public/data/stars.bin')],...['cmb-512.f16','cmb-coarse-96.f16'].map(f=>['/assets/'+f,read('../assets/'+f)])])
const server=createServer((req,res)=>{
 if(!files.has(req.url)){res.writeHead(404).end();return}
 res.setHeader('Content-Type',req.url==='/'?'text/html':req.url.endsWith('.js')?'text/javascript':'application/octet-stream');res.end(files.get(req.url))
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const profile=mkdtempSync(resolve('../private/reach-b11-s04-'))
const edge=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--remote-debugging-pipe','--no-first-run',
 '--no-default-browser-check','--disable-background-networking','--disable-extensions','--user-data-dir='+profile,'about:blank'],
 {stdio:['ignore','ignore','ignore','pipe','pipe'],windowsHide:true})
let id=0,buffer='',sessionId
const pending=new Map()
const call=(method,params={},sid=sessionId)=>new Promise((resolve,reject)=>{
 pending.set(++id,{resolve,reject});edge.stdio[3].write(JSON.stringify({id,method,params,sessionId:sid})+'\0')
})
edge.stdio[4].setEncoding('utf8').on('data',s=>{
 buffer+=s
 for(let i;(i=buffer.indexOf('\0'))>=0;){
  const m=JSON.parse(buffer.slice(0,i));buffer=buffer.slice(i+1)
  if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result)}
  else if(m.method==='Runtime.exceptionThrown'||m.method==='Runtime.consoleAPICalled')console.log(JSON.stringify(m.params).slice(0,3000))
 }
})
const js=async expression=>{
 const r=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true})
 if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text)
 return r.result.value
}
const wait=ms=>new Promise(ok=>setTimeout(ok,ms)),save=(f,x)=>write('evidence/'+f,JSON.stringify(x))
const frame=(n,o={})=>js(`fixture.frame(${n},${JSON.stringify(o)})`)
try{
 const targetId=(await call('Target.getTargets')).targetInfos.find(t=>t.type==='page').targetId
 sessionId=(await call('Target.attachToTarget',{targetId,flatten:true})).sessionId
 await call('Runtime.enable')
 await call('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'})
 for(let i=0;i<100;i++){if(await js('!!window.fixture'))break;await wait(100)}
 const [w,h]=dims?dims.split(',').map(Number):[1280,720]
 const setup=await js(`fixture.setup(${w},${h})`)
 console.log(mode,JSON.stringify(setup))
 const last=await js('fixture.LAST'),turn=last/2
 if(mode==='still')for(const n of list.split(',').map(Number)){
  const r=await frame(n,{capture:true,cmbOnly:!!process.env.CMBONLY});write(`../private/journey/f${String(n).padStart(4,'0')}.png`,Buffer.from(r.image,'base64'))
  console.log(n,'D',r.state.D.toExponential(2),JSON.stringify(r.px))
 }
 if(mode==='motion'){
  const ff=spawn(process.env.FFMPEG||join(process.env.USERPROFILE,'Downloads/ffmpeg/ffmpeg.exe'),['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','png','-i','-',
   '-c:v','libx264','-preset','medium','-threads','4','-pix_fmt','yuv420p','-crf','19','-movflags','+faststart','evidence/journey.mp4'],{windowsHide:true,stdio:['pipe','ignore','inherit']})
  const done=new Promise(ok=>ff.on('close',ok)),trace=[],t=Date.now()
  for(let n=0;n<=last;n++){
   const {image,...r}=await frame(n,{capture:true});trace.push(r)
   if(!ff.stdin.write(Buffer.from(image,'base64')))await new Promise(ok=>ff.stdin.once('drain',ok))
   if(n%300===0)console.log(n,((Date.now()-t)/1000|0)+'s')
  }
  ff.stdin.end();if(await done)throw Error('encoding')
  save('motion.json',{setup,trace})
 }
 if(mode==='checks'){
  const out={setup}
  out.pace=await js('fixture.pace()')
  // Fresh process, arbitrary order. Compared with the motion trace by verify.py.
  out.cold=[];for(const n of [3001,90,1800,2450,333,1700,3600,1222,0])out.cold.push(await frame(n))
  // Three windows of one 3840x720 panorama against a single render of the same view.
  out.panorama=[]
  for(const n of [300,700,1100,1800]){
   await js('fixture.size(3840,720,{total:3840,x:0,pad:64})')
   write(`../private/journey/pano-${n}.png`,Buffer.from((await frame(n,{capture:true,measure:false})).image,'base64'))
   const y=[]
   for(let k=0;k<3;k++){
    await js(`fixture.size(1280,720,{total:3840,x:${k*1280},pad:64})`)
    const r=await frame(n,{capture:true});y.push(r.px.Y)
    write(`../private/journey/pano-${n}-${k}.png`,Buffer.from(r.image,'base64'))
   }
   out.panorama.push({n,Y:y})
  }
  save('checks.json',out)
 }
 if(mode==='pace'&&list)for(const n of list.split(','))console.log('profile',n,JSON.stringify(await js(`fixture.profile(${n})`)))
 else if(mode==='pace')for(let k=0;k<3;k++)console.log('pace',JSON.stringify((await js('fixture.pace()')).map(r=>[r.n,+r.gpuMs.toFixed(1)])))
 if(mode==='memory'){
  const sample=l=>{if(spawnSync('powershell',['-NoProfile','-File','../baseline.ps1','J-'+l],{windowsHide:true,stdio:'inherit'}).status)throw Error(l)}
  for(const n of [0,560,1100,turn,last]){await frame(n);sample(String(n))}
 }
 const disposed=await js('fixture.dispose()');console.log('disposed',JSON.stringify(disposed))
 if(mode==='motion')save('disposed.json',disposed)
}finally{
 server.close();sessionId=undefined
 await Promise.race([call('Browser.close').catch(()=>{}),wait(1500)])
 if(edge.exitCode===null)await Promise.race([new Promise(ok=>edge.once('exit',ok)),wait(2400)])
 if(edge.exitCode!==null)rmSync(profile,{recursive:true,force:true,maxRetries:4})
}
