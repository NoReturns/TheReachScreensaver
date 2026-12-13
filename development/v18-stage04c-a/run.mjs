// Use 04B's loopback fixture and its exact production dependency boundaries in memory.
import {readFileSync as read,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const b='../v18-stage04b/'
const get=f=>read(b+f,'utf8').replaceAll('\r','')
const mode=process.argv[2]
if(!/^(control|proposal|region|dim|equal|grid|hybrid|all|neutral|handoff)$/.test(mode))throw Error('mode')
const index=JSON.parse(read('local/index.json'))
let scenic=get('scenic.js')
 .replace('this.layers.coarse=', 'if(cells.length)this.layers.coarse=')
 .replace('this.layers.outer=', 'if(outer.length)this.layers.outer=')
 .replace('uTight.value={','uTight.value=k==="coarse"?(d.tight??1):{')
 .replace('const stride=', 'export {decode,fetchPack};const stride=')
let runner=get('run.mjs')
runner=runner.slice(0,runner.indexOf("for(const f of ['scenic"))+
 `files.set('/scenic.js',${JSON.stringify(scenic)})
files.set('/concepts.js',read('../v18-stage04b/concepts.js'))
files.set('/checks.js', 'const index='+JSON.stringify(${JSON.stringify(index)})+';'+read('trial.js','utf8'))
`+runner.slice(runner.indexOf('const meta='))
runner=runner.replace(/process.chdir.*\n/,'').replace("read('manifest.json')","read('../v18-stage04b/manifest.json')")
 .replace("read('local/'+pack[1]", "read((Object.hasOwn("+JSON.stringify(index)+",pack[1])?'local/':'../v18-stage04b/local/')+pack[1]")
 .replace('reach-v18-04b-','reach-v18-04ca-').replace('04B scenic','04C-A budget')
 .replace("const out=options.out??'../runs/v18-stage04b-'+mode+'-'+Date.now()", "const out='local/'+mode+'-'+Date.now()")
 .replace("try{\n const targetId",`const marks={pid:edge.pid,profile,start:Date.now()}
const monitor=spawn('pwsh.exe',['-NoProfile','-File','sample.ps1','-BrowserId',String(edge.pid),'-Destination',out+'/tree.jsonl'],{windowsHide:true,stdio:['ignore','ignore','inherit']})
try{
 const targetId`)
runner=runner.slice(0,runner.indexOf(" if(mode==='stills'"))+`
 await wait(900)
 for(const phase of mode==='handoff'?['probe']:['prepare','play','compare','close']){
  marks[phase]=Date.now()
  const result=await js('fixture.'+phase+'('+q(mode)+')')
  if(result.images){
   for(const [t,url] of Object.entries(result.images))save(t+'.png',url)
   delete result.images
  }
  write(out+'/'+phase+'.json',q(result))
  console.log(mode,phase,q(result).slice(0,370))
  await wait(650)
 }
 marks.shutdown=Date.now()
 write(out+'/marks.json',q(marks))
`+runner.slice(runner.indexOf(' console.log(out)'))
await import('data:text/javascript;base64,'+Buffer.from(runner).toString('base64')).catch(e=>{console.error(e.message);process.exitCode=1})
