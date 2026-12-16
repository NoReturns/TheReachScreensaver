// GPU time and draw calls per frame at held poses, for each budget and the control.
//   node gpuprobe.mjs [--build host] [--size 1920x1080] [--budgets control,15000,30000,60000,120000]
// Poses are held (hold=1) so every budget is timed at the same instant: graze@30 and transition@44 put the sector at full L1 weight.
// Draw calls are counted by wrapping the WebGL2 draw entry points over 30 animation frames of the page's own loop (all composer passes), per frame.
// GPU time is the median of EXT_disjoint_timer_query_webgl2 over one frame each, from ANGLE D3D11 headless: indicative, not native.
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { artifacts, openSession } from './session.mjs';

const args = process.argv.slice(2);
const option = (name, fallback) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : fallback; };
const build = option('build', 'host'), size = option('size', '1920x1080').split('x').map(Number);
const budgets = option('budgets', 'control,15000,30000,60000,120000').split(',');
const poses = [['saturn-default', 30], ['saturn-division', 12], ['saturn-graze', 30], ['saturn-transition', 44], ['saturn-transition', 20]];

const COUNT = `(async () => {
  const P = WebGL2RenderingContext.prototype, names = ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements'];
  const saved = names.map(n => P[n]); const count = { total: 0, instanced: 0, instances: 0 };
  const frame = () => new Promise(r => requestAnimationFrame(r));
  await frame();
  names.forEach((n, i) => { P[n] = function (...a) { count.total++; if (n.includes('Instanced')) { count.instanced++; count.instances += a[a.length - 1]; } return saved[i].apply(this, a); }; });
  const frames = 30;
  try { for (let k = 0; k < frames; k++) await frame(); } finally { names.forEach((n, i) => { P[n] = saved[i]; }); }
  return { total: count.total / frames, instanced: count.instanced / frames, instances: count.instances / frames };
})()`;

const rows = [];
for (const budget of budgets) {
  const session = await openSession({ build, size });
  try {
    const query = budget === 'control' ? 'mode=control&hold=1&card=0' : `mode=candidate&hold=1&card=0&swarms=${budget}`;
    const page = await session.openPage(query);
    for (const [fixture, t] of poses) {
      await page.js(`__saturn.seek(${JSON.stringify(fixture)}, ${t})`);
      await page.js('__saturn.gpuTime(5)');
      const gpu = await page.js('__saturn.gpuTime(40)');
      const calls = await page.js(COUNT);
      rows.push({ budget, pose: `${fixture}@${t}`, gpuMs: gpu, calls: calls.total, instanced: calls.instanced, instances: calls.instances });
      console.log(budget, `${fixture}@${t}`, 'gpu', gpu?.toFixed?.(2) ?? 'n/a', 'calls', calls.total, 'instanced', calls.instanced, 'instances', calls.instances);
    }
    if (session.errors.length) console.log('errors', session.errors.slice(0, 3));
  } finally { await session.close(); }
}
await mkdir(resolve(artifacts, 'reports'), { recursive: true });
const file = resolve(artifacts, 'reports', `gpuprobe-${build}.json`);
await writeFile(file, JSON.stringify({ size, rows }, null, 1));
console.log('Wrote', file);
