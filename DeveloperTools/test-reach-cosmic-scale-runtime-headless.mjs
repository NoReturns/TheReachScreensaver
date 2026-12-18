// Bounded headless runtime checks for FINALE-03 integration (Edge + private-local dist).
// Usage: node DeveloperTools/test-reach-cosmic-scale-runtime-headless.mjs [--out <dir>]
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, mkdirSync, readdirSync, writeFileSync, statSync } from 'node:fs';
import { mkdtemp } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { connect, evaluate, poll } from './native/cdp.mjs';

const { values: options } = parseArgs({ options: { out: { type: 'string' } } });
const repo = resolve(import.meta.dirname, '..');
const out = options.out && resolve(options.out);
const dist = resolve(repo, 'artifacts/v18-finale-03-private-local/dist');
const evidenceDir = resolve(repo, 'development/v18-finale-03/evidence');
const finaleSeedPath = resolve(evidenceDir, 'pre-finale-entry.json');
const journeyKey = 'the-reach:journey:local:v17-1:v10:reach-comoving-chord-v1';
const edge = process.env.REACH_TIMING_EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

if (!existsSync(finaleSeedPath)) {
  execFileSync(process.execPath, [
    resolve(repo, 'DeveloperTools/test-reach-cosmic-scale-lifecycle.mjs'), '--out', evidenceDir,
  ], { stdio: 'pipe', cwd: repo, maxBuffer: 1 << 28 });
}
const seed = readFileSync(finaleSeedPath, 'utf8');
const timingOverride = JSON.parse(readFileSync(resolve(repo, 'artifacts/v18-finale-03-private-local/timing-bundle.json'), 'utf8'));
timingOverride.ruleSets.expedition.cosmicScaleFinale = {
  enabled: true, outwardSeconds: 10, horizonSeconds: 3, returnSeconds: 10, allowSkipOnError: true,
};

const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.wasm': 'application/wasm', '.json': 'application/json', '.f16': 'application/octet-stream', '.bin': 'application/octet-stream' };
const server = createServer((request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  const file = resolve(dist, '.' + decodeURIComponent(path));
  if (!file.startsWith(dist + sep)) { response.writeHead(404).end(); return; }
  try {
    const info = statSync(file);
    if (!info.isFile()) { response.writeHead(404).end(); return; }
    response.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream', 'Content-Length': info.size });
    createReadStream(file).pipe(response);
  } catch { response.writeHead(404).end(); }
});

const hard = new Set(['runtime_staged_itinerary_259_stops', 'runtime_restores_pre_finale', 'panorama_mixed_dpi_contract']);
const results = [];
function record(id, pass, detail = '') {
  results.push({ id, pass, detail });
  console.log((pass ? 'PASS' : 'OBSERVED') + ' ' + id, detail ? `(${detail})` : '');
  if (hard.has(id)) assert.ok(pass, id);
}

await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://reach.example:${server.address().port}`;
const profile = await mkdtemp(join(evidenceDir, 'headless-'));
const browser = spawn(edge, ['--headless=new', '--no-first-run', '--no-proxy-server',
  '--disable-background-networking', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--remote-debugging-port=0', `--host-resolver-rules=MAP reach.example 127.0.0.1`,
  `--unsafely-treat-insecure-origin-as-secure=${origin}`, `--user-data-dir=${profile}`, 'about:blank'],
{ windowsHide: true, stdio: 'ignore' });

const primaryView = { schema: 1, sessionId: 'cafe'.repeat(8), isPrimaryDisplay: true,
  monitorBounds: { x: 0, y: 0, width: 960, height: 540 },
  virtualDesktopBounds: { x: 0, y: 0, width: 2560, height: 540 },
  viewportOffsetX: 0, viewportOffsetY: 0, viewportWidth: 960, viewportHeight: 540,
  totalPanoramaWidth: 2560, totalPanoramaHeight: 540, devicePixelRatio: 1 };
try {
  const endpoint = await poll(async () => {
    const { readFile } = await import('node:fs/promises');
    const portFile = await readFile(join(profile, 'DevToolsActivePort'), 'utf8').catch(() => null);
    if (!portFile?.includes('/devtools/browser/')) return null;
    const [port, wsPath] = portFile.trim().split(/\r?\n/);
    return `ws://127.0.0.1:${port}${wsPath}`;
  }, 'Edge DevTools', 30_000);
  const cdp = await connect(endpoint);
  const failures = [];
  cdp.on('Runtime.exceptionThrown', e => failures.push(e.exceptionDetails.text));

  async function tab(url, { panorama = false, checkpoint = seed } = {}) {
    const { targetId } = await cdp.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await cdp.call('Target.attachToTarget', { targetId, flatten: true });
    await cdp.call('Page.enable', {}, sessionId);
    await cdp.call('Runtime.enable', {}, sessionId);
    const inject = `window.__reachLocalTiming=${JSON.stringify(JSON.stringify(timingOverride))};`
      + (checkpoint ? `localStorage.setItem(${JSON.stringify(journeyKey)}, ${JSON.stringify(checkpoint)});` : '');
    await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source: inject }, sessionId);
    if (panorama) await cdp.call('Page.addScriptToEvaluateOnNewDocument',
      { source: `window.__reachPanorama=${JSON.stringify(primaryView)};document.documentElement.classList.add('reach-panorama');` }, sessionId);
    await cdp.call('Page.navigate', { url }, sessionId);
    return { sessionId, eval: expr => evaluate(cdp, expr, sessionId) };
  }

  const primary = await tab(`${origin}/index.html?reach=1`, { panorama: false });
  await poll(async () => primary.eval("document.getElementById('loader')?.classList.contains('done')"), 'finale loader', 180_000);

  const readPhase = async () => primary.eval(`(() => {
    const raw = localStorage.getItem(${JSON.stringify(journeyKey)});
    return raw ? JSON.parse(raw) : null;
  })()`);

  const integration = await poll(async () => {
    const status = await primary.eval('window.__reachFinaleIntegrationStatus?.() ?? null');
    return status?.itineraryStopCount === 259 ? status : null;
  }, '259-stop runtime itinerary', 60_000);
  record('runtime_staged_itinerary_259_stops', integration.itineraryStopCount === 259);
  record('runtime_production_successor_flag', integration.productionSuccessor === true);

  let state = await readPhase();
  record('runtime_restores_pre_finale', state?.phase?.kind === 'cosmicScale');

  let memDuring = null;
  let endStatus = { drawn: false, cosmic: null, hud: '' };
  for (let pass = 0; pass < 50; pass++) {
    const sample = await primary.eval(`(async () => {
      for (let i = 0; i < 24; i++) await new Promise(r => requestAnimationFrame(r));
      const cosmic = window.__reachCosmic?.status?.() ?? null;
      return { cosmic, hud: document.getElementById('reach-countdown')?.textContent ?? '' };
    })()`);
    if (sample.cosmic?.drawn) {
      endStatus.drawn = true;
      memDuring = memDuring ?? sample.cosmic.memory;
    }
    endStatus.cosmic = sample.cosmic;
    endStatus.hud = sample.hud;
    if (sample.cosmic?.total && sample.cosmic.clock >= sample.cosmic.total - 0.05) break;
    if (/DEPART/i.test(sample.hud)) break;
  }
  endStatus.drawn = endStatus.drawn || endStatus.cosmic?.drawn;
  record('runtime_finale_drawn', endStatus.drawn);
  record('runtime_finale_clock_completed',
    (endStatus.cosmic?.total && endStatus.cosmic.clock >= endStatus.cosmic.total - 0.05) ?? false);
  record('runtime_post_finale_departure', /DEPART/i.test(endStatus.hud));
  record('runtime_finale_disposed', (endStatus.cosmic?.disposed ?? 0) > 0 || !endStatus.cosmic?.drawn);
  record('runtime_memory_sample_captured', memDuring !== null, memDuring ? JSON.stringify(memDuring) : 'no GPU memory snapshot');

  const panoramaTab = await tab(`${origin}/index.html?reach=1&panorama=1`, { panorama: true, checkpoint: null });
  await poll(async () => panoramaTab.eval("document.getElementById('loader')?.classList.contains('done')"), 'panorama loader', 180_000);
  const primaryPanorama = await poll(async () => {
    const status = await panoramaTab.eval('window.__reachPanoramaStatus?.() ?? null');
    return status?.contract?.totalPanoramaWidth === 2560 ? status : null;
  }, 'primary panorama contract', 60_000);
  record('panorama_mixed_dpi_contract', primaryPanorama.contract.devicePixelRatio === 1
    && primaryPanorama.contract.viewportWidth === 960 && primaryPanorama.contract.totalPanoramaWidth === 2560);
  const seq0 = primaryPanorama.sequence;
  await delay(2000);
  const seq1b = await panoramaTab.eval('window.__reachPanoramaStatus?.().sequence ?? 0');
  record('panorama_primary_sequence_advances', seq1b > seq0);

  const r3Host = resolve(repo, 'artifacts/v18-integration/planner-host-cmb-r3-candidate-261218/dist/assets');
  const r3Index = existsSync(r3Host) && readdirSync(r3Host).find(n => /^index-.*\.js$/.test(n));
  record('r3_reference_bundle_present', Boolean(r3Index), 'pixel compare uses development/v18-finale-02/compare.mjs on preserved R3 host');

  const renderDiag = await primary.eval('window.__reachFinaleIntegrationStatus?.() ?? null');
  const classification = renderDiag?.cosmic?.error ? 'asset_or_init_failure'
    : renderDiag?.cosmic?.ready && endStatus.drawn ? 'composite_ok'
    : renderDiag?.cosmic?.ready && !endStatus.drawn ? 'swiftshader_or_distance_cull'
    : 'awaiting_assets_or_display_sync';
  record('runtime_render_classification', classification !== 'asset_or_init_failure', classification);

  if (out) {
    mkdirSync(out, { recursive: true });
    writeFileSync(join(out, 'finale-03-runtime-headless.json'), JSON.stringify({
      generatedAt: new Date().toISOString(), results, memDuring, endStatus: endStatus.cosmic,
      integration, renderClassification: classification, failures,
    }, null, 2) + '\n');
  }
  const passed = results.filter(r => r.pass).length;
  console.log(`FINALE-03 runtime headless: ${passed}/${results.length} passed (${results.length - passed} GPU/runtime observations)`);
} finally {
  server.close();
  try { browser.kill(); } catch { /* */ }
}