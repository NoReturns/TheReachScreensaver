import {readFileSync as read,writeFileSync as write,mkdirSync,mkdtempSync,rmSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {spawn,spawnSync} from 'node:child_process'
import {createServer} from 'node:http'
import {rolldown} from '../../../Universe/node_modules/rolldown/dist/index.mjs'
const mode=process.argv[2]||'cold', out='evidence'
if(!['cold','control','candidate','motion','probe'].includes(mode))throw Error('unknown mode')
mkdirSync(out,{recursive:true})
mkdirSync('private',{recursive:true})
const bundle=await rolldown({input:'fixture.js',platform:'browser',
 resolve:{alias:{three:resolve('../../../Universe/node_modules/three/build/three.module.js')}},
 transform:{define:Object.fromEntries(['BATCH1','BATCH2','BATCH3','INTEGRATION_COMA','INTEGRATION_SATURN','INTEGRATION_CANDIDATE'].map(k=>['__REACH_V18_'+k+'__','true']))},
 plugins:[{name:'raw',load(id){if(id.endsWith('?raw'))return 'export default '+JSON.stringify(read(id.slice(0,-4),'utf8'))}}]})
const code=(await bundle.generate({format:'es',codeSplitting:false})).output[0].code
await bundle.close()
const files=new Map([['/fixture.js','import.meta.env={DEV:false};import.meta.glob=()=>({});'+code],['/','<script type=module src="/fixture.js"></script>']])
const server=createServer((req,res)=>{
 if(!files.has(req.url)){res.writeHead(404).end();return}
 res.setHeader('Content-Type',req.url==='/'?'text/html':'text/javascript')
 res.end(files.get(req.url))
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const profile=mkdtempSync(resolve('private/reach-b11-s03-'))
const edge=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',[
 '--headless=new','--remote-debugging-pipe','--no-first-run','--no-default-browser-check',
 '--disable-background-networking','--disable-extensions','--user-data-dir='+profile,'about:blank'
],{stdio:['ignore','ignore','ignore','pipe','pipe'],windowsHide:true})
let id=0, buffer='', sessionId
const pending=new Map()
function call(method,params={},sid=sessionId){
 return new Promise((resolve,reject)=>{
  pending.set(++id,{resolve,reject})
  edge.stdio[3].write(JSON.stringify({id,method,params,sessionId:sid})+'\0')
 })
}
edge.stdio[4].setEncoding('utf8').on('data',s=>{
 buffer+=s
 for(let i;(i=buffer.indexOf('\0'))>=0;){
  const m=JSON.parse(buffer.slice(0,i));buffer=buffer.slice(i+1)
  if(m.id){
   const p=pending.get(m.id); pending.delete(m.id)
   if(m.error)p.reject(Error(m.error.message));else p.resolve(m.result)
  }else if(m.method==='Runtime.exceptionThrown'||m.method==='Runtime.consoleAPICalled')
   console.log(JSON.stringify(m.params).slice(0,1400))
 }
})
async function js(expression){
 const r=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true})
 if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text)
 return r.result.value
}
const wait=ms=>new Promise(ok=>setTimeout(ok,ms))

try{
 const targetId=(await call('Target.getTargets')).targetInfos.find(t=>t.type==='page').targetId
 sessionId=(await call('Target.attachToTarget',{targetId,flatten:true})).sessionId
 await call('Runtime.enable')
 await call('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'})
 for(let i=0;i<35;i++){if(await js('!!window.fixture'))break;await wait(100)}
 const control=mode==='control'
 const sample=label=>{
  const r=spawnSync('pwsh',['-NoProfile','-File','baseline.ps1',mode+'-'+label],{windowsHide:true,stdio:'inherit'})
  if(r.status!==0)throw Error('sample failed '+label)
 }
 const setup=await js('fixture.start('+control+')')
 const trace=[]
 const ff=mode==='motion'?spawn(process.env.FFMPEG||join(process.env.USERPROFILE,'Downloads/ffmpeg/ffmpeg.exe'),
  ['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','png','-i','-','-c:v','libx264','-preset','fast','-threads','6','-pix_fmt','yuv420p','-crf','12','-movflags','+faststart',out+'/voyage.mp4'],
  {windowsHide:true,stdio:['pipe','ignore','inherit']}):null
 const encoded=ff&&new Promise(ok=>ff.on('close',ok))
 const frames=mode==='probe'?Array.from({length:75},(_,i)=>125+i):mode==='cold'?[87,451,360,720,810]:Array.from({length:901},(_,n)=>n-90)
 console.log(mode,edge.pid,setup.counts)
 for(const i of frames){
  const {image,...row}=await js('fixture.frame('+i+','+control+','+!!ff+')')
  trace.push(row)
  if(ff&&!ff.stdin.write(Buffer.from(image,'base64')))await new Promise(ok=>ff.stdin.once('drain',ok))
  if(['control','candidate'].includes(mode)&&[-90,108,360,780].includes(i)){
   console.log(mode,i,row.full.mean)
   sample(String(i))
  }
 }
 if(ff){ff.stdin.end();if(await encoded)throw Error('encoding')}
 const precision=await js('fixture.precision()')
 const disposed=await js('fixture.dispose()')
 write(out+'/'+mode+'.json',JSON.stringify({setup,trace,precision,disposed}))
 console.log(disposed,precision.map(x=>x.maxPx))
}finally{
 server.close()
 sessionId=undefined
 await Promise.race([call('Browser.close').catch(()=>{}),wait(1500)])
 if(edge.exitCode===null)await Promise.race([new Promise(ok=>edge.once('exit',ok)),wait(2400)])
 if(edge.exitCode!==null)rmSync(profile,{recursive:true,maxRetries:4})
}







