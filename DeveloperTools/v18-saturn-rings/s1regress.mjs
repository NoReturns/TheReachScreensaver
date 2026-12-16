// S1 regression for S2: the S1 fixture built from the current Universe tree against the accepted S1 build, pose by pose.
//   node s1regress.mjs [--base host] [--build host-s1check]
// Both builds draw the same S1 fixture page; any pixel difference means S2 changed S1 output.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { artifacts, openSession } from './session.mjs';
const args = process.argv.slice(2), option = (n, f) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : f; };
const base = option('base', 'host'), build = option('build', 'host-s1check');
const poses = [['saturn-default', 0], ['saturn-wide', 10], ['saturn-division', 5], ['saturn-shadow', 5], ['saturn-backlit', 5], ['saturn-edge', 5],
  ['saturn-graze', 30], ['saturn-transition', 25], ['saturn-transition', 45]];
const shots = {};
for (const b of [base, build]) {
  const session = await openSession({ build: b, size: [1280, 720] });
  try {
    for (const mode of ['control', 'candidate']) {
      const page = await session.openPage(`mode=${mode}&hold=1&card=0`);
      for (const [f, t] of poses) {
        await page.js(`__saturn.seek(${JSON.stringify(f)}, ${t})`); await page.frame(); await page.frame();
        (shots[`${mode} ${f} ${t}`] ??= []).push(await page.image('png'));
      }
      await page.close();
    }
  } finally { await session.close(); }
}
const hash = x => createHash('sha256').update(x).digest('hex');
const rows = Object.entries(shots).map(([k, [a, b]]) => {
  if (hash(a) === hash(b)) return { pose: k, identical: true };
  const d = JSON.parse(execFileSync('python', ['-c', `
import sys, json, base64, io
import numpy as np
from PIL import Image
j = json.load(sys.stdin)
L = lambda b: np.asarray(Image.open(io.BytesIO(base64.b64decode(b))).convert('RGB')).astype(np.int32)
d = np.abs(L(j['a']) - L(j['b'])).max(-1)
print(json.dumps({'maxLsb': int(d.max()), 'over0': int((d > 0).sum())}))`], { input: JSON.stringify({ a: a.toString('base64'), b: b.toString('base64') }) }).toString());
  return { pose: k, identical: false, ...d };
});
await mkdir(resolve(artifacts, 'reports'), { recursive: true });
await writeFile(resolve(artifacts, 'reports', `s1regress-${build}.json`), JSON.stringify({ base, build, rows }, null, 1));
console.log(JSON.stringify(rows.map(r => [r.pose, r.identical, r.maxLsb ?? 0, r.over0 ?? 0])));
