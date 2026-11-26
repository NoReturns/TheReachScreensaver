import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const output = resolve('development/v10-stage3-evidence');
const artifacts = resolve('artifacts/v10-stage3');
await mkdir(artifacts, { recursive: true });
const profile = await mkdtemp(join(artifacts, 'webview-review-'));
const endpoint = 'http://127.0.0.1:9241';
const cases = {
  quintet: ['galaxy:g56', "STEPHAN'S QUINTET", 'quintet.png'],
  horseshoe: ['galaxy:g57', 'COSMIC HORSESHOE', 'horseshoe.png'],
};
const name = process.argv[2];
const spec = cases[name];
if (!spec) throw new Error('Choose quintet or horseshoe');
const [id, label, file] = spec;
const inventory = JSON.parse(await readFile(join(artifacts, 'web/reach-encounters/provenance.json'), 'utf8'));
const asset = inventory.find(entry => entry.file === file);
assert.ok(asset);
const proc = spawn(join(artifacts, 'host/TheReachScreensaver.exe'),
  ['--reach-dev-queue', '0', 'v10-stage3:' + id + ',0', '2', '/s'],
  { windowsHide: true, cwd: join(artifacts, 'host'), stdio: ['ignore','pipe','pipe'], env: {
    ...process.env, REACH_WEB_DIST: join(artifacts, 'web'),
    WEBVIEW2_USER_DATA_FOLDER: profile,
    WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: '--remote-debugging-port=9241',
  } });
const errors = [];
proc.on('error', error => errors.push(error.message));
proc.stderr.on('data', chunk => errors.push(String(chunk)));
const sockets = [];

async function find(callback, description, seconds) {
  const end = Date.now() + seconds * 1000;
  do {
    if (proc.exitCode !== null) throw Error('Native host exited: ' + proc.exitCode + ' ' + errors.join(' '));
    const result = await callback();
    if (result) return result;
    await delay(220);
  } while (Date.now() < end);
  throw Error('Timed out: ' + description);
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
const diagnostic = '({view:window.__reachPanoramaStatus?.(),countdown:document.getElementById("reach-countdown")?.textContent,info:document.querySelector("#info")?.innerText??"",attributionVisible:Boolean(document.querySelector("#reach-encounter-credit"))||/CC BY 4\\.0|Martino Romaniello|Hubble Heritage Team/.test(document.querySelector("#info")?.innerText??""),journeyKeys:Object.keys(localStorage).filter(k=>k.startsWith("the-reach:journey:"))})';
async function sample(call) {
  const data = await call('Runtime.evaluate', { expression: diagnostic, returnByValue: true });
  return data.result.value;
}
try {
  const targets = await find(async () => {
    try {
      const pages = (await (await fetch(endpoint + '/json/list')).json())
        .filter(page => page.url.includes('reach.example') && page.url.includes('destination-queue'));
      return pages.length === 3 ? pages : null;
    } catch { return null; }
  }, 'three WebView2 windows', 19);
  const clients = await Promise.all(targets.map(target => connect(target.webSocketDebuggerUrl)));
  const states = await find(async () => {
    const rows = await Promise.all(clients.map(sample));
    return rows.every(row => row?.view?.sequence > 0) ? rows : null;
  }, 'panorama synchronization', 16);
  assert.equal(states.filter(row => row.view.primary).length, 1);
  const primary = clients[states.findIndex(row => row.view.primary)];
  {
    await find(async () => {
      const status = await sample(primary);
      return status?.countdown?.toUpperCase().includes('DEPART: ' + label);
    }, label + ' observation', 32);
    await delay(5000);
    const rows = await Promise.all(clients.map(sample));
    const details = rows.find(row => row.view.primary).info;
    if (name === 'horseshoe') {
      assert.match(details, /Foreground lens redshift\s+0\.444/);
      assert.match(details, /Background source redshift\s+2\.379/);
    } else assert.match(details, /NGC 7320/);
    const seq = rows.map(row => row.view.sequence);
    assert.ok(Math.max(...seq) - Math.min(...seq) < 25, seq.join(','));
    for (let i = 0; i < clients.length; i++) {
      const response = await clients[i]('Page.captureScreenshot', {format:'png',fromSurface:true,captureBeyondViewport:false});
      const namePart = rows[i].view.primary ? 'primary' : 'x' + rows[i].view.contract.viewportOffsetX;
      assert.deepEqual(rows[i].journeyKeys, []);
      assert.equal(rows[i].attributionVisible, false);
      // Virtual-host responses may omit Resource Timing sizes. Verify actual bytes.
      const assetExpression = '(async () => { const response = await fetch('
        + JSON.stringify('/' + asset.bundlePath)
        + '); const bytes = await response.arrayBuffer(); const hash = await crypto.subtle.digest("SHA-256",bytes);'
        + 'return {url:response.url, status:response.status, bytes:bytes.byteLength, sha256:Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,"0")).join("")}; })()';
      const confirmed = await clients[i]('Runtime.evaluate', { expression: assetExpression,
        returnByValue: true, awaitPromise: true });
      const local = confirmed.result.value;
      assert.equal(local.url, 'https://reach.example/' + asset.bundlePath);
      assert.equal(local.status, 200);
      assert.equal(local.bytes, asset.bytes);
      assert.equal(local.sha256, asset.derivativeSha256);
      rows[i].verifiedAsset = local;
      await writeFile(join(output, 'native-' + name + '-' + namePart + '.png'), Buffer.from(response.data, 'base64'));
    }
    const evidence = { name, rows };
    console.log(name, seq, rows.map(row => row.view.canvas));
    await writeFile(join(output,'native-' + name + '-status.json'),JSON.stringify(evidence,null,2)+'\n');
  }
} finally {
  for (const socket of sockets) socket.close();
  proc.kill();
}
