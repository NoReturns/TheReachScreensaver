// node shot.mjs <out> a1 a2 ... : captures compositions at full size and records the projections.
import {spawnSync} from 'node:child_process'
const [out,...keys]=process.argv.slice(2),png=process.env.PNG?{type:'image/png'}:{}
const jobs=['a','b'].map(s=>({open:{set:s==='a'?'sheet':'filament'},keys:keys.filter(k=>k[0]===s)})).filter(j=>j.keys.length)
 .map(j=>({open:j.open,shots:j.keys.map(k=>({name:k,t:JSON.stringify(k),...png})),projects:j.keys}))
process.exitCode=spawnSync('node',['--no-warnings','run.mjs','x',JSON.stringify({out:'../runs/v18-stage05b-4b/'+out,jobs})],{stdio:'inherit',cwd:import.meta.dirname}).status
