// Final A3 stills at 1x to 4x, Centaurus A close-up, sheet legibility probes and renderer checks. Headless.
// Usage: node render.mjs [folder]
import {spawnSync} from 'node:child_process'
const out='../runs/v18-stage05b-4c/'+(process.argv[2]??'final'),type='image/png'
const shot=(name,key,pose)=>({name,t:JSON.stringify(key),type,...(pose?{pose}:{})})
const jobs=[
 {open:{set:'sheet'},projects:['a3','p1','p2'],call:'verify',arg:['a3'],shots:[
  ...[1,2,3,4].map(g=>shot(`a3-${g}x`,'a3',{style:{grow:g}})),shot('p1','p1'),shot('p2','p2'),
  shot('centaurus-a','a3',{eye:[-1.298,2.897,-.121],look:[-1.518,3.197,-.125],style:{grow:1}})]},
 {open:{set:'sheet',thin:1},shots:[shot('a3-sheet-only','a3'),shot('p1-sheet-only','p1'),shot('p2-sheet-only','p2')]}]
const r=spawnSync('node',['--no-warnings','run.mjs','x',JSON.stringify({out,jobs})],{stdio:'inherit',cwd:import.meta.dirname});process.exitCode=r.status
