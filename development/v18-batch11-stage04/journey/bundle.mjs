// Bundles a journey entry point against the Universe sources. Used by the headless fixture (run.mjs) and by
// DeveloperTools/build-integration-planner.mjs (host.js).
import {readFileSync as read} from 'node:fs'
import {resolve} from 'node:path'
import {rolldown} from '../../../../Universe/node_modules/rolldown/dist/index.mjs'
const web=resolve(import.meta.dirname,'../../../../Universe')
export async function bundleJourney(entry){
 const bundle=await rolldown({input:resolve(import.meta.dirname,entry),platform:'browser',
  resolve:{alias:{three:resolve(web,'node_modules/three/build/three.module.js')}},
  transform:{define:Object.fromEntries(['BATCH1','BATCH2','BATCH3','INTEGRATION_COMA','INTEGRATION_SATURN','INTEGRATION_CANDIDATE'].map(k=>['__REACH_V18_'+k+'__','true']))},
  plugins:[{name:'raw',load(id){if(id.endsWith('?raw'))return 'export default '+JSON.stringify(read(id.slice(0,-4),'utf8'))}}]})
 const code=(await bundle.generate({format:'es',codeSplitting:false})).output[0].code
 await bundle.close()
 return 'import.meta.env={DEV:false};import.meta.glob=()=>({});'+code
}
