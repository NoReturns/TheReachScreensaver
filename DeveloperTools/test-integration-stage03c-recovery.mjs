// Stage 03C recovery regression: the mechanisms behind REC-01..05, not just startup.
//   node DeveloperTools/test-integration-stage03c-recovery.mjs            unit and package checks
//   node DeveloperTools/test-integration-stage03c-recovery.mjs --replay   plus headless owner-panorama replays
// Replays are headless Edge (browser simulation), not native WebView2 playback.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { universeReachDigest } from './integration-planner-provenance.mjs';

const repo = resolve(import.meta.dirname, '..');
const web = resolve(repo, '../Universe');
const hostDist = resolve(repo, 'artifacts/v18-integration/planner-host/dist');
const replay = process.argv.includes('--replay');
const cases = [];
const pass = (name, detail = '') => cases.push({ name, result: 'PASS', detail });
const fail = (name, detail = '') => cases.push({ name, result: 'FAIL', detail });
const notRun = (name, detail = '') => cases.push({ name, result: 'NOT RUN', detail });
const src = rel => resolve(web, 'src', rel).replace(/\\/g, '/');

const defines = {
  __REACH_V18_BATCH1__: 'true',
  __REACH_V18_BATCH2__: 'true',
  __REACH_V18_BATCH3__: 'true',
  __REACH_V18_INTEGRATION_CANDIDATE__: 'true',
  __REACH_V18_INTEGRATION_COMA__: 'true',
};

// Bundle a virtual entry against Universe sources: three is supplied from Universe, ?raw shader imports load as text.
async function bundleEntry(source) {
  const { rolldown } = await import(pathToFileURL(resolve(web, 'node_modules/rolldown/dist/index.mjs')));
  const THREE = await import(pathToFileURL(resolve(web, 'node_modules/three/build/three.module.js')));
  const bundle = await rolldown({
    input: '\0entry',
    external: id => id === 'three' || id.includes('i18n'),
    transform: { define: defines },
    plugins: [{
      name: 'recovery-entry',
      resolveId(id, importer) {
        if (id === '\0entry') return id;
        if (id.endsWith('?raw') && importer) return '\0raw:' + resolve(importer, '..', id.slice(0, -4));
        return null;
      },
      load(id) {
        if (id === '\0entry') return source;
        if (id.startsWith('\0raw:')) return 'export default ' + JSON.stringify(readFileSync(id.slice(5), 'utf8')) + ';';
        return null;
      },
    }],
  });
  const output = await bundle.generate({ format: 'cjs' });
  await bundle.close();
  const module = { exports: {} };
  new Function('require', 'module', 'exports', output.output[0].code)(
    id => id === 'three' ? THREE : { _: text => text, fixed: String, fmtNum: String },
    module, module.exports);
  return module.exports;
}

// REC-03/04: the survey material must build. Before recovery the Stage 01 anchors were never ported, so
// the Stage 04B layer threw "Survey fragment boundary" every frame before eng.render().
try {
  const mod = await bundleEntry(`
    import { Scene, Vector3 } from 'three';
    import { createSurveyMemberSprites, applyBootesSurveyStyle, applyComaSurveyStyle } from ${JSON.stringify(src('render/survey/SurveyMemberSprites.ts'))};
    const row = i => ({ source: BigInt(i), seed: 70123 + 7 * i, id: i, p: new Vector3(i, 0, 1), X: new Vector3(1, 0, 0),
      Y: new Vector3(0, 1, 0), r: 0.01, light: 1, count: 1, rgb: new Vector3(1, 0.9, 0.8) });
    const sprites = createSurveyMemberSprites(new Scene(), 64, [row(0), row(1), row(2)], false);
    const m = sprites.points.material;
    applyBootesSurveyStyle(m, 1440);
    applyComaSurveyStyle(m, 2160);
    export const result = { vertex: m.vertexShader, fragment: m.fragmentShader, seeds: [...sprites.points.geometry.attributes.seed?.array ?? []] };
  `);
  const { vertex, fragment, seeds } = mod.result;
  assert.ok(vertex.includes('max(-mv.z'), 'Stage 01 projected-size edit missing');
  assert.ok(fragment.includes('vec3(0.38,0.65,1.0)') && fragment.includes('vec3(1.0,0.74,0.44)'), 'Stage 01 colour edits missing');
  assert.ok(vertex.includes('uDot*uDot/(pxDraw*pxDraw)'), 'Stage 04B core term differs from accepted');
  assert.deepEqual(seeds.map(v => Math.round(v * 10)), [0, 1, 2].map(i => (70123 + 7 * i) % 1000), 'seed must be the member seed, not its id');
  pass('survey_material_builds_with_accepted_layers');
} catch (e) { fail('survey_material_builds_with_accepted_layers', e.message); }

// REC-03: Coma's 05B-3B path must move the camera through the demonstration and the dwell.
try {
  const mod = await bundleEntry(`
    import { Vector3 } from 'three';
    import { reachDeveloperPose } from ${JSON.stringify(src('reach/ReachStage1.ts'))};
    const at = s => reachDeveloperPose('coma-inside-crowd', new Vector3(), 1, 1, 1, false, undefined, { choreographySeconds: s }).offset.toArray();
    export const result = { s0: at(0), s46: at(46), s120: at(120) };
  `);
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  assert.ok(d(mod.result.s0, mod.result.s46) > 1e4, 'choreography does not move across the demonstration');
  assert.ok(d(mod.result.s46, mod.result.s120) > 1e4, 'choreography does not move across the dwell');
  const director = readFileSync(resolve(web, 'src/reach/ReachVoyageDirector.ts'), 'utf8');
  assert.ok(/completedDemonstration > 0 && this\.surveyChoreographySeconds\(system\) !== undefined\)\s*\n\s*this\.updateDeveloperPose\(observing, 1\)/.test(director),
    'dwell does not apply the survey choreography pose');
  const view = readFileSync(resolve(web, 'src/reach/survey/ReachSurveyEncounterView.ts'), 'utf8');
  assert.ok(view.includes("encounter === 'coma-inside-crowd' ? COMA_SURVEY_FADE_RADIUS_PC"), 'Coma fade uses the marker radius');
  pass('coma_choreography_drives_camera');
} catch (e) { fail('coma_choreography_drives_camera', e.message); }

// REC-05: the gas march must not use the driver asinh, which cancels to -Inf for large negative arguments.
try {
  const coma = readFileSync(resolve(web, 'src/render/comet/Coma.ts'), 'utf8');
  assert.ok(coma.includes('float asinhStable(float x)'), 'stable asinh missing');
  assert.ok(!/[^A-Za-z]asinh\(/.test(coma.replace(/asinhStable\(/g, '')), 'built-in asinh still used');
  // Demonstrate the failure in float32 arithmetic as the driver evaluates it.
  const f = Math.fround;
  const naive = x => Math.log(f(x + f(Math.sqrt(f(f(x * x) + 1)))));
  const stable = x => Math.sign(x) * Math.log(f(Math.abs(x) + f(Math.sqrt(f(f(x * x) + 1)))));
  assert.equal(naive(-1e5), -Infinity);
  assert.ok(Number.isFinite(stable(-1e5)) && Math.abs(stable(-1e5) + Math.asinh(1e5)) < 1e-3);
  pass('coma_gas_march_stable_asinh');
} catch (e) { fail('coma_gas_march_stable_asinh', e.message); }

// REC-01/02: stellar attach is gated on the star being current and on prepared programs; the host
// adopts a binding only for the view it was adopted on.
try {
  const main = readFileSync(resolve(web, 'src/main.ts'), 'utf8');
  const host = readFileSync(resolve(web, 'src/render/stellar/StellarPhotosphereHost.ts'), 'utf8');
  const director = readFileSync(resolve(web, 'src/reach/ReachVoyageDirector.ts'), 'utf8');
  assert.ok(main.includes('stellarStarCurrent'), 'star-current gate missing');
  assert.ok(!/odometerStationary[^\n]*attached/.test(main), 'attach still tied to the stationary odometer');
  assert.ok(host.includes('this.view === view'), 'adopt ignores the target view');
  assert.ok(director.includes('STELLAR_CLOCK_LEAD'), 'approach presentation clock missing');
  pass('stellar_attach_gates');
} catch (e) { fail('stellar_attach_gates', e.message); }

// Packaging: stale detection must see edits anywhere under Universe src/, not only six contract files.
try {
  const dir = mkdtempSync(join(tmpdir(), 'reach-03c-digest-'));
  try {
    mkdirSync(join(dir, 'src/render'), { recursive: true });
    writeFileSync(join(dir, 'src/main.ts'), 'a');
    writeFileSync(join(dir, 'src/render/x.ts'), 'b');
    const before = universeReachDigest(dir);
    writeFileSync(join(dir, 'src/render/x.ts'), 'c');
    assert.notEqual(universeReachDigest(dir), before, 'render edit not detected');
  } finally { rmSync(dir, { recursive: true, force: true }); }
  pass('provenance_covers_whole_src');
} catch (e) { fail('provenance_covers_whole_src', e.message); }

try {
  execFileSync(process.execPath, [resolve(repo, 'DeveloperTools/ensure-integration-planner.mjs'), '--check', '--quiet'], { stdio: 'pipe' });
  const name = readdirSync(resolve(hostDist, 'assets')).find(f => /^index-.*\.js$/.test(f));
  const asset = readFileSync(resolve(hostDist, 'assets', name), 'utf8');
  assert.ok(asset.includes('__reachIntegrationStatus'), 'status hook missing');
  assert.ok(!asset.includes('__reachTempDiag'), 'temporary diagnostic hook packaged');
  assert.ok(asset.includes('asinhStable'), 'packaged gas march is not the corrected one');
  pass('packaged_planner_current', name);
} catch (e) { fail('packaged_planner_current', e.stderr?.toString() || e.message); }

// Headless owner-panorama replays (browser simulation of the three-display layout).
function runReplay(name, args) {
  execFileSync(process.execPath, [resolve(repo, 'DeveloperTools/v18-integration/replay-panorama.mjs'), ...args, '--name', name],
    { cwd: resolve(repo, 'DeveloperTools/v18-integration'), stdio: 'pipe', maxBuffer: 1 << 28, timeout: 600000 });
  return JSON.parse(readFileSync(resolve(repo, 'artifacts/v18-integration/recovery', name, 'record.json'), 'utf8'));
}
const noExceptions = r => assert.deepEqual(r.exceptionCounts, {}, 'page exceptions: ' + JSON.stringify(r.exceptionCounts));
const last = r => r.samples.at(-1).displays;

if (!replay) {
  notRun('replay_survey_bootes_coma', 'pass --replay');
  notRun('replay_atlas_full_extent', 'pass --replay');
  notRun('replay_stellar_s2_approach', 'pass --replay');
} else {
  try {
    for (const [token, name] of [['174', 'regress-bootes'], ['257', 'regress-coma']]) {
      const r = runReplay(name, ['--to', token, '--seconds', '40', '--every', '10']);
      noExceptions(r);
      const frames = r.samples.map(s => s.displays.DISPLAY1.integration.frames);
      assert.ok(frames.every((f, i) => !i || f > frames[i - 1]), 'rendering stalled');
      for (const [k, v] of Object.entries(last(r))) assert.ok(v.integration.survey.visible && !v.integration.survey.error, k + ' survey not visible');
      const cams = r.samples.slice(-2).map(s => s.displays.DISPLAY1.integration.cameraPc);
      assert.notDeepEqual(cams[0], cams[1], 'camera stationary during observation');
    }
    pass('replay_survey_bootes_coma');
  } catch (e) { fail('replay_survey_bootes_coma', e.message); }

  try {
    const name = 'regress-atlas';
    const r = runReplay(name, ['--to', '256', '--seconds', '60', '--every', '30']);
    noExceptions(r);
    // The defect painted DISPLAY1 with the page background (#090b0f) from x~495 rightwards.
    const shot = resolve(repo, 'artifacts/v18-integration/recovery', name, String(r.samples.length - 1).padStart(3, '0') + '-DISPLAY1.jpg');
    const fraction = Number(execFileSync('python', ['-c',
      'import sys;from PIL import Image;im=Image.open(sys.argv[1]).convert("RGB");w,h=im.size;px=im.crop((w//4,0,w,h)).getdata();'
      + 'print(sum(1 for p in px if abs(p[0]-9)<=3 and abs(p[1]-11)<=3 and abs(p[2]-15)<=3)/len(px))', shot], { encoding: 'utf8' }).trim());
    assert.ok(fraction < 0.2, `DISPLAY1 is ${(fraction * 100).toFixed(1)}% page background`);
    pass('replay_atlas_full_extent', `background fraction ${fraction.toFixed(3)}`);
  } catch (e) { fail('replay_atlas_full_extent', e.message); }

  try {
    for (const token of ['6', '49', '52', '54']) {
      const r = runReplay('regress-star-' + token, ['--to', token, '--seconds', '20', '--every', '5']);
      noExceptions(r);
      // At t=15-20 s the replay is on final approach (NEXT), before observation starts.
      const approach = r.samples.find(s => s.elapsed >= 15).displays;
      for (const [k, v] of Object.entries(approach)) {
        assert.ok(v.integration.stellar.attached, `${token} ${k} S2 not attached on approach`);
        assert.ok(!v.integration.stellar.legacySurfaceVisible, `${token} ${k} legacy surface visible`);
      }
    }
    pass('replay_stellar_s2_approach');
  } catch (e) { fail('replay_stellar_s2_approach', e.message); }
}

const report = { taskId: 'REACH-V18-INTEGRATION-STAGE-03C-RECOVERY', simulation: replay ? 'headless-edge' : 'none', cases,
  verdict: cases.some(c => c.result === 'FAIL') ? 'fail' : 'pass' };
console.log(JSON.stringify(report, null, 2));
process.exitCode = report.verdict === 'pass' ? 0 : 1;
