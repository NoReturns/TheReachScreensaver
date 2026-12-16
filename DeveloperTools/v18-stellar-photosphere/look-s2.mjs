// Tuning sheet for the S2 fixture: for each star/revision, the observation, close-inspection and grazing-limb poses of the
// candidate (and the control's observation), one PNG row per star, plus the fixture's body and preparation records.
//   node look-s2.mjs <out folder> [--build dev-s2] [--stars barnard:2,sol:1] [--size 1280x720] [--t 60] [--extra "p.emission=0.5"]
// Writes only the given folder (use the session scratchpad for tuning). Disposable browser profile per run.
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openSession } from './session.mjs';

const args = process.argv.slice(2), out = resolve(args[0]);
const option = (n, f) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : f; };
const stars = option('stars', 'barnard:1,barnard:2,sol:1,sol:2,epsilon-eridani:1,sirius:1').split(',').map(s => s.split(':'));
const size = option('size', '1280x720').split('x').map(Number), t = Number(option('t', '60'));
const fixtures = option('fixtures', 'observe,inspect,limb').split(',');
const extra = option('extra', '');
await mkdir(out, { recursive: true });
const session = await openSession({ build: option('build', 'dev-s2'), size });
const record = [];
try {
  for (const [star, rev] of stars) for (const mode of option('modes', 'control,candidate').split(',')) {
    const page = await session.openPage(`star=${star}&rev=${rev}&mode=${mode}&hold=1&fixture=observe${extra ? '&' + extra : ''}`);
    const entry = { star, rev, mode, body: await page.js('__photosphere.body()'), stats: await page.js('__photosphere.stats()'), images: [] };
    for (const fixture of mode === 'control' ? ['observe'] : fixtures) {
      entry.sample = await page.js(`__photosphere.sample(${JSON.stringify(fixture)}, ${t})`);
      await page.frame(); await page.frame();
      const file = `${star}-r${rev}-${mode}-${fixture}.png`;
      await writeFile(resolve(out, file), await page.image());
      entry.images.push(file);
    }
    record.push(entry);
    await page.close();
  }
} finally {
  record.errors = session.errors;
  await writeFile(resolve(out, 'look.json'), JSON.stringify({ record, errors: session.errors }, null, 1));
  await session.close();
}
console.log(JSON.stringify(record.map(r => ({ s: r.star, r: r.rev, m: r.mode, T: r.body.temperatureK, Rkm: Math.round(r.body.radiusKm),
  cat: r.body.catalogue, prep: r.stats.prepare, prog: r.stats.programs, px: r.sample?.radiusPx })), null, 0));
if (session.errors.length) console.log('ERRORS', session.errors.slice(0, 5));
