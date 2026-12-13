// Stage 05B-2B harness. Reuses the 04B loopback runner and scenic renderer in memory, as 04C-B and 05B-2A did.
import {readFileSync as read} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const get=f=>read('../v18-stage04b/'+f,'utf8').replaceAll('\r','')
const must=(s,x,y)=>{if(!s.includes(x))throw Error('Source boundary changed: '+x);return s.replace(x,()=>y)}
let scenic=get('scenic.js')
scenic=must(scenic,'this.layers.coarse=','if(cells.length)this.layers.coarse=')
scenic=must(scenic,'this.layers.outer=','if(outer.length)this.layers.outer=')
scenic=must(scenic,'const stride=','export {decode,fetchPack};const stride=')
scenic=must(scenic,'window.fixture={open,close,frame}','')
const prior=must(get('concepts.js'),'export {dot,cross,unit}','export {dot,cross,unit,spline}')
let runner=get('run.mjs')
runner=runner.slice(0,runner.indexOf("for(const f of ['scenic"))+`
files.set('/scenic.js',${JSON.stringify(scenic)})
files.set('/concepts.js',${JSON.stringify(prior)});files.set('/prior.js',files.get('/concepts.js'))
files.set('/path.js',read('path.js'));files.set('/checks.js',read('fixture.js','utf8'))
`+runner.slice(runner.indexOf('const meta='))
runner=must(runner,"process.chdir(fileURLToPath(new URL('.',import.meta.url)))",'')
runner=must(runner,"read('manifest.json')","read('../v18-stage05b-2a/manifest.json')")
runner=must(runner,"if(pack){","if(pack&&pack[1]==='field'){")
runner=must(runner,"read('local/'+pack[1]+'.bin')","read('../v18-stage05b-2a/local/field.bin')")
runner=must(runner,'reach-v18-04b-','reach-v18-05b2b-')
runner=must(runner,'04B scenic','05B-2B Bootes')
runner=must(runner,"options.out??'../runs/v18-stage04b-'","options.out??'../runs/v18-stage05b-2b/'")
runner=runner.slice(0,runner.indexOf(" if(mode==='stills'"))+`
 for(const job of options.jobs){
  if(job.open)console.log('open',q(await js('fixture.open('+q(job.open)+')')))
  for(const s of job.shots??[])save(s.name+(s.type==='image/png'?'.png':'.jpg'),await js('fixture.frame('+s.t+','+q(s)+')'))
  if(job.motion){const m=job.motion;mkdirSync(out+'/'+m.name,{recursive:true})
   for(let i=0;i<m.count;i++)save(m.name+'/'+i+'.jpg',await js('fixture.frame('+(m.from+i*m.step)+',{})'))}
  for(const c of [].concat(job.call??[])){const r=await js('fixture.'+c+'('+q(job.arg??null)+')')
   write(out+'/'+c+'.json',q(r));console.log(c,q(r).slice(0,900))}
  if(job.open)write(out+'/cleanup.json',q(await js('fixture.close()')))
 }
`+runner.slice(runner.indexOf(' console.log(out)'))
await import('data:text/javascript;base64,'+Buffer.from(runner).toString('base64')).catch(e=>{console.error(e);process.exitCode=1})
