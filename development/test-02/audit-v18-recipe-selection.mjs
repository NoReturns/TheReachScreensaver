// RECIPE-01: which recipe revision does a new visit use in the V18 production build, compared with V17.1 Local RC3 and with
// the recorded V18 policy (v18-stabilization-02/PRODUCTION-RECIPE-POLICY.md)? Reads the current Universe source; changes nothing.
// Usage: node development/test-02/audit-v18-recipe-selection.mjs [out.json]    Exit 1 if any encounter other than Boötes differs.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { directorFixture, host, read, web } from '../../DeveloperTools/reach-timing-fixture.mjs';

const out = process.argv[2] && resolve(process.argv[2]);
const ids = Object.keys(read(resolve(web, 'src/reach/ReachTimingCatalogue.json')).destinations);
const mapping = new Map(read(resolve(host, 'development/v18-stabilization-02/production-recipe-mapping.json')).destinations
  .map(row => [row.destinationId, row]));
async function selection(v18) {
  const { modules: { timing, recipes, nav } } = await directorFixture(v18);
  const timer = timing.localProductionTiming();
  return new Map(ids.flatMap(id => {
    const pin = timer.selectRecipe(id);
    if (!pin) return [];
    const { observation, demonstrationSeconds } = recipes.recipeRevision(pin);
    const { seconds } = timer.resolve({ phase: 'dwell', destinationId: id, direction: 'outbound', seed: 'audit', cycle: 0,
      event: 'arrival', routeId: nav.REACH_LOCAL_ROUTE_ID, completedDemonstration: demonstrationSeconds, authoredRecipe: pin });
    return [[id, { key: recipes.recipeKey(pin), revision: pin.revision, observation: observation.kind, demonstrationSeconds, dwellSeconds: seconds }]];
  }));
}
const v171 = await selection(false), v18 = await selection(true);
const downgraded = [], changed = [];
for (const [id, before] of v171) {
  const now = v18.get(id);
  if (JSON.stringify(now) !== JSON.stringify(before)) changed.push(id);
  if (now.revision < before.revision) downgraded.push({ id, v171: before.key, v18: now.key, intended: mapping.get(id)?.intendedProductionRevision ?? null,
    wasObservation: before.observation, isObservation: now.observation, demonstrationSeconds: now.demonstrationSeconds, stillSeconds: now.dwellSeconds });
}
const seconds = downgraded.map(row => row.stillSeconds).sort((a, b) => a - b);
const summary = { authoredV171: v171.size, authoredV18: v18.size, downgraded: downgraded.length,
  differsFromV171: changed,
  policyNamesTheHigherRevision: downgraded.filter(row => row.intended === row.v171).length,
  observationNow: [...new Set(downgraded.map(row => row.isObservation))],
  stillSecondsAfterDemonstration: seconds.length ? { min: seconds[0], median: seconds[seconds.length >> 1], max: seconds.at(-1) } : null };
if (out) writeFileSync(out, JSON.stringify({ finding: 'RECIPE-01', summary, downgraded }, null, 1) + '\n');
console.log(JSON.stringify(summary, null, 1));
// Boötes alone moved on: V18 ships its owner-accepted DESI revision 3.
process.exit(downgraded.length || changed.join() !== 'l-v14-bootes' ? 1 : 0);
