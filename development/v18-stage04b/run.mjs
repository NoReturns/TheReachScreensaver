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
function part(from,to){
 const a=accepted.indexOf(from),b=accepted.indexOf(to,a+1)
 if(a<0||b<a)throw Error('Stage 01 source boundary changed')
 return accepted.slice(a,b)
}
files.set('/accepted.js',part('import *','function pose(')+
 'export {population,grid}; export function spriteBatch(scene,limit,rows,aggregate){\n'+
 part('function batch(','const renderer=').replace('m.id+1801','m.seed??(m.id+1801)')+'return batch(rows,aggregate)}\n'+
 'export function makeCloud(scene,limit,rows){let cloud;\n'+
 part('const m=rows[0]','const d=now()')+part('cloud=new GalaxyCloud','const e=now()')+'return cloud}')
const pano=source('reach/ReachPanorama.ts')
files.set('/panorama.js',stripTypeScriptTypes(pano.slice(pano.indexOf('export interface PanoramaRect'),
 pano.indexOf('export function validFrame')),{mode:'transform'}))
for(const f of ['scenic.js','concepts.js','checks.js'])files.set('/'+f,read(f,'utf8'))
const meta=JSON.parse(read('manifest.json'))
files.set('/manifest',JSON.stringify(meta))
files.set('/','<!doctype html><title>Stage 04B scenic fixture</title><script type=importmap>{"imports":{"three":"/three.module.js"}}</script><script type=module src="/checks.js"></script>')
const server=createServer((req,res)=>{
 const pack=/^\/pack\/([a-z]+)$/.exec(req.url)
 if(pack){
  res.setHeader('Cache-Control','no-store')
  res.end(read('local/'+pack[1]+'.bin'));return
 }
 if(!files.has(req.url)){res.writeHead(404).end();return}
 res.setHeader('Content-Type',req.url==='/'?'text/html':'text/javascript')
 res.end(files.get(req.url))
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const profile=mkdtempSync(join(tmpdir(),'reach-v18-04b-'))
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
const [mode,arg='{}']=process.argv.slice(2)
const options=JSON.parse(arg)
const out=options.out??'../runs/v18-stage04b-'+mode+'-'+Date.now()
mkdirSync(out,{recursive:true})
const save=(name,data)=>write(out+'/'+name,Buffer.from(data.split(',')[1],'base64'))
const q=JSON.stringify
try{
 const targetId=(await call('Target.getTargets')).targetInfos.find(t=>t.type==='page').targetId
 sessionId=(await call('Target.attachToTarget',{targetId,flatten:true})).sessionId
 await call('Runtime.enable')
 await call('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'})
 for(let i=0;!(await js('!!window.fixture?.checks'));i++){if(i>100)throw Error('Fixture did not initialize');await wait(100)}
 if(mode==='stills'){
  // {shots:[{concept,name,t,open,frame}]}
  let last
  for(const s of options.shots){
   const key=q([s.concept,s.open??options.open])
   if(key!==last){if(last)await js('fixture.close()');console.log(s.concept,q(await js(`fixture.open(${q(s.concept)},${q(s.open??options.open??{})})`)));last=key}
   save(s.name+(s.frame?.type==='image/png'?'.png':'.jpg'),await js(`fixture.frame(${s.t},${q(s.frame??{})})`))
  }
  await js('fixture.close()')
 }else if(mode==='motion'){
  // {concept,open,from,step,count}
  await js(`fixture.open(${q(options.concept)},${q(options.open??{})})`)
  for(let i=0;i<options.count;i++)save(i+'.jpg',await js(`fixture.frame(${options.from+i*options.step},{})`))
  write(out+'/motion.json',q({...options,cleanup:await js('fixture.close()')}))
 }else if(mode==='checks'){
  const data=await js('fixture.checks()')
  for(const [name,png] of Object.entries(data.images))save(name+'.png',png)
  delete data.images
  write(out+'/checks.json',q(data));console.log(q(data.summary))
 }else throw Error('mode')
 console.log(out)
}finally{ server.close()
 sessionId=undefined
 await Promise.race([call('Browser.close').catch(()=>{}),wait(1500)])
 if(edge.exitCode===null)await Promise.race([new Promise(ok=>edge.once('exit',ok)),wait(2400)])
 if(edge.exitCode===null)edge.kill()
}
