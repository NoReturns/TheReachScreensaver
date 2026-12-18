import {readFileSync as read,writeFileSync as write,mkdirSync,mkdtempSync,rmSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {spawn,spawnSync} from 'node:child_process'
import {createServer} from 'node:http'
import {fileURLToPath} from 'node:url'
import {rolldown} from '../../../Universe/node_modules/rolldown/dist/index.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
// node run.mjs still A,B 0,300 | motion A | checks | memory A
const [mode,arg='A,B,C',list='']=process.argv.slice(2)
if(!['still','motion','checks','memory','parity'].includes(mode))throw Error('unknown mode')
mkdirSync('evidence',{recursive:true});mkdirSync('private',{recursive:true})
const bundle=await rolldown({input:'fixture.js',platform:'browser',
 resolve:{alias:{three:resolve('../../../Universe/node_modules/three/build/three.module.js')}},
 transform:{define:Object.fromEntries(['BATCH1','BATCH2','BATCH3','INTEGRATION_COMA','INTEGRATION_SATURN','INTEGRATION_CANDIDATE'].map(k=>['__REACH_V18_'+k+'__','true']))},
 plugins:[{name:'raw',load(id){if(id.endsWith('?raw'))return 'export default '+JSON.stringify(read(id.slice(0,-4),'utf8'))}}]})
const code=(await bundle.generate({format:'es',codeSplitting:false})).output[0].code
await bundle.close()
const files=new Map([['/fixture.js','import.meta.env={DEV:false};import.meta.glob=()=>({});'+code],['/','<script type=module src="/fixture.js"></script>'],
 ...['cmb-512.f16','cmb-coarse-96.f16'].map(f=>['/assets/'+f,read('assets/'+f)])])
const server=createServer((req,res)=>{
 if(!files.has(req.url)){res.writeHead(404).end();return}
 res.setHeader('Content-Type',req.url==='/'?'text/html':req.url.endsWith('.js')?'text/javascript':'application/octet-stream');res.end(files.get(req.url))
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const profile=mkdtempSync(resolve('private/reach-b11-s04-'))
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
const frame=(n,t,o={})=>js(`fixture.frame(${n},'${t}',${JSON.stringify(o)})`)
try{
 const targetId=(await call('Target.getTargets')).targetInfos.find(t=>t.type==='page').targetId
 sessionId=(await call('Target.attachToTarget',{targetId,flatten:true})).sessionId
 await call('Runtime.enable')
 await call('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'})
 for(let i=0;i<100;i++){if(await js('!!window.fixture'))break;await wait(100)}
 const setup=await js('fixture.setup()')
 console.log(mode,arg,JSON.stringify(setup))
 const last=await js('fixture.LAST'),turn=last/2
 if(mode==='still')for(const t of arg.split(','))for(const n of list.split(',').map(Number)){
  const r=await frame(n,t,{capture:true});write(`private/${t}-${n}.png`,Buffer.from(r.image,'base64'));console.log(t,n,r.d|0,JSON.stringify(r.px))
 }
 if(mode==='motion'){
  const ff=spawn(process.env.FFMPEG||join(process.env.USERPROFILE,'Downloads/ffmpeg/ffmpeg.exe'),['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','png','-i','-',
   '-c:v','libx264','-preset','medium','-threads','4','-pix_fmt','yuv420p','-crf','17','-movflags','+faststart',`evidence/treatment-${arg}.mp4`],{windowsHide:true,stdio:['pipe','ignore','inherit']})
  const done=new Promise(ok=>ff.on('close',ok)),trace=[]
  for(let n=0;n<=last;n++){
   const {image,...r}=await frame(n,arg,{capture:true});trace.push(r)
   if(!ff.stdin.write(Buffer.from(image,'base64')))await new Promise(ok=>ff.stdin.once('drain',ok))
  }
  ff.stdin.end();if(await done)throw Error('encoding')
  save(`motion-${arg}.json`,{setup,trace})
 }
 if(mode==='memory'){
  const sample=l=>{if(spawnSync('powershell',['-NoProfile','-File','baseline.ps1',arg+'-'+l],{windowsHide:true,stdio:'inherit'}).status)throw Error(l)}
  for(const n of [0,330,turn,last]){await frame(n,arg);sample(String(n))}
 }
 if(mode==='parity'){
  await js('fixture.size(960,540)')
  for(const n of [60,75,90,105,120,140,160,190,220,239]){const a=(await frame(n,'A',{off:true})).px,b=(await frame(n,'A')).px
   console.log(n,(b.Y/a.Y).toFixed(2),(b.coverage/a.coverage).toFixed(2),a.blockContrast.toFixed(3),b.blockContrast.toFixed(3))}
  // Outer-display luminance, left / centre / right of a 3840x720 panorama, Stage 03 then refined.
  for(const n of [60,120,160,200,239]){const r=[];for(const off of [true,false])for(const x of [0,1280,2560]){await js(`fixture.size(1280,720,{total:3840,x:${x},pad:64})`);r.push((await frame(n,'A',{off})).px.Y*1e4|0)}
   console.log('panorama',n,r.join(' '))}
 }
 if(mode==='checks'){
  const meta=JSON.parse(read('assets/cmb.json')),out={setup}
  out.sky=(await js(`fixture.probeSky(${JSON.stringify(meta.probes.map(p=>p.v))})`)).map((g,i)=>({gpu:g,cpu:[meta.probes[i].uk,meta.probes[i].coarseUk]}))
  out.precision=await js('fixture.precision()')
  out.pace={};for(const t of 'ABC')out.pace[t]=await js(`fixture.pace('${t}')`)
  // Fresh process, arbitrary order. Compared with the motion traces by verify.py.
  out.cold=[];for(const [n,t] of [[547,'C'],[90,'A'],[690,'B'],[1021,'B'],[333,'A'],[700,'C'],[1380,'A'],[480,'B']])out.cold.push(await frame(n,t))
  // Accepted Stage 03 pixels at its own size.
  await js('fixture.size(960,540)')
  out.stage03=[];for(const n of [0,20,40,60,90,120,160])out.stage03.push({n,off:(await frame(n,'A',{off:true})).px,on:(await frame(n,'A')).px})
  out.outer=[];for(const n of [60,90,120,160,200,239]){const r={n};for(const off of [true,false]){const k=off?'stage03':'refined';r[k]=[];for(const x of [0,1280,2560]){await js(`fixture.size(1280,720,{total:3840,x:${x},pad:64})`);r[k].push((await frame(n,'A',{off})).px.Y)}}out.outer.push(r)}
  // Three windows of one 3840x720 panorama against a single render of the same view.
  out.panorama=[]
  for(const t of 'ABC')for(const n of [160,400,560,690]){
   await js('fixture.size(3840,720,{total:3840,x:0,pad:64})')
   write(`private/pano-${t}-${n}.png`,Buffer.from((await frame(n,t,{capture:true,measure:false})).image,'base64'))
   for(let k=0;k<3;k++){
    await js(`fixture.size(1280,720,{total:3840,x:${k*1280},pad:64})`)
    write(`private/pano-${t}-${n}-${k}.png`,Buffer.from((await frame(n,t,{capture:true,measure:false})).image,'base64'))
   }
   out.panorama.push([t,n])
  }
  save('checks.json',out)
 }
 const disposed=await js('fixture.dispose()');console.log('disposed',disposed)
 if(mode==='motion')save(`disposed-${arg}.json`,disposed)
}finally{
 server.close();sessionId=undefined
 await Promise.race([call('Browser.close').catch(()=>{}),wait(1500)])
 if(edge.exitCode===null)await Promise.race([new Promise(ok=>edge.once('exit',ok)),wait(2400)])
 if(edge.exitCode!==null)rmSync(profile,{recursive:true,force:true,maxRetries:4})
}
