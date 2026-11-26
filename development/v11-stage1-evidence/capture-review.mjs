import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { stage3Targets } from '../v11-stage3-evidence/targets.mjs';

const baseUrl = process.env.REACH_REVIEW_URL ?? 'http://127.0.0.1:5211';
const stage2 = process.argv.includes('--stage2');
const stage3 = process.argv.includes('--stage3');
const production = process.argv.includes('--production');
const stage = production ? 'v11-integration' : stage3 ? 'v11-stage3' : stage2 ? 'v11-stage2' : 'v11-stage1';
const results = fileURLToPath(new URL(process.env.REACH_REVIEW_OUTPUT ?? '../' + stage + '-evidence/', import.meta.url));
const artifacts = fileURLToPath(new URL('../../artifacts/' + stage + '/', import.meta.url));
await mkdir(artifacts, { recursive: true });
const profile = await mkdtemp(join(artifacts, 'edge-review-'));
const server = process.env.REACH_REVIEW_URL ? null : (await import('./review-server.mjs')).server;
const executable = process.env.REACH_REVIEW_EDGE
  ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = spawn(executable, ['--headless=new', '--no-first-run', '--no-default-browser-check',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
  '--disable-backgrounding-occluded-windows', '--disable-features=CalculateNativeWinOcclusion',
  '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'],
{ stdio: 'ignore', windowsHide: true });

async function poll(callback, label, timeout = 50000) {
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
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      const error = message.params.args.map(arg => arg.value ?? arg.description).join(' ');
      if (error.includes('Shader Error')) errors.push(error);
    }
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
    await call('Network.enable', {}, sessionId);
    await call('Network.setBlockedURLs', { urls: ['https://*'] }, sessionId);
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
    await call('Page.navigate', { url: baseUrl + '/?reach=1&lang=en' + (production ? '' : '&reachPreview=' + stage)
      + (index === null ? '' : '&panorama=1') }, sessionId);
    await poll(async () => {
      try { return await evaluate(page, 'Boolean(window.stageReview)'); }
      catch { return false; }
    }, 'Reach review initialization ' + index);
    return page;
  }



  const evidence = JSON.parse(await readFile(join(production ? artifacts : results, 'checkpoints.json'), 'utf8'));
  const priorTargets = [
    ['m82', 'galaxy:g20'], ['sn1987a', 'l-sn1987a'],
    ['markarian', 'l-markarian-chain'], ['v838', 'l-v838-echo'],
  ];
  const secondTargets = [['sgr-stream', 'l-sgr-stream'], ['ngc4650a', 'l-ngc4650a']];
  const targets = production ? [...priorTargets, ...secondTargets, ...stage3Targets]
    : stage3 ? stage3Targets : stage2 ? secondTargets : priorTargets;
  async function screenshot(page, name) {
    const packet = await call('Page.captureScreenshot', { format: 'jpeg', quality: 90,
      fromSurface: true, captureBeyondViewport: false }, page.sessionId);
    await writeFile(join(results, name + '.jpg'), Buffer.from(packet.data, 'base64'));
  }
  const read = page => evaluate(page, 'window.stageReview.read()');
  const percentile = (values, fraction) => {
    const sorted = values.slice().sort((a, b) => a - b);
    return sorted[Math.min(sorted.length - 1, Math.ceil(fraction * sorted.length) - 1)];
  };
  function summarize(state) {
    const samples = state.samples;
    assert.ok(samples.length >= 10, 'Need enough frames for a usable sample');
    const intervals = samples.slice(1).map(([now], i) => now - samples[i][0]);
    const returns = samples.map(([, ms]) => ms);
    return {
      adapter: state.adapter, viewport: state.viewport, frames: samples.length,
      fps: (samples.length - 1) * 1000 / (samples.at(-1)[0] - samples[0][0]),
      intervalP95Ms: percentile(intervals, 0.95), intervalMaxMs: Math.max(...intervals),
      renderReturnP95Ms: percentile(returns, 0.95), renderReturnMaxMs: Math.max(...returns),
      points: state.points, geometries: state.memory.geometries, textures: state.memory.textures,
      externalResources: state.externalResources,
    };
  }
  const selected = process.argv.slice(2).filter(arg => !arg.startsWith('--'));
  const only = process.env.REACH_REVIEW_CASE?.split(',');
  const layouts = selected.length ? selected : ['single', 'panorama'];
  const summary = [];
  for (const layoutName of layouts) {
    const pages = layoutName === 'panorama' ? await Promise.all([0, 1, 2].map(openView)) : [await openView(null)];
    const primary = pages[pages.length === 1 ? 0 : 1];
    const readAll = () => Promise.all(pages.map(read));
    const callPrimary = expression => evaluate(primary, 'window.stageReview.' + expression);
    const clear = () => Promise.all(pages.map(page => evaluate(page, 'window.stageReview.clear()')));
    const seek = (checkpoint, baseline = false, play = false) =>
      callPrimary('seek(' + JSON.stringify(checkpoint) + ',' + baseline + ',' + play + ')');
    async function sample(delayMs = 2500) {
      await clear();
      await delay(delayMs);
      return (await readAll()).map(summarize);
    }
    async function assertView(id, requirePoints) {
      const views = await readAll();
      assert.deepEqual(errors, []);
      const leader = views[pages.length === 1 ? 0 : 1];
      for (const [index, state] of views.entries()) {
        assert.equal(state.target, id);
        assert.equal(state.lost, false);
        assert.deepEqual(state.viewport, pages[index].viewport);
        assert.deepEqual(state.journeyKeys, production ? ['the-reach:journey:v11'] : []);
        if (requirePoints) assert.ok(state.points > 0 && state.points <= (stage3 || production ? 25_000 : 23_000),
          id + ': ' + state.points + ' points');
        assert.deepEqual(state.externalResources, []);
        if (pages.length === 3) {
          assert.deepEqual(state.position, leader.position);
          assert.deepEqual(state.orientation, leader.orientation);
          assert.equal(state.progress, leader.progress);
          assert.ok(Math.abs(state.sequence - leader.sequence) <= 3);
        }
      }
      return views;
    }
    for (const [name, id, , bodyId] of targets) {
      if (only && !only.includes(name)) continue;
      const targetId = bodyId ?? id;
      if (production) {
        const points = [];
        const samples = (direction, phase, fraction) =>
          evidence.observations[[direction, id, phase, fraction].join('|')];
        const readLayers = () => Promise.all(pages.map(page => evaluate(page, 'window.stageReview.watchLayer()')));
        const ring = {};
        for (const direction of ['outbound', 'inbound']) {
          await seek(samples(direction, 'observe', 0.48));
          await delay(430);
          const atObservation = await assertView(targetId, true);
          points.push(atObservation[0].points);
          const original = await readLayers();
          assert.ok(original.every(hash => hash === original[0]), id);
          if (id === 'l-hoag') {
            ring[direction] = {};
            for (const fraction of [0.12, 0.48, 0.70, 0.78, 0.83, 0.90, 0.96]) {
              await seek(samples(direction, 'observe', fraction));
              await delay(300);
              ring[direction][fraction] = await callPrimary('hoagRingBounds()');
              if ([0.12, 0.48, 0.83, 0.96].includes(fraction))
                await screenshot(primary, `hoag-${layoutName}-${direction}-${fraction}`);
            }
            for (const fraction of [0.83, 0.90, 0.96]) assert.equal(ring[direction][fraction].fraction, 1,
              `Complete Hoag ring at ${fraction} ${direction}: ${JSON.stringify(ring[direction][fraction])}`);
          }
          await seek(samples(direction, 'departure', 0.84));
          await delay(350);
          const departed = await assertView(targetId, false);
          assert.ok(departed.every(state => state.points === 0), id);
          const released = await Promise.all(pages.map(page => evaluate(page, 'window.stageReview.layerReleased()')));
          assert.ok(released.every(state => state.geometry && state.material && state.detached), id);
          await seek(samples(direction, 'observe', 0.48));
          await delay(330);
          await assertView(targetId, true);
          assert.deepEqual(await readLayers(), original, id + ' reconstruction');
          summary.push({ layoutName, name, id, direction, points: points.at(-1), hashes: original, released });
        }
        if (Object.keys(ring).length) summary.at(-1).ring = ring;
        await writeFile(join(results, 'production-lifecycle-' + layouts.join('-') + '.json'),
          JSON.stringify({ cases: summary }, null, 2) + '\n');
        console.log(layoutName, name, 'both directions', points[0], 'points');
        continue;
      }
      const checkpoint = (direction, phase, fraction) => evidence.captures[[direction,id,phase,fraction].join('|')];
      const points = [];
      for (const fraction of [0.12, 0.48, 0.83]) {
        await seek(checkpoint('outbound', 'observe', fraction));
        await delay(420);
        const renders = await assertView(targetId, true);
        points.push(renders[0].points);
        if (layoutName === 'single' || fraction === 0.48)
          await Promise.all(pages.map((page, i) => screenshot(page, layoutName + '-' + name + '-' + fraction + '-' + i)));
      }
      await seek(checkpoint('inbound', 'observe', 0.48));
      await delay(420);
      await assertView(targetId, true);
      if (layoutName === 'single') await screenshot(primary, name + '-return');
      await seek(checkpoint('outbound', 'observe', 0.48), false, true);
      const observation = await sample(3000);
      await callPrimary('pause()');

      // The late outbound cruise begins cold after clearing the outgoing layer.
      await seek(checkpoint('outbound', 'departure', 0.84));
      await delay(520);
      const departed = await assertView(targetId, false);
      for (const state of departed) assert.equal(state.points, 0, 'Scoped layer retained after ' + name);
      await seek(checkpoint('outbound', 'cruise', 0.84), false, true);
      await delay(2400);
      await callPrimary('pause()');
      const cold = (await readAll()).map(summarize);
      // A moving encounter can still have an in-flight panorama frame when the leader pauses.
      await delay(240);
      const rebuilt = await assertView(targetId, true);
      assert.ok(rebuilt.every(state => state.points === points[0]));

      let baseline = null;
      if (evidence.comparisons[id]) {
        const followers = pages.filter(page => page !== primary);
        await Promise.all(followers.map(page => evaluate(page, 'window.stageReview.setBaseline(true)')));
        await seek(evidence.comparisons[id], true);
        await delay(650);
        if (layoutName === 'single') await screenshot(primary, 'v10-' + name);
        baseline = await sample(2300);
        await Promise.all(followers.map(page => evaluate(page, 'window.stageReview.setBaseline(false)')));
      }
      summary.push({ layoutName, name, id, points, observation, cold, baseline,
        departedPoints: departed.map(state => state.points), departedMemory: departed.map(state => state.memory) });
      console.log(layoutName, name, observation.map(value => value.fps.toFixed(2)), points[0]);
      await writeFile(join(results, 'browser-' + layouts.join('-') + '.json'), JSON.stringify({ cases: summary }, null, 2) + '\n');
    }
    for (const page of pages) await call('Target.closeTarget', { targetId: page.targetId });
  }
  assert.deepEqual(errors, []);
} finally {
  socket?.close();
  browser.kill();
  await server?.close();
}
