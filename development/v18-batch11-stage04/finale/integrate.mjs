// Adds the finale to the development planner build of the Universe application. The Universe repository is not changed.
import {resolve} from 'node:path'
const here=import.meta.dirname.replaceAll('\\','/')
export const FURTHEST='l-v14-j0313' // J0313-1806, the greatest navigation distance in the roster
export function finalePlugin(web){
 return {name:'reach-cmb-finale',enforce:'pre',
  resolveId(id,importer){if(id==='three'&&importer?.replaceAll('\\','/').startsWith(here))return this.resolve('three',resolve(web,'src/main.ts'),{skipSelf:true})},
  transform(code,id){
   if(!id.endsWith('/src/main.ts'))return
   code=code.replaceAll('\r\n','\n')
   const change=(a,b)=>{if(code.split(a).length!==2)throw Error('CMB finale source mismatch: '+a);code=code.replace(a,()=>b)}
   change("import { FarUniverse, localFade } from './galaxy/FarUniverse';","import { FarUniverse, localFade } from './galaxy/FarUniverse';\nimport { createFinale } from '"+here+"/finale.js';")
   change("window.location.hostname === 'reach.example' &&","(window.location.hostname === 'reach.example' || reachParams.has('reachFinale')) &&")
   change('  uiVisible = true;\n  private wantScreenshot','  private readonly finale = reachParams.has(\'reachFinale\') ? createFinale(Number(reachParams.get(\'reachFinale\')), readReachPanorama()?.isPrimaryDisplay !== false) : null;\n  uiVisible = true;\n  private wantScreenshot')
   change('    if (this.reach || shared) {\n      if (shared) this.compositionShiftX = shared.compositionShiftX;','    this.finale?.move(dt, shared, this);\n    if (this.reach || shared) {\n      if (shared) this.compositionShiftX = shared.compositionShiftX;')
   change('const target = lmcClose ?','const target = lmcClose || this.finale?.centred ?')
   change('encounterProgress: this.reach.encounterProgress,\n        ...this.panoramaBodyTurn','encounterProgress: this.reach.encounterProgress, finale: this.finale?.seconds,\n        ...this.panoramaBodyTurn')
   change('    eng.render();\n    this.integrationFrames++;','    if (!this.finale?.covers) eng.render();\n    this.finale?.draw(this);\n    this.integrationFrames++;')
   change('const opacity = reachInfoOpacity(observation);','const opacity = reachInfoOpacity(observation) * (this.finale?.cardOpacity ?? 1);')
   change("cssText = 'position:fixed;left:16px;","cssText = (this.finale ? 'display:none;' : '') + 'position:fixed;left:16px;")
   // Spatial encounters draw at 30 frames a second. The long pull-back is steadier at 60.
   change('Math.floor(now * 30 / 1000)','Math.floor(now * (this.finale?.centred ? 60 : 30) / 1000)')
   return code
  }}
}
/** Runs before the application: the pinned host can only pass a profile id, so cmb-journey-<flight>-<finale> becomes the planner's own Earth-to-J0313 jump. */
export const bootstrap=index=>`<script>(()=>{const p=new URLSearchParams(location.search),m=/^cmb-journey-(\\d{2,3})-(\\d{2,3})$/.exec(p.get('reachTimingProfile')||'');if(!m)return;
const q=new URLSearchParams({reach:1,reachPreview:'destination-jump',reachTestStart:'departure',reachStagedJump:17,reachTestFrom:0,reachTestTo:${index},reachTestCruise:m[1],reachFinale:m[2]});
if(p.has('panorama'))q.set('panorama','1');history.replaceState(null,'','?'+q)})()</script>`
