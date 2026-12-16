// Ensure restricted DR8 / private literature packs are not referenced by ordinary package paths.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';

const host = resolve(import.meta.dirname, '../..');
const forbidden = [
  /sloan.*dr8/i,
  /sdss.*dr8/i,
  /restricted-population/i,
  /coma.*literature-blend/i,
];
const roots = [
  resolve(host, 'packaging'),
  resolve(host, 'DeveloperTools/release'),
];
const hits = [];
for (const root of roots) {
  const walk = dir => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      const st = statSync(path);
      if (st.isDirectory()) walk(path);
      else if (/\.(py|mjs|json|md|ps1)$/i.test(name)) {
        const text = readFileSync(path, 'utf8');
        for (const pattern of forbidden) {
          if (pattern.test(text)) hits.push({ path, pattern: String(pattern) });
        }
      }
    }
  };
  walk(root);
}
const verdict = hits.length === 0 ? 'PASS' : 'FAIL';
console.log(JSON.stringify({ taskId: 'REACH-V18-INTEGRATION-STAGE-02C', verdict, hits }, null, 2));
if (verdict === 'FAIL') process.exit(1);