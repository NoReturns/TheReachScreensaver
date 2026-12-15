// Counts the GPU objects each encounter creates and gives back, and the time its preparation takes.
//   node disposal.mjs [build]
import { setTimeout as delay } from 'node:timers/promises';
import { openSession } from './session.mjs';
const count = `(() => { if (window.__gpu) return 1; const g = window.__gpu = {}, P = WebGL2RenderingContext.prototype;
  for (const k of ['Buffer', 'Texture', 'Framebuffer', 'Renderbuffer', 'VertexArray', 'Program']) { g[k] = new Set();
    const make = P['create' + k], drop = P['delete' + k];
    P['create' + k] = function () { const o = make.call(this); g[k].add(o); return o; }; P['delete' + k] = function (o) { g[k].delete(o); return drop.call(this, o); }; }
  const bound = {}, bind = P.bindBuffer, fill = P.bufferData; P.bindBuffer = function (t, b) { bound[t] = b; return bind.call(this, t, b); };
  P.bufferData = function (t, d, ...r) { if (bound[t]) bound[t].size = d?.byteLength ?? d; return fill.call(this, t, d, ...r); }; return 1; })()`;
const now = `JSON.stringify(Object.fromEntries(Object.entries(__gpu).map(([k, s]) => [k, s.size]).concat([['bufferMB', +([...__gpu.Buffer].reduce((a, b) => a + (b.size ?? 0), 0) / 1e6).toFixed(2)]])))`;
for (const subject of ['atlas3i']) {
  const session = await openSession({ subject, size: [960, 540], observation: 240, build: process.argv[2] ?? 'host' });
  try {
    const page = await session.openPage(); await page.js(count); await session.toCruise(page);
    await page.seek(-300); await delay(2500); const far = await page.js(now);
    await page.seek(-100); await delay(300); const asked = await page.js(`JSON.stringify(__reachReadiness.snapshot().filter(x => x.subject.startsWith('irregular:')).map(x => Object.keys(x.milestones)))`);
    for (const t of [-20, 5, 60, 120, 200]) { await page.seek(t); await delay(900); }
    const during = await page.js(now); await page.seek(238); await delay(500); await page.js('__reachTiming.hold(false)'); await delay(27000); await page.js('__reachTiming.hold(true)');
    page.setNow(265); await page.seek(330); await delay(2500); await page.seek(420); await delay(2500); const gone = await page.js(now);
    console.log(subject, '\n 300 s before', far, '\n 100 s before', asked, '\n during', during, '\n 150 s into the next cruise', gone, '\n errors', session.errors.length);
  } finally { await session.close(); }
}
