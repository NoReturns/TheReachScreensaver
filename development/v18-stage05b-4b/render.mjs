// Final stills, true-scale controls, projections and renderer checks. Headless.
import {spawnSync} from 'node:child_process'
const png='image/png',all={sheet:['a1','a2','a3'],filament:['b1','b2','b3']},grown=['a2','a3','b1','b2']
const jobs=Object.entries(all).map(([set,keys])=>({open:{set},projects:keys,arg:keys,call:'verify',
 shots:[...keys.map(k=>({name:k,t:JSON.stringify(k),type:png})),...keys.filter(k=>grown.includes(k)).map(k=>({name:k+'-true-scale',t:JSON.stringify(k),type:png,pose:{style:{grow:1}}}))]}))
// verify.json is rewritten per job, so run the two populations in separate sessions.
for(const j of jobs){const r=spawnSync('node',['--no-warnings','run.mjs','x',JSON.stringify({out:'../runs/v18-stage05b-4b/final-'+j.open.set,jobs:[j]})],{stdio:'inherit',cwd:import.meta.dirname});if(r.status)process.exit(r.status)}
