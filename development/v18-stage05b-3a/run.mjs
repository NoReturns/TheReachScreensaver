// Reuse 04B's isolated harness and the 04C-B empty-layer guards in memory.
import {readFileSync as read} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const get=f=>read('../v18-stage04b/'+f,'utf8').replaceAll('\r','')
let runner=get('run.mjs')
function cut(s,x){const i=s.indexOf(x);if(i<0)throw Error(x);return i}
let scenic=get('scenic.js')
for(const [x,y] of [['this.layers.coarse=','if(cells.length)this.layers.coarse='],
 ['this.layers.outer=','if(outer.length)this.layers.outer='],['const r=this.renderer;r.info.reset()', 'this.detail?.(eye,d);const r=this.renderer;r.info.reset()'],
 ['window.fixture={open,close,frame}','']]){
 cut(scenic,x);scenic=scenic.replace(x,y)
}
runner=runner.slice(0,cut(runner,"for(const f of ['scenic"))+`
files.set('/scenic.js',${JSON.stringify(scenic)})
files.set('/concepts.js',read('../v18-stage04b/concepts.js'))
files.set('/checks.js',read('fixture.js'))
`+runner.slice(cut(runner,'const meta='))
runner=runner.replace('manifest.json','local/scene.json').replace(/process.chdir.*\n/,'').replace('reach-v18-04b-','reach-v18-05b3a-')
 .replace('04B scenic','Coma pilot').replace("if(pack){","if(false){")
 .replace(/const out=options.out.*\n/,"const out='media'\n")
 .replace("try{\n const targetId",`const marks={id:edge.pid,start:Date.now(),profile}
 const monitor=spawn('pwsh.exe',['-NoProfile','-File','../v18-stage04c-a/sample.ps1','-BrowserId',String(edge.pid),'-Destination','local/tree-'+marks.start+'.jsonl'],{windowsHide:true,stdio:['ignore','ignore','inherit']})
 try{
 const targetId`)
runner=runner.slice(0,cut(runner," if(mode==='stills'"))+`
 const result={};await wait(5200)
 for(const phase of ['prepare','one','two','five','compare','close']){
  marks[phase]=Date.now()
  const data=await js('fixture.'+phase+'()')
  if(data.images){
   for(const [key,image] of Object.entries(data.images))save(key+'.png',image)
   delete data.images
  }
  result[phase]=data;console.log(phase)
  await wait(1700)
 }
 marks.shutdown=Date.now()
 write('local/marks.json',q(marks))
 write('validation.json',JSON.stringify(result,null,2)+'\\n')
`+runner.slice(cut(runner,' console.log(out)'))
await import('data:text/javascript;base64,'+Buffer.from(runner).toString('base64')).catch(e=>{console.error(e.message);process.exitCode=1})

