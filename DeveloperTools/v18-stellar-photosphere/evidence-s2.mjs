// S2 acceptance evidence from the canonical build, drawn headless by the real renderer.
//   node evidence-s2.mjs board  [--build host-s2]   review/s2-board.jpg + captures/s2-board/ (PNG sources, record.json)
//   node evidence-s2.mjs motion [--build host-s2] [--from 60] [--seconds 24]   captures/s2-motion/s2-motion.mp4 (2x2 grid)
// Board rows: Barnard r1 (S1) and r2, Sun r1 and r2, Epsilon Eridani, Sirius A. Columns: control observation, candidate
// observation, close inspection, grazing limb; all at t = 60 s, 1920x1080 sources. Frame folders are removed after encoding.
import { execFileSync } from 'node:child_process';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { artifacts, openSession } from './session.mjs';

const [what, ...args] = process.argv.slice(2);
const option = (n, f) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : f; };
const build = option('build', 'host-s2');
const ROWS = [['barnard', 1], ['barnard', 2], ['sol', 1], ['sol', 2], ['epsilon-eridani', 1], ['sirius', 1]];

async function still(page, fixture, t) {
  await page.js(`__photosphere.seek(${JSON.stringify(fixture)}, ${t})`);
  await page.frame(); await page.frame();
  return page.image('png');
}

if (what === 'board') {
  const out = resolve(artifacts, 'captures', 's2-board'), t = 60;
  await mkdir(out, { recursive: true });
  const session = await openSession({ build, size: [1920, 1080] });
  const record = { build, t, size: [1920, 1080], rows: [] };
  try {
    for (const [star, rev] of ROWS) {
      const row = { star, rev, files: [] };
      for (const mode of ['control', 'candidate']) {
        const page = await session.openPage(`star=${star}&rev=${rev}&mode=${mode}&hold=1`);
        row[mode] = await page.js('__photosphere.body()');
        for (const fixture of mode === 'control' ? ['observe'] : ['observe', 'inspect', 'limb']) {
          const file = `${star}-r${rev}-${mode}-${fixture}.png`;
          await writeFile(resolve(out, file), await still(page, fixture, t));
          row.files.push({ mode, fixture, file });
        }
        await page.close();
      }
      record.rows.push(row);
    }
    record.errors = session.errors;
  } finally {
    await writeFile(resolve(out, 'record.json'), JSON.stringify(record, null, 1));
    await session.close();
  }
  await mkdir(resolve(artifacts, 'review'), { recursive: true });
  execFileSync('python', ['-c', `
import sys, json, os
from PIL import Image, ImageDraw, ImageFont
src, dst = sys.argv[1], sys.argv[2]
rec = json.load(open(os.path.join(src, 'record.json')))
font = ImageFont.load_default(16)
W, H, L = 480, 270, 26
names = {'barnard': "Barnard's Star", 'sol': 'Sun', 'epsilon-eridani': 'Epsilon Eridani', 'sirius': 'Sirius A'}
board = Image.new('RGB', (4 * W, len(rec['rows']) * (H + L)), (8, 8, 10))
d = ImageDraw.Draw(board)
for i, row in enumerate(rec['rows']):
    y = i * (H + L)
    c = row['candidate']
    label = f"{names[row['star']]}  r{row['rev']}  ({c['note']})  {round(c['temperatureK'])} K, R {round(c['radiusKm']):,} km, observe {c['observationRadii']:.1f} R"
    d.text((8, y + 5), label, fill=(235, 225, 210), font=font)
    for j, f in enumerate(row['files']):
        im = Image.open(os.path.join(src, f['file'])).convert('RGB')
        if f['fixture'] == 'observe' and row['star'] == 'sol' and row['rev'] == 1:
            # The 40-radius Sun is a 29 px disc: show the full frame, as composed.
            pass
        board.paste(im.resize((W, H), Image.LANCZOS), (j * W, y + L))
        d.text((j * W + 8, y + L + 6), ('CONTROL ' if f['mode'] == 'control' else 'S2 ') + f['fixture'], fill=(255, 210, 150), font=font)
board.save(dst, quality=90)
print('Wrote', dst, board.size)
`, out, resolve(artifacts, 'review', 's2-board.jpg')], { stdio: 'inherit' });
}

if (what === 'motion') {
  // Four stars at their primary observation composition, one quadrant each, on the same presentation clock.
  const from = Number(option('from', '60')), seconds = Number(option('seconds', '24')), fps = 24;
  const quads = [['barnard', 2], ['sol', 2], ['epsilon-eridani', 1], ['sirius', 1]];
  const out = resolve(artifacts, 'captures', 's2-motion'), frames = resolve(out, 'frames');
  await mkdir(frames, { recursive: true });
  const n = Math.round(seconds * fps);
  for (const [q, [star, rev]] of quads.entries()) {
    const dir = resolve(frames, 'q' + q);
    await mkdir(dir, { recursive: true });
    const session = await openSession({ build, size: [960, 540] });
    try {
      const page = await session.openPage(`star=${star}&rev=${rev}&mode=candidate&hold=1&card=0`);
      for (let i = 0; i < n; i++) {
        await page.js(`__photosphere.seek('observe', ${from + i / fps})`);
        await page.frame();
        await writeFile(resolve(dir, `f${String(i).padStart(5, '0')}.jpg`), await page.image('jpeg'));
      }
    } finally { await session.close(); }
  }
  execFileSync('python', ['-c', `
import sys, os
from PIL import Image, ImageDraw, ImageFont
root, n = sys.argv[1], int(sys.argv[2])
font = ImageFont.load_default(18)
labels = ["Barnard's Star r2 (M4 V, 3,195 K)", 'Sun r2 (G2 V, 5,772 K, 7.2 R)', 'Epsilon Eridani (K2 V, active)', 'Sirius A (A1 V, radiative)']
for i in range(n):
    g = Image.new('RGB', (1920, 1080))
    for q in range(4):
        im = Image.open(os.path.join(root, 'q%d' % q, 'f%05d.jpg' % i))
        g.paste(im, ((q % 2) * 960, (q // 2) * 540))
        ImageDraw.Draw(g).text(((q % 2) * 960 + 14, (q // 2) * 540 + 12), labels[q], fill=(230, 220, 205), font=font)
    g.save(os.path.join(root, 'f%05d.jpg' % i), quality=94)
`, frames, String(n)], { stdio: 'inherit' });
  execFileSync(process.env.REACH_BLENDER ?? 'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe', ['--background', '--factory-startup',
    '--python', resolve(import.meta.dirname, '../v18-batch03/encode.py'), '--', frames, String(fps), resolve(out, 's2-motion.mp4')], { stdio: 'ignore' });
  await writeFile(resolve(out, 'record.json'), JSON.stringify({ build, from, seconds, fps, size: [1920, 1080], quads, pose: 'observe',
    note: 'Each quadrant is a 960x540 render of the observation pose on the presentation clock t = from + i/fps (held frames, deterministic).' }, null, 1));
  await rm(frames, { recursive: true, force: true });
  console.log('Wrote', resolve(out, 's2-motion.mp4'));
}
