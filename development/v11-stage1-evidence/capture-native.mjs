import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { stage3Targets } from '../v11-stage3-evidence/targets.mjs';

const stage2Build = process.env.REACH_STAGE2_BUILD === '1';
const stage3Build = process.env.REACH_STAGE3_BUILD === '1';
const build = stage3Build ? 'v11-stage3' : stage2Build ? 'v11-stage2' : 'v11-stage1';
const output = process.env.REACH_REVIEW_OUTPUT
  ? fileURLToPath(new URL(process.env.REACH_REVIEW_OUTPUT))
  : resolve('development', build + '-evidence');
const artifacts = resolve('artifacts', build);
await mkdir(artifacts, { recursive: true });
const profile = await mkdtemp(join(artifacts, 'webview-review-'));
const port = stage3Build ? 9245 : stage2Build ? 9244 : 9243;
const endpoint = 'http://127.0.0.1:' + port;
const cases = {
  m82: ['galaxy:g20', 'M82 Galactic Wind'],
  sn1987a: ['l-sn1987a', 'SN 1987A Shock Illumination'],
  markarian: ['l-markarian-chain', "Markarian's Chain"],
  v838: ['l-v838-echo', 'V838 Monocerotis Light Echo'],
  'sgr-stream': ['l-sgr-stream', 'Sagittarius Dwarf and Tidal Stream'],
  ngc4650a: ['l-ngc4650a', 'NGC 4650A'],
};
const name = process.argv[2];
const spec = stage3Build ? stage3Targets.find(row => row[0] === name)?.slice(1) : cases[name];
if (!spec) throw new Error('Unknown native review target: ' + name);
const [id, label] = spec;
const stage = stage3Build ? build : ['sgr-stream', 'ngc4650a'].includes(name) ? 'v11-stage2' : 'v11-stage1';
const proc = spawn(join(artifacts, 'host/TheReachScreensaver.exe'),
  ['--reach-dev-queue', '0', stage + ':' + id + ',0', '2', '/s'],
  { windowsHide: true, cwd: join(artifacts, 'host'), stdio: ['ignore','pipe','pipe'], env: {
    ...process.env, REACH_WEB_DIST: join(artifacts, 'web-final'),
    WEBVIEW2_USER_DATA_FOLDER: profile,
    WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: '--remote-debugging-port=' + port,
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
  socket.addEventListener('close', () => {
    for (const pending of requests.values()) {
      clearTimeout(pending.timer);
      pending.reject(new Error('Native WebView2 closed before the capture completed.'));
    }
    requests.clear();
  });
  socket.addEventListener('message', ({ data }) => {
    const m = JSON.parse(data);
    const p = requests.get(m.id);
    if (!p) return;
    requests.delete(m.id);
    clearTimeout(p.timer);
    if (m.error) p.reject(Error(m.error.message));
    else p.resolve(m.result);
  });
  return (method, params) => new Promise((resolve, reject) => {
    const requestId = ++id;
    const timer = setTimeout(() => {
      requests.delete(requestId);
      reject(new Error('Timed out awaiting ' + method));
    }, 6000);
    requests.set(requestId, { resolve, reject, timer });
    socket.send(JSON.stringify({ id: requestId, method, params }));
  });
}

const diagnostic = '({view:window.__reachPanoramaStatus?.(),status:document.body.innerText.slice(-1200),info:document.querySelector("#info")?.innerText??"",journeyKeys:Object.keys(localStorage).filter(k=>k.startsWith("the-reach:journey:"))})';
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
  }, 'three WebView2 windows', 25);
  const clients = await Promise.all(targets.map(target => connect(target.webSocketDebuggerUrl)));
  const states = await find(async () => {
    const rows = await Promise.all(clients.map(sample));
    return rows.every(row => row?.view?.sequence > 0) ? rows : null;
  }, 'panorama synchronization', 25);
  assert.equal(states.filter(row => row.view.primary).length, 1);
  const primary = clients[states.findIndex(row => row.view.primary)];
  await find(async () => (await sample(primary))?.info?.toLowerCase()
    .includes((name === 'v838' ? 'V838 Monocerotis' : label).toLowerCase()), label + ' observation', 40);
  await delay(5500);
  const start = await Promise.all(clients.map(sample));
  const startMs = performance.now();
  await delay(2500);
  const rows = await Promise.all(clients.map(sample));
  const intervalMs = performance.now() - startMs;
  const seq = rows.map(row => row.view.sequence);
  assert.ok(Math.max(...seq) - Math.min(...seq) < 10, seq.join(','));
  async function capture(suffix) {
    await Promise.all(clients.map(async (client, index) => {
      const row = rows[index];
      assert.deepEqual(row.journeyKeys, []);
      const response = await client('Page.captureScreenshot', { format: 'jpeg', quality: 90,
        fromSurface: true, captureBeyondViewport: false });
      const display = row.view.primary ? 'primary' : 'x' + row.view.contract.viewportOffsetX;
      await writeFile(join(output, 'native-' + name + suffix + '-' + display + '.jpg'), Buffer.from(response.data, 'base64'));
    }));
  }
  await capture('');
  if (stage === 'v11-stage2' || name === 'fornax' || name === 'tadpole' || name === 'm33x7') {
    await delay(name === 'm33x7' ? 3_650 : 10_500);
    const late = await sample(primary);
    assert.ok(late.status.includes('| observe'), 'Late capture must be in observation');
    await capture(name === 'm33x7' ? '-eclipse' : '-late');
  }
  console.log(name, seq, rows.map(row => row.view.canvas));
  const sequenceHz = rows.map((row, index) => (row.view.sequence - start[index].view.sequence) * 1000 / intervalMs);
  await writeFile(join(output,'native-' + name + '-status.json'),JSON.stringify({name,intervalMs,sequenceHz,rows},null,2)+'\n');
} finally {
  for (const socket of sockets) socket.close();
  proc.kill();
}
