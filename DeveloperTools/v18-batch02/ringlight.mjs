// Ring light alone: the same held moment drawn with and without the rings, for treatments a, b and c.
//   letters: a 02R control, b and c the 02R2 candidates (their builds are deleted, captures kept), f the final build
//   node ringlight.mjs <a|b|c|f> still <times>       node ringlight.mjs <a|b|c> flicker <from> [frames]       node ringlight.mjs <a|b|c> displays <times>
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { artifacts, openSession } from './session.mjs';
const [letter, mode, list, frames = '45'] = process.argv.slice(2);
const out = resolve(artifacts, `captures/ringlight-${letter}-${mode}${mode === 'flicker' ? list : ''}`);
await rm(out, { recursive: true, force: true }); await mkdir(out, { recursive: true });
const session = await openSession({ subject: 'chariklo', size: [1920, 1080], build: { a: 'host-02r', b: 'host-rings-b', c: 'host-rings-c', f: 'host' }[letter] });
// The sheet has 720 x 2 triangles. The swarms are the only instanced quads of this size.
const hook = `(() => { const P = WebGL2RenderingContext.prototype, sheet = P.drawElements, swarm = P.drawElementsInstanced; window.__noRings = false; window.__ringDraws = 0;
  P.drawElements = function (m, n, ...r) { if (m === 4 && n === 4320) { __ringDraws++; if (__noRings) return; } return sheet.call(this, m, n, ...r); };
  P.drawElementsInstanced = function (m, n, t, o, c) { if (n === 6 && c > 100000) { __ringDraws++; if (__noRings) return; } return swarm.call(this, m, n, t, o, c); }; return 1; })()`;
try {
  const set = mode === 'displays' ? await session.openDisplays() : { middle: await session.openPage() }, page = set.middle;
  for (const p of Object.values(set)) { await p.js(hook); await p.js(`document.head.appendChild(Object.assign(document.createElement('style'), { textContent: 'body>*:not(:has(canvas)):not(canvas){visibility:hidden!important}#info,#hud,#ui{visibility:hidden!important}' })); 1`); }
  await session.toCruise(page);
  const times = mode === 'flicker' ? Array.from({ length: +frames }, (_, i) => +list + i / 30) : list.split(',').map(Number);
  await page.seek(times[0] - .1); await delay(4000);
  const last = {};
  for (const [i, t] of times.entries()) {
    await page.seek(t); if (mode !== 'flicker') await delay(700);
    for (const off of [false, true]) {
      for (const [name, p] of Object.entries(set)) { await p.js(`__noRings = ${off}; 1`); }
      for (const [name, p] of Object.entries(set)) {
        await p.frame(); let picture = await p.image('png');
        // A picture can be one frame late. Without the rings it must differ from the one before.
        for (let k = 0; off && k < 5 && picture.equals(last[name]); k++) { await delay(60); await p.frame(); picture = await p.image('png'); }
        last[name] = picture;
        await writeFile(resolve(out, `${String(i).padStart(3, '0')}-t${t.toFixed(3)}-${name}-${off ? 'off' : 'on'}.png`), picture);
      }
    }
  }
  console.log(letter, mode, 'ring draws seen', await page.js('__ringDraws'), 'errors', session.errors.length, session.errors[0] ?? '');
} finally { await session.close(); }
