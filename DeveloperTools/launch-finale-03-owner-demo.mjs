// REACH-V18-FINALE-03 owner lifecycle demo (windowed, isolated profile, production director).
// Usage: node DeveloperTools/launch-finale-03-owner-demo.mjs
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { connect, evaluate, poll } from './native/cdp.mjs';

const repo = resolve(import.meta.dirname, '..');
const hostDir = resolve(repo, 'artifacts/v18-finale-03-private-local/host');
const evidenceDir = resolve(repo, 'development/v18-finale-03/evidence');
const seedPath = resolve(evidenceDir, 'pre-earth-homecoming-near-arrival.json');
const journeyKey = 'the-reach:journey:local:v17-1:v10:reach-comoving-chord-v1';
const port = 9267;
const timing = existsSync(resolve(repo, 'artifacts/v18-finale-03-private-local/timing-bundle.json'))
  ? JSON.parse(readFileSync(resolve(repo, 'artifacts/v18-finale-03-private-local/timing-bundle.json'), 'utf8'))
  : null;
const finaleSeconds = timing?.ruleSets?.expedition?.cosmicScaleFinale
  ? (timing.ruleSets.expedition.cosmicScaleFinale.outwardSeconds
    + timing.ruleSets.expedition.cosmicScaleFinale.horizonSeconds
    + timing.ruleSets.expedition.cosmicScaleFinale.returnSeconds)
  : 260;

if (!existsSync(join(hostDir, 'TheReachScreensaver.exe'))) {
  throw new Error('Missing staged host. Run: node DeveloperTools/v18-integration/build-finale-03-private.mjs');
}
if (!existsSync(seedPath)) {
  execFileSync(process.execPath, [
    resolve(repo, 'DeveloperTools/test-reach-cosmic-scale-lifecycle.mjs'), '--out', evidenceDir,
  ], { stdio: 'inherit', cwd: repo, maxBuffer: 1 << 28 });
}
const seed = JSON.parse(readFileSync(seedPath, 'utf8'));
assertSeed(seed);

const sessionRoot = resolve(repo, 'development/v18-finale-03/sessions');
await mkdir(sessionRoot, { recursive: true });
const work = await mkdtemp(join(sessionRoot, 'owner-'));
const isolatedLocalAppData = join(work, 'LocalAppData');
await mkdir(isolatedLocalAppData, { recursive: true });
const logPath = join(work, 'launch.log');
const inherited = Object.fromEntries(Object.entries(process.env)
  .filter(([key]) => !/^(REACH_|VITE_REACH_|WEBVIEW2_)/i.test(key)));

const child = spawn(join(hostDir, 'TheReachScreensaver.exe'), ['/w'], {
  cwd: hostDir, detached: true, stdio: 'ignore', windowsHide: false,
  env: {
    ...inherited,
    LOCALAPPDATA: isolatedLocalAppData,
    WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${port}`,
  },
});
child.unref();

function assertSeed(state) {
  if (state.direction !== 'inbound' || state.phase?.kind !== 'cruise' || state.odometer?.roundTrips !== 0)
    throw new Error('Owner seed must be inbound ISS→Earth cruise before the counted homecoming');
  if (state.odometer.leg?.toId !== 'earth')
    throw new Error('Owner seed leg must target Earth');
  const ratio = state.phase.elapsed / state.phase.duration;
  if (ratio < 0.85) throw new Error('Owner seed must be immediately before Earth homecoming (cruise ≥85% complete)');
}

try {
  const endpoint = `http://127.0.0.1:${port}`;
  const page = await poll(async () => {
    const list = await fetch(`${endpoint}/json/list`).then(r => r.json()).catch(() => []);
    return list.find(tab => tab.type === 'page' && tab.url.startsWith('https://reach.example/')) ?? null;
  }, 'Reach windowed page', 90_000);
  const cdp = await connect(page.webSocketDebuggerUrl);
  await cdp.call('Runtime.enable');
  await cdp.call('Page.enable');
  await poll(() => evaluate(cdp, 'document.readyState === "complete" && !!localStorage'), 'document ready', 60_000);
  await evaluate(cdp, `localStorage.setItem(${JSON.stringify(journeyKey)}, ${JSON.stringify(JSON.stringify(seed))});`);
  await cdp.call('Page.reload');
  const restored = await poll(async () => {
    const loader = await evaluate(cdp, "document.getElementById('loader')?.classList.contains('done') === true");
    const status = await evaluate(cdp, 'window.__reachFinaleIntegrationStatus?.() ?? null').catch(() => null);
    const raw = await evaluate(cdp, `JSON.parse(localStorage.getItem(${JSON.stringify(journeyKey)}) ?? 'null')`);
    return loader && status && raw?.phase?.kind === 'cruise' ? { status, raw } : null;
  }, 'restored near-arrival inbound Earth cruise', 240_000);

  assertSeed(restored.raw);
  assert.equal(restored.status.itineraryStopCount, 259, 'private-local runtime must use 259-stop itinerary');
  assert.equal(restored.status.cosmicScaleFinaleEnabled, true);

  await writeFile(logPath, JSON.stringify({
    pid: child.pid, work, isolatedLocalAppData, journeyKey,
    seed: { direction: seed.direction, phase: seed.phase, leg: seed.odometer?.leg },
    runtime: restored.status,
    expectedWallSeconds: {
      remainingInboundCruise: seed.phase.duration - seed.phase.elapsed,
      finaleIntegrated: finaleSeconds,
      note: 'After seed: Earth arrival and observation, then integrated cosmic-scale finale (120+20+120 s from bundled timing), then outbound departure. No full itinerary round trip.',
    },
  }, null, 2) + '\n');
  console.log('Launched FINALE-03 private-local lifecycle demo (windowed).');
  console.log('  Host PID:', child.pid);
  console.log('  Isolated profile:', isolatedLocalAppData);
  console.log('  Runtime itinerary stops:', restored.status.itineraryStopCount);
  console.log('  Integrated finale duration (bundled):', finaleSeconds, 's after Earth homecoming completes');
  console.log('  Session evidence:', logPath);
  console.log('Exit with mouse or keyboard when finished. Production journey storage is not used.');
  cdp.close();
} catch (error) {
  try { process.kill(child.pid); } catch { /* detached */ }
  throw error;
}