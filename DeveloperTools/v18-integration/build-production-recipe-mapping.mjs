// REACH-V18-STABILIZATION-02: machine-readable intended production revisions for the 259-stop scope.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { load as loadV18 } from '../v18-batch03/load.mjs';
import { directorFixture, host, read, web } from '../reach-timing-fixture.mjs';

const out = resolve(host, 'development/v18-stabilization-02/production-recipe-mapping.json');
mkdirSync(resolve(out, '..'), { recursive: true });

const integrationList = JSON.parse(execFileSync(process.execPath, [
  resolve(host, 'DeveloperTools/list-destination-jumps.mjs'), web, '--planner', '--integration', '--validate',
], { cwd: web, encoding: 'utf8', maxBuffer: 1 << 28 }));

const prod = await loadV18([['reach/ReachRecipeRevisions.ts', '* as recipes']], 0, {});
const full = await loadV18([
  ['reach/ReachRecipeRevisions.ts', '* as recipes'],
  ['reach/ReachStellarPhotosphereIntegration.ts', '* as stellar'],
], 3, { candidate: true, coma: true, saturn: true });

const BATCH = new Set(['l-v18-trappist1', 'l-v18-wd1856', 'l-v18-kepler16', 'hyperion', 'didymos', 'chariklo', 'atlas3i']);
const STELLAR = new Set(['sun', 'star:c80155', 'star:c15247', 'star:c29786']);
const UPGRADE_REV = { 'l-v14-bootes': 3, 'l-v18-coma': 1, 'saturn-rings': 1 };

function productionAcceptedKey(destinationId) {
  const recipe = prod.recipes.selectRecipe(destinationId, 'accepted');
  return recipe ? prod.recipes.recipeKey(recipe) : null;
}

/** V17.1 installed screensaver cumulative selector (internal name candidate-04c-25). */
function productionV171Key(destinationId) {
  const recipe = prod.recipes.selectRecipe(destinationId, 'candidate-04c-25')
    ?? prod.recipes.selectRecipe(destinationId, 'accepted');
  return recipe ? prod.recipes.recipeKey(recipe) : null;
}

function integrationPreferredKey(destinationId) {
  const row = integrationList.review.find(r => r.id === destinationId);
  const pref = row?.revisions.find(r => r.integrationPreferred);
  return pref?.key ?? null;
}

function intendedProductionKey(destinationId) {
  if (destinationId === 'earth' || destinationId.startsWith('galaxy:')) return null;
  if (STELLAR.has(destinationId)) {
    const rev = full.stellar.integrationStellarRecipeRevision(destinationId, 'accepted');
    assert.ok(rev);
    const recipeId = prod.recipes.recipeIdFor(destinationId) ?? destinationId;
    return `${recipeId}@${rev}`;
  }
  if (UPGRADE_REV[destinationId]) {
    const recipeId = destinationId === 'saturn-rings' ? 'saturn-rings' : prod.recipes.recipeIdFor(destinationId) ?? destinationId;
    const rev = full.recipes.recipeRevision({ recipeId, revision: UPGRADE_REV[destinationId] }, destinationId);
    assert.ok(rev, destinationId);
    return full.recipes.recipeKey(rev);
  }
  if (BATCH.has(destinationId)) {
    const recipe = full.recipes.selectRecipe(destinationId, 'candidate');
    assert.ok(recipe, destinationId);
    assert.equal(recipe.status, 'candidate');
    return full.recipes.recipeKey(recipe);
  }
  if (destinationId === 'l-v14-sloan') return productionV171Key(destinationId);
  return productionV171Key(destinationId);
}

const destinations = integrationList.stops.map((stop, routeIndex) => {
  const review = integrationList.review.find(r => r.id === stop.id);
  const planner = integrationPreferredKey(stop.id);
  const intended = intendedProductionKey(stop.id);
  const integrationChanged = BATCH.has(stop.id) || STELLAR.has(stop.id)
    || stop.id === 'l-v14-bootes' || stop.id === 'l-v18-coma' || stop.id === 'saturn-rings';
  if (integrationChanged && intended && planner) assert.equal(planner, intended, stop.id);
  let category = 'production-baseline';
  if (BATCH.has(stop.id)) category = 'v18-batch';
  else if (stop.id === 'l-v18-coma' || stop.id === 'saturn-rings') category = 'v18-new-stop';
  else if (STELLAR.has(stop.id)) category = 'v18-stellar-upgrade';
  else if (stop.id === 'l-v14-bootes') category = 'v18-survey-upgrade';
  else if (stop.id === 'l-v14-sloan') category = 'legacy-pending-sloan-clearance';
  return {
    destinationId: stop.id,
    routeIndex,
    jumpToken: Number(stop.token),
    neighbours: { outbound: review?.outbound ?? null, inbound: review?.inbound ?? null },
    category,
    intendedProductionRevision: intended,
    integrationPlannerPreferred: planner ?? null,
    currentProductionV171: productionV171Key(stop.id),
    promotionFromCandidate: BATCH.has(stop.id),
    excludedFromDistributable: stop.id === 'l-v14-sloan'
      ? ['sloan-dr8-through-the-wall', 'sdss-astroML-pack']
      : [],
  };
});

assert.equal(destinations.length, 259);
assert.equal(new Set(destinations.map(d => d.destinationId)).size, 259);
assert.equal(new Set(destinations.map(d => d.jumpToken)).size, 259);

const mapping = {
  taskId: 'REACH-V18-STABILIZATION-02',
  generatedAt: new Date().toISOString(),
  policy: 'development/v18-stabilization-02/PRODUCTION-RECIPE-POLICY.md',
  successorStopCount: 259,
  destinations,
  rejectedNotForProduction: [
    'sloan-04c-b-dr8-upgrade',
    'saturn-ring-treatment-a',
    'saturn-ring-treatment-b',
    'atlas3i-treatment-b-volume',
    'cmb-journey-wmap-assets',
  ],
};
writeFileSync(out, JSON.stringify(mapping, null, 2));
console.log('Wrote', out, destinations.length);