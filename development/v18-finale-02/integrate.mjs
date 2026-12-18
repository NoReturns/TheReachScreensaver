// Adds finale R3 to a separate development build of the Universe application. The Universe repository is not changed.
import { resolve } from 'node:path';
const here = import.meta.dirname.replaceAll('\\', '/'), r2 = resolve(import.meta.dirname, '../v18-batch11-stage04/finale').replaceAll('\\', '/');
export function finalePlugin(web) {
  return { name: 'reach-cosmic-finale', enforce: 'pre',
    resolveId(id, importer) { const from = importer?.replaceAll('\\', '/'); if (id === 'three' && (from?.startsWith(here) || from?.startsWith(r2))) return this.resolve('three', resolve(web, 'src/main.ts'), { skipSelf: true }); },
    transform(code, id) { if (id.endsWith('/src/main.ts')) return integrate(code); } };
}
/** Every change is inactive without the reachCosmic parameter. Fails on any source it does not know. */
export function integrate(code) {
  code = code.replaceAll('\r\n', '\n');
  const change = (a, b) => { if (code.split(a).length !== 2) throw Error('Finale R3 source mismatch: ' + a); code = code.replace(a, () => b); };
  change("import { FarUniverse, localFade } from './galaxy/FarUniverse';", "import { FarUniverse, localFade } from './galaxy/FarUniverse';\nimport { createFinale } from '" + here + "/finale.js';");
  change("window.location.hostname === 'reach.example' &&", "(window.location.hostname === 'reach.example' || reachParams.has('reachCosmic')) &&");
  change('  uiVisible = true;\n  private wantScreenshot', "  private readonly finale = reachParams.has('reachCosmic') ? createFinale(reachParams.get('reachCosmic'), readReachPanorama()) : null;\n  uiVisible = true;\n  private wantScreenshot");
  // The journey's clock replaces the simulation clock, and its camera the voyage: the director never advances.
  change('    if (!follower) this.time.advance(dt);', '    if (this.finale) this.finale.tick(dt, shared, this);\n    else if (!follower) this.time.advance(dt);');
  change('    } else if (this.surfacePreview) {\n      this.surfacePreview.update', '    } else if (this.finale) {\n      this.finale.move(this);\n    } else if (this.surfacePreview) {\n      this.surfacePreview.update');
  change('const target = lmcClose ?', 'const target = lmcClose || this.finale ?');
  change('encounterProgress: this.reach.encounterProgress,\n        ...this.panoramaBodyTurn', 'encounterProgress: this.reach.encounterProgress, finale: this.finale?.seconds,\n        ...this.panoramaBodyTurn');
  change('    eng.render();\n    this.integrationFrames++;', '    if (!this.finale?.covers) eng.render();\n    this.finale?.draw(this);\n    this.integrationFrames++;');
  change('    const galaxyMs = galaxyStarted ?', '    this.finale?.sense(this);\n    const galaxyMs = galaxyStarted ?');
  change('REACH_V18_BATCH2 ? 1 - MathUtils.smoothstep(this.bodies.byId.get(\'chariklo\')?.apparentRadiusPx ?? 0, 6, 40) : 1);',
    '(this.finale?.lines ?? 1) * (REACH_V18_BATCH2 ? 1 - MathUtils.smoothstep(this.bodies.byId.get(\'chariklo\')?.apparentRadiusPx ?? 0, 6, 40) : 1));');
  change('this.missions.lookup, s.orbits, eng.width', 'this.missions.lookup, s.orbits && !this.finale, eng.width');
  change('const opacity = reachInfoOpacity(observation);', 'const opacity = this.finale ? 0 : reachInfoOpacity(observation);');
  change("cssText = 'position:fixed;left:16px;", "cssText = (this.finale ? 'display:none;' : '') + 'position:fixed;left:16px;");
  // R2's limit of 60 frames a second. Without this the idle jump, which has no encounter, would run at the display's full rate.
  change('if ((this.developerEncounterView || REACH_ROUTE', 'if ((this.finale || this.developerEncounterView || REACH_ROUTE');
  change('Math.floor(now * 30 / 1000)', 'Math.floor(now * (this.finale ? 60 : 30) / 1000)');
  // The star clouds of the galaxies around Earth are built once, behind the opening cover, and kept: building them again on the
  // way back held a frame for a quarter of a second. Out of range they are hidden and cost nothing to draw.
  change('    const slots = reachGalaxyCloudSlots(wanted,', '    if (this.finale) for (let i = 0; i < g.count; i++) if (Math.hypot(g.positions[i * 3], g.positions[i * 3 + 1], g.positions[i * 3 + 2]) < g.radius[i] * 18) wanted.add(i);\n    const slots = reachGalaxyCloudSlots(wanted,');
  return code;
}
/** Runs before the application: turns the profile id into the planner's idle Earth to Moon jump, which supplies Earth and is never flown. */
export const bootstrap = moon => `<script>(()=>{const p=new URLSearchParams(location.search),id=p.get('reachTimingProfile')||'';if(!/^cosmic-[0-9]+-[0-9]+-[0-9]+-x[0-9]+-s[0-9]+$/.test(id))return;
const q=new URLSearchParams({reach:1,reachPreview:'destination-jump',reachTestStart:'departure',reachStagedJump:17,reachTestFrom:0,reachTestTo:${moon},reachTestCruise:20,reachCosmic:id});
if(p.has('panorama'))q.set('panorama','1');history.replaceState(null,'','?'+q)})()</script>`;
