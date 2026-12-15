// What draws the thin lines in the Chariklo view? Same held moment, with each kind of line drawing switched off in the page. Debugging only.
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { artifacts, openSession } from './session.mjs';
const out = resolve(artifacts, 'captures/chariklo-lines'); await mkdir(out, { recursive: true });
const session = await openSession({ subject: 'chariklo', size: [1920, 1080], build: process.argv[2] ?? 'host-accepted-02r' });
try {
  const page = await session.openPage(); await session.toCruise(page);
  await page.js(`(() => { const P = WebGL2RenderingContext.prototype; window.__skip = new Set(); window.__count = {};
    for (const k of ['drawArrays', 'drawElements']) { const f = P[k]; P[k] = function (mode, ...r) { __count[mode] = (__count[mode] ?? 0) + 1; if (!__skip.has(mode)) return f.call(this, mode, ...r); }; } return 1; })()`);
  for (const t of [50, 97, 108, 200]) {
    await page.seek(t); await delay(1500);
    for (const [name, skip] of [['all', []], ['no-lines', [1, 2, 3]], ['only-lines', [0, 4, 5, 6]]]) {
      await page.js(`__skip = new Set(${JSON.stringify(skip)}); __count = {}; 1`); await delay(300); await page.frame();
      await writeFile(resolve(out, `t${t}-${name}.png`), await page.image('png'));
    }
    console.log(t, await page.js('JSON.stringify(__count)'), await page.js(`JSON.stringify(Object.keys(window).filter(k => k.startsWith('__reach')))`));
  }
} finally { await session.close(); }
