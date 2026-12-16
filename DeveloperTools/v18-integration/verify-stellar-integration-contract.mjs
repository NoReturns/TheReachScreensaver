// Static contract checks for Stage 03C stellar integration (Universe source).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const repo = resolve(import.meta.dirname, '../..');
const universe = resolve(repo, '../Universe');
const integration = readFileSync(resolve(universe, 'src/reach/ReachStellarPhotosphereIntegration.ts'), 'utf8');
const revisions = readFileSync(resolve(universe, 'src/reach/ReachRecipeRevisions.ts'), 'utf8');
const main = readFileSync(resolve(universe, 'src/main.ts'), 'utf8');

const cases = [];
const expect = (name, ok, detail = '') => { cases.push({ name, result: ok ? 'PASS' : 'FAIL', detail }); };

expect('integration gate', integration.includes('REACH_V18_INTEGRATION_CANDIDATE'));
expect('barnard revision 2', /c80155[\s\S]*revision:\s*2/.test(integration));
expect('sol observation 7.218', integration.includes('REACH_NEARBY_OBSERVATION_RADII'));
expect('recipe registration', revisions.includes('Stage 03C'));
expect('selectRecipe stellar', revisions.includes('integrationStellarRecipeRevision'));
expect('photosphere host wiring', main.includes('StellarPhotosphereHost'));
expect('presentation clock', main.includes('integratedStellarPhotosphereVisit'));

const report = {
  taskId: 'REACH-V18-INTEGRATION-STAGE-03C-stellar-contract',
  cases,
  verdict: cases.every(c => c.result === 'PASS') ? 'pass' : 'fail',
};
const out = resolve(repo, 'development/v18-consolidation-audit01/REACH-V18-INTEGRATION-STAGE-03C-stellar-contract.json');
import { writeFileSync } from 'node:fs';
writeFileSync(out, JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
if (report.verdict !== 'pass') process.exit(1);