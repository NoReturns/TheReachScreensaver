import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const baseUrl = process.env.REACH_REVIEW_URL ?? 'http://127.0.0.1:5208';
const results = fileURLToPath(new URL('./', import.meta.url));
const artifacts = fileURLToPath(new URL('../../artifacts/v10-stage3/', import.meta.url));
await mkdir(artifacts, { recursive: true });
const profile = await mkdtemp(join(artifacts, 'edge-review-'));
const executable = process.env.REACH_REVIEW_EDGE
  ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = spawn(executable, ['--headless=new', '--no-first-run', '--no-default-browser-check',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
  '--disable-backgrounding-occluded-windows', '--disable-features=CalculateNativeWinOcclusion',
  '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'],
{ stdio: 'ignore', windowsHide: true });

async function poll(callback, label, timeout = 30000) {
  const end = Date.now() + timeout;
  do {
    const value = await callback();
    if (value) return value;
    await delay(175);
  } while (Date.now() < end);
  throw new Error('Timed out: ' + label);
}

let socket;
try {
  const address = await poll(async () => {
    try { return (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).trim().split(/\r?\n/); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
  }, 'Edge debugger');
  socket = new WebSocket('ws://127.0.0.1:' + address[0] + address[1]);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  const requests = new Map();
  const errors = [];
  let sequence = 0;
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails);
    const request = requests.get(message.id);
    if (!request) return;
    requests.delete(message.id);
    if (message.error) request.reject(new Error(message.error.message));
    else request.resolve(message.result);
  });
  function call(method, params = {}, sessionId) {
    const id = ++sequence;
    return new Promise((resolve, reject) => {
      requests.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params, sessionId }));
    });
  }
  async function evaluate(page, expression) {
    const result = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, page.sessionId);
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result.value;
  }
  // Physical layout reported by the Windows host for this review.
  const layout = [
    { x: 0, y: 0, width: 3840, height: 2160 },
    { x: 3840, y: 720, width: 2560, height: 1440 },
    { x: 6400, y: 1080, width: 1920, height: 1080 },
  ];
  const desktop = { x: 0, y: 0, width: 8320, height: 2160 };
  async function openView(index) {
    const { targetId } = await call('Target.createTarget', { url: 'about:blank', newWindow: true });
    const { sessionId } = await call('Target.attachToTarget', { targetId, flatten: true });
    const page = { sessionId, targetId };
    await call('Runtime.enable', {}, sessionId);
    await call('Page.enable', {}, sessionId);
    await call('Emulation.setFocusEmulationEnabled', { enabled: true }, sessionId);
    const monitor = index === null ? layout[1] : layout[index];
    const devicePixelRatio = index === 0 ? 1.5 : 1;
    page.viewport = [monitor.width, monitor.height];
    await call('Emulation.setDeviceMetricsOverride', { width: monitor.width / devicePixelRatio,
      height: monitor.height / devicePixelRatio, deviceScaleFactor: devicePixelRatio, mobile: false }, sessionId);
    if (index !== null) {
      const contract = { schema: 1, sessionId: '9e8137fc080a485aa370102e0cfca116',
        isPrimaryDisplay: index === 1, monitorBounds: monitor, virtualDesktopBounds: desktop,
        viewportOffsetX: monitor.x, viewportOffsetY: monitor.y, viewportWidth: monitor.width,
        viewportHeight: monitor.height, totalPanoramaWidth: desktop.width, totalPanoramaHeight: desktop.height,
        devicePixelRatio };
      await call('Page.addScriptToEvaluateOnNewDocument', {
        source: 'Object.defineProperty(window,"__reachPanorama",{value:' + JSON.stringify(contract) + '});',
      }, sessionId);
    }
    await call('Page.navigate', { url: baseUrl + '/?reach=1&lang=en&reachPreview=v10-stage3-route'
      + (index === null ? '' : '&panorama=1') }, sessionId);
    await poll(async () => {
      try { return await evaluate(page, 'Boolean(window.stageReview)'); }
      catch { return false; }
    }, 'Reach review initialization ' + index);
    return page;
  }


  const checkpoints = JSON.parse(await readFile(join(results, 'checkpoint-fixtures.json'), 'utf8'));
  const targets = [
    ['m106', 'galaxy:g36'], ['cartwheel', 'galaxy:g55', 'photo'],
    ['quintet', 'galaxy:g56', 'photo'], ['horseshoe', 'galaxy:g57', 'photo'],
    ['quintet-repeat', 'galaxy:g56', 'photo'], ['horseshoe-repeat', 'galaxy:g57', 'photo'],
  ];
  const report = [];
  const cases = process.argv.slice(2);
  const summaryPath = join(results, 'browser-measurements-' + (cases.join('-') || 'all') + '.json');
  async function screenshot(page, name) {
    const packet = await call('Page.captureScreenshot', { format: 'png',
      fromSurface: true, captureBeyondViewport: false }, page.sessionId);
    await writeFile(join(results, name + '.png'), Buffer.from(packet.data, 'base64'));
  }
  function sampleBoard() {
    const memory = spawn('nvidia-smi', ['--query-gpu=memory.used,utilization.gpu',
      '--format=csv,noheader,nounits'], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
    const chunks = [];
    memory.stdout.on('data', chunk => chunks.push(chunk));
    return new Promise(resolve => {
      memory.on('error', () => resolve(null));
      memory.on('close', code => resolve(code === 0 ? Buffer.concat(chunks).toString().trim() : null));
    });
  }
  for (const layoutName of (cases.length ? cases : ['single','panorama'])) {
    const pages = layoutName === 'single' ? [await openView(null)] : await Promise.all([0, 1, 2].map(openView));
    const primary = pages[pages.length === 1 ? 0 : 1];
    const clearSamples = () => Promise.all(pages.map(page => evaluate(page, 'window.stageReview.clearSamples()')));
    const readSamples = () => Promise.all(pages.map(page => evaluate(page, 'window.stageReview.sample()')));
    for (const [name, destination, kind] of targets) {
      const checkpoint = checkpoints.find(row => row.tag === 'outbound:' + destination + ':cruise').state;
      const repeat = name.endsWith('-repeat');
      const recordTransition = layoutName === 'single' && repeat && kind === 'photo';
      let approachFrame = false;
      let departureFrame = false;
      await clearSamples();
      await evaluate(primary, 'window.stageReview.approach(' + JSON.stringify(checkpoint) + ')');
      await poll(async () => {
        const current = await evaluate(primary, 'window.stageReview.sample()');
        if (recordTransition && !approachFrame && current.phase === 'cruise'
          && current.opacity >= 0.16 && current.opacity < 0.84) {
          await screenshot(primary, name + '-approach');
          approachFrame = true;
        }
        return current.destination === destination && current.phase === 'observe';
      }, name + ' arrival', 18000);
      const transition = await readSamples();
      await evaluate(primary, 'window.stageReview.hold()');
      await delay(650);
      await clearSamples();
      await delay(repeat ? 2300 : 3500);
      const settled = await readSamples();
      for (const [index, state] of settled.entries()) {
        assert.equal(state.destination, destination);
        assert.equal(state.contextLost, false);
        assert.deepEqual(state.viewport, pages[index].viewport);
        assert.equal(state.storageKeys.some(key => key.startsWith('the-reach:journey:')), false);
        if (kind === 'photo') {
          assert.equal(state.resident, true, name);
          assert.ok(state.opacity > 0.95, name + ': opacity ' + state.opacity);
        } else assert.equal(state.resident, false);
        if (kind) assert.equal(state.attributionVisible, false);
        if (!repeat) await screenshot(pages[index], layoutName + '-' + name + '-' + index);
      }
      const details = settled[settled.length === 1 ? 0 : 1].info;
      if (destination === 'galaxy:g57') {
        assert.match(details, /Foreground lens redshift\s+0\.444/);
        assert.match(details, /Background source redshift\s+2\.379/);
      } else if (destination === 'galaxy:g56') assert.match(details, /NGC 7320/);
      if (settled.length > 1) {
        for (const follower of [settled[0], settled[2]]) {
          assert.deepEqual(follower.position, settled[1].position);
          assert.deepEqual(follower.orientation, settled[1].orientation);
          assert.ok(Math.abs(follower.view.sequence - settled[1].view.sequence) <= 4);
        }
      }
      const boardSample = await sampleBoard();
      let departure = null;
      if (kind) {
        await clearSamples();
        await evaluate(primary, 'window.stageReview.depart()');
        await poll(async () => {
          const state = await evaluate(primary, 'window.stageReview.sample()');
          if (recordTransition && !departureFrame && state.phase === 'departure'
            && state.opacity >= 0.16 && state.opacity < 0.84) {
            await screenshot(primary, name + '-departure');
            departureFrame = true;
          }
          // Stop after the outgoing texture is released, before the next
          // photograph can preload and warm a later first-entry measurement.
          return state.phase === 'departure' && state.destination === destination
            && !state.resident && state.opacity === 0;
        }, name + ' departure', 12000);
        await evaluate(primary, 'window.stageReview.pause()');
        await delay(250);
        departure = await readSamples();
        for (const [index, state] of departure.entries()) {
          assert.equal(state.resident, false, 'Texture retained after ' + name);
          assert.equal(state.opacity, 0);
          assert.equal(state.gpuObjects.textures, settled[index].gpuObjects.textures - 1);
        }
      }
      report.push({ layout: layoutName, name, destination, transition, settled, departure,
        boardSample, approachFrame, departureFrame });
      console.log(layoutName, name, settled.map(state => state.samples.length), boardSample, settled[0].adapter);
      await writeFile(summaryPath, JSON.stringify({ errors, cases: report }) + '\n');
    }
    await evaluate(primary, 'window.stageReview.accept = () => false');
    for (const page of pages) await call('Target.closeTarget', { targetId: page.targetId });
  }
  assert.deepEqual(errors, []);
} finally {
  socket?.close();
  browser.kill();
}
