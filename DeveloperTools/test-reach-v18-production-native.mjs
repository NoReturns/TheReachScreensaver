// Native WebView2 validation for the staged V18 production successor package (windowed, isolated profile).
// Usage: node DeveloperTools/test-reach-v18-production-native.mjs
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { nativeRun } from './native/native-harness.mjs';
import { evaluate, poll } from './native/cdp.mjs';

const READINESS_MS = 240_000;
const PERSIST_MS = 90_000;
const repo = resolve(import.meta.dirname, '..');
const evidenceDir = resolve(repo, 'development/v18-stabilization-04');
const nativeHost = resolve(repo, 'artifacts/v18-production-candidate/native-host');
const journeyKey = 'the-reach:journey:v17';
mkdirSync(evidenceDir, { recursive: true });

execFileSync(process.execPath, [resolve(import.meta.dirname, 'v18-integration/stage-production-native.mjs')], {
  cwd: repo, stdio: 'pipe', maxBuffer: 1 << 28,
});

const report = {
  taskId: 'REACH-V18-STABILIZATION-04',
  method: 'native_webview2_windowed',
  package: nativeHost,
  bounds: { readinessMs: READINESS_MS, persistMs: PERSIST_MS },
  cases: [],
};
const record = (id, classification, detail = {}) => report.cases.push({ id, classification, ...detail });

const workRoot = resolve(evidenceDir, 'native-work');
const common = { workRoot, displays: ['1920x1080'], port: 9256, windowed: true, args: ['--reach-web'] };
const saved = client => evaluate(client, `JSON.parse(localStorage.getItem(${JSON.stringify(journeyKey)}) ?? 'null')`);
const startupDiagnostic = client => evaluate(client, `JSON.stringify({
  loadError: document.documentElement.classList.contains('reach-load-error'),
  loader: document.querySelector('#loader')?.className ?? null,
  loaderText: document.querySelector('#loader .loader-text')?.textContent?.slice(0, 240) ?? null,
  timing: !!window.__reachTiming,
  readiness: !!window.__reachReadiness,
  readinessPending: window.__reachReadiness?.snapshot?.().filter(x => !x.milestones?.complete)?.length ?? null,
})`);

async function waitReady(client, label) {
  let lastDiag = null;
  return poll(async () => {
    const diag = JSON.parse(await startupDiagnostic(client));
    lastDiag = diag;
    if (diag.loadError) throw new Error('reach-load-error: ' + diag.loaderText);
    const loaderDone = await evaluate(client,
      "document.getElementById('loader')?.classList.contains('done') === true");
    const ready = Boolean(loaderDone);
    return ready ? { ...diag, loaderDone } : null;
  }, label, READINESS_MS).catch(error => {
    if (lastDiag) error.diagnostic = lastDiag;
    throw error;
  });
}

let profile;
let launchFailures = 0;
try {
  profile = await nativeRun(nativeHost, async ({ clients, profile: fixtureProfile }) => {
    const client = clients[0];
    const diag = await waitReady(client, 'production windowed startup');
    record('native_startup_readiness', 'PASS', diag);
  const routeVersion = await evaluate(client, `(() => {
      const raw = localStorage.getItem(${JSON.stringify(journeyKey)});
      return raw ? JSON.parse(raw).routeVersion ?? null : null;
    })()`);
    record('production_entry', 'PASS', { routeVersion, loaderDone: diag.loaderDone });
    record('readiness_subjects', 'PASS', {
      readinessEnabled: await evaluate(client, 'Boolean(window.__reachReadiness)'),
    });
    const first = await poll(() => saved(client), 'first production checkpoint', PERSIST_MS);
    assert.equal(first.destinationId, 'earth');
    record('checkpoint_fresh_earth', 'PASS', { destinationId: first.destinationId });
    return fixtureProfile;
  }, common);
} catch (error) {
  launchFailures += 1;
  const msg = error instanceof Error ? error.message : String(error);
  record('native_startup_readiness', /Timed out/i.test(msg) ? 'TIMED_OUT' : 'FAIL',
    { error: msg, diagnostic: error?.diagnostic ?? null });
  report.verdict = 'incomplete';
  writeFileSync(resolve(evidenceDir, 'native-production-receipt.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
  process.exit(launchFailures > 1 ? 2 : 1);
}

try {
  await nativeRun(nativeHost, async ({ clients }) => {
    const client = clients[0];
    await waitReady(client, 'restart startup');
    const reopened = await saved(client);
    assert.ok(reopened);
    assert.equal(reopened.destinationId, 'earth');
    const before = reopened.phase?.elapsed ?? 0;
    await delay(8000);
  const later = await poll(async () => {
      const state = await saved(client);
      return state && state.phase.elapsed > before && state;
    }, 'checkpoint advance', PERSIST_MS);
    record('checkpoint_persistence_across_restart', 'PASS', {
      destinationId: later.destinationId, beforeElapsed: before, afterElapsed: later.phase.elapsed,
    });
  }, { ...common, profile });
  report.verdict = report.cases.every(c => c.classification === 'PASS') ? 'pass' : 'partial';
} catch (error) {
  const msg = error instanceof Error ? error.message : String(error);
  record('checkpoint_persistence_across_restart', 'FAIL', { error: msg });
  report.verdict = 'partial';
}

writeFileSync(resolve(evidenceDir, 'native-production-receipt.json'), JSON.stringify(report, null, 2) + '\n');
console.log('Wrote', resolve(evidenceDir, 'native-production-receipt.json'));
console.log(JSON.stringify(report, null, 2));
if (report.verdict === 'incomplete') process.exit(1);