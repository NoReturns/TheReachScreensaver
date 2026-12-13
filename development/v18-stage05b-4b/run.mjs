// Stage 05B-4B stills harness. Loads the accepted 05B-3B harness and fixture as text and rebinds them in memory.
// Usage: node --no-warnings run.mjs x '{"out":"...","jobs":[...]}'
import {readFileSync as read} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const must=(s,x,y)=>{if(s.split(x).length!==2)throw Error('Source boundary changed: '+x);return s.replace(x,()=>y)}
const prior='../v18-stage05b-3b/'
let coma=read(prior+'fixture.js','utf8').replaceAll('\r','')
coma=must(coma,'window.fixture={checks:true,open,frame,close,baseline,attributes,compare,handoff,cost}','export {scenicSprites,tone,hash,EXTENT}')
let s=read(prior+'run.mjs','utf8').replaceAll('\r','')
s=s.replace("process.chdir(fileURLToPath(new URL('.',import.meta.url)))",'')   // first occurrence only: the second is inside a string
s=must(s,"files.set('/path.js',read('path.js'));files.set('/checks.js',read('fixture.js','utf8'))",
 "files.set('/path.js',read('"+prior+"path.js'));files.set('/coma.js',Buffer.from('"+Buffer.from(coma).toString('base64')+"','base64').toString())\n"+
 "files.set('/checks.js',read('fixture.js','utf8'));files.set('/compositions.js',read('compositions.js','utf8'))\n"+
 "for(const f of ['sheet','filament'])files.set('/'+f,read('local/'+f+'.json'))")
s=must(s,"read('local/look.json')","read('"+prior+"local/look.json')")
s=must(s,"'reach-v18-05b3b-'","'reach-v18-05b4b-'")
s=must(s,'<title>Stage 05B-3B Coma','<title>Stage 05B-4B stills')
s=must(s,"'../runs/v18-stage05b-3b/'","'../runs/v18-stage05b-4b/'")
s=must(s," if(job.open)write(out+'/cleanup.json'"," for(const k of job.projects??[])write(out+'/'+k+'.json',q(await js('fixture.project('+q(k)+')')))\n  if(job.open)write(out+'/cleanup.json'")
await import('data:text/javascript;base64,'+Buffer.from(s).toString('base64')).catch(e=>{console.error(String(e.stack).slice(0,900));process.exitCode=1})
