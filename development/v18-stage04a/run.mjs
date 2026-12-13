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
// Keep the accepted camera, materials, projection, gate and lifecycle in one source of truth.
const stage2=read('../v18-stage02/panorama.js','utf8').replaceAll('\r','')
const budget=read('../v18-stage03/budget.js','utf8')
const helpers=budget.slice(budget.indexOf('function metrics'),budget.indexOf('function submit'))
 .replace('if(d.members<1)for(const m of v.cells)','for(const m of (d.members<1?v.cells.concat(v.outerRows):v.outerRows))')
const prelude=stage2.slice(0,stage2.indexOf('let ref,group,gate'))
 .replace('function pose(', 'function controlPose(')
 .replace('smooth(.56,1.85,px)','control?smooth(.56,1.85,px):smooth(.083,.23,px)')
 .replace('this.rows=population()','this.rows=control?population():region.rows')
 .replace('this.cells=grid(this.rows)','this.cells=control?grid(this.rows):region.cells;this.outerRows=control?[]:region.outer;this.parts=[]')
 .replace('check(hash===1237305066','check(!control||hash===1237305066')
 .replace("kind==='coarse'?this.cells:this.rows,kind==='coarse'", "kind==='outer'?this.outerRows:kind==='coarse'?this.cells:this.rows,kind==='coarse'||kind==='outer'")
 .replace('this[kind]=obj',`this[kind]=obj
  if(kind==='members'&&this.parts.length)obj.points.geometry.attributes.gindex.array[0]=1`)
 .replace('[[this.coarse,1-d.members],[this.members,d.members]]','[[this.outer,1],[this.coarse,1-d.members],...[...this.parts,this.members].map(s=>[s,d.members])]')
 .replace('this.members?.points.material.uniforms.uTierFade.value??0','this.parts[0]?.points.material.uniforms.uTierFade.value??this.members?.points.material.uniforms.uTierFade.value??0')
 .replace('!d.members||this.members','!d.members||this.ready.members!==undefined')
 .replace("for(const k of ['cloud','members','coarse'])", "for(const part of this.parts){this.members=part;this.release('members')} this.parts=[];for(const k of ['outer','cloud','members','coarse'])")
files.set('/fixture.js',prelude+helpers+read('pilot.js','utf8'))
const meta=JSON.parse(read('manifest.json'))
files.set('/manifest',JSON.stringify(meta))
files.set('/','<!doctype html><title>SDSS DR8 local window</title><script type=importmap>{"imports":{"three":"/three.module.js"}}</script><script type=module src="/fixture.js"></script>')
const server=createServer((req,res)=>{
 if(req.url==='/region'){
  res.setHeader('Cache-Control','no-store')
  res.end(read('local/region.bin'));return
 }
 if(!files.has(req.url)){res.writeHead(404).end();return}
 res.setHeader('Content-Type',req.url==='/'?'text/html':'text/javascript')
 res.end(files.get(req.url))
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const profile=mkdtempSync(join(tmpdir(),'reach-v18-sgw-'))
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
const out='../runs/v18-stage04a-'+mode+'-'+Date.now()
console.log(out)
mkdirSync(out,{recursive:true})
const json=(name,data)=>write(out+'/'+name+'.json',JSON.stringify(data))
const save=(name,data)=>write(out+'/'+name,Buffer.from(data.split(',')[1],'base64'))
const monitor=spawn('pwsh.exe',['-NoProfile','-File','../v18-stage03/monitor.ps1','-BrowserId',String(edge.pid),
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

 await open()
 const start=Date.now()
 const data=await js('fixture.run('+JSON.stringify(mode)+')')
 for(const [name,png] of Object.entries(data.images||{}))save(name+'.png',png)
 delete data.images
 if(mode==='motion')for(let j=0;j<=600;j++){
  save(j+'.jpg',await js('fixture.frame('+j+')'))
 }
 if(mode==='motion')data.cleanup=await js('fixture.close()')
 data.start=start;data.end=Date.now();data.pid=edge.pid
 json('result',data)
 console.log(data.summary)
}finally{
 server.close()
 sessionId=undefined
 await Promise.race([call('Browser.close').catch(()=>{}),wait(1500)])
 if(edge.exitCode===null)await Promise.race([new Promise(ok=>edge.once('exit',ok)),wait(2400)])
 if(edge.exitCode===null)edge.kill()
}
