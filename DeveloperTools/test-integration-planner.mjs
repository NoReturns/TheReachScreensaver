// Automated checks for the V18 integration Destination Planner inventory and recipes.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const repo = resolve(import.meta.dirname, '..');
const web = resolve(repo, '../Universe');
const listScript = resolve(import.meta.dirname, 'list-destination-jumps.mjs');
const cases = [];

function pass(name, detail = '') { cases.push({ name, result: 'PASS', detail }); }
function fail(name, detail = '') { cases.push({ name, result: 'FAIL', detail }); }

function runList(args) {
  return JSON.parse(execFileSync(process.execPath, [listScript, web, ...args], {
    cwd: web, encoding: 'utf8', maxBuffer: 1 << 28,
  }));
}

try {
  runList(['--planner', '--validate']);
  pass('production_itinerary_validate');
} catch (e) { fail('production_itinerary_validate', e.message); }

let integration;
try {
  integration = runList(['--planner', '--integration', '--validate']);
  pass('integration_itinerary_validate');
} catch (e) {
  fail('integration_itinerary_validate', e.message);
  integration = null;
}

if (integration) {
  try {
    // Stage 03D: 258 accepted stops plus Saturn's A-ring traversal.
    assert.equal(integration.expectedStopCount, 259);
    assert.equal(integration.stops.length, 259);
    assert.equal(new Set(integration.stops.map(s => s.id)).size, 259);
    pass('integration_stop_count_259');
  } catch (e) { fail('integration_stop_count_259', e.message); }

  try {
    const ids = integration.stops.map(s => s.id), at = ids.indexOf('saturn-rings');
    assert.ok(at > 0, 'saturn-rings missing');
    assert.deepEqual(ids.slice(at - 1, at + 2), ['saturn', 'saturn-rings', 'mimas']);
    pass('saturn_rings_between_saturn_and_mimas');
  } catch (e) { fail('saturn_rings_between_saturn_and_mimas', e.message); }

  const review = id => integration.review.find(r => r.id === id);
  const pref = id => {
    const row = review(id);
    assert.ok(row, 'missing review ' + id);
  return row.revisions.find(r => r.integrationPreferred);
  };

  try {
    assert.equal(pref('l-v14-bootes')?.key, 'l-v14-bootes@3');
    assert.equal(pref('l-v14-bootes')?.channel, 'candidate');
    pass('bootes_recipe_r3_candidate');
  } catch (e) { fail('bootes_recipe_r3_candidate', e.message); }

  try {
    assert.equal(pref('l-v18-coma')?.key, 'l-v18-coma@1');
    pass('coma_recipe_r1');
  } catch (e) { fail('coma_recipe_r1', e.message); }

  for (const [id, rev] of [['sun', 2], ['star:c80155', 2], ['star:c15247', 1], ['star:c29786', 1]]) {
    try {
      const row = integration.integrationChecks[id];
      assert.equal(row?.accepted, `${id}@${rev}`, `${id} accepted expected @${rev}, got ${row?.accepted}`);
      pass(`stellar_${id.replace(/[:]/g, '_')}_r${rev}`);
    } catch (e) { fail(`stellar_${id}`, e.message); }
  }

  for (const id of ['didymos', 'hyperion', 'chariklo', 'atlas3i', 'l-v18-trappist1', 'l-v18-wd1856', 'l-v18-kepler16']) {
    try {
      assert.ok(integration.stops.some(s => s.id === id), id);
      pass(`stop_present_${id}`);
    } catch (e) { fail(`stop_present_${id}`, e.message); }
  }

  const host = resolve(repo, 'artifacts/v18-integration/planner-host');
  try {
    execFileSync(process.execPath, [resolve(import.meta.dirname, 'ensure-integration-planner.mjs'), '--quiet'], {
      cwd: repo, stdio: 'pipe', maxBuffer: 1 << 28,
    });
    const manifest = JSON.parse(readFileSync(resolve(host, 'INTEGRATION-PLANNER-MANIFEST.json'), 'utf8'));
    assert.equal(manifest.buildId, 'reach-v18-integration-stage-03d');
    assert.ok(manifest.packageDigest);
    for (const rel of ['TheReachScreensaver.exe', 'dist/index.html',
      'dist/reach-survey/bootes-void/field.bin', 'dist/reach-survey/coma-cluster/field.bin']) {
      assert.ok(existsSync(resolve(host, rel)), rel);
    }
    pass('integration_host_packaged');
  } catch (e) { fail('integration_host_packaged', e.message); }
}

const report = { taskId: 'REACH-V18-INTEGRATION-PLANNER-AUDIT', cases,
  verdict: cases.every(c => c.result === 'PASS') ? 'pass' : cases.some(c => c.result === 'FAIL') ? 'fail' : 'partial' };
console.log(JSON.stringify(report, null, 2));
if (report.verdict === 'fail') process.exit(1);