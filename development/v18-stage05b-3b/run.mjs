// Stage 05B-3B harness. Reuses the 04B loopback runner and scenic renderer and the accepted 05B-3A pilot in memory.
import {readFileSync as read} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const get=f=>read('../'+f,'utf8').replaceAll('\r','')
const must=(s,x,y)=>{if(s.split(x).length!==2)throw Error('Source boundary changed: '+x);return s.replace(x,()=>y)}
let scenic=get('v18-stage04b/scenic.js')
scenic=must(scenic,'this.layers.coarse=','if(cells.length)this.layers.coarse=')
scenic=must(scenic,'this.layers.outer=','if(outer.length)this.layers.outer=')
scenic=must(scenic,'const r=this.renderer;r.info.reset()','this.detail?.(eye,d);const r=this.renderer;r.info.reset()')
scenic=must(scenic,'window.fixture={open,close,frame}','')
const pilotScenic=scenic
// A point sprite is clipped by its centre. These galaxies reach 512 px from centre to rim, so the guard must
// be that wide on all four sides. The pilot's 192 px horizontal guard covered its poses only.
scenic=must(scenic,'const PAD=192','const PAD=528,PADY=528')
scenic=must(scenic,'new T.WebGLRenderTarget(this.width+2*PAD,H,','new T.WebGLRenderTarget(this.width+2*PAD,H+2*PADY,')
scenic=must(scenic,'viewportWidth:this.width+2*PAD},0)','viewportWidth:this.width+2*PAD,viewportOffsetY:-PADY,viewportHeight:H+2*PADY},0)')
scenic=must(scenic,'ivec2(pad,0)','ivec2(pad,528)')
scenic=must(scenic,'fingerprint,concepts,pose,smooth,View}','fingerprint,concepts,pose,smooth,View,PAD,PADY}')
const prior=must(get('v18-stage04b/concepts.js'),'export {dot,cross,unit}','export {dot,cross,unit,spline}')
let pilot=must(get('v18-stage05b-3a/fixture.js'),"'./scenic.js'","'./pilot-scenic.js'")
pilot=pilot.slice(0,pilot.indexOf('window.fixture='))+'\nexport {decode,projected,build,add,size,canvas,render,style}\nexport const use=r=>{rows=r}\n'
let runner=get('v18-stage04b/run.mjs')
runner=runner.slice(0,runner.indexOf("for(const f of ['scenic"))+`
files.set('/scenic.js',${JSON.stringify(scenic)});files.set('/pilot-scenic.js',${JSON.stringify(pilotScenic)})
files.set('/concepts.js',${JSON.stringify(prior)});files.set('/prior.js',files.get('/concepts.js'))
files.set('/pilot.js',${JSON.stringify(pilot)})
files.set('/path.js',read('path.js'));files.set('/checks.js',read('fixture.js','utf8'))
files.set('/look',read('local/look.json'))
const accepted3a=JSON.parse(read('../v18-stage05b-3a/validation.json'))
files.set('/gains',JSON.stringify([accepted3a.one,accepted3a.two].map(s=>s.calibration[0].gain)))
`+runner.slice(runner.indexOf('const meta='))
runner=must(runner,"process.chdir(fileURLToPath(new URL('.',import.meta.url)))",'')
runner=must(runner,"read('manifest.json')","read('../v18-stage05b-3a/local/scene.json')")
runner=must(runner,"if(pack){","if(false){")
runner=must(runner,'reach-v18-04b-','reach-v18-05b3b-')
runner=must(runner,'<title>Stage 04B scenic','<title>Stage 05B-3B Coma')
runner=must(runner,"options.out??'../runs/v18-stage04b-'","options.out??'../runs/v18-stage05b-3b/'")
runner=runner.slice(0,runner.indexOf(" if(mode==='stills'"))+`
 for(const job of options.jobs){
  if(job.open)console.log('open',q(await js('fixture.open('+q(job.open)+')')))
  for(const s of job.shots??[])save(s.name+(s.type==='image/png'?'.png':'.jpg'),await js('fixture.frame('+s.t+','+q(s)+')'))
  if(job.motion){const m=job.motion;mkdirSync(out+'/'+m.name,{recursive:true})
   for(let i=0;i<m.count;i++)save(m.name+'/'+i+'.jpg',await js('fixture.frame('+(m.from+i*m.step)+',{})'))}
  for(const c of [].concat(job.call??[])){const r=await js('fixture.'+c+'('+q(job.arg??null)+')')
   for(const [k,v] of Object.entries(r.images??{}))save(k+'.png',v)
   delete r.images;write(out+'/'+c+'.json',q(r));console.log(c,q(r).slice(0,1500))}
  if(job.open)write(out+'/cleanup.json',q(await js('fixture.close()')))
 }
`+runner.slice(runner.indexOf(' console.log(out)'))
await import('data:text/javascript;base64,'+Buffer.from(runner).toString('base64')).catch(e=>{console.error(String(e.message).slice(0,700));process.exitCode=1})
