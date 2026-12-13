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
// Reuse the checkpoint's generator, ownership checks, materials and selected cloud.
const accepted=read('../v18-stage01/fixture.js','utf8').replaceAll('\r','')
 .replace('seen.size===N','seen.size===rows.length')
 .replace('function population(){','function block(seed,count){')
 .replace('new Rng(1801)','new Rng(seed)').replace('i<N;i++','i<count;i++')
 .replace('seed:attr(m=>m.id+1801','seed:attr(m=>m.sourceId+1801')
 .replace('function grid(rows)',read('population.js','utf8')+'\nfunction grid(rows)')
function part(from,to){
 const a=accepted.indexOf(from),b=accepted.indexOf(to,a+1)
 if(a<0||b<a)throw Error('Stage 01 source boundary changed')
 return accepted.slice(a,b)
}
files.set('/accepted.js',part('import *','function pose(')+
 'export {population,grid,block}; export function spriteBatch(scene,limit,rows,aggregate){\n'+
 part('function batch(','const renderer=')+'return batch(rows,aggregate)}\n'+
 'export function makeCloud(scene,limit,rows){let cloud;\n'+
 part('const m=rows[0]','const d=now()')+part('cloud=new GalaxyCloud','const e=now()')+'return cloud}')
const pano=source('reach/ReachPanorama.ts')
files.set('/panorama.js',stripTypeScriptTypes(pano.slice(pano.indexOf('export interface PanoramaRect'),
 pano.indexOf('export function validFrame')),{mode:'transform'}))
// Keep the accepted camera, materials, projection, gate and lifecycle in one source of truth.
const stage2=read('../v18-stage02/panorama.js','utf8').replaceAll('\r','')
const prelude=stage2.slice(0,stage2.indexOf('async function tests()'))
 .replace('this.rows=population()', 'this.rows=population();const made=now();mark("population")')
 .replace('const build=now()-start','const build=now()-start;mark("grid")')
 .replace('check(hash===1237305066&&this.cells.length===4717','check(size!==10000||hash===1237305066&&this.cells.length===4717')
 .replace('this.info={hash,build,','this.info={hash,build,population:made-start,grid:build-(made-start),cells:this.cells.length,')
 .replace('const built=now()', 'const built=now();mark(kind)')
files.set('/fixture.js',prelude+read('budget.js','utf8'))
files.set('/','<!doctype html><title>Synthetic regional fixture</title><script type=importmap>{"imports":{"three":"/three.module.js"}}</script><script type=module src="/fixture.js"></script>')
const server=createServer((req,res)=>{
 if(!files.has(req.url)){res.writeHead(404).end();return}
 res.setHeader('Content-Type',req.url==='/'?'text/html':'text/javascript')
 res.end(files.get(req.url))
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const profile=mkdtempSync(join(tmpdir(),'reach-v18-budget-'))
const edge=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',[
 '--headless=new','--enable-precise-memory-info','--remote-debugging-pipe','--no-first-run','--no-default-browser-check',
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
const mode=process.argv[2]
const out='../runs/v18-stage03-'+mode+(['100','1000'].includes(mode.split('-')[0])?'-nested':'')
mkdirSync(out,{recursive:true})
const json=(name,data)=>write(out+'/'+name+'.json',JSON.stringify(data))
const save=(name,data)=>write(out+'/'+name,Buffer.from(data.split(',')[1],'base64'))
const monitor=spawn('pwsh.exe',['-NoProfile','-File','monitor.ps1','-BrowserId',String(edge.pid),
 '-Destination',out+'/memory-'+edge.pid+'.jsonl'],{windowsHide:true,stdio:['ignore','ignore','inherit']})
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

 const size=Number(mode.split('-')[0])
 if(![100,1000,10000,100000].includes(size))throw Error('outside bounded pass')
 const jobs=mode.endsWith('chunks')?['chunks']:mode.endsWith('stress')?['delay1','delay3']:mode.endsWith('visual')?['visual']:
   mode.endsWith('wide')?['wide']:mode.endsWith('tiles')?['tiles']:['wide','tiles']
 for(const job of jobs){
  await open()
  const start=Date.now()
  const data=await js('fixture.run('+size+',"'+job+'")')
  if(data.images){
   for(const [name,png] of Object.entries(data.images))save(name+'.png',png)
   delete data.images
  }
  data.start=start;data.end=Date.now();data.pid=edge.pid
  json(job,data)
  console.log(job,data.end-start,data.summary||data.cleanup)
 }
}finally{
 server.close()
 sessionId=undefined
 await Promise.race([call('Browser.close').catch(()=>{}),wait(1500)])
 if(edge.exitCode===null)await Promise.race([new Promise(ok=>edge.once('exit',ok)),wait(2400)])
 if(edge.exitCode===null)edge.kill()
}
