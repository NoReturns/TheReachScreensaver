import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { access, cp, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const output = fileURLToPath(new URL('./', import.meta.url));
const artifacts = fileURLToPath(new URL('../../artifacts/v11-integration/', import.meta.url));
const fixture = await mkdtemp(join(artifacts, 'native-production-'));
const packagePath = join(fixture, 'package');
await cp(join(artifacts, 'stage-final-v2'), packagePath, { recursive: true });
const profile = join(fixture, 'profile');
const dist = join(packagePath, 'dist');
const ownerData = join(process.env.LOCALAPPDATA, 'TheReachScreensaver');
try {
  await access(join(ownerData, 'pending-journey-reset-v11.txt'));
  throw new Error('Owner V11 reset marker exists');
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
const endpoint = 'http://127.0.0.1:9253';
const origin = 'https://reach.example';
const key = 'the-reach:journey:v11';
const oldKey = 'the-reach:journey:v10';
const cycle = JSON.parse(await readFile(join(output, 'cycle-result.json'), 'utf8'));
const { observations } = JSON.parse(await readFile(join(artifacts, 'checkpoints.json'), 'utf8'));
const prior = JSON.stringify(cycle.prior);
let proc, clients = [];
let seedNumber = 0;
const errors = [];

async function poll(fn, what, seconds = 22) {
  const end = Date.now() + seconds * 1000;
  do {
    if (proc?.exitCode !== null) throw Error('Native host exited before ' + what + ': ' + proc?.exitCode);
    const result = await fn();
    if (result) return result;
    await delay(120);
  } while (Date.now() < end);
  throw new Error('Timed out: ' + what);
}

async function connect(url) {
  const socket = new WebSocket(url);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  const requests = new Map();
  let next = 0;
  socket.addEventListener('message', ({ data }) => {
    const msg = JSON.parse(data);
    if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.text);
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      const error = msg.params.args.map(arg => arg.value ?? arg.description).join(' ');
      if (error.includes('Shader Error')) errors.push(error);
    }
    const pending = requests.get(msg.id);
    if (!pending) return;
    requests.delete(msg.id);
    clearTimeout(pending.timer);
    if (msg.error) pending.reject(new Error(msg.error.message));
    else pending.resolve(msg.result);
  });
  const call = (method, params) => new Promise((resolve, reject) => {
    const id = ++next;
    const timer = setTimeout(() => { requests.delete(id); reject(Error('Timeout: ' + method)); }, 6500);
    requests.set(id, { timer, resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
  await call('Runtime.enable');
  await call('Page.enable');
  return { call, socket };
}

async function evaluate(client, expression) {
  const packet = await client.call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (packet.exceptionDetails) throw Error(packet.exceptionDetails.exception?.description ?? packet.exceptionDetails.text);
  return packet.result.value;
}
const diagnostic = '(' + (() => ({
  view: window.__reachPanoramaStatus?.(),
  card: document.querySelector('#info-name')?.textContent,
  hidden: document.querySelector('#info')?.hidden,
  url: location.href,
  externalResources: performance.getEntriesByType('resource').map(entry => entry.name)
    .filter(name => /^(?:https?:)/.test(name)
      && ![location.origin, 'https://reach-assets.example'].includes(new URL(name).origin)),
})).toString() + ')()';

async function read(client) {
  return evaluate(client, diagnostic).catch(() => null);
}
async function start() {
  const env = Object.fromEntries(Object.entries(process.env)
    .filter(([name]) => !/^(?:REACH_|VITE_REACH_|WEBVIEW2_)/i.test(name)));
  proc = spawn(join(packagePath, 'TheReachScreensaver.exe'), ['/s'], {
    cwd: packagePath, windowsHide: true, stdio: 'ignore',
    env: { ...env, WEBVIEW2_USER_DATA_FOLDER: profile,
      WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: '--remote-debugging-port=9253' },
  });
  const pages = await poll(async () => {
    try {
      const tabs = await (await fetch(endpoint + '/json/list')).json();
      const candidates = tabs.filter(tab => tab.type === 'page' && tab.url.startsWith(origin + '/'));
      return candidates.length === 3 ? candidates : null;
    } catch { return null; }
  }, 'three physical WebView2 windows');
  clients = await Promise.all(pages.map(page => connect(page.webSocketDebuggerUrl)));
  const rows = await synchronized();
  assert.equal(rows.filter(row => row.view.primary).length, 1);
  assert.deepEqual(rows.map(row => row.view.canvas.join('x')).sort(), ['1920x1080', '2560x1440', '3840x2160']);
  return { primary: clients[rows.findIndex(row => row.view.primary)], rows };
}
async function synchronized(label) {
  return poll(async () => {
    const rows = await Promise.all(clients.map(read));
    if (!rows.every(row => row?.view?.sequence > 0 && new URL(row.url).searchParams.get('reach') === '1')) return null;
    if (rows.some(row => new URL(row.url).searchParams.has('reachPreview') || row.view.developerProjection)) return null;
    const primary = rows.find(row => row.view.primary);
    if (!primary || (label && (primary.hidden || !primary.card?.includes(label)))) return null;
    const seq = rows.map(row => row.view.sequence);
    if (Math.max(...seq) - Math.min(...seq) > 3) return null;
    assert.ok(rows.filter(row => !row.view.primary).every(row => row.hidden));
    assert.ok(rows.every(row => row.externalResources.length === 0));
    return rows;
  }, label ?? 'synchronized production frames');
}
async function checkpoint(primary) {
  return evaluate(primary, 'JSON.parse(localStorage.getItem(' + JSON.stringify(key) + '))');
}
async function seed(primary, commands) {
  const name = 'fixture-seed-' + ++seedNumber + '.html';
  const html = '<!doctype html><script>' + commands + ';location.replace("/index.html?reach=1&lang=en");</script>';
  await writeFile(join(dist, name), html);
  await primary.call('Page.navigate', { url: origin + '/' + name });
  await delay(750);
  await Promise.all(clients.filter(client => client !== primary).map(client => client.call('Page.reload')));
}
function set(name, value) {
  return 'localStorage.setItem(' + JSON.stringify(name) + ',' + JSON.stringify(value) + ')';
}
async function closeGracefully() {
  if (proc.exitCode !== null) throw new Error('Host unexpectedly exited');
  const command = `
$ErrorActionPreference = 'Stop'
Add-Type @'
using System;
using System.Runtime.InteropServices;
public static class ReachFixtureWindow {
  private delegate bool EnumWindow(IntPtr hwnd, IntPtr param);
  [DllImport("user32.dll")] private static extern bool EnumWindows(EnumWindow callback, IntPtr param);
  [DllImport("user32.dll")] private static extern bool IsWindowVisible(IntPtr hwnd);
  [DllImport("user32.dll")] private static extern uint GetWindowThreadProcessId(IntPtr hwnd, out uint process);
  [DllImport("user32.dll", SetLastError = true)] private static extern bool PostMessage(IntPtr hwnd, uint message, IntPtr first, IntPtr second);
  public static bool Close(uint pid) {
    IntPtr selected = IntPtr.Zero;
    EnumWindows((hwnd, param) => {
      uint owner;
      GetWindowThreadProcessId(hwnd, out owner);
      if (owner != pid || !IsWindowVisible(hwnd)) return true;
      selected = hwnd;
      return false;
    }, IntPtr.Zero);
    return selected != IntPtr.Zero && PostMessage(selected, 0x10, IntPtr.Zero, IntPtr.Zero);
  }
}
'@
if (![ReachFixtureWindow]::Close(${proc.pid})) { throw 'No visible fixture window accepted WM_CLOSE.' }
`;
  const closer = spawn('powershell.exe', ['-NoProfile', '-EncodedCommand',
    Buffer.from(command, 'utf16le').toString('base64')], { windowsHide: true, stdio: 'inherit' });
  const result = await new Promise(resolve => closer.once('exit', resolve));
  assert.equal(result, 0, 'Native window close request must succeed');
  const end = Date.now() + 8000;
  while (proc.exitCode === null && Date.now() < end) await delay(120);
  assert.equal(proc.exitCode, 0, 'Native host must exit cleanly and flush pagehide');
  for (const client of clients) client.socket.close();
  clients = [];
}
async function capture(name, rows) {
  await Promise.all(rows.map(async (row, index) => {
    const packet = await clients[index].call('Page.captureScreenshot', { format: 'jpeg', quality: 92,
      fromSurface: true, captureBeyondViewport: false });
    const display = row.view.primary ? 'primary' : 'x' + row.view.contract.viewportOffsetX;
    await writeFile(join(output, `native-${name}-${display}.jpg`), Buffer.from(packet.data, 'base64'));
  }));
}

try {
  let { primary, rows } = await start();
  const initial = await checkpoint(primary);
  assert.equal(initial.destinationId, 'earth');
  assert.equal(initial.itinerary.version, 11);
  await seed(primary, set(oldKey, prior) + ';localStorage.removeItem(' + JSON.stringify(key) + ')');
  await synchronized('Earth');
  const fresh = await checkpoint(primary);
  assert.equal(fresh.destinationId, 'earth');
  assert.equal(fresh.odometer.completedKm, 0);
  assert.equal(fresh.odometer.roundTrips, 0);
  assert.equal(await evaluate(primary, 'localStorage.getItem(' + JSON.stringify(oldKey) + ')'), prior);
  const cases = [
    ['halley', 'outbound|halley|observe|0.48', "Halley's Comet"],
    ['m33x7', 'outbound|m33x7|observe|0.48', 'M33 X-7'],
    ['hoag-early', 'outbound|l-hoag|observe|0.12', "Hoag's Object"],
    ['hoag-middle', 'outbound|l-hoag|observe|0.48', "Hoag's Object"],
    ['hoag-late', 'outbound|l-hoag|observe|0.83', "Hoag's Object"],
    ['sgra', 'outbound|sgra|observe|0.48', 'Sagittarius A*'],
    ['cenastar', 'outbound|cenastar|observe|0.48', 'Centaurus A*'],
    ['m87star', 'inbound|m87star|observe|0.48', 'M87*'],
  ];
  const sampled = [];
  for (const [name, tag, label] of cases) {
    const state = structuredClone(observations[tag]);
    if (['cenastar', 'm87star'].includes(name)) {
      state.phase.duration = 60;
      state.phase.elapsed = 12;
    }
    await seed(primary, set(key, JSON.stringify(state)));
    rows = await synchronized(label);
    await delay(name.startsWith('hoag') ? 650 : 1250);
    const at = await synchronized(label);
    await capture(name, at);
    sampled.push({ name, rows: at });
    console.log(name, at.map(row => row.view.sequence));
  }
  const resumeSeed = structuredClone(observations['outbound|l-hoag|cruise|0.48']);
  resumeSeed.phase.duration = resumeSeed.camera.flight.duration = 600;
  resumeSeed.phase.elapsed = resumeSeed.camera.flight.elapsed = 288;
  await seed(primary, set(key, JSON.stringify(resumeSeed)));
  await synchronized();
  const before = await poll(async () => {
    const state = await checkpoint(primary);
    return state?.destinationId === 'l-hoag' && state.phase.elapsed >= 288 ? state : null;
  }, 'ordinary production checkpoint write');
  await delay(900);
  const first = await synchronized();
  const cadenceStart = performance.now();
  await delay(3000);
  const last = await synchronized();
  const cadenceElapsed = performance.now() - cadenceStart;
  const cadence = last.map((row, index) => (row.view.sequence - first[index].view.sequence) * 1000 / cadenceElapsed);
  assert.ok(cadence.every(rate => Math.abs(rate - 30) < 1), JSON.stringify(cadence));
  await writeFile(join(output, 'native-display-cadence.json'), JSON.stringify({ initial, fresh, sampled, cadence }, null, 2) + '\n');
  await closeGracefully();
  ({ primary } = await start());
  const after = await poll(async () => {
    const state = await checkpoint(primary);
    return state?.phase?.elapsed > before.phase.elapsed ? state : null;
  }, 'resumed production flight');
  assert.equal(after.destinationId, before.destinationId);
  assert.equal(after.phase.kind, 'cruise');
  assert.deepEqual(after.odometer, before.odometer);
  assert.equal(await evaluate(primary, 'localStorage.getItem(' + JSON.stringify(oldKey) + ')'), prior);

  const provenance = JSON.parse(await readFile(join(dist, 'reach-encounters/provenance.json'), 'utf8'));
  const assetVerification = [];
  for (const asset of provenance) {
    const localPath = asset.bundlePath;
    const response = await evaluate(primary, `(async()=>{
      const r=await fetch(${JSON.stringify('/' + localPath)});
      if(!r.ok)throw Error(r.status);
      const bytes=await r.arrayBuffer();
      const digest=await crypto.subtle.digest('SHA-256',bytes);
      return {path:${JSON.stringify(localPath)},bytes:bytes.byteLength,
        sha256:Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')};
    })()`);
    assert.equal(response.bytes, asset.bytes, localPath);
    assert.equal(response.sha256, asset.derivativeSha256, localPath);
    assetVerification.push(response);
  }
  await closeGracefully();
  assert.deepEqual(errors, []);
  await writeFile(join(output, 'native-production.json'), JSON.stringify({
    initial, fresh, before, after, retainedV10: true, sampled, cadence, assetVerification,
  }, null, 2) + '\n');
} finally {
  for (const client of clients) client.socket.close();
  if (proc?.exitCode === null) proc.kill();
}
