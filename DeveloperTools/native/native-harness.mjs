// Run an isolated host build fullscreen with a disposable WebView2 profile and inspect every display.
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { appendFile, mkdir, mkdtemp } from 'node:fs/promises';
import { isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { connect, evaluate, poll } from './cdp.mjs';

const closeScript = fileURLToPath(new URL('./close-host.ps1', import.meta.url));
const powershell = (args, options = {}) => execFileSync('powershell.exe',
  ['-NoProfile', '-ExecutionPolicy', 'Bypass', ...args],
  { windowsHide: true, encoding: 'utf8', timeout: 15000, ...options }).trim();
const inside = (parent, child) => {
  const path = relative(parent, child);
  return path === '' || (!path.startsWith('..') && !isAbsolute(path));
};

/**
 * packagePath holds TheReachScreensaver.exe and dist. Evidence and disposable profiles go under workRoot.
 * staged selects the packaged numeric Destination Jump profile. Pass profile to resume an earlier fixture.
 * windowed skips the panorama checks for a /w launch.
 * --reach-dev-astronomy sessions use their own origin and profileFolder, and reject a preset WebView2 profile.
 */
export async function nativeRun(packagePath, callback, { workRoot, displays, args = ['/s'], profile,
  port = 9254, staged = false, environment: extra = {}, origin = 'https://reach.example/', profileFolder = 'WebView2', windowed = false } = {}) {
  assert.ok(workRoot && displays?.length, 'workRoot and displays are required');
  packagePath = resolve(packagePath);
  workRoot = resolve(workRoot);
  const local = process.env.LOCALAPPDATA;
  // Owner data and the installed copy are never fixtures.
  for (const owned of [join(local, 'TheReachScreensaver'), join(local, 'Programs', 'TheReachScreensaver')])
    for (const path of [packagePath, workRoot, ...(profile ? [resolve(profile)] : [])])
      assert.ok(!inside(owned, path), `Use an isolated path instead of ${path}`);
  const endpoint = `http://127.0.0.1:${port}`;
  const listening = () => fetch(endpoint + '/json/version', { signal: AbortSignal.timeout(800) }).then(() => true, () => false);
  assert.equal(await listening(), false, `Debug port ${port} is in use`);
  await mkdir(workRoot, { recursive: true });
  const fixture = await mkdtemp(join(workRoot, 'native-'));
  profile = staged ? join(fixture, profileFolder) : resolve(profile ?? join(fixture, 'profile'));
  const executable = join(packagePath, 'TheReachScreensaver.exe');
  const inherited = Object.fromEntries(Object.entries(process.env)
    .filter(([name]) => !/^(?:REACH_|VITE_REACH_|WEBVIEW2_)/i.test(name)));
  const host = spawn(executable, args, {
    cwd: packagePath, windowsHide: !windowed, stdio: ['ignore', 'ignore', 'pipe'],
    env: { ...inherited, ...(profileFolder === 'WebView2' ? { WEBVIEW2_USER_DATA_FOLDER: profile } : {}),
      WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${port}`,
      ...(staged ? { REACH_STAGED_JUMP_ROOT: fixture } : {}), ...extra },
  });
  const tail = [];
  host.stderr.on('data', chunk => {
    tail.push(String(chunk));
    if (tail.length > 24) tail.shift();
  });
  let launchError;
  host.on('error', error => { launchError = error; });
  const clients = [];
  let failure;
  try {
    const pages = await poll(async () => {
      if (launchError) throw launchError;
      if (host.exitCode !== null) throw new Error(`Host exited ${host.exitCode}`);
      try {
        const all = await (await fetch(endpoint + '/json/list')).json();
        const matching = all.filter(tab => tab.type === 'page' && tab.url.startsWith(origin));
        return matching.length === displays.length && matching;
      } catch { return null; }
    }, `${displays.length} display pages`);
    for (const page of pages) {
      const client = await connect(page.webSocketDebuggerUrl);
      clients.push(client);
      await client.call('Runtime.enable');
      await client.call('Page.enable');
    }
    if (windowed) return await callback({ clients, pages, host, profile }); // one ordinary window, no panorama contract
    const rows = await poll(async () => {
      const all = await Promise.all(clients.map(client => evaluate(client, 'window.__reachPanoramaStatus?.() ?? null')));
      return all.every(view => view?.sequence > 0) && all;
    }, 'panorama synchronization');
    assert.deepEqual(rows.map(row => row.canvas.join('x')).sort(), displays.toSorted());
    assert.equal(rows.filter(row => row.primary).length, 1);
    assert.equal(new Set(rows.map(row => row.contract.sessionId)).size, 1);
    assert.ok(rows.every(row => (row.developerProjection ?? null) === null));
    if (args.length === 1) assert.ok(pages.every(page => !new URL(page.url).searchParams.has('reachPreview')));
    const result = await callback({ clients, primary: clients[rows.findIndex(row => row.primary)], rows, pages, host, profile });
    assert.ok(clients.every(client => client.events.length === 0), JSON.stringify(clients.map(client => client.events)));
    return result;
  } catch (error) {
    failure = error;
    console.error(tail.join('').split(/\r?\n/).filter(line => !line.includes('Local asset HTTP 200')).slice(-12).join('\n'));
    throw error;
  } finally {
    for (const client of clients) client.close();
    if (host.pid) {
      let closeError;
      if (host.exitCode === null) {
        const exited = new Promise(done => host.once('exit', done));
        try {
          powershell(['-File', closeScript, '-TargetPid', String(host.pid), '-ExpectedPath', executable]);
          await Promise.race([exited, delay(6500)]);
        } catch (error) { closeError = String(error); }
        if (host.exitCode === null) { host.kill(); await Promise.race([exited, delay(2000)]); }
      }
      await poll(async () => !await listening(), 'WebView2 endpoint exit', 15000);
      const command = "@(Get-CimInstance Win32_Process -Filter \"Name = 'msedgewebview2.exe'\" | "
        + "Where-Object { $_.CommandLine -and $_.CommandLine.Contains($env:REACH_FIXTURE_PROFILE) }).ProcessId -join ','";
      await poll(() => !powershell(['-Command', command], { env: { ...process.env, REACH_FIXTURE_PROFILE: profile } }),
        'WebView2 profile processes exit', 15000);
      const graceful = host.exitCode === 0;
      await appendFile(join(workRoot, 'native-exit.jsonl'), JSON.stringify({ pid: host.pid, args, graceful,
        code: host.exitCode, profile, closeError, webViewProfileProcesses: 0 }) + '\n');
      if (!failure) assert.ok(graceful, closeError ?? `Host exited ${host.exitCode}`);
    }
  }
}

/** Expose the page's private app object as __fixtureApp without changing the bundle. */
export async function attachApp(client) {
  await client.call('Debugger.enable');
  const { result } = await client.call('Runtime.evaluate', { expression: 'window.__reachPanoramaStatus' });
  const breakpoint = await client.call('Debugger.setBreakpointOnFunctionCall', { objectId: result.objectId });
  let unsubscribe;
  const paused = new Promise(done => { unsubscribe = client.on('Debugger.paused', done); });
  const ping = evaluate(client, 'window.__reachPanoramaStatus()');
  try {
    const { callFrames } = await Promise.race([paused,
      delay(6000).then(() => { throw new Error('Status breakpoint not reached'); })]);
    const response = await client.call('Debugger.evaluateOnCallFrame', {
      callFrameId: callFrames[0].callFrameId,
      expression: 'Boolean((globalThis.__fixtureApp = this).engine?.renderer)',
      returnByValue: true,
    });
    assert.equal(response.result.value, true, JSON.stringify(response.exceptionDetails ?? response.result));
  } finally {
    unsubscribe();
    await client.call('Debugger.removeBreakpoint', { breakpointId: breakpoint.breakpointId });
    await client.call('Debugger.resume').catch(() => {});
    await client.call('Debugger.disable');
    await ping;
  }
}

/** Count rendered frames on every display over the same interval. */
export async function measureCadence(clients, rows, seconds) {
  for (const client of clients) {
    await attachApp(client);
    await evaluate(client, `(() => { const engine = __fixtureApp.engine, render = engine.render;
      globalThis.__fixtureFrames = []; engine.render = function (...args) {
        __fixtureFrames.push(performance.now()); return render.apply(this, args); }; return true; })()`);
  }
  await delay(seconds * 1000);
  const samples = await Promise.all(clients.map(client => evaluate(client,
    '({ frames: __fixtureFrames, sequence: __reachPanoramaStatus().sequence })')));
  return samples.map(({ frames, sequence }, index) => {
    const intervals = frames.slice(1).map((time, i) => time - frames[i]).sort((a, b) => a - b);
    return { display: rows[index].canvas.join('x'), frames: frames.length, sequence,
      fps: Number((1000 * intervals.length / (frames.at(-1) - frames[0])).toFixed(2)),
      p95Ms: Number(intervals[Math.ceil(intervals.length * 0.95) - 1].toFixed(1)) };
  });
}
