// SAT-07 companion: attaches a second, read-only DevTools client to the running native session (port 9254), takes simultaneous
// captures of all displays at planned encounter times (from the primary's HUD), and closes the host gracefully (WM_CLOSE to
// the planner-host executable this session launched) after the final Saturn observation has run --saturn-seconds.
// Written during the session because the HUD's stage label is "OBSERVING", which native-sat07.mjs did not match.
import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connect, evaluate, screenshot } from '../native/cdp.mjs';

const repo = resolve(import.meta.dirname, '../..');
const work = join(repo, 'artifacts/v18-integration/stage03d/native-sat07');
const exe = join(repo, 'artifacts/v18-integration/planner-host/TheReachScreensaver.exe');
const log = row => { appendFileSync(join(work, 'captures.jsonl'), JSON.stringify({ t: new Date().toISOString(), ...row }) + '\n'); console.log(JSON.stringify(row)); };
mkdirSync(join(work, 'captures'), { recursive: true });
const pages = (await (await fetch('http://127.0.0.1:9254/json/list')).json()).filter(p => p.type === 'page' && p.url.startsWith('https://reach.example/'));
const clients = await Promise.all(pages.map(p => connect(p.webSocketDebuggerUrl)));
const info = await Promise.all(clients.map(c => evaluate(c, '({ primary: __reachPanoramaStatus().primary, canvas: __reachPanoramaStatus().canvas })')));
const primary = clients[info.findIndex(i => i.primary)];
const plan = { 'saturn-rings': [75, 105, 140, 175, 215], mimas: [40], saturn: [40] };
const done = new Set();
let stage = null, start = 0, sawMimas = false;
const saturnSeconds = Number(process.argv[2] ?? 150);
for (;;) {
  let hud;
  try { hud = (await evaluate(primary, "document.getElementById('reach-countdown')?.textContent ?? ''")).replace(/\s+/g, ' ').trim(); }
  catch (e) { log({ ended: e.message }); break; }
  const name = /THROUGH THE A RING/.test(hud) ? 'saturn-rings' : /MIMAS/.test(hud) ? 'mimas' : /SATURN/.test(hud) ? 'saturn' : null;
  const observing = /^OBSERVING:/.test(hud);
  const key = observing && name ? name : null;
  if (key !== stage) {
    stage = key; start = performance.now();
    // Joined mid-observation: the traversal's elapsed time from its countdown (240 s sequence).
    const m = hud.match(/ENDS IN (\d+):(\d+)/);
    if (key === 'saturn-rings' && m) start -= (240 - (Number(m[1]) * 60 + Number(m[2]))) * 1000;
    if (key === 'mimas') sawMimas = true;
    log({ stage: key, hud });
  }
  const inStage = (performance.now() - start) / 1000;
  for (const at of key ? plan[key] : []) {
    const id = `${key}-${at}`;
    if (inStage >= at && !done.has(id) && !(key === 'saturn' && !sawMimas)) {
      done.add(id);
      const before = await Promise.all(clients.map(c => evaluate(c, '__reachPanoramaStatus().sequence')));
      const files = info.map(i => `${id}-${i.canvas.join('x')}.jpg`);
      await Promise.all(clients.map((c, i) => screenshot(c, join(work, 'captures', files[i]))));
      const after = await Promise.all(clients.map(c => evaluate(c, '__reachPanoramaStatus().sequence')));
      log({ capture: id, files, before, after, hud });
      break;
    }
  }
  if (key === 'saturn' && sawMimas && inStage >= saturnSeconds) {
    const pid = execFileSync('powershell.exe', ['-NoProfile', '-Command',
      `(Get-Process TheReachScreensaver | Where-Object { $_.Path -eq '${exe}' }).Id`], { encoding: 'utf8' }).trim();
    log({ closing: pid });
    execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(repo, 'DeveloperTools/native/close-host.ps1'),
      '-TargetPid', pid, '-ExpectedPath', exe]);
    break;
  }
  await delay(1000);
}
for (const c of clients) c.close();
