// Headless stills and frame sequences of the Barnard's Star photosphere S1 fixture, drawn by the real renderer of the built candidate.
//   node capture.mjs <tag> --mode control|candidate --fixtures barnard-observe,barnard-inspect --times 0,20 [--size 1920x1080]
//        [--build host] [--extra "limb=0"] [--no-card] [--out <folder>]
//   node capture.mjs <tag> --mode candidate --fixtures barnard-observe --from 0 --seconds 20 --fps 24    frames + MP4
// Writes artifacts/v18-stellar-photosphere/captures/<tag>/. Frame folders of clips are removed after encoding (retention).
import { execFileSync } from 'node:child_process';
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { artifacts, openSession } from './session.mjs';

const args = process.argv.slice(2), tag = args[0];
if (!tag || tag.startsWith('--')) throw new Error('Give a capture tag first');
const option = (name, fallback) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : fallback; };
const size = option('size', '1280x720').split('x').map(Number), mode = option('mode', 'candidate');
const fixtures = option('fixtures', 'barnard-observe').split(','), clip = option('from', null);
const fps = Number(option('fps', '24'));
const times = clip === null ? option('times', '0').split(',').map(Number)
  : Array.from({ length: Math.round(Number(option('seconds', '10')) * fps) }, (_, i) => Number(clip) + i * Number(option('speed', '1')) / fps);
const out = option('out', null) ? resolve(option('out'), tag) : resolve(artifacts, 'captures', tag);
const frames = clip === null ? out : resolve(out, 'frames');
await mkdir(frames, { recursive: true });
const session = await openSession({ build: option('build', 'host'), size });
const record = { tag, mode, size, fixtures, captures: [] };
try {
  const query = `mode=${mode}&hold=1${args.includes('--no-card') ? '&card=0' : ''}` + (option('extra', '') ? '&' + option('extra', '') : '');
  const page = await session.openPage(query);
  record.body = await page.js('__photosphere.body()');
  let n = 0;
  for (const fixture of fixtures) for (const t of times) {
    await page.js(`__photosphere.seek(${JSON.stringify(fixture)}, ${t})`);
    await page.frame();
    if (clip === null) await page.frame();
    const file = clip === null ? `${fixture}-t${t}.png` : `f${String(n).padStart(5, '0')}.jpg`;
    await writeFile(resolve(frames, file), await page.image(clip === null ? 'png' : 'jpeg'));
    if (clip === null) record.captures.push({ fixture, t, file });
    n++;
  }
  record.stats = await page.js('__photosphere.stats()');
  record.errors = session.errors;
  if (session.errors.length) console.log('ERRORS', session.errors.slice(0, 6).join('\n').slice(0, 4000));
} finally {
  await writeFile(resolve(out, 'record.json'), JSON.stringify(record, null, 1));
  await session.close();
}
if (clip !== null) {
  execFileSync(process.env.REACH_BLENDER ?? 'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe', ['--background', '--factory-startup',
    '--python', resolve(import.meta.dirname, '../v18-batch03/encode.py'), '--', frames, String(fps), resolve(out, `${tag}.mp4`)], { stdio: 'ignore' });
  if (!args.includes('--keep-frames')) await rm(frames, { recursive: true, force: true });
}
console.log('Wrote', out, (await readdir(out)).join(', '));
