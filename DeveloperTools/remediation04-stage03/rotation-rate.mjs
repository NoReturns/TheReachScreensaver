// Stage 03 closeout: effective 67P observation rotation rate after whole-turn rounding.
// Usage: node DeveloperTools/remediation04-stage03/rotation-rate.mjs [out.json]
// Evaluates the executable comet-67p@2 composition (observationDegrees) from the Universe tree; no rendering.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { web } from '../reach-timing-fixture.mjs';

const requireWeb = createRequire(resolve(web, 'package.json'));
const { rolldown } = await import(pathToFileURL(requireWeb.resolve('rolldown')));
const build = await rolldown({ input: resolve(web, 'src/reach/ReachRecipeRevisions.ts') });
let recipes;
try {
  const { output } = await build.generate({ format: 'cjs' });
  const module = { exports: {} };
  new Function('module', 'exports', 'require', output[0].code)(module, module.exports, () => { throw new Error('unexpected import'); });
  recipes = module.exports;
} finally { await build.close(); }

const def = recipes.REACH_RECIPE_REVISIONS.get('comet-67p').get(2);
const o = def.observation;
const demo = def.demonstrationSeconds;
const periodHours = 12.4041;
const realDegPerS = 360 / (periodHours * 3600);
const rows = [];
// Budgets: game-example [20, 60]; expedition default [300, 600]; D-H fixture 459 / 554 s; long 3600 s.
const budgets = [52, 60, 80, 120, 130, 138, 140, 180, 200, 240, 300, 330, 360, 420, 459, 480, 554, 600, 900, 1800, 3600];
for (const budget of budgets) {
  const dwell = Math.max(0, budget - demo);
  const ramp = Math.min(o.rampSeconds, dwell / 2);
  const travel = dwell - ramp;
  const total = recipes.observationDegrees(o, dwell, dwell);
  // Held (plateau) rate: the composition covers `total` over `travel` effective seconds.
  const held = travel > 0 ? total / travel : 0;
  rows.push({ budgetSeconds: budget, dwellSeconds: +dwell.toFixed(2), turns: Math.round(total / 360),
    unroundedTurns: +(o.degreesPerSecond * Math.max(0, travel) / 360).toFixed(3),
    heldDegPerS: +held.toFixed(4), ratioToDemonstration: +(held / o.degreesPerSecond).toFixed(3),
    compression: +(held / realDegPerS).toFixed(1) });
}
// Thresholds of the rounding rule.
const zeroBelowDwell = 180 / o.degreesPerSecond + o.rampSeconds;
const report = {
  recipe: recipes.recipeKey(def), demonstrationSeconds: demo, demonstrationHeldDegPerS: o.degreesPerSecond,
  rampSeconds: o.rampSeconds, realRotationPeriodHours: periodHours,
  demonstrationCompression: +(o.degreesPerSecond / realDegPerS).toFixed(1),
  zeroTurnsBelowDwellSeconds: +zeroBelowDwell.toFixed(2),
  fastestRatio: { dwellSeconds: +(zeroBelowDwell + 1e-6).toFixed(2), ratio: 2 },
  rows,
};
const out = process.argv[2];
if (out) writeFileSync(resolve(out), JSON.stringify(report, null, 1));
console.log(JSON.stringify(report, null, 1));
