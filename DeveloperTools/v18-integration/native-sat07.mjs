// SAT-07: one owner-authorized native fullscreen session of the 03D integration planner host on the owner's displays.
// Plays the planner queue Saturn -> Saturn — Through the A Ring -> Mimas -> Saturn (tokens 20 -> 258,21,20, cruise 12 s)
// with a disposable staged profile, exactly as the Destination Planner launches it, and records:
//   frame pacing (app render timestamps per display), panorama synchronization (frame sequence per display, sampled together),
//   view offsets (mixed-DPI tiling), simultaneous captures for seam analysis, rendering errors, and process/system memory
//   (sample-memory.ps1, from 60 s before launch to 60 s after shutdown).
// No retry. Owner input ends the host natively; the run then stops and keeps what it recorded.
//   node native-sat07.mjs [--work artifacts/v18-integration/stage03d/native-sat07] [--saturn-seconds 150] [--cap-minutes 28]
import { spawn } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { setTimeout as delay } from 'node:timers/promises';
import { evaluate, screenshot } from '../native/cdp.mjs';
import { attachApp, nativeRun } from '../native/native-harness.mjs';

const repo = resolve(import.meta.dirname, '../..');
const { values } = parseArgs({ options: { work: { type: 'string' }, 'saturn-seconds': { type: 'string', default: '150' },
  'cap-minutes': { type: 'string', default: '28' }, baseline: { type: 'string', default: '60' } } });
const work = resolve(values.work ?? join(repo, 'artifacts/v18-integration/stage03d/native-sat07'));
if (existsSync(join(work, 'results.json'))) throw new Error('A SAT-07 record already exists here; no automatic rerun: ' + work);
mkdirSync(join(work, 'captures'), { recursive: true });
const packagePath = join(repo, 'artifacts/v18-integration/planner-host');
const args = ['--reach-dev-queue', '20', '258,21,20', '12', '/s'];
const displays = ['3840x2160', '2560x1440', '1920x1080'];
const results = { taskId: 'REACH-V18-INTEGRATION-STAGE-03D-SAT-07', evidence: 'native WebView2 fullscreen, owner present',
  package: packagePath, args, start: new Date().toISOString(), polls: [], captures: [], marks: [], errors: [], warnings: [] };
const save = () => writeFileSync(join(work, 'results.json'), JSON.stringify(results, null, 1));
const mark = (label, extra = {}) => { results.marks.push({ t: new Date().toISOString(), label, ...extra }); save(); console.log(label, JSON.stringify(extra)); };

// Memory sampler: read-only, runs across baseline, playback and post-shutdown.
const stopFile = join(work, 'sampler.stop');
const sampler = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(repo, 'DeveloperTools/native/sample-memory.ps1'),
  '-OutFile', join(work, 'memory.jsonl'), '-StopFile', stopFile, '-HostExe', join(packagePath, 'TheReachScreensaver.exe'),
  '-ProfileMarker', work, '-IntervalSeconds', '5'], { windowsHide: true, stdio: 'ignore' });
mark('baseline-start');
await delay(Number(values.baseline) * 1000);

const STATUS = `(() => { const p = window.__reachPanoramaStatus?.(), i = window.__reachIntegrationStatus?.();
  const hud = [...document.querySelectorAll('#reach-countdown')].map(e => e.textContent).join(' ');
  const f = globalThis.__sat07Frames ?? []; globalThis.__sat07Frames = [];
  return { now: performance.now(), sequence: p?.sequence, primary: p?.primary, viewport: p?.viewport, viewOffset: p?.viewOffset,
    canvas: p?.canvas, hud, destination: i?.destinationId, saturn: i?.saturn ? { cameraLocal: i.saturn.cameraLocal,
    nearLowered: i.saturn.nearLowered, field: i.saturn.field, corridorReady: i.saturn.corridorReady, error: i.saturn.error } : null,
    frames: f, lost: globalThis.__sat07Lost ?? 0 }; })()`;
const stats = list => {
  const s = list.slice().sort((a, b) => a - b), q = p => s[Math.min(s.length - 1, Math.floor(p * s.length))];
  return s.length ? { n: s.length, p50: +q(0.5).toFixed(1), p95: +q(0.95).toFixed(1), p99: +q(0.99).toFixed(1), max: +s.at(-1).toFixed(1),
    over50: s.filter(x => x > 50).length, over100: s.filter(x => x > 100).length } : { n: 0 };
};

try {
  mark('launch');
  await nativeRun(packagePath, async ({ clients, rows, profile }) => {
    results.profile = profile;
    results.layout = rows.map(r => ({ canvas: r.canvas, primary: r.primary, contract: r.contract }));
    mark('pages-ready', { displays: rows.map(r => r.canvas.join('x')) });
    for (const [index, client] of clients.entries()) {
      client.on('Runtime.consoleAPICalled', p => {
        if (!['error', 'warning'].includes(p.type)) return;
        const text = p.args.map(a => a.value ?? a.description).join(' ').slice(0, 300);
        if (/X4000/.test(text)) return;
        (p.type === 'error' ? results.errors : results.warnings).push({ display: rows[index].canvas.join('x'), text });
      });
      client.on('Runtime.exceptionThrown', p => results.errors.push({ display: rows[index].canvas.join('x'),
        text: (p.exceptionDetails?.exception?.description ?? p.exceptionDetails?.text ?? '').slice(0, 300) }));
      await attachApp(client);
      await evaluate(client, `(() => { const engine = __fixtureApp.engine, render = engine.render; globalThis.__sat07Frames = [];
        engine.render = function (...a) { __sat07Frames.push(performance.now()); return render.apply(this, a); };
        engine.renderer.domElement.addEventListener('webglcontextlost', () => { globalThis.__sat07Lost = (globalThis.__sat07Lost ?? 0) + 1; });
        return true; })()`);
    }
    mark('instrumented');
    const primary = rows.findIndex(r => r.primary);
    const t0 = performance.now(), cap = Number(values['cap-minutes']) * 60_000;
    let stage = null, stageStart = 0, visited = [], captured = new Set(), capturing = false;
    const lastFrame = clients.map(() => null);
    const plan = { 'saturn-rings': [20, 75, 105, 140, 175, 215], mimas: [40], saturn: [40] };
    while (performance.now() - t0 < cap) {
      await delay(2000);
      const view = await Promise.all(clients.map(c => evaluate(c, STATUS)));
      const hud = view[primary].hud.replace(/\s+/g, ' ').trim();
      const name = /THROUGH THE A RING/.test(hud) ? 'saturn-rings' : /MIMAS/.test(hud) ? 'mimas' : /SATURN/.test(hud) ? 'saturn' : null;
      const kind = (hud.match(/^([A-Z]+):/) ?? [])[1] ?? null;
      const key = name && kind ? kind + ':' + name : null;
      if (key !== stage) { stage = key; stageStart = performance.now(); if (key) { visited.push(key); mark('stage', { stage: key, hud }); } }
      const inStage = (performance.now() - stageStart) / 1000;
      const poll = { t: +((performance.now() - t0) / 1000).toFixed(1), stage, inStage: +inStage.toFixed(1), capturing,
        sequences: view.map(v => v.sequence), viewOffsets: view.map(v => v.viewOffset), saturn: view.map(v => v.saturn),
        lost: view.map(v => v.lost), pacing: view.map((v, i) => {
          const f = (lastFrame[i] === null ? [] : [lastFrame[i]]).concat(v.frames);
          if (v.frames.length) lastFrame[i] = v.frames.at(-1);
          return stats(f.slice(1).map((x, k) => x - f[k]));
        }) };
      results.polls.push(poll);
      capturing = false;
      // Body encounters label the stage OBSERVING, others OBSERVE (the 17 December session matched only OBSERVE; captures came from
      // native-sat07-captures.mjs).
      const slot = stage ? (stage.match(/^OBSERV(?:E|ING):(.+)$/) ?? [])[1] ?? null : null;
      for (const at of slot ? plan[slot] ?? [] : []) {
        const id = `${slot}-${at}`;
        if (inStage >= at && !captured.has(id) && !(slot === 'saturn' && !visited.some(v => v.endsWith(':mimas')))) {
          captured.add(id); capturing = true;
          const files = rows.map(r => `${id}-${r.canvas.join('x')}.jpg`);
          const before = await Promise.all(clients.map(c => evaluate(c, '__reachPanoramaStatus().sequence')));
          await Promise.all(clients.map((c, i) => screenshot(c, join(work, 'captures', files[i]))));
          results.captures.push({ id, files, sequencesBefore: before, hud });
          break;
        }
      }
      save();
      if (visited.some(v => v.endsWith(':mimas')) && slot === 'saturn' && inStage >= Number(values['saturn-seconds'])) {
        mark('complete'); break;
      }
    }
    results.harnessEvents = clients.map(c => c.events.slice(0, 20));
    save();
  }, { workRoot: work, displays, args, staged: true, port: 9254 });
  mark('host-closed');
} catch (error) {
  results.failure = String(error?.stack ?? error).slice(0, 2000);
  mark('ended', { failure: results.failure.split('\n')[0] });
} finally {
  mark('post-shutdown-start');
  await delay(60_000);
  writeFileSync(stopFile, 'stop');
  await delay(6000);
  if (sampler.exitCode === null) sampler.kill();
  results.end = new Date().toISOString();
  save();
  console.log('Wrote', work);
}
