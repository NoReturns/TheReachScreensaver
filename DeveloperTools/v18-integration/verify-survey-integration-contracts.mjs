// Recipe, motion and bundle bindings for Boötes DESI and Coma DESI-only integration.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { load as loadV18 } from '../v18-batch03/load.mjs';

const repo = resolve(import.meta.dirname, '../..');
const coma = process.env.REACH_INTEGRATION_COMA === '1' || process.argv.includes('--coma');
const dist = resolve(repo, 'artifacts/v18-integration/web/dist');
const cases = [];

const modules = await loadV18([
  ['reach/ReachRecipeRevisions.ts', '* as recipes'],
  ['reach/ReachV18IntegrationGate.ts', '* as gate'],
  ['reach/survey/SurveyBootesMotion.ts', '* as bootesMotion'],
  ['reach/survey/SurveyComaMotion.ts', '* as comaMotion'],
  ['reach/survey/DesiAttribution.ts', '* as desi'],
], 3, { candidate: true, coma });

const bootes = modules.recipes.recipeRevision({ recipeId: 'l-v14-bootes', revision: 3 }, 'l-v14-bootes');
assert.equal(bootes?.kind, 'spatial');
assert.equal(bootes?.observation.kind, 'encounter-motion');
assert.equal(bootes.observation.motion, modules.bootesMotion.SURVEY_BOOTES_LEAVING_CROWD_ID);
cases.push({ id: 'bootes_recipe_r3', verdict: 'PASS', motion: bootes.observation.motion });

if (coma) {
  assert.equal(modules.gate.REACH_V18_SUCCESSOR_STOP_COUNT, 258);
  const comaRev = modules.recipes.recipeRevision({ recipeId: 'l-v18-coma', revision: 1 }, 'l-v18-coma');
  assert.equal(comaRev?.encounterId, 'coma-inside-crowd');
  assert.equal(comaRev?.observation.motion, modules.comaMotion.SURVEY_COMA_INSIDE_CROWD_ID);
  cases.push({ id: 'coma_recipe_r1', verdict: 'PASS', motion: comaRev.observation.motion });
} else {
  cases.push({ id: 'coma_recipe_r1', verdict: 'skip', reason: 'no --coma' });
}

if (existsSync(dist)) {
  const bootesField = resolve(dist, 'reach-survey/bootes-void/field.bin');
  const bootesManifest = resolve(dist, 'reach-survey/bootes-void/manifest.json');
  assert.ok(existsSync(bootesField));
  assert.ok(existsSync(bootesManifest));
  const meta = JSON.parse(readFileSync(bootesManifest, 'utf8'));
  assert.equal(meta.rows, 16860);
  const sha = createHash('sha256').update(readFileSync(bootesField)).digest('hex');
  assert.equal(sha, meta.hashes['field.bin']);
  cases.push({ id: 'bundle_bootes_pack', verdict: 'PASS', fieldSha256: sha });

  if (coma) {
    const comaField = resolve(dist, 'reach-survey/coma-cluster/field.bin');
    assert.ok(existsSync(comaField));
    const cmeta = JSON.parse(readFileSync(resolve(dist, 'reach-survey/coma-cluster/manifest.json'), 'utf8'));
    assert.equal(cmeta.rows, 1094);
    cases.push({ id: 'bundle_coma_pack', verdict: 'PASS',
      fieldSha256: createHash('sha256').update(readFileSync(comaField)).digest('hex') });
  }
} else {
  cases.push({ id: 'bundle_survey_paths', verdict: 'skip', reason: 'dist missing' });
}

assert.ok(modules.desi.DESI_BOOTES_SURVEY_MANIFEST.includes('bootes-void'));
assert.ok(modules.desi.DESI_COMA_SURVEY_MANIFEST.includes('coma-cluster'));

const report = { taskId: 'REACH-V18-INTEGRATION-STAGE-03B-survey-contracts', coma, cases, verdict: 'pass' };
console.log(JSON.stringify(report, null, 2));