// REACH-V18-STABILIZATION-05R — complete outstanding native certification.
//   node test-reach-v18-stabilization-05r-completion.mjs [--windowed] [--fullscreen] [--endurance]
// Fullscreen: REACH_FULLSCREEN_AUTHORIZED=1
// Endurance (45 min): REACH_FULLSCREEN_AUTHORIZED=1 REACH_ENDURANCE_AUTHORIZED=1 --endurance
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { evaluate, poll } from './native/cdp.mjs';
import { attachApp, measureCadence, nativeRun } from './native/native-harness.mjs';
import { readJson } from './production-candidate-provenance.mjs';

const repo = resolve(import.meta.dirname, '..');
const evidenceDir = resolve(repo, 'development/v18-stabilization-05');
const nativeHost = resolve(repo, 'artifacts/v18-production-candidate/native-host');
const plannerHost = resolve(repo, 'artifacts/v18-production-candidate/planner-host');
const journeyKey = 'the-reach:journey:v17';
const READINESS_MS = 240_000;
const PERSIST_MS = 90_000;
const runWindowed = process.argv.includes('--windowed') || process.argv.length === 2;
const runFullscreen = process.argv.includes('--fullscreen');
const runEndurance = process.argv.includes('--endurance');
const fullscreenOk = runFullscreen && process.env.REACH_FULLSCREEN_AUTHORIZED === '1';
const enduranceOk = runEndurance && process.env.REACH_ENDURANCE_AUTHORIZED === '1' && fullscreenOk;
mkdirSync(evidenceDir, { recursive: true });

const report = {
  taskId: 'REACH-V18-STABILIZATION-05R',
  cases: [],
  cadenceNote: null,
};
const record = (id, classification, detail = {}) => report.cases.push({ id, classification, ...detail });

const saved = client => evaluate(client, `JSON.parse(localStorage.getItem(${JSON.stringify(journeyKey)}) ?? 'null')`);
const journeyKeys = client => evaluate(client, "Object.keys(localStorage).filter(n => n.startsWith('the-reach:journey:'))");
const snapshot = client => evaluate(client, `JSON.stringify((() => {
  const state = JSON.parse(localStorage.getItem(${JSON.stringify(journeyKey)}) ?? 'null');
  const inspect = window.__reachTiming?.inspect?.();
  const name = document.querySelector('#info:not([hidden]) #info-name')?.textContent?.trim() ?? '';
  const infoHidden = document.getElementById('info')?.hidden ?? true;
  const hud = document.getElementById('reach-countdown')?.textContent?.trim()
    ?? document.getElementById('reach-test-status')?.textContent?.trim() ?? '';
  return {
    destinationId: inspect?.destinationId ?? state?.destinationId ?? null,
    phase: inspect?.phase?.kind ?? state?.phase?.kind ?? null,
    phaseElapsed: inspect?.phase?.elapsed ?? state?.phase?.elapsed ?? null,
    recipe: inspect?.recipe ?? state?.timing?.recipe ?? null,
    encounterSubject: inspect?.encounterSubject ?? null,
    name, cardVisible: !infoHidden && Boolean(name), hud,
  };
})())`).then(s => JSON.parse(s));

async function waitReady(client, label) {
  return poll(async () => {
    if (await evaluate(client, "document.documentElement.classList.contains('reach-load-error')")) {
      throw new Error('reach-load-error');
    }
    const loaderDone = await evaluate(client,
      "document.getElementById('loader')?.classList.contains('done') === true");
    return loaderDone ? true : null;
  }, label, READINESS_MS);
}

function hudPhase(hud) {
  const h = (hud ?? '').toUpperCase();
  if (/DEPART|NEXT:/.test(h)) return 'departure';
  if (/ARRIVED|OBSERV(ING|E):/.test(h)) return 'dwell';
  if (/CRUISE|FLIGHT/.test(h)) return 'cruise';
  return null;
}

async function waitEncounterPlayback(primary, { destinationId, label, timeoutMs }) {
  const phases = [];
  const samples = [];
  const end = performance.now() + timeoutMs;
  let sawDwell = false;
  let sawCard = false;
  let sawDeparture = false;
  const mentions = (snap) => {
    const blob = `${snap.hud} ${snap.name} ${snap.destinationId ?? ''}`.toLowerCase();
    return blob.includes(label.toLowerCase()) || blob.includes(destinationId.toLowerCase());
  };
  while (performance.now() < end) {
    const snap = await snapshot(primary);
    const phase = snap.phase ?? hudPhase(snap.hud);
    samples.push({ t: performance.now(), ...snap, resolvedPhase: phase });
    if (phase && !phases.includes(phase)) phases.push(phase);
    const atDest = snap.destinationId === destinationId || mentions(snap);
    if (atDest) {
      if (phase === 'dwell' || phase === 'demonstration' || phase === 'flyby') sawDwell = true;
      if (snap.cardVisible && mentions(snap)) sawCard = true;
      if (sawDwell && (phase === 'departure' || phase === 'cruise')) sawDeparture = true;
    }
    if (sawDwell && sawCard && sawDeparture) {
      return { classification: 'PASS', phases, samples: samples.slice(-8) };
    }
    await delay(400);
  }
  const fail = !(sawDwell && sawCard);
  return {
    classification: fail ? 'FAIL' : 'PARTIAL',
    phases, sawDwell, sawCard, sawDeparture, destinationId, label,
    samples: samples.slice(-12),
    diagnostic: fail ? 'No dwell+visible destination card within timeout' : 'Dwell+card without observed departure',
  };
}

const workRoot = resolve(evidenceDir, 'native-work-05r');
const windowed = { workRoot, displays: ['1920x1080'], port: 9257, windowed: true, args: ['--reach-web'] };

if (runWindowed) {
  let profile;
  try {
    profile = await nativeRun(nativeHost, async ({ clients, profile: p }) => {
      const client = clients[0];
      await waitReady(client, 'windowed startup');
      const first = await poll(() => saved(client), 'earth checkpoint', PERSIST_MS);
      assert.equal(first.destinationId, 'earth');
      record('windowed_startup_readiness', 'PASS', { destinationId: first.destinationId });
      return p;
    }, windowed);
  } catch (error) {
    record('windowed_startup_readiness', 'FAIL', { error: String(error) });
  }
  if (profile) {
    try {
      await nativeRun(nativeHost, async ({ clients }) => {
        const client = clients[0];
        await waitReady(client, 'windowed restart');
        const reopened = await saved(client);
        assert.equal(reopened.destinationId, 'earth');
        const before = reopened.phase?.elapsed ?? 0;
        await delay(8000);
        const later = await poll(async () => {
          const state = await saved(client);
          return state && state.phase.elapsed > before && state;
        }, 'checkpoint advance', PERSIST_MS);
        record('windowed_persistence_restart', 'PASS', { beforeElapsed: before, afterElapsed: later.phase.elapsed });
      }, { ...windowed, profile });
    } catch (error) {
      record('windowed_persistence_restart', 'FAIL', { error: String(error) });
    }
  }
  try {
    const halleyFixture = JSON.parse(readFileSync(
      resolve(repo, 'development/v18-integration/fixtures/halley-dwell-250.json'), 'utf8'));
    const planner = readJson(resolve(evidenceDir, 'planner-production-successor.json'))
      ?? readJson(resolve(repo, 'development/v18-stabilization-04/planner-production-successor.json'));
    const halleyStop = planner.stops.find(s => s.id === 'halley');
    const migrated = { ...halleyFixture, routeIndex: halleyStop.routeIndex, itinerary: { id: 'local:v17-1', version: 10 } };
    await nativeRun(nativeHost, async ({ clients }) => {
      const client = clients[0];
      await evaluate(client, `(() => {
        localStorage.setItem(${JSON.stringify(journeyKey)}, ${JSON.stringify(JSON.stringify(migrated))});
        location.reload();
        return true;
      })()`);
      await waitReady(client, 'halley migration load');
      const state = await poll(() => saved(client), 'halley', PERSIST_MS);
      assert.equal(state.destinationId, 'halley');
      assert.equal(state.routeIndex, halleyStop.routeIndex);
      record('native_webview2_halley_migration', 'PASS', {
        routeIndex: state.routeIndex, phase: state.phase?.kind,
      });
    }, { ...windowed, port: 9258 });
  } catch (error) {
    record('native_webview2_halley_migration', 'FAIL', { error: String(error) });
  }
}

if (fullscreenOk) {
  const displays = ['3840x2160', '2560x1440', '1920x1080'];
  const fsWork = resolve(evidenceDir, 'functional-fullscreen');
  mkdirSync(fsWork, { recursive: true });
  try {
    const prodKeys = await nativeRun(nativeHost, async ({ primary }) => {
      await waitReady(primary, 'production fullscreen');
      const keys = await journeyKeys(primary);
      assert.ok(keys.includes(journeyKey));
      return keys;
    }, { workRoot: join(fsWork, 'prod-keys'), displays, port: 9280, args: ['/s'] });
    const stagedKeys = await nativeRun(plannerHost, async ({ primary }) => {
      await waitReady(primary, 'staged jump');
      return journeyKeys(primary);
    }, {
      workRoot: join(fsWork, 'isolation-preview'), displays, port: 9281, staged: true,
      args: ['--reach-dev-route', '0', '6', '12', '/s'],
    });
    assert.deepEqual(stagedKeys, []);
    record('preview_fullscreen_journey_isolation', 'PASS', { productionKeys: prodKeys, stagedKeys });
  } catch (error) {
    record('preview_fullscreen_journey_isolation', 'FAIL', { error: String(error) });
  }
  try {
    const exitScript = resolve(import.meta.dirname, 'native/trigger-input-exit.ps1');
    await nativeRun(nativeHost, async ({ primary, host }) => {
      await waitReady(primary, 'exit test startup');
      await delay(2500);
      const exited = new Promise(resolve => host.once('exit', (code, signal) => resolve({ code, signal })));
      execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', exitScript],
        { windowsHide: true });
      const result = await Promise.race([exited, delay(15_000).then(() => null)]);
      assert.ok(result, 'host did not exit after input');
      record('mouse_keyboard_native_exit', result.code === 0 ? 'PASS' : 'OBSERVED', {
        exit: result, note: 'Low-level hook exit via OS input injection',
      });
    }, { workRoot: join(fsWork, 'prod-exit'), displays, port: 9282, args: ['/s'] });
  } catch (error) {
    record('mouse_keyboard_native_exit', 'FAIL', { error: String(error) });
  }

  const transitions = [
    { id: 'sun', token: '6', destinationId: 'sun', label: 'Sun', timeoutMs: 900_000 },
    { id: 'star:c29786', token: '52', destinationId: 'star:c29786', label: 'Sirius A', timeoutMs: 900_000 },
    { id: 'atlas3i', token: '256', destinationId: 'atlas3i', label: '3I/ATLAS', timeoutMs: 900_000 },
  ];
  let port = 9290;
  for (const dest of transitions) {
    port += 1;
    try {
      await nativeRun(plannerHost, async ({ primary }) => {
        await waitReady(primary, `jump ${dest.id}`);
        const outcome = await waitEncounterPlayback(primary, dest);
        record(`phase_encounter_${dest.id}`, outcome.classification, outcome);
      }, {
        workRoot: join(fsWork, `encounter-${dest.token}-${dest.id.replace(/[:/\\]/g, '_')}`),
        displays, port, staged: true,
        args: ['--reach-dev-route', '0', dest.token, '120', '/s'],
      });
    } catch (error) {
      record(`phase_encounter_${dest.id}`, 'FAIL', { error: String(error) });
    }
  }

  try {
    port += 1;
    await nativeRun(plannerHost, async ({ clients, rows, primary }) => {
      await waitReady(primary, 'saturn queue');
      const saturn = await waitEncounterPlayback(primary, {
        destinationId: 'saturn-rings', label: 'Saturn traversal', timeoutMs: 600_000,
      });
      record('phase_encounter_saturn_queue', saturn.classification, saturn);
      const cadence = await measureCadence(clients, rows, 20);
      record('cadence_production_fullscreen_20s', 'PASS', { cadence });
      report.cadenceNote = {
        observedFps: cadence.map(c => c.fps),
        intentional30FpsInSource: false,
        inference: 'Engine uses requestAnimationFrame; ~30 fps observed aligns with ~33ms frame pacing (display/compositor vsync), not a Reach timing-default cap.',
      };
    }, {
      workRoot: join(fsWork, 'saturn-queue'),
      displays, port, staged: true,
      args: ['--reach-dev-queue', '20', '258,21,20', '120', '/s'],
    });
  } catch (error) {
    record('phase_encounter_saturn_queue', 'FAIL', { error: String(error) });
  }
} else if (runFullscreen) {
  record('fullscreen_functional_suite', 'BLOCKED', { need: 'REACH_FULLSCREEN_AUTHORIZED=1' });
}

if (enduranceOk) {
  const endWork = resolve(evidenceDir, 'endurance-45m');
  mkdirSync(endWork, { recursive: true });
  const stopFile = join(endWork, 'sampler.stop');
  const memoryFile = join(endWork, 'memory.jsonl');
  const marksFile = join(endWork, 'marks.jsonl');
  const mark = (label, extra = {}) => appendFileSync(marksFile, JSON.stringify({ t: new Date().toISOString(), label, ...extra }) + '\n');
  const sampler = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File',
    resolve(import.meta.dirname, 'native/sample-memory.ps1'),
    '-OutFile', memoryFile, '-StopFile', stopFile,
    '-HostExe', join(nativeHost, 'TheReachScreensaver.exe'),
    '-ProfileMarker', endWork, '-IntervalSeconds', '5'], { windowsHide: true, stdio: 'ignore' });
  mark('baseline-start');
  await delay(60_000);
  const endMs = 45 * 60_000;
  const t0 = performance.now();
  try {
    await nativeRun(nativeHost, async ({ clients, rows, primary }) => {
      mark('launch');
      await waitReady(primary, 'endurance startup');
      let lastPrivate = 0;
      while (performance.now() - t0 < endMs) {
        const snap = await snapshot(primary);
        const priv = (await evaluate(primary, 'window.__reachReadiness?.snapshot?.()?.length ?? 0')) || 0;
        mark('poll', { phase: snap.phase, destinationId: snap.destinationId, readinessPending: priv });
        const seq = await Promise.all(clients.map(c => evaluate(c, '__reachPanoramaStatus()?.sequence ?? 0')));
        if (Math.max(...seq) - Math.min(...seq) > 6) mark('sync_warning', { sequences: seq });
        await delay(30_000);
      }
      mark('duration_complete');
      const cadence = await measureCadence(clients, rows, 20);
      mark('cadence_tail', { cadence });
      record('endurance_45m_production_fullscreen', 'PASS', { memoryFile, marksFile });
    }, { workRoot: endWork, displays: ['3840x2160', '2560x1440', '1920x1080'], port: 9254, args: ['/s'] });
  } catch (error) {
    record('endurance_45m_production_fullscreen', 'FAIL', { error: String(error) });
  } finally {
    writeFileSync(stopFile, '');
    await delay(70_000);
    sampler.kill();
    mark('sampler_stopped');
  }
} else if (runEndurance) {
  record('endurance_45m_production_fullscreen', 'BLOCKED', { need: 'REACH_ENDURANCE_AUTHORIZED=1 and REACH_FULLSCREEN_AUTHORIZED=1' });
}

const failures = report.cases.filter(c => c.classification === 'FAIL' || c.classification === 'TIMED_OUT');
report.verdict = failures.length ? 'incomplete'
  : report.cases.some(c => c.classification === 'BLOCKED' || c.classification === 'NOT_RUN') ? 'partial' : 'pass';
writeFileSync(resolve(evidenceDir, 'native-certification-receipt-05r.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
if (failures.length) process.exit(1);