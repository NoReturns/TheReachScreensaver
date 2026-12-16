// L0-L1 optical reconciliation study: mean luminance and background transmission of the sector at full L1 weight, for variants.
//   node calibrate.mjs [--build host] [--variants "l1hide=1;l1content=1;l1content=2"] [--t 45]
import { execFileSync } from 'node:child_process';
import { artifacts, openSession } from './session.mjs';
const args = process.argv.slice(2), option = (n, f) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : f; };
const build = option('build', 'host'), times = option('t', '45').split(',').map(Number), fixture = option('fixture', 'saturn-transition');
const variants = ['swarms=0', ...option('variants', 'l1hide=1;l1content=1').split(';')];
const STATS = `
import sys, json, base64, io
import numpy as np
from PIL import Image
j = json.load(sys.stdin)
def L(b):
    a = np.asarray(Image.open(io.BytesIO(base64.b64decode(b))).convert('RGB')).astype(float) / 255
    a = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    l = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    h, w = l.shape
    return l[int(h * .2):int(h * .85), int(w * .15):int(w * .85)]
k, g = L(j['black']), L(j['grey'])
print(json.dumps({'lum': float(k.mean()), 'bg': float((g - k).mean()), 'sd': float(k.std())}))
`;
const rows = [];
for (const v of variants) {
  const session = await openSession({ build, size: [960, 540] });
  try {
    const page = await session.openPage(`mode=candidate&hold=1&card=0&stars=0&${v}`);
    for (const t of times) {
      const shot = async bg => { await page.js(`__saturn.setBackground(${bg}); __saturn.seek('${fixture}', ${t})`); await page.frame(); await page.frame(); return (await page.image('png')).toString('base64'); };
      const r = JSON.parse(execFileSync('python', ['-c', STATS], { input: JSON.stringify({ black: await shot(0), grey: await shot(0.5) }), maxBuffer: 1 << 26 }).toString());
      rows.push({ variant: v, t, ...r });
    }
  } finally { await session.close(); }
}
const ref = Object.fromEntries(rows.filter(r => r.variant === 'swarms=0').map(r => [r.t, r]));
for (const r of rows) console.log(r.variant.padEnd(34), 't', r.t, 'lum', r.lum.toFixed(4), (r.lum / ref[r.t].lum).toFixed(3), 'bg', r.bg.toFixed(4), (r.bg / Math.max(ref[r.t].bg, 1e-6)).toFixed(2), 'sd', r.sd.toFixed(4));
