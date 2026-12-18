// Scan integration candidate dist for restricted scientific assets (DR8 Sloan, blended Coma, etc.).
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const host = resolve(import.meta.dirname, '../..');
const dist = resolve(process.argv[2] || resolve(host, 'artifacts/v18-integration/web/dist'));
if (!existsSync(dist)) {
  console.log(JSON.stringify({ taskId: 'REACH-V18-PAYLOAD-SCAN', verdict: 'skip', reason: 'bundle not built', dist }, null, 2));
  process.exit(0);
}
const forbiddenNames = [/dr8/i, /sdss.*astroML/i, /sloan.*population/i, /coma.*literature/i, /restricted-population/i];
const forbiddenContent = [/sdss\s*dr8/i, /astroML/i, /literature-blend/i];
const hits = [];
const walk = dir => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const st = statSync(path);
    if (st.isDirectory()) walk(path);
    else {
      for (const p of forbiddenNames) if (p.test(name)) hits.push({ path, kind: 'filename', pattern: String(p) });
      if (/\.(bin|json|npy|pack|md)$/i.test(name) && st.size < 50_000_000) {
        const buf = readFileSync(path);
        const text = buf.slice(0, Math.min(buf.length, 512_000)).toString('utf8', 0, Math.min(buf.length, 512_000));
        for (const p of forbiddenContent) if (p.test(text)) hits.push({ path, kind: 'content-sniff', pattern: String(p) });
      }
    }
  }
};
walk(dist);
const verdict = hits.length === 0 ? 'PASS' : 'FAIL';
console.log(JSON.stringify({ taskId: 'REACH-V18-PAYLOAD-SCAN', verdict, dist, hits }, null, 2));
if (verdict === 'FAIL') process.exit(1);