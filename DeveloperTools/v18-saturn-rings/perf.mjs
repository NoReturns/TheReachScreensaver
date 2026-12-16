// Frame pacing, CPU preparation, GPU time and memory of the Saturn rings S1 fixture, headless on the GPU (ANGLE D3D11).
//   node perf.mjs [--build host] [--seconds 120] [--size 1920x1080] [--runs control,15000,30000,60000,120000,pano-60000]
// Each run plays the transition fixture on the running presentation clock (approach, retreat, repeated threshold crossings).
// Headless intervals are uncapped by vsync and are not native three-monitor certification.
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { artifacts, openSession } from './session.mjs';

const args = process.argv.slice(2);
const option = (name, fallback) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : fallback; };
const build = option('build', 'host'), seconds = Number(option('seconds', '120')), size = option('size', '1920x1080').split('x').map(Number);
const runs = option('runs', 'control,15000,30000,60000,120000,pano-60000').split(',');
const fixture = option('fixture', 'saturn-transition');
const results = [];

async function processMemory(cdp) {
  const { processInfo } = await cdp.call('SystemInfo.getProcessInfo').catch(() => ({ processInfo: [] }));
  return processInfo.map(p => ({ type: p.type, cpuTime: p.cpuTime }));
}

for (const run of runs) {
  const pano = run.startsWith('pano-'), budget = run.endsWith('control') ? null : run.replace('pano-', '');
  const session = await openSession({ build, size });
  try {
    const query = budget === null ? `mode=control&card=0&fixture=${fixture}` : `mode=candidate&card=0&fixture=${fixture}&swarms=${budget}`;
    const started = performance.now();
    const pages = pano ? await Promise.all([0, 1, 2].map(i => session.openPage(query, { panorama: session.panoramaView(i) })))
      : [await session.openPage(query)];
    const coldMs = performance.now() - started;
    // Warm: let shaders and tables settle, then measure the steady clock.
    await delay(3000);
    for (const p of pages) await p.js('__saturn.resetStats()');
    await session.cdp.call('Performance.enable', {}, pages[0].sessionId);
    await delay(seconds * 1000);
    const stats = [];
    for (const p of pages) stats.push(await p.js('__saturn.stats()'));
    const gpu = await pages[0].js('__saturn.gpuTime(40)').catch(() => null);
    const m = (await session.cdp.call('Performance.getMetrics', {}, pages[0].sessionId)).metrics;
    const heap = m.find(x => x.name === 'JSHeapUsedSize').value / 1048576;
    results.push({ run, budget, panorama: pano, coldStartMs: Math.round(coldMs), seconds, size, gpuMsMedian: gpu, heapMB: heap,
      displays: stats.map(s => ({ frames: s.frames, p50: s.p50, p95: s.p95, p99: s.p99, max: s.max, over50: s.over50, cpuMs: s.cpuMs,
        calls: s.calls, triangles: s.triangles, geometries: s.geometries, textures: s.textures, programs: s.programs })),
      allocation: stats[0].allocation, backend: stats[0].backend, processes: await processMemory(session.cdp), errors: session.errors.slice(0, 4) });
    const d = results.at(-1).displays[0];
    console.log(run, 'p50', d.p50.toFixed(1), 'p95', d.p95.toFixed(1), 'max', d.max.toFixed(1), '>50ms', results.at(-1).displays.map(x => x.over50).join('/'),
      'cpu', d.cpuMs.toFixed(2), 'gpu', gpu?.toFixed?.(2) ?? 'n/a', 'calls', d.calls);
  } finally { await session.close(); }
}
await mkdir(resolve(artifacts, 'reports'), { recursive: true });
const file = resolve(artifacts, 'reports', `perf-${build}-${option('tag', 'run')}.json`);
await writeFile(file, JSON.stringify(results, null, 1));
console.log('Wrote', file);
