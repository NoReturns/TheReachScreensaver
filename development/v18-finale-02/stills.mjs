// Stills at given seconds of a 120+20+120 journey: node stills.mjs <name> <single|panorama> 0,10,20 [profile]
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PANORAMA, R3, bench, root, single } from './bench.mjs';
const [name, mode, list, profile = 'cosmic-120-20-120-x1-s0'] = process.argv.slice(2), out = resolve(root, 'cosmic-journey', name);
mkdirSync(out, { recursive: true });
await bench({ dist: R3, profile, layout: mode === 'single' ? single() : PANORAMA }, async ({ pages, lead, hold, errors, startupMs, requests }) => {
  console.log('startup', startupMs, 'missing', [...requests].filter(r => r.startsWith('404')));
  for (const t of list.split(',').map(Number)) {
    await hold(t, 24); // the application reviews its galaxies and stars every 0.12 s
    for (const p of pages) writeFileSync(resolve(out, `t${t.toFixed(1).padStart(5, '0')}-${p.id}.png`), await p.shot());
    const s = await lead.js('__reachCosmic.status()');
    if (s.error || s.programs?.length) throw new Error(JSON.stringify(s));
    console.log(t, 'l', s.l.toFixed(2), JSON.stringify(s.layers), JSON.stringify(s.drawn));
  }
  console.log('errors', JSON.stringify(errors));
});
