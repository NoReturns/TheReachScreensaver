// Final review captures and renderer checks. Serial and headless.
import {spawnSync} from 'node:child_process'
const run=o=>{const r=spawnSync('node',['--no-warnings','run.mjs','x',JSON.stringify(o)],{stdio:'inherit'});if(r.status)process.exit(r.status)}
const R='../runs/v18-stage05b-2b/',times=[2,35,65,90,150,300,460],open={w:3840,h:720}
run({out:R+'stills',jobs:[{open:{},shots:times.map(t=>({name:'p'+t,t,type:'image/png'}))}]})
run({out:R+'checks',jobs:[{open:{},arg:times,call:['attributes','cost','compare']}]})
run({out:R+'video',jobs:[{open,motion:{name:'approach',from:0,step:1/30,count:3601}}]})
run({out:R+'video',jobs:[{open,motion:{name:'complete',from:0,step:8/30,count:1801}}]})
