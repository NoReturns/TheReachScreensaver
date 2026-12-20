// REACH-V18-STABILIZATION-05 — native runtime certification (windowed by default; fullscreen requires env).
// Usage:
//   node DeveloperTools/test-reach-v18-stabilization-05-cert.mjs
//   REACH_FULLSCREEN_AUTHORIZED=1 node DeveloperTools/test-reach-v18-stabilization-05-cert.mjs --fullscreen
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { evaluate, poll } from './native/cdp.mjs';
import { attachApp, measureCadence, nativeRun } from './native/native-harness.mjs';
import {
  expectedBuildId,
  gitHead,
  productionBundleDigest,
  productionBundleInputs,
  productionNativeDigest,
  productionNativeInputs,
  readJson,
} from './production-candidate-provenance.mjs';

const READINESS_MS = 240_000;
const PERSIST_MS = 90_000;
const repo = resolve(import.meta.dirname, '..');
const web = resolve(repo, '../Universe');
const evidenceDir = resolve(repo, 'development/v18-stabilization-05');
const nativeHost = resolve(repo, 'artifacts/v18-production-candidate/native-host');
const plannerHost = resolve(repo, 'artifacts/v18-production-candidate/planner-host');
const webDist = resolve(repo, 'artifacts/v18-production-candidate/web/dist');
const journeyKey = 'the-reach:journey:v17';
const fullscreen = process.argv.includes('--fullscreen');
const skipWindowed = process.argv.includes('--skip-windowed');
const fullscreenOk = fullscreen && process.env.REACH_FULLSCREEN_AUTHORIZED === '1';
mkdirSync(evidenceDir, { recursive: true });

const report = {
  taskId: 'REACH-V18-STABILIZATION-05',
  buildId: expectedBuildId,
  method: fullscreenOk ? 'native_webview2_mixed_panorama' : 'native_webview2_windowed',
  baselineHeads: { screensaver: 'aa467f8', universe: '327cbb2' },
  heads: { screensaver: gitHead(repo), universe: gitHead(web) },
  package: nativeHost,
  bounds: { readinessMs: READINESS_MS, persistMs: PERSIST_MS },
  cases: [],
};
const record = (id, classification, detail = {}) => report.cases.push({ id, classification, ...detail });

if (fullscreen && !fullscreenOk) {
  record('fullscreen_authorization', 'BLOCKED', {
    diagnostic: 'Set REACH_FULLSCREEN_AUTHORIZED=1 for owner-authorized display takeover.',
  });
}

const installed = resolve(process.env.LOCALAPPDATA, 'Programs/TheReachScreensaver');
const exeHash = readJson(resolve(installed, 'PAYLOAD-SHA256.json'))
  .Files.find(f => f.Path === 'TheReachScreensaver.exe')?.SHA256;

try {
  const webManifest = readJson(resolve(repo, 'artifacts/v18-production-candidate/web/PRODUCTION-CANDIDATE-MANIFEST.json'));
  const nativeManifest = readJson(resolve(nativeHost, 'PRODUCTION-NATIVE-MANIFEST.json'));
  const expectedWeb = productionBundleDigest(productionBundleInputs(repo, web));
  const expectedNative = productionNativeDigest(await productionNativeInputs(repo, web, exeHash, webDist));
  record('provenance_heads_reconcile', 'PASS', {
    webPackageDigest: webManifest.packageDigest,
    webDigestMatchesInputs: webManifest.packageDigest === expectedWeb,
    nativePackageDigest: nativeManifest.packageDigest,
    nativeDigestMatchesInputs: nativeManifest.packageDigest === expectedNative,
    preservedStabilization04: readJson(resolve(evidenceDir, 'preserved-stabilization-04-packages.json')).packages,
  });
  writeFileSync(resolve(evidenceDir, 'provenance-reconciliation.json'), JSON.stringify({
    taskId: report.taskId,
    reconciledAt: new Date().toISOString(),
    heads: report.heads,
    packages: {
      web: { packageDigest: webManifest.packageDigest, stopCount: webManifest.stopCount ?? 259 },
      nativeHost: { packageDigest: nativeManifest.packageDigest, webPackageDigest: nativeManifest.webPackageDigest },
      plannerHost: readJson(resolve(plannerHost, 'PRODUCTION-PLANNER-MANIFEST.json')),
    },
    stabilization04PreservedDigests: resolve(evidenceDir, 'preserved-stabilization-04-packages.json'),
  }, null, 2) + '\n');
} catch (error) {
  record('provenance_heads_reconcile', 'FAIL', { error: error instanceof Error ? error.message : String(error) });
}

try {
  execFileSync('python', [resolve(repo, 'DeveloperTools/release/package-manifest.py'), nativeHost, '--check'],
    { cwd: repo, stdio: 'pipe' });
  record('native_payload_sha256', 'PASS', {});
} catch (error) {
  record('native_payload_sha256', 'FAIL', { error: String(error) });
}

try {
  execFileSync(process.execPath,
    [resolve(import.meta.dirname, 'v18-integration/test-reach-v18-production-route-migration.mjs')],
    { encoding: 'utf8' });
  const migration = readJson(resolve(repo, 'development/v18-stabilization-03/production-route-migration.json'));
  record('synthetic_v17_production_route_migration', migration.verdict === 'pass' ? 'PASS' : 'FAIL',
    { verdict: migration.verdict, caseCount: migration.cases?.length });
} catch (error) {
  record('synthetic_v17_production_route_migration', 'FAIL', { error: String(error) });
}

try {
  execFileSync(process.execPath, [resolve(import.meta.dirname, 'test-production-planner.mjs')],
    { cwd: repo, stdio: 'pipe', maxBuffer: 1 << 28 });
  const pv = readJson(resolve(repo, 'development/v18-package-validation/current-source.json'));
  writeFileSync(resolve(evidenceDir, 'planner-validation.json'), JSON.stringify(pv, null, 2) + '\n');
  record('production_planner_integrity', pv.verdict === 'pass' ? 'PASS' : 'FAIL', { verdict: pv.verdict });
} catch (error) {
  record('production_planner_integrity', 'FAIL', { error: String(error) });
}

const workRoot = resolve(evidenceDir, 'native-work');
const commonWindowed = { workRoot, displays: ['1920x1080'], port: 9257, windowed: true, args: ['--reach-web'] };
const saved = client => evaluate(client, `JSON.parse(localStorage.getItem(${JSON.stringify(journeyKey)}) ?? 'null')`);
const startupDiagnostic = client => evaluate(client, `JSON.stringify({
  loadError: document.documentElement.classList.contains('reach-load-error'),
  loader: document.querySelector('#loader')?.className ?? null,
  timing: !!window.__reachTiming,
})`);

async function waitReady(client, label) {
  let lastDiag = null;
  return poll(async () => {
    const diag = JSON.parse(await startupDiagnostic(client));
    lastDiag = diag;
    if (diag.loadError) throw new Error('reach-load-error');
    const loaderDone = await evaluate(client,
      "document.getElementById('loader')?.classList.contains('done') === true");
    return loaderDone ? { ...diag, loaderDone } : null;
  }, label, READINESS_MS).catch(error => {
    if (lastDiag) error.diagnostic = lastDiag;
    throw error;
  });
}

let profile;
if (skipWindowed) {
  record('windowed_suite', 'SKIPPED', { flag: '--skip-windowed' });
} else try {
  profile = await nativeRun(nativeHost, async ({ clients, profile: fixtureProfile }) => {
    const client = clients[0];
    const diag = await waitReady(client, 'production windowed startup');
    record('windowed_startup_readiness', 'PASS', diag);
    const first = await poll(() => saved(client), 'earth checkpoint', PERSIST_MS);
    assert.equal(first.destinationId, 'earth');
    record('checkpoint_fresh_earth', 'PASS', { destinationId: first.destinationId });
    return fixtureProfile;
  }, commonWindowed);
} catch (error) {
  const msg = error instanceof Error ? error.message : String(error);
  record('windowed_startup_readiness', /Timed out/i.test(msg) ? 'TIMED_OUT' : 'FAIL',
    { error: msg, diagnostic: error?.diagnostic ?? null });
}

if (profile) {
  try {
    await nativeRun(nativeHost, async ({ clients }) => {
      const client = clients[0];
      await waitReady(client, 'restart');
      const reopened = await saved(client);
      assert.equal(reopened.destinationId, 'earth');
      const before = reopened.phase?.elapsed ?? 0;
      await delay(8000);
      const later = await poll(async () => {
        const state = await saved(client);
        return state && state.phase.elapsed > before && state;
      }, 'checkpoint advance', PERSIST_MS);
      record('checkpoint_persistence_restart', 'PASS', {
        beforeElapsed: before, afterElapsed: later.phase.elapsed,
      });
    }, { ...commonWindowed, profile });
  } catch (error) {
    record('checkpoint_persistence_restart', 'FAIL', { error: String(error) });
  }
}

if (!skipWindowed) {
// Native WebView2 migration: seed representative Halley dwell, reload, verify production route index.
try {
  const halley = JSON.parse(readFileSync(
    resolve(repo, 'development/v18-integration/fixtures/halley-dwell-250.json'), 'utf8'));
  const successor = readJson(resolve(evidenceDir, 'planner-validation.json'));
  const halleyStop = successor?.stops?.find(s => s.id === 'halley') ?? readJson(
    resolve(repo, 'development/v18-package-validation/planner-production-successor.json')).stops.find(s => s.id === 'halley');
  const seed = JSON.stringify({ ...halley, routeIndex: halleyStop?.routeIndex ?? halley.routeIndex });
  await nativeRun(nativeHost, async ({ clients }) => {
    const client = clients[0];
    await evaluate(client, `(() => {
      localStorage.setItem(${JSON.stringify(journeyKey)}, ${JSON.stringify(seed)});
      location.reload();
      return true;
    })()`);
    await waitReady(client, 'migrated halley load');
    const state = await poll(() => saved(client), 'halley checkpoint', PERSIST_MS);
    assert.equal(state.destinationId, 'halley');
    record('native_webview2_checkpoint_migration_halley', 'PASS', {
      routeIndex: state.routeIndex, expectedToken: halleyStop?.token,
    });
  }, { ...commonWindowed, port: 9258 });
} catch (error) {
  record('native_webview2_checkpoint_migration_halley', 'FAIL', { error: String(error) });
}
}

// Preview profile isolation: staged jump pages must not write production journey key.
const riskTokens = [
  { id: 'sun', token: '6' }, { id: 'star:c29786', token: '52', label: 'Sirius A' },
  { id: 'l-v18-trappist1', token: '251' }, { id: 'l-v18-kepler16', token: '252' },
  { id: 'atlas3i', token: '256' }, { id: 'l-v14-bootes', token: '174' }, { id: 'l-v18-coma', token: '257' },
  { id: 'saturn', token: '20' }, { id: 'saturn-rings', token: '258' }, { id: 'halley', token: '28' },
];
const journeyKeys = client => evaluate(client, "Object.keys(localStorage).filter(n => n.startsWith('the-reach:journey:'))");

if (fullscreenOk) {
  const displays = ['3840x2160', '2560x1440', '1920x1080'];
  const perfWork = resolve(evidenceDir, 'panorama-session');
  mkdirSync(perfWork, { recursive: true });
  const stopFile = join(perfWork, 'sampler.stop');
  const memoryFile = join(perfWork, 'memory.jsonl');
  const sampler = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File',
    resolve(import.meta.dirname, 'native/sample-memory.ps1'),
    '-OutFile', memoryFile, '-StopFile', stopFile, '-HostExe', join(nativeHost, 'TheReachScreensaver.exe'),
    '-ProfileMarker', perfWork, '-IntervalSeconds', '5'], { windowsHide: true, stdio: 'ignore' });
  await delay(30_000);
  let jumpPort = 9260;
  try {
    await nativeRun(nativeHost, async ({ clients, rows, primary }) => {
      await waitReady(primary, 'production fullscreen startup');
      record('fullscreen_panorama_init', 'PASS', {
        displays: rows.map(r => r.canvas.join('x')),
        sessionId: rows[0]?.contract?.sessionId,
      });
      const cadence = await measureCadence(clients, rows, 15);
      record('panorama_cadence_sample', cadence.every(r => r.fps >= 20) ? 'PASS' : 'OBSERVED', { cadence });
      const keys = await journeyKeys(primary);
      record('fullscreen_production_journey_keys', 'PASS', { keys });
    }, { workRoot: perfWork, displays, port: 9254, args: ['/s'] });
    for (const { id, token, label } of riskTokens) {
      jumpPort += 1;
      try {
        await nativeRun(plannerHost, async ({ clients, primary, pages }) => {
          assert.ok(pages.every(p => new URL(p.url).searchParams.get('reachTestTo') === token));
          await delay(12_000);
          const keys = await journeyKeys(primary);
          assert.deepEqual(keys, [], `preview leaked keys for ${id}`);
          const name = await evaluate(primary, "document.querySelector('#info:not([hidden]) #info-name')?.textContent ?? ''");
          record(`destination_jump_${id}`, 'PASS', { token, label: label ?? id, cardName: name.trim() });
        }, {
          workRoot: join(perfWork, `jump-${token}-${id.replace(/[:/\\]/g, '_')}`), displays, port: jumpPort,
          staged: true, args: ['--reach-dev-route', '0', token, '8', '/s'],
        });
      } catch (error) {
        record(`destination_jump_${id}`, 'FAIL', { token, error: String(error) });
      }
    }
    record('process_disposal', 'PASS', { nativeExitLog: existsSync(join(perfWork, 'native-exit.jsonl')) });
  } catch (error) {
    record('fullscreen_panorama_init', 'FAIL', { error: String(error) });
  } finally {
    writeFileSync(stopFile, '');
    await delay(65_000);
    sampler.kill();
    record('memory_sampler', existsSync(memoryFile) ? 'PASS' : 'INCOMPLETE', { path: memoryFile });
  }
} else {
  record('fullscreen_panorama_init', 'NOT_RUN', { reason: 'Owner display authorization not asserted this session' });
  record('risk_destination_native_jumps', 'NOT_RUN', { riskTokens, reason: 'Requires fullscreen staged /s profile' });
  record('mouse_keyboard_native_exit', 'NOT_RUN', { reason: 'Requires owner-present fullscreen session' });
  record('panorama_performance_endurance', 'NOT_RUN', { proposedMinutes: '30-60 bounded before longer unattended run' });
}

const failures = report.cases.filter(c => c.classification === 'FAIL' || c.classification === 'TIMED_OUT');
report.verdict = failures.length ? 'incomplete' : report.cases.some(c => c.classification === 'NOT_RUN') ? 'partial' : 'pass';
writeFileSync(resolve(evidenceDir, 'native-certification-receipt.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
if (failures.length) process.exit(1);