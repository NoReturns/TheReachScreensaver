// Stage 03C corrective regression: timing bundle, tokens, planner embed.
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const repo = resolve(import.meta.dirname, '..');
const web = resolve(repo, '../Universe');
const hostDist = resolve(repo, 'artifacts/v18-integration/planner-host/dist');
const cases = [];
const pass = (name, detail = '') => cases.push({ name, result: 'PASS', detail });
const fail = (name, detail = '') => cases.push({ name, result: 'FAIL', detail });

const defines = {
  __REACH_V18_BATCH1__: 'true',
  __REACH_V18_BATCH2__: 'true',
  __REACH_V18_BATCH3__: 'true',
  __REACH_V18_INTEGRATION_CANDIDATE__: 'true',
  __REACH_V18_INTEGRATION_COMA__: 'true',
};

async function bundleEntry(source) {
  const { rolldown } = await import(pathToFileURL(resolve(web, 'node_modules/rolldown/dist/index.mjs')));
  const dir = mkdtempSync(join(tmpdir(), 'reach-03c-'));
  const input = join(dir, 'entry.mjs');
  writeFileSync(input, source);
  const built = await rolldown({ input, transform: { define: defines } });
  const out = join(dir, 'out.mjs');
  await built.write({ file: out, format: 'esm' });
  return import(pathToFileURL(out));
}

let plannerDoc;
try {
  const { execFileSync } = await import('node:child_process');
  plannerDoc = JSON.parse(execFileSync(process.execPath,
    [resolve(repo, 'DeveloperTools/list-destination-jumps.mjs'), web, '--planner', '--integration', '--validate'],
    { cwd: web, encoding: 'utf8', maxBuffer: 1 << 28 }));
  assert.equal(plannerDoc.timing.configSchemaVersion, 1);
  assert.ok(!Object.hasOwn(plannerDoc.timing, 'mode'));
  const pref = id => plannerDoc.review.find(r => r.id === id)?.revisions.find(r => r.integrationPreferred);
  assert.equal(pref('l-v14-bootes')?.key, 'l-v14-bootes@3');
  assert.equal(pref('l-v18-coma')?.key, 'l-v18-coma@1');
  assert.equal(plannerDoc.integrationChecks.sun.accepted, 'sun@2');
  pass('integration_inventory_timing_subobject');
} catch (e) { fail('integration_inventory_timing_subobject', e.message); }

try {
  const { rolldown } = await import(pathToFileURL(resolve(web, 'node_modules/rolldown/dist/index.mjs')));
  const THREE = await import(pathToFileURL(resolve(web, 'node_modules/three/build/three.module.js')));
  const timingBundle = JSON.stringify(plannerDoc.timing);
  const bundle = await rolldown({
    input: '\0timing-replace',
    external: (id) => id === 'three' || id.includes('i18n'),
    transform: { define: defines },
    plugins: [{
      name: 'timing-replace',
      resolveId(id) { return id === '\0timing-replace' ? id : null; },
      load(id) {
        if (id !== '\0timing-replace') return null;
        return `import { integrationPlannerTiming } from ${JSON.stringify(resolve(web, 'src/reach/ReachExpeditionTiming.ts').replace(/\\/g, '/'))};
const timer = integrationPlannerTiming();
timer.replace(${JSON.stringify(timingBundle)});
exports.result = {
  channel: timer.recipeChannel,
  revision: timer.revision,
  sun: timer.selectRecipe('sun'),
  bootes: timer.selectRecipe('l-v14-bootes'),
};`;
      },
    }],
  });
  const output = await bundle.generate({ format: 'cjs' });
  await bundle.close();
  const module = { exports: {} };
  new Function('require', 'module', 'exports', output.output[0].code)(
    (id) => id === 'three' ? THREE : { _: (text) => text, fixed: String, fmtNum: String },
    module, module.exports);
  const { result } = module.exports;
  assert.equal(result.channel, 'integration-candidate-planner');
  assert.equal(`${result.sun.recipeId}@${result.sun.revision}`, 'sun@2');
  assert.equal(result.bootes.revision, 3);
  pass('integration_timing_replace_runtime', result.revision);
} catch (e) { fail('integration_timing_replace_runtime', e.message); }

try {
  const ownerLeft = {
    schema: 1, sessionId: 'a'.repeat(32), isPrimaryDisplay: false,
    monitorBounds: { x: -3840, y: -720, width: 3840, height: 2160 },
    virtualDesktopBounds: { x: -3840, y: -720, width: 8320, height: 2160 },
    viewportOffsetX: 0, viewportOffsetY: 0, viewportWidth: 3840, viewportHeight: 2160,
    totalPanoramaWidth: 8320, totalPanoramaHeight: 2160, devicePixelRatio: 1.5,
  };
  const mod = await bundleEntry(`
    import { validFrame, parseReachPanorama } from ${JSON.stringify(resolve(web, 'src/reach/ReachPanorama.ts').replace(/\\/g, '/'))};
    const ownerLeft = ${JSON.stringify(ownerLeft)};
    const frame = {
      sequence: 1, jd: 2451545, rate: 1, paused: false, starId: 'c0',
      position: [0, 0, 0], orientation: [0, 0, 0, 1],
      referenceId: 'sun', targetId: 'sun', destinationId: 'sun', phase: 'NEXT',
      secondsLeft: 10, compositionShiftX: 0,
      activeRecipeKey: 'sun@2',
      stellarPhotosphere: { destinationId: 'sun', revision: 2, seconds: 4, attached: true },
    };
    export const result = {
      ok: validFrame(frame) && !validFrame({ ...frame, activeRecipeKey: 'bad' }),
      contract: !!parseReachPanorama(ownerLeft),
    };
  `);
  assert.ok(mod.result.ok);
  assert.ok(mod.result.contract);
  pass('panorama_frame_and_owner_contract');
} catch (e) { fail('panorama_frame_and_owner_contract', e.message); }

try {
  const name = readdirSync(resolve(hostDist, 'assets')).find(f => /^index-.*\.js$/.test(f));
  assert.ok(name, 'missing planner bundle');
  const asset = readFileSync(resolve(hostDist, 'assets', name), 'utf8');
  const idx = asset.indexOf('configSchemaVersion');
  assert.ok(idx > 0, 'embedded timing bundle missing');
  const window = asset.slice(Math.max(0, idx - 120), idx + 200);
  assert.ok(!window.includes('"mode":"v18-integration"'), 'planner must not embed full inventory as timing');
  pass('planner_bundle_timing_embed', name);
} catch (e) { fail('planner_bundle_timing_embed', e.message); }

try {
  const byId = Object.fromEntries(plannerDoc.stops.map(s => [s.id, s.token]));
  assert.equal(byId['l-v14-bootes'], '174');
  assert.equal(byId['l-v18-coma'], '257');
  assert.equal(byId.atlas3i, '256');
  assert.equal(byId.sun, '6');
  assert.equal(byId['l-v18-trappist1'], '251');
  pass('destination_jump_tokens');
} catch (e) { fail('destination_jump_tokens', e.message); }

const report = { taskId: 'REACH-V18-INTEGRATION-STAGE-03C-CORRECTIONS', cases,
  verdict: cases.every(c => c.result === 'PASS') ? 'pass' : 'fail' };
console.log(JSON.stringify(report, null, 2));
if (report.verdict === 'fail') process.exit(1);