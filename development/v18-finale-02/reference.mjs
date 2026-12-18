// Captures the accepted R2 host at fixed moments of its pull-back, with its camera orientation. node reference.mjs [single|panorama]
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { poll } from '../../DeveloperTools/native/cdp.mjs';
import { PANORAMA, R2, bench, root, single } from './bench.mjs';
const mode = process.argv[2] ?? 'single', out = resolve(root, 'cosmic-journey/r2-reference');
mkdirSync(out, { recursive: true });
await bench({ dist: R2, profile: 'cmb-journey-20-100', api: '__reachFinale', layout: mode === 'single' ? single() : PANORAMA }, async ({ pages, lead, hold, errors }) => {
  await pages[0].js(`window.__frames=[];new BroadcastChannel('x');true`);
  await lead.js('__reachFinale.hold(1)');
  await poll(() => lead.js('__reachFinale.status().clock>0'), 'pull-back', 200000);
  const rows = [];
  for (const u of [.40, .48, .54, .60, .64, .70, .76, .84, .90, .94, 1]) {
    await hold(u * 100, 3); await delay(1200); // the application's own galaxies settle in real time
    for (const p of pages) writeFileSync(resolve(out, `${mode}-u${u.toFixed(2)}-${p.id}.png`), await p.shot());
    rows.push({ u, path: await lead.js('__reachFinale.status().path'), status: await lead.js('JSON.stringify(window.__reachPanoramaStatus?.().projection??null)') });
  }
  const orientation = mode === 'single' ? null : await pages.find(p => !p.primary).js(`new Promise(ok=>{const n='${'c'.repeat(32)}';const tries=['reach-panorama-'+n,'reach-panorama:'+n,'reach-'+n,n];for(const t of tries){const c=new BroadcastChannel(t);c.onmessage=e=>{c.close();ok(JSON.parse(JSON.stringify(e.data)))}};setTimeout(()=>ok(null),3000)})`);
  writeFileSync(resolve(out, mode + '.json'), JSON.stringify({ rows, orientation, errors }, null, 1));
  console.log(JSON.stringify(orientation)?.slice(0, 900), JSON.stringify(rows.at(-1)), JSON.stringify(errors));
});
