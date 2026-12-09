// Native /w only. Every host copy and WebView2 profile is local to the audit.
import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { cp, mkdir, readFile, symlink, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { promisify } from 'node:util';
import { connect, evaluate, poll, screenshot } from '../../artifacts/v17-integration/tools/cdp.mjs';

const root = resolve(import.meta.dirname, '../..');
const out = resolve(root, 'artifacts/v17-audit02-integration');
const sourceHost = resolve(root, 'artifacts/v17-remediation-stage4g/native');
const exec = promisify(execFile);
const port = 9568;
const origin = 'https://reach-astronomy.example';
const read = async path => JSON.parse(await readFile(path, 'utf8'));
const idGroups = {
  earth: ['earth', 'iss', 'moon', 'hubble', 'jwst'],
  inner: ['sun', 'parker', 'mercury', 'venus', 'mars', 'phobos', 'deimos'],
  moons: ['jupiter', 'juno', 'io', 'saturn', 'enceladus', 'titan', 'haumea', 'pluto', 'charon'],
  alpha: ['star:c64548', 'alpha-centauri-ab'],
  coincident: ['l-m1', 'l-crabpsr', 'l-v17-radioarc', 'sgra', 'galaxy:g0', 'galaxy:g1', 'm31star',
    'galaxy:g17', 'cenastar', 'galaxy:g25', 'm87star'],
  magellanic: ['l-v16-magellanic-stream', 'galaxy:g4', 'galaxy:g3', 'lmcx1', 'l-ngc1850', 'lmcx3'],
  triangulum: ['galaxy:g2', 'l-ngc604', 'm33x7'],
  authored: ['galaxy:g24', 'galaxy:g48', 'l-v14-bootes', 'l-v14-sloan', 'l-hoag'],
  deep: ['l-v16-zigzag', 'l-v16-dragon-arc', 'l-v14-j0313', 'l-v15-at2022cmc', 'l-v14-herculesa'],
};
const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^(REACH_|VITE_REACH_|WEBVIEW2_)/i.test(key)));
const memory = async (phase, pid = 0) => {
  const { stdout } = await exec('pwsh.exe', ['-NoProfile', '-File',
    resolve(import.meta.dirname, 'sample-desktop.ps1'), '-ReachRoot', String(pid)],
  { windowsHide: true, maxBuffer: 8 * 1024 * 1024, timeout: 25000 });
  return { phase, ...JSON.parse(stdout) };
};
const timestamp = Date.now();
const dir = resolve(out, 'windowed-' + timestamp);
const smoke = process.argv.includes('--smoke');
await mkdir(dir, { recursive: true });
console.log('Windowed evidence:', dir);

for (const variant of smoke ? ['dh', '4g'] : ['4g', 'dh']) {
  const folder = resolve(dir, variant);
  const host = resolve(folder, 'host');
  const profile = resolve(folder, 'profile');
  const frames = resolve(folder, 'frames');
  await mkdir(frames, { recursive: true });
  await cp(sourceHost, host, { recursive: true, filter: path => path !== resolve(sourceHost, 'dist') });
  await symlink(resolve(out, 'visual-' + variant), resolve(host, 'dist'), 'junction');
  const samples = smoke ? null : await read(resolve(out, 'checkpoints-' + variant + '.json'));
  const replay = smoke ? { routeId: variant === 'dh' ? 'development:v17-audit02-dh' : 'development:v17-astronomical-pilot' }
    : await read(resolve(out, 'replay-' + variant + '.json'));
  const result = { variant, key: replay.key, samples: [], stills: [], sequences: [], compatibility: {} };
  const persist = () => writeFile(resolve(folder, 'windowed-result.json'), JSON.stringify(result, null, 2) + '\n');
  result.samples.push(await memory('background drift reference'));
  await delay(3000);
  result.samples.push(await memory('pre-launch'));
  assert.ok(!result.samples.at(-1).processes.some(row => /thereachscreensaver/i.test(row.name)),
    'An existing Reach session is active');
  await persist();
  const started = performance.now();
  let failure;
  const child = spawn(resolve(host, 'TheReachScreensaver.exe'), ['--reach-dev-astronomy', '/w'], {
    cwd: host, windowsHide: true, stdio: 'ignore',
    env: { ...env, REACH_STAGED_JUMP_ROOT: profile, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS:
      '--remote-debugging-port=' + port + ' --remote-debugging-address=127.0.0.1 --disable-background-networking' },
  });
  child.on('error', error => { failure = error; });
  let cdp;
  let currentPhase = 'startup';
  let samplerEnded = false;
  const transient = (async () => {
    while (!samplerEnded) {
      try { result.samples.push(await memory(currentPhase, child.pid)); }
      catch (error) { (result.sampleErrors ??= []).push(error.message); }
      await delay(3500);
    }
  })();
  try {
    const tab = await poll(async () => {
      if (failure || child.exitCode !== null) throw failure ?? Error('Isolated host exited ' + child.exitCode);
      const pages = await fetch('http://127.0.0.1:' + port + '/json/list').then(response => response.json()).catch(() => []);
      return pages.find(page => page.url.startsWith(origin + '/'));
    }, 'isolated WebView2 tab');
    cdp = await connect(tab.webSocketDebuggerUrl);
    for (const domain of ['Runtime', 'Page', 'Performance']) await cdp.call(domain + '.enable');
    await poll(() => evaluate(cdp, 'Boolean(window.stage4bEvidence)').catch(() => false), 'isolated evidence hook', 45000);
    result.startupMs = performance.now() - started;
    result.kernelResponseBytes = await evaluate(cdp, 'stage4bEvidence.kernelBytes()');
    assert.ok(result.kernelResponseBytes.length <= 1
      && result.kernelResponseBytes.every(bytes => bytes === 0 || bytes === 83733696));
    const seek = (state, playing = false, accelerated = false) => evaluate(cdp,
      `stage4bEvidence.seek(${JSON.stringify(state)},${playing},${accelerated})`);
    const inspect = (draws = false) => evaluate(cdp, `stage4bEvidence.read(${draws})`);
    const snap = async name => {
      const path = name.replaceAll(/[^a-z0-9_-]/gi, '-') + '.jpg';
      await screenshot(cdp, resolve(frames, path));
      return path;
    };
    const find = (id, direction, phase) => Object.entries(samples).filter(([tag, value]) =>
      tag.startsWith(`${direction}|${id}|`) && value.phase.kind === phase)
      .sort(([a], [b]) => Math.abs(+a.split('|')[3] - .48) - Math.abs(+b.split('|')[3] - .48))[0]?.[1];

    currentPhase = 'steady';
    await delay(3500);
    const initial = await inspect();
    assert.equal(initial.state.itinerary.id, replay.routeId);
    assert.equal(await evaluate(cdp, 'stage4bEvidence.storePresent()'), true);
    console.log(variant, 'startup', result.startupMs, 'ms', initial.state.itinerary);
    if (smoke) {
      await snap('fresh-earth');
      result.samples.push(await memory('shutdown boundary with host alive', child.pid));
      continue;
    }
    const history = { 'the-reach:journey:v17': 'historical V17 fixture',
      'the-reach:journey:development:v17-astronomical-pilot:v8:reach-comoving-chord-v1': 'historical 4F fixture' };
    if (variant === 'dh') history['the-reach:journey:development:v17-astronomical-pilot:v9:reach-comoving-chord-v1'] = 'historical 4G fixture';
    const before = find('l-hoag', 'outbound', 'departure');
    assert.ok(before);
    const launch = structuredClone(before);
    launch.phase.elapsed = 0;
    await seek(launch, true);
    await evaluate(cdp, `Object.entries(${JSON.stringify(history)}).forEach(([key,value]) => localStorage.setItem(key,value));
      stage4bEvidence.enableWrites(); stage4bEvidence.checkpointNow()`);
    const saved = await evaluate(cdp, `JSON.parse(localStorage.getItem(${JSON.stringify(replay.key)}))`);
    assert.deepEqual(saved.odometer, launch.odometer);
    for (const [key, value] of Object.entries(history))
      assert.equal(await evaluate(cdp, `localStorage.getItem(${JSON.stringify(key)})`), value);
    result.compatibility.primaryStoreAndHistory = 'passed';
    currentPhase = 'ordinary Hercules A approach';
    const cruise = await poll(async () => {
      const view = await inspect();
      return view.state.phase.kind === 'cruise' && view.state.destinationId === 'l-v14-herculesa' && view;
    }, 'ordinary Hercules A departure', 45000);
    assert.equal(cruise.state.phase.duration, 240);
    const sequence = { name: 'Hoag to Hercules A ordinary cruise', frames: [], durationSeconds: 240 };
    for (const fraction of [.06, .5, .9]) {
      const view = await poll(async () => {
        const view = await inspect();
        return view.state.phase.kind === 'cruise' && view.state.phase.elapsed >= 240 * fraction && view;
      }, `Hercules A cruise fraction ${fraction}`, 150000);
      assert.equal(view.contextLost, false);
      if (fraction === .9) currentPhase = 'encounter preparation and late cruise';
      sequence.frames.push(await snap('hercules-cruise-' + fraction));
    }
    const arrival = await poll(async () => {
      const view = await inspect();
      return view.state.phase.kind === 'observe' && view.state.destinationId === 'l-v14-herculesa' && view;
    }, 'ordinary Hercules A arrival', 90000);
    currentPhase = 'arrival';
    sequence.frames.push(await snap('hercules-arrival'));
    const measured = await inspect(true);
    const submitted = measured.draws.filter(draw => draw.stage === 'cruise').map(draw => draw.at);
    const gaps = submitted.slice(1).map((time, i) => time - submitted[i]).sort((a, b) => a - b);
    assert.ok(gaps.length > 100 && !arrival.contextLost);
    sequence.performance = { frames: submitted.length, p99GapMs: gaps[Math.floor(.99 * gaps.length)],
      maxGapMs: gaps.at(-1), preparation: measured.preparation, firstPointUse: measured.firstPointUse };
    result.sequences.push(sequence);
    await persist();

    currentPhase = 'accelerated transition review';
    const reverse = await poll(async () => {
      const view = await inspect();
      return view.state.phase.kind === 'cruise' && view.state.direction === 'inbound'
        && view.state.destinationId === 'l-hoag' && view;
    }, 'Hercules A reversal', 100000);
    assert.equal(reverse.state.odometer.leg.fromId, 'l-v14-herculesa');
    sequence.frames.push(await snap('hercules-reversal-into-hoag'));

    for (const [id, direction] of [['moon', 'outbound'], ['io', 'inbound'], ['sgra', 'outbound'],
      ['l-v16-magellanic-stream', 'outbound'], ['l-v14-sloan', 'outbound'], ['l-hoag', 'outbound']]) {
      const leg = replay.legs.find(row => row.toId === id
        && find(row.fromId, direction, 'departure')?.phase.nextId === id);
      assert.ok(leg, id);
      const state = find(leg.fromId, direction, 'departure');
      const name = `${direction} ${leg.fromId} to ${id}`;
      const frames = [];
      await seek(state, true, true);
      await poll(async () => {
        const { state: live } = await inspect();
        return live.phase.kind === 'cruise' && live.destinationId === id && live.phase.elapsed >= 2;
      }, name + ' accelerated cruise');
      frames.push(await snap(id + '-contiguous-cruise'));
      await poll(async () => {
        const { state: live } = await inspect();
        return ['observe', 'flyby', 'binary'].includes(live.phase.kind) && live.destinationId === id;
      }, name + ' accelerated arrival');
      frames.push(await snap(id + '-contiguous-arrival'));
      result.sequences.push({ name, frames, durationSeconds: 8 });
    }

    for (const [group, ids] of Object.entries(idGroups)) {
      for (const id of ids) {
        for (const direction of ['outbound', 'inbound']) {
          const state = find(id, direction, 'observe') ?? find(id, direction, 'flyby') ?? find(id, direction, 'binary');
          if (!state) continue;
          await seek(state);
          const view = await poll(async () => {
            const view = await inspect();
            return view.frames >= 8 && view;
          }, `${group}/${id}/${direction}`, 27000);
          assert.equal(view.state.destinationId, id);
          assert.equal(view.state.direction, state.direction);
          assert.equal(view.contextLost, false);
          assert.ok(view.state.camera.position.every(Number.isFinite));
          assert.ok(view.state.camera.orientation.every(Number.isFinite));
          result.stills.push({ group, id, direction, phase: state.phase.kind, elapsed: state.phase.elapsed,
            path: await snap(`${group}-${id}-${direction}`), cardHeight: view.cardHeight });
        }
      }
      await persist();
      console.log(variant, group, result.stills.length);
    }
    const active = Object.values(samples).find(state => state.phase.kind === 'cruise'
      && state.odometer.leg.fromId === 'earth' && state.odometer.leg.toId === 'iss');
    assert.ok(active);
    await seek(active);
    await evaluate(cdp, 'stage4bEvidence.enableWrites(); stage4bEvidence.checkpointNow()');
    const clock = await cdp.call('Page.addScriptToEvaluateOnNewDocument',
      { source: `Date.now = () => Date.parse('2050-01-02T12:00:00Z');` });
    await cdp.call('Page.reload');
    await poll(() => evaluate(cdp, 'Boolean(window.stage4bEvidence)').catch(() => false), 'expired-date native reload');
    assert.deepEqual((await inspect()).state.odometer, active.odometer);
    assert.equal((await evaluate(cdp, "stage4bEvidence.measure('earth','moon',2469807.6)")).snapshot.basis,
      'compatibility');
    result.compatibility.expiredDateReloadPreservesActiveLeg = 'passed';
    await cdp.call('Page.removeScriptToEvaluateOnNewDocument', { identifier: clock.identifier });
    const stored = await evaluate(cdp, `localStorage.getItem(${JSON.stringify(replay.key)})`);
    const follower = { schema: 1, sessionId: 'a'.repeat(32), isPrimaryDisplay: false,
      monitorBounds: { x: 1280, y: 0, width: 1280, height: 720 },
      virtualDesktopBounds: { x: 0, y: 0, width: 2560, height: 720 }, viewportOffsetX: 1280,
      viewportOffsetY: 0, viewportWidth: 1280, viewportHeight: 720, totalPanoramaWidth: 2560,
      totalPanoramaHeight: 720, devicePixelRatio: 1 };
    await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source:
      `window.__reachPanorama = ${JSON.stringify(follower)};` });
    await cdp.call('Page.reload');
    await poll(() => evaluate(cdp, 'Boolean(window.stage4bEvidence)').catch(() => false), 'synthetic follower boot');
    assert.equal(await evaluate(cdp, 'stage4bEvidence.storePresent()'), false);
    await evaluate(cdp, 'stage4bEvidence.enableWrites(); stage4bEvidence.checkpointNow()');
    assert.equal(await evaluate(cdp, `localStorage.getItem(${JSON.stringify(replay.key)})`), stored);
    result.compatibility.syntheticFollowerCannotWrite = 'passed';
    result.browserErrors = cdp.events.map(error => error.exception?.description ?? String(error));
    result.siteMetrics = (await cdp.call('Performance.getMetrics')).metrics;
    assert.deepEqual(result.browserErrors, []);
  } catch (error) {
    result.error = String(error.stack ?? error);
    throw error;
  } finally {
    currentPhase = 'shutdown';
    cdp?.close();
    if (child.pid && child.exitCode === null) child.kill();
    if (child.pid) await poll(() => child.exitCode !== null || child.signalCode !== null, 'isolated host shutdown', 12000);
    samplerEnded = true;
    await transient;
    result.samples.push(await memory('post-shutdown'));
    await delay(3500);
    result.samples.push(await memory('post-shutdown recovery'));
    await persist();
  }
}
