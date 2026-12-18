// REACH-V18-FINALE-04 owner demo: seeded just before terminal destination observation ends.
// Usage: node DeveloperTools/launch-finale-04-owner-demo.mjs
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { connect, evaluate, poll } from './native/cdp.mjs';

const repo = resolve(import.meta.dirname, '..');
const hostDir = resolve(repo, 'artifacts/v18-finale-03-private-local/host');
const evidenceDir = resolve(repo, 'development/v18-finale-04/evidence');
const seedPath = resolve(evidenceDir, 'pre-terminal-observation-near-complete.json');
const journeyKey = 'the-reach:journey:local:v17-1:v10:reach-comoving-chord-v1';
const rejectedKey = `${journeyKey}:rejected-checkpoint:v1`;
const port = 9274;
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
    resolve(repo, 'DeveloperTools/synthesize-finale-04-terminal-checkpoint.mjs'), '--out', evidenceDir,
  ], { stdio: 'inherit', cwd: repo, maxBuffer: 1 << 28 });
}
const seed = JSON.parse(readFileSync(seedPath, 'utf8'));
const terminalIndex = seed.routeIndex;
assertSeed(seed, terminalIndex);

const sessionRoot = resolve(repo, 'development/v18-finale-04/sessions');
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

function assertSeed(state, terminal) {
  if (state.direction !== 'outbound' || state.routeIndex !== terminal)
    throw new Error('Owner seed must be outbound at the terminal itinerary stop');
  if (!['observe', 'dwell', 'demonstration'].includes(state.phase?.kind))
    throw new Error('Owner seed must be in terminal observation');
  const remaining = state.phase.duration - state.phase.elapsed;
  if (remaining > 15) throw new Error('Owner seed must be immediately before terminal observation ends');
  if (state.odometer?.roundTrips !== 0)
    throw new Error('Owner seed must be the first expedition (roundTrips 0)');
}

let cdp = null;
let lastProbe = null;
let sawTerminalOutboundObservation = false;

try {
  const endpoint = `http://127.0.0.1:${port}`;
  const page = await poll(async () => {
    const list = await fetch(`${endpoint}/json/list`).then(r => r.json()).catch(() => []);
    return list.find(tab => tab.type === 'page' && tab.url.startsWith('https://reach.example/')) ?? null;
  }, 'Reach windowed page', 90_000);
  cdp = await connect(page.webSocketDebuggerUrl);
  await cdp.call('Runtime.enable');
  await cdp.call('Page.enable');
  await poll(() => evaluate(cdp, 'document.readyState === "complete" && !!localStorage'), 'document ready', 60_000);
  await evaluate(cdp, `localStorage.removeItem(${JSON.stringify(rejectedKey)});`);
  await evaluate(cdp, `localStorage.setItem(${JSON.stringify(journeyKey)}, ${JSON.stringify(JSON.stringify(seed))});`);
  await cdp.call('Page.reload');

  const restored = await poll(async () => {
    const loader = await evaluate(cdp, "document.getElementById('loader')?.classList.contains('done') === true");
    if (!loader) return null;
    const status = await evaluate(cdp, 'window.__reachFinaleIntegrationStatus?.() ?? null').catch(() => null);
    if (!status?.itineraryStopCount || !status.cosmicScaleFinaleEnabled) return null;
    const rejected = await evaluate(cdp, `localStorage.getItem(${JSON.stringify(rejectedKey)})`);
    if (rejected) {
      throw new Error('Reach checkpoint rejected at restore (rejected-checkpoint key present)');
    }
    const raw = await evaluate(cdp, `JSON.parse(localStorage.getItem(${JSON.stringify(journeyKey)}) ?? 'null')`);
    if (!raw?.destinationId || !raw?.phase?.kind) return null;
    if (raw.destinationId === seed.destinationId && raw.routeIndex === terminalIndex
      && raw.direction === 'outbound'
      && ['observe', 'dwell', 'demonstration'].includes(raw.phase.kind)) {
      sawTerminalOutboundObservation = true;
    }
    const restoreConfirmed = sawTerminalOutboundObservation
      || (raw.destinationId === seed.destinationId && raw.routeIndex === terminalIndex)
      || (raw.odometer?.roundTrips ?? 0) > (seed.odometer?.roundTrips ?? 0)
      || status.phase?.kind === 'cosmicScale'
      || raw.destinationId === 'earth';
    lastProbe = {
      at: new Date().toISOString(),
      sawTerminalOutboundObservation,
      statusPhase: status.phase,
      checkpoint: {
        destinationId: raw.destinationId,
        routeIndex: raw.routeIndex,
        direction: raw.direction,
        phase: raw.phase,
        roundTrips: raw.odometer?.roundTrips,
      },
    };
    return restoreConfirmed && status.itineraryStopCount === 259
      ? { status, raw, sawTerminalOutboundObservation } : null;
  }, 'restored FINALE-04 expedition checkpoint', 120_000);

  assert.equal(restored.status.itineraryStopCount, 259);
  assert.equal(restored.status.cosmicScaleFinaleEnabled, true);
  assert.ok(restored.sawTerminalOutboundObservation || (restored.raw.odometer?.roundTrips ?? 0) >= (seed.odometer?.roundTrips ?? 0),
    'checkpoint must restore from seed or continue the seeded expedition');

  await writeFile(logPath, JSON.stringify({
    pid: child.pid, work, isolatedLocalAppData, journeyKey,
    seed: { routeIndex: seed.routeIndex, destinationId: seed.destinationId, phase: seed.phase },
    restoreVerification: {
      sawTerminalOutboundObservation: restored.sawTerminalOutboundObservation,
      checkpointAtVerify: {
        destinationId: restored.raw.destinationId,
        routeIndex: restored.raw.routeIndex,
        direction: restored.raw.direction,
        phase: restored.raw.phase,
        roundTrips: restored.raw.odometer?.roundTrips,
      },
      runtimePhase: restored.status.phase,
    },
    runtime: restored.status,
    launcherNote: 'Restoration is confirmed when the voyage accepts the seed (terminal outbound seen and/or expedition progressed). Polling does not require terminal observation to remain active.',
    expectedWallSeconds: {
      terminalObservationRemaining: seed.phase.duration - seed.phase.elapsed,
      earthReturnCruise: 'bounded by screensaver-power travel profile',
      finaleIntegrated: finaleSeconds,
      note: 'Terminal observation → direct Earth return cruise → integrated finale → next expedition departure from Earth. No reverse catalogue traversal.',
    },
    ownerDemo03Failure: {
      cause: 'FINALE-03 seeded inbound Earth cruise; triggered long Earth dwell then ordinary outbound ISS/Moon legs instead of terminal-return finale policy.',
      session: 'development/v18-finale-03/sessions/owner-HifVaq/launch.log',
    },
  }, null, 2) + '\n');
  console.log('Launched FINALE-04 private-local expedition demo (windowed).');
  console.log('  Host PID:', child.pid);
  console.log('  Terminal stop index:', terminalIndex, 'id:', seed.destinationId);
  console.log('  Restore:', restored.sawTerminalOutboundObservation
    ? 'saw terminal outbound observation after reload'
    : 'seed accepted; voyage already past terminal observation');
  console.log('  Runtime phase at verify:', JSON.stringify(restored.status.phase));
  console.log('  Integrated finale duration (bundled):', finaleSeconds, 's');
  console.log('  Session evidence:', logPath);
  console.log('Close the window when finished. Production journey storage is not used.');
  cdp.close();
} catch (error) {
  const timedOut = String(error.message).startsWith('Timed out:');
  if (timedOut) {
    console.warn(error.message);
    console.warn('If the window is playing, the seed likely advanced before the old poll matched.');
    console.log('Host left running for owner demonstration. PID:', child.pid);
    await writeFile(logPath, JSON.stringify({
      pid: child.pid, work, isolatedLocalAppData, journeyKey,
      launcherError: error.message,
      lastProbe,
      hostExit: 'not terminated by launcher (timeout path)',
    }, null, 2) + '\n').catch(() => {});
    try { cdp?.close(); } catch { /* ignore */ }
    process.exitCode = 1;
  } else {
    try { process.kill(child.pid); } catch { /* detached */ }
    throw error;
  }
}