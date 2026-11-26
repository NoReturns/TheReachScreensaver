import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { access, cp, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const output = fileURLToPath(new URL('./', import.meta.url));
const artifacts = fileURLToPath(new URL('../../artifacts/v10-integration/', import.meta.url));
const before = process.argv.includes('--before');
const key = 'the-reach:journey:v' + (before ? 9 : 10);
const fixtureRoot = await mkdtemp(join(artifacts, 'native-smoke-'));
const bundle = join(fixtureRoot, 'dist');
await cp(join(artifacts, before ? 'before' : 'dist'), bundle, { recursive: true });
const profile = join(fixtureRoot, 'profile');
const marker = join(process.env.LOCALAPPDATA, 'TheReachScreensaver', 'pending-journey-reset-' + (before ? 'v9' : 'v10') + '.txt');
try { await access(marker); throw new Error('A pending owner reset exists.'); }
catch (error) { if (error.code !== 'ENOENT') throw error; }
const executable = before
  ? join(artifacts, '../../artifacts/v9-live/native/TheReachScreensaver.exe')
  : join(artifacts, 'host', 'TheReachScreensaver.exe');
const endpoint = 'http://127.0.0.1:' + (before ? 9250 : 9251);
const proc = spawn(executable, ['/s'], { windowsHide: true, stdio: 'ignore',
  env: { ...process.env, REACH_WEB_DIST: bundle, WEBVIEW2_USER_DATA_FOLDER: profile,
    WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: '--remote-debugging-port=' + new URL(endpoint).port } });
const sockets = [];
let spawnError;
proc.on('error', error => { spawnError = error; });

async function waitFor(callback, name, seconds = 24) {
  const end = Date.now() + seconds * 1000;
  do {
    if (spawnError || proc.exitCode !== null) throw spawnError ?? Error('Native host exited: ' + proc.exitCode);
    const result = await callback();
    if (result) return result;
    await delay(180);
  } while (Date.now() < end);
  throw Error('Timed out: ' + name);
}

async function connect(url) {
  const socket = new WebSocket(url);
  sockets.push(socket);
  await new Promise((ok, fail) => {
    socket.addEventListener('open', ok, { once: true });
    socket.addEventListener('error', fail, { once: true });
  });
  let id = 0;
  const requests = new Map();
  socket.addEventListener('message', ({ data }) => {
    const m = JSON.parse(data);
    const p = requests.get(m.id);
    if (!p) return;
    requests.delete(m.id);
    if (m.error) p.reject(Error(m.error.message));
    else p.resolve(m.result);
  });
  return (method, params) => new Promise((resolve, reject) => {
    requests.set(++id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(call, expression) {
  const reply = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (reply.exceptionDetails) throw Error(reply.exceptionDetails.exception?.description ?? reply.exceptionDetails.text);
  return reply.result.value;
}
const diagnostic = '(' + (() => {
  const card = document.querySelector('#info');
  const rect = card.getBoundingClientRect();
  return { view: window.__reachPanoramaStatus?.(), info: card.querySelector('h2')?.textContent, hidden: card.hidden,
    countdown: document.querySelector('#reach-countdown')?.textContent, side: card.dataset.side, opacity: Number(getComputedStyle(card).opacity), dpr: devicePixelRatio,
    width: innerWidth, height: innerHeight, cardSize: [rect.width, rect.height],
    scale: Number(getComputedStyle(card).getPropertyValue("--reach-card-scale") || 1),
    margins: [rect.left, innerWidth - rect.right, rect.top, innerHeight - rect.bottom] };
}).toString() + ')()';

try {
  const pages = await waitFor(async () => {
    try {
      const tabs = (await (await fetch(endpoint + '/json/list')).json())
        .filter(page => page.type === 'page' && page.url.startsWith('https://reach.example/'));
      return tabs.length === 3 ? tabs : null;
    } catch { return null; }
  }, 'three WebView2 windows');
  assert.ok(pages.every(page => page.url.includes('reach=1') && !page.url.includes('reachPreview')));
  const clients = await Promise.all(pages.map(page => connect(page.webSocketDebuggerUrl)));
  await Promise.all(clients.map(client => client('Page.enable')));
  const views = await waitFor(async () => {
    const rows = await Promise.all(clients.map(client => evaluate(client, diagnostic)));
    return rows.every(row => row?.view?.sequence > 0) ? rows : null;
  }, 'panorama synchronization');
  assert.equal(views.filter(row => row.view.primary).length, 1);
  const primary = clients[views.findIndex(row => row.view.primary)];
  const initial = await evaluate(primary, 'JSON.parse(localStorage.getItem(' + JSON.stringify(key) + '))');
  assert.equal(initial.itinerary.version, before ? 9 : 10);
  assert.equal(initial.destinationId, 'earth');
  assert.equal(initial.odometer.completedKm, 0);

  const { observations } = JSON.parse(await readFile(join(artifacts, 'checkpoints.json'), 'utf8'));
  const inventory = JSON.parse(await readFile(join(bundle, 'reach-encounters/provenance.json'), 'utf8'));
  const cases = before ? [['l-lich', 'Lich']] : [
    ['l-lich', 'Lich'], ['l-vela', 'Vela'], ['l-crabpsr', 'Crab'],
    ['m87star', 'M87'], ['galaxy:g57', 'Cosmic Horseshoe'],
  ];
  const results = [];
  if (!before) {
    const assets = await Promise.all(inventory.map(async entry => {
      const verified = await evaluate(primary, '(async () => {const response=await fetch('
        + JSON.stringify('/' + entry.bundlePath) + ');const bytes=await response.arrayBuffer();const hash=await crypto.subtle.digest("SHA-256",bytes);'
        + 'return {url:response.url,status:response.status,bytes:bytes.byteLength,sha256:Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,"0")).join("")}})()');
      assert.equal(verified.url, 'https://reach.example/' + entry.bundlePath);
      assert.equal(verified.status, 200);
      assert.equal(verified.bytes, entry.bytes);
      assert.equal(verified.sha256, entry.derivativeSha256);
      return verified;
    }));
    await writeFile(join(output, 'offline-assets.json'), JSON.stringify(assets, null, 2) + '\n');
  }
  for (const [id, label] of cases) {
    const fixture = observations.find(row => row.state.destinationId === id && row.state.phase.kind === 'observe').state;
    fixture.phase.duration = 90;
    fixture.phase.elapsed = 8;
    if (before) fixture.itinerary.version = fixture.cycleItineraryVersion = 9;
    const pageName = 'fixture-' + id.replace(':', '-') + '.html';
    await writeFile(join(bundle, pageName), '<!doctype html><script>localStorage.setItem(' + JSON.stringify(key) + ','
      + JSON.stringify(JSON.stringify(fixture)) + ');location.replace("/index.html?reach=1");</script>');
    await primary('Page.navigate', { url: 'https://reach.example/' + pageName });
    await delay(1000);
    await Promise.all(clients.filter(client => client !== primary).map(client => client('Page.reload', { ignoreCache: true })));
    let lastValues;
    const rows = await waitFor(async () => {
      const values = await Promise.all(clients.map(client => evaluate(client, diagnostic).catch(() => null)));
      lastValues = values;
      const main = values.find(row => row?.view?.primary);
      const sequence = values.map(row => row?.view?.sequence);
      return main?.info?.toLowerCase().includes(label.toLowerCase()) && !main.hidden && main.opacity > .95
        && values.every(row => row?.view?.sequence > 0)
        && Math.max(...sequence) - Math.min(...sequence) < 25 ? values : null;
    }, label + ' on the synchronized panorama').catch(error => { console.log(lastValues?.map(row => [row?.info, row?.countdown, row?.opacity, row?.view?.sequence])); throw error; });
    const row = rows.find(view => view.view.primary);
    const followerRows = rows.filter(view => !view.view.primary);
    assert.ok(followerRows.every(view => view.hidden));
    if (!before) assert.ok(row.margins.every(margin => margin >= 31.9), JSON.stringify(row));
    if (id === 'l-lich' && !before) {
      assert.ok(row.cardSize[0] >= 250 && row.scale >= 0.8, 'Lich card labels must remain readable');
    }
    if (id === 'l-lich' || id === 'galaxy:g57') {
      const response = await primary('Page.captureScreenshot', {format:'png',fromSurface:true,captureBeyondViewport:false});
      await writeFile(join(output, (before ? 'before-' : 'after-') + id.replace(':', '-') + '-native.png'), Buffer.from(response.data, 'base64'));
    }
    results.push({ id, rows });
    console.log(id, row.side, row.margins, rows.map(view => [view.dpr, view.view.sequence]));
  }
  await writeFile(join(output, before ? 'native-before.json' : 'native-after.json'), JSON.stringify({ initial, results }, null, 2) + '\n');
} finally {
  for (const socket of sockets) socket.close();
  proc.kill();
}
