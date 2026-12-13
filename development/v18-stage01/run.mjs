import {readFileSync as read,writeFileSync as write,mkdirSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawn} from 'node:child_process'
import {createServer} from 'node:http'
import {fileURLToPath} from 'node:url'
import {stripTypeScriptTypes} from 'node:module'

process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const source = path=>read('../../../Universe/src/'+path,'utf8')
const shaders = Object.fromEntries(Object.entries({
 galaxyVert:'galaxy.vert', galaxyFrag:'galaxy.frag', galaxyCloudVert:'galaxycloud.vert', pointsFrag:'points.frag'
}).map(([key,f])=>[key,source('render/shaders/'+f)]))
// Transpile only the production rendering dependencies. Never start the application.
const files = new Map()
for(const name of ['three.module.js','three.core.js'])
 files.set('/'+name,read('../../../Universe/node_modules/three/build/'+name))
for(const name of ['galaxy/GalaxyModel','render/GalaxySprites','render/GalaxyCloud','core/constants','gen/SystemGenerator']){
 let s=source(name+'.ts')
 if(name==='gen/SystemGenerator') s=s.slice(s.indexOf('export class Rng'),s.indexOf('export function hashSeed'))
 files.set('/'+name,stripTypeScriptTypes(s,{mode:'transform'}))
}
files.set('/render/ProcStarPoints','export const PROCEDURAL_TINT=[0.35,1,0.55]')
files.set('/render/shaders','export const Shaders='+JSON.stringify(shaders))
files.set('/fixture.js',read('fixture.js'))
files.set('/','<!doctype html><title>Synthetic regional fixture</title><script type=importmap>{"imports":{"three":"/three.module.js"}}</script><script type=module src="/fixture.js"></script>')
const server=createServer((req,res)=>{
 if(!files.has(req.url)){res.writeHead(404).end();return}
 res.setHeader('Content-Type',req.url==='/'?'text/html':'text/javascript')
 res.end(files.get(req.url))
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const profile=mkdtempSync(join(tmpdir(),'reach-v18-single-'))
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
const mode=process.argv[2]||'preview'
const out=process.argv[3]||('evidence/rerun-'+mode+'-'+Date.now())
const framesDir=mode==='motion'?mkdtempSync(join(tmpdir(),'reach-v18-frames-')):null
if(framesDir)console.log({framesDir})
mkdirSync(out,{recursive:true})
try{
 console.log({profile,pid:edge.pid,mode})
 const targetId=(await call('Target.getTargets')).targetInfos.find(t=>t.type==='page').targetId
 sessionId=(await call('Target.attachToTarget',{targetId,flatten:true})).sessionId
 await call('Runtime.enable')
 async function open(){
  await call('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'})
  await wait(350)
  for(let i=0;i<100;i++){if(await js('!!window.fixture'))return;await wait(100)}
  throw Error('Fixture did not initialize')
 }
 await open()
 const poses=[0,.12,.32,.51,.64,.74,1]
 const save=(name,data)=>write(out+'/'+name,Buffer.from(data.split(',')[1],'base64'))
 const json=(name,data)=>write(out+'/'+name+'.json',JSON.stringify(data,null,2))
 if(mode==='bench'){
  for(const [i,variant] of ['control','candidate','candidate','control'].entries()){
   if(i)await open()
   const result=await js('fixture.bench("'+variant+'")')
   json(variant+i,result);console.log(i,result.summary)
  }
 }else{
  for(const variant of mode==='preview'?['candidate']:['control','candidate']){
   const info=await js('fixture.start("'+variant+'")')
   console.log(info);json(variant,info)
   json(variant+'-light',await js('fixture.probes()'))
   for(const [i,t] of poses.entries()) save(variant+i+'.png',await js('fixture.capture('+t+')'))
   if(mode==='motion'){
    const trace=[]
    for(let j=0;j<=720;j++){
     const frame=await js('fixture.frame('+j+')')
     write(join(framesDir,variant+'-'+j+'.jpg'),Buffer.from(frame.image.split(',')[1],'base64'))
     delete frame.image;trace.push(frame)
     if(j%120===0)console.log(variant,j)
     if(j%60===0)save(variant+'-path'+j+'.png',await js('fixture.capture('+frame.t+')'))
    }
    json(variant+'-frames',trace)
    
    for(const i of [1,3,5]){
     await open()
     const restored=await js('fixture.start("'+variant+'")')
     if(restored.hash!==info.hash)throw Error('Member mismatch')
     save(variant+'-restore'+i+'.png',await js('fixture.capture('+poses[i]+')'))
    }
   }
   console.log(await js('fixture.dispose()'))
  }
 }
}finally{
 server.close()
 sessionId=undefined
 await Promise.race([call('Browser.close').catch(()=>{}),wait(1500)])
 if(edge.exitCode===null)await Promise.race([new Promise(ok=>edge.once('exit',ok)),wait(2400)])
 if(edge.exitCode===null)edge.kill()
}
