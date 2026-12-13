// Stage 04C-B harness. Reuses the 04B loopback fixture and renderer source in memory, as 04C-A did.
import {readFileSync as read,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const b='../v18-stage04b/',a='../v18-stage04c-a/'
const get=f=>read(b+f,'utf8').replaceAll('\r','')
const must=(s,x,y)=>{if(!s.includes(x))throw Error('Source boundary changed: '+x);return s.replace(x,()=>y)}
const was=JSON.parse(read(a+'local/index.json')),own=existsSync('local/index.json')?JSON.parse(read('local/index.json')):{}
const where={}
for(const k of ['joint','complete','leftall','centerall','rightall'])where['old'+k]={file:a+'local/'+k+'.bin',...was[k]}
for(const k of ['left','center','right'])if(own[k])where['new'+k]={file:'local/'+k+'.bin',...own[k]}
where.through={file:b+'local/through.bin'}
let scenic=get('scenic.js')
scenic=must(scenic,'this.layers.coarse=','if(cells.length)this.layers.coarse=')
scenic=must(scenic,'this.layers.outer=','if(outer.length)this.layers.outer=')
scenic=must(scenic,'const stride=','export {decode,fetchPack};const stride=')
scenic=must(scenic,'window.fixture={open,close,frame}','')
let runner=get('run.mjs')
runner=runner.slice(0,runner.indexOf("for(const f of ['scenic"))+`files.set('/scenic.js',${JSON.stringify(scenic)})
files.set('/concepts.js',read('../v18-stage04b/concepts.js'));files.set('/prior.js',files.get('/concepts.js'))
files.set('/path.js',read('path.js'))
files.set('/checks.js','const index='+JSON.stringify(${JSON.stringify(where)})+';'+read('fixture.js','utf8'))
const where=${JSON.stringify(where)}
`+runner.slice(runner.indexOf('const meta='))
runner=must(runner,'process.chdir(fileURLToPath(new URL(\'.\',import.meta.url)))','')
runner=must(runner,"read('manifest.json')","read('../v18-stage04b/manifest.json')")
runner=must(runner,"read('local/'+pack[1]+'.bin')",'read(where[pack[1]].file)')
runner=must(runner,'reach-v18-04b-','reach-v18-04cb-')
runner=must(runner,'04B scenic','04C-B candidate')
runner=must(runner,"options.out??'../runs/v18-stage04b-'","options.out??'../runs/v18-stage04c-b/'")
// Job list: {jobs:[{open,shots|motion|call}]}
runner=runner.slice(0,runner.indexOf(" if(mode==='stills'"))+`
 for(const job of options.jobs){
  if(job.open)console.log(q(job.open),q(await js('fixture.open('+q(job.open)+')')))
  for(const s of job.shots??[])save(s.name+(s.type==='image/png'?'.png':'.jpg'),await js('fixture.frame('+s.t+','+q(s)+')'))
  if(job.motion){const m=job.motion;mkdirSync(out+'/'+m.name,{recursive:true})
   for(let i=0;i<m.count;i++)save(m.name+'/'+i+'.jpg',await js('fixture.frame('+(m.from+i*m.step)+',{})'))}
  if(job.call){const r=await js('fixture.'+job.call+'('+q(job.arg??null)+')')
   for(const [k,v] of Object.entries(r.images??{}))save(k+'.png',v);delete r.images
   write(out+'/'+job.call+'.json',q(r));console.log(job.call,q(r).slice(0,700))}
  if(job.open)write(out+'/cleanup.json',q(await js('fixture.close()')))
 }
`+runner.slice(runner.indexOf(' console.log(out)'))
await import('data:text/javascript;base64,'+Buffer.from(runner).toString('base64')).catch(e=>{console.error(e);process.exitCode=1})
