import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const baseUrl = process.env.REACH_REVIEW_URL ?? 'http://127.0.0.1:5210';
const results = fileURLToPath(new URL('./', import.meta.url));
const artifacts = fileURLToPath(new URL('../../artifacts/v10-integration/', import.meta.url));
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
  async function openView(index, small = false) {
    const { targetId } = await call('Target.createTarget', { url: 'about:blank', newWindow: true });
    const { sessionId } = await call('Target.attachToTarget', { targetId, flatten: true });
    const page = { sessionId, targetId };
    await call('Runtime.enable', {}, sessionId);
    await call('Page.enable', {}, sessionId);
    await call('Emulation.setFocusEmulationEnabled', { enabled: true }, sessionId);
    const monitor = small ? { width: 320, height: 240 } : index === null ? layout[1] : layout[index];
    const devicePixelRatio = index === 1 ? 1.25 : index === 0 ? 1.5 : 1;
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
    await call('Page.navigate', { url: baseUrl + '/?reach=1&lang=en'
      + (index === null ? '' : '&panorama=1') }, sessionId);
    await poll(async () => {
      try { return await evaluate(page, 'Boolean(window.boundsFixture || window.__reachPanoramaStatus)'); }
      catch { return false; }
    }, 'Reach review initialization ' + index).catch(async error => {
      console.log(index, errors.slice(-5), await evaluate(page, 'document.querySelector("#loader")?.innerText').catch(() => null));
      throw error;
    });
    return page;
  }


  const { observations } = JSON.parse(await readFile(join(artifacts, 'checkpoints.json'), 'utf8'));
  const report = await readFile(join(results, 'panel-bounds.json'), 'utf8').then(JSON.parse, () => ({}));
  const measurements = '(' + (() => {
    const card = document.querySelector('#info');
    const rect = card.getBoundingClientRect();
    return { hidden: card.hidden, side: card.dataset.side, vertical: card.dataset.vertical,
      name: card.querySelector('h2')?.textContent,
      margins: [rect.left, innerWidth - rect.right, rect.top, innerHeight - rect.bottom],
      viewport: [innerWidth, innerHeight], dpr: devicePixelRatio,
      cardSize: [rect.width, rect.height],
      scale: Number(getComputedStyle(card).getPropertyValue('--reach-card-scale') || 1),
      horizontalOverflow: card.scrollWidth - card.clientWidth };
  }).toString() + ')()';
  for (const name of (process.argv.length > 2 ? process.argv.slice(2) : ['single', 'mixed-dpi', 'small'])) {
    const pages = name === 'mixed-dpi' ? await Promise.all([0, 1, 2].map(index => openView(index))) : [await openView(null, name === 'small')];
    const primary = pages[pages.length === 1 ? 0 : 1];
    const rows = [];
    for (const [index, { state, tag }] of observations.entries()) {
      const result = await evaluate(primary, '(async()=>{window.boundsFixture.restore(' + JSON.stringify(state)
        + ');await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return ' + measurements + '})()');
      if (state.phase.kind === 'flyby') assert.equal(result.hidden, true, tag);
      else {
        assert.equal(result.hidden, false, tag);
        assert.ok(result.margins.every(margin => margin >= 31.9), tag + ' ' + JSON.stringify(result));
        assert.ok(result.horizontalOverflow <= 1, tag + ' ' + JSON.stringify(result));
        if (state.destinationId === 'l-lich' && name !== 'small')
          assert.ok(result.cardSize[0] >= 250 && result.scale >= 0.8, tag + ' ' + JSON.stringify(result));
      }
      const followers = pages.filter(page => page !== primary);
      assert.ok((await Promise.all(followers.map(page => evaluate(page, measurements)))).every(row => row.hidden), tag);
      rows.push({ tag, ...result });
      if (index % 45 === 0) console.log(name, index, tag);
      if (state.destinationId === 'l-lich' && state.direction === 'outbound' && name === 'single') {
        const packet = await call('Page.captureScreenshot', { format: 'png', fromSurface: true }, primary.sessionId);
        await writeFile(join(results, 'lich-single-after.png'), Buffer.from(packet.data, 'base64'));
      }
    }
    report[name] = rows;
    for (const page of pages) await call('Target.closeTarget', { targetId: page.targetId });
    await writeFile(join(results, 'panel-bounds.json'), JSON.stringify(report, null, 2) + '\n');
  }
  assert.deepEqual(errors, []);
} finally {
  socket?.close();
  browser.kill();
}
