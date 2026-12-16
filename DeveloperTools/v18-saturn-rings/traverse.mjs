// Headless stills and motion captures of the S2 ring-plane traversal fixture, drawn by the real renderer of the built candidate.
//   node traverse.mjs <tag> --treatment a|b|c --times 0,60,125 [--size 1920x1080] [--build host-s2] [--extra "l0=sheet"] [--no-card]
//   node traverse.mjs <tag> --treatment b --from 0 --seconds 240 --fps 24        frames + MP4 (every frame a held, deterministic pose)
//   node traverse.mjs <tag> --treatment b --times 125 --look "0,0,0.3;-0.8,0,-0.6"   a fixed local-frame camera (km) instead of the path
// Writes artifacts/v18-saturn-rings/captures/<tag>/.
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { artifacts, openSession } from './session.mjs';

const args = process.argv.slice(2), tag = args[0];
if (!tag || tag.startsWith('--')) throw new Error('Give a capture tag first');
const option = (name, fallback) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : fallback; };
const size = option('size', '1280x720').split('x').map(Number), treatment = option('treatment', 'b');
if (!['a', 'b', 'c'].includes(treatment)) throw new Error('treatment: a, b or c');
const clip = option('from', null), fps = Number(option('fps', '24'));
const times = clip === null ? option('times', '0').split(',').map(Number)
  : Array.from({ length: Math.round(Number(option('seconds', '10')) * fps) }, (_, i) => Number(clip) + i / fps);
const look = option('look', null);
const out = resolve(artifacts, 'captures', tag);
await mkdir(out, { recursive: true });
const session = await openSession({ build: option('build', 'host-s2'), size });
const record = { tag, treatment, size, build: option('build', 'host-s2'), extra: option('extra', ''), look, captures: [] };
try {
  const query = `treatment=${treatment}&hold=1${args.includes('--no-card') ? '&card=0' : ''}` + (option('extra', '') ? '&' + option('extra', '') : '');
  const page = await session.openPage(query);
  record.plan = await page.js('__saturn.plan');
  if (look) { const [c, f] = look.split(';'); await page.js(`__saturn.look([${c}],[${f}])`); }
  let n = 0;
  for (const t of times) {
    await page.js(`__saturn.seek(${t})`);
    await page.frame();
    if (clip === null) await page.frame();
    const file = clip === null ? `t${t}.png` : `f${String(n).padStart(5, '0')}.jpg`;
    await writeFile(resolve(out, file), await page.image(clip === null ? 'png' : 'jpeg'));
    if (clip === null) record.captures.push({ t, file, pose: await page.js('__saturn.pose()') });
    n++;
  }
  record.stats = await page.js('__saturn.stats()');
  record.errors = session.errors.filter(e => !/X4000/.test(e));
  if (record.errors.length) console.log('ERRORS', record.errors.slice(0, 6).join('\n').slice(0, 4000));
} finally {
  await writeFile(resolve(out, 'record.json'), JSON.stringify(record, null, 1));
  await session.close();
}
if (clip !== null) execFileSync(process.env.REACH_BLENDER ?? 'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe', ['--background', '--factory-startup',
  '--python', resolve(import.meta.dirname, '../v18-batch03/encode.py'), '--', out, String(fps), resolve(out, `${tag}.mp4`)], { stdio: 'ignore' });
console.log('Wrote', out);
