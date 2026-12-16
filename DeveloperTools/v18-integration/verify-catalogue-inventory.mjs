// Catalogue reconciliation for V18 integration candidate (baseline 250 + batch insertions).
import assert from 'node:assert/strict';
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { load as loadV18 } from '../v18-batch03/load.mjs';
import { directorFixture, host, read, web } from '../reach-timing-fixture.mjs';

const out = resolve(host, 'development/v18-consolidation-audit01/REACH-V18-INTEGRATION-STAGE-03B-catalogue-inventory.json');
mkdirSync(resolve(out, '..'), { recursive: true });

const coma = process.env.REACH_INTEGRATION_COMA === '1' || process.argv.includes('--coma');
const batch = await loadV18([
  ['reach/ReachV18Registry.ts', '* as registry'],
  ['reach/ReachV18IntegrationGate.ts', '* as gate'],
  ['reach/ReachPilotRoute.ts', '* as pilot'],
  ['reach/ReachRecipeRevisions.ts', '* as recipes'],
  ['reach/ReachExpeditionTiming.ts', '* as timing'],
], 3, { candidate: true, coma });
const baseline = read(resolve(web, 'src/reach/ReachAudit02Order.json'));
const { make, modules } = await directorFixture();
const { pilot, solar, kernel, timing } = modules;
const kernelDir = resolve(host, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
    new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const wall = Date.parse('2026-12-10T12:00:00Z');
const select = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id: 'local:v17-1' });
const live = make(null, select, timing.localProductionTiming());
const route = { ...batch.pilot.reachAstronomicalPilotRoute(live.world, 'D-H', ephemeris, () => wall), id: 'local:v17-1', version: 10 };
const ids = route.stops.map(s => s.id);
const expected = batch.gate.REACH_V18_SUCCESSOR_STOP_COUNT;
assert.equal(ids.length, expected);
let bi = 0;
for (const id of ids) {
  if (bi < baseline.length && id === baseline[bi]) bi++;
}
assert.equal(bi, baseline.length, 'baseline must be strict subsequence');
for (const place of batch.registry.V18_PLACEMENTS) {
  const at = ids.indexOf(place.before);
  assert.ok(at >= 0);
  assert.deepEqual(ids.slice(at + 1, at + 1 + place.ids.length), [...place.ids]);
  assert.equal(ids[at + place.ids.length + 1], place.after);
}

const batchIds = new Set(['l-v18-trappist1', 'l-v18-wd1856', 'l-v18-kepler16', 'didymos', 'hyperion', 'chariklo', 'atlas3i', 'l-v18-coma']);
const rows = ids.map((id, index) => {
  const stop = route.stops[index];
  const baselineIndex = baseline.indexOf(id);
  const added = baselineIndex < 0;
  const recipe = batch.recipes.recipeRevision({ recipeId: stop.developerEncounter ?? id, revision: 1 }, id)
    ?? batch.recipes.recipeRevision({ recipeId: id, revision: 1 }, id);
  return {
    destinationId: id,
    displayName: stop.label ?? id,
    routeIndex: index,
    classification: added ? (batchIds.has(id) ? 'v18-batch-or-coma' : 'unknown-new') : 'production-baseline',
    added,
    profile: stop.profile,
    developerEncounter: stop.developerEncounter ?? null,
    recipeBinding: recipe ? `${recipe.recipeId}@${recipe.revision}` : null,
    kernelDependency: added && stop.profile === 'small' ? 'artifacts/v18-batch03/kernel' : null,
    redistribution: id === 'l-v18-coma' ? 'desi-only-when-enabled' : batchIds.has(id) ? 'batch-candidate-recipe' : null,
  };
});

const report = {
  taskId: 'REACH-V18-INTEGRATION-STAGE-03B',
  measuredAt: new Date().toISOString(),
  productionBaselineCount: baseline.length,
  successorStopCount: ids.length,
  integrationComaFlag: expected > 257,
  placements: batch.registry.V18_PLACEMENTS,
  destinations: rows,
  upgradesWithoutNewStops: [
    { id: 'l-v14-sloan', treatment: 'production-legacy-v14', distributableDr8Pack: false, arcInquirySent: '2026-12-16',
      upgradedImplementation: 'awaiting-external-clearance' },
    { id: 'l-v14-bootes', treatment: 'desi-survey-revision-3', desiPackShipped: true, recipe: 'l-v14-bootes@3' },
    ...(coma ? [{ id: 'l-v18-coma', treatment: 'desi-survey-revision-1', desiPackShipped: true, recipe: 'l-v18-coma@1' }] : []),
  ],
  verdict: 'pass',
};
writeFileSync(out, JSON.stringify(report, null, 2));
console.log(report.verdict, ids.length);