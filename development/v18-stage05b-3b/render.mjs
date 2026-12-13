// Final review captures and renderer checks. Serial and headless.
import {spawnSync} from 'node:child_process'
const run=o=>{const r=spawnSync('node',['--no-warnings','run.mjs','x',JSON.stringify(o)],{stdio:'inherit'});if(r.status)process.exit(r.status)}
const R='../runs/v18-stage05b-3b/',times=[2,24,60,100,164,280,374,470],open={w:3840,h:720},png='image/png'
if(!process.argv[2]||process.argv[2]==='checks'){
 run({out:R+'stills',jobs:[{open:{},shots:times.map(t=>({name:'p'+t,t,type:png})),arg:[2,100,280,374],call:'baseline'}]})
 run({out:R+'hybrid',jobs:[{open:{giants:true},shots:[280,374].map(t=>({name:'p'+t,t,type:png})),arg:[60,164,280,374,470],call:['attributes','cost','handoff']}]})
 run({out:R+'checks',jobs:[{open:{},arg:times,call:['attributes','cost','compare']}]})
 // Fresh browser sessions, to see whether first-pass stalls recur.
 for(const i of [1,2,3])run({out:R+'cost'+i,jobs:[{open:{},call:'cost'}]})
}
if(!process.argv[2]||process.argv[2]==='video'){
 run({out:R+'video',jobs:[{open,motion:{name:'approach',from:0,step:1/30,count:3601}}]})
 run({out:R+'video',jobs:[{open,motion:{name:'complete',from:0,step:8/30,count:1801}}]})
}
