// R3 against the accepted R2 captures at the same distances: node compare.mjs <single|panorama>. Run reference.mjs first.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PANORAMA, R3, bench, root, single } from './bench.mjs';
import { DEFAULTS, createPath, pchip } from './path.js';
const mode = process.argv[2] ?? 'single', out = resolve(root, 'cosmic-journey/compare'), L = Math.log10;
mkdirSync(out, { recursive: true });
const { rows } = JSON.parse(readFileSync(resolve(root, 'cosmic-journey/r2-reference', mode + '.json'), 'utf8')), { span, end } = rows.at(-1).path;
// R2's own curve: distance from the centre of its web until it passes Earth, then distance from Earth.
const r2 = pchip([[0, 0], [.10, L(.2)], [.20, .95], [.29, 1.85], [.40, 2.18], [.54, 2.60], [.64, 3.08], [.74, 3.62], [.82, L(span)], [.87, L(span + 1600)], [.97, L(end) - .02], [1, L(end)]]);
await bench({ dist: R3, profile: 'cosmic-120-20-120-x1-s0', layout: mode === 'single' ? single() : PANORAMA }, async ({ pages, lead, hold, errors }) => {
  await hold(120, 5);
  const path = createPath(DEFAULTS, await lead.js('__reachCosmic.status().end')), list = [];
  for (const { u } of rows) {
    if (u > .64 && u < .9) continue; // here R2 is inside the sphere near Earth, R3 already outside the web: no equal distance
    const l = u <= .64 ? r2(u) : L(10 ** r2(u) - span);
    let a = 0, b = 120; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; path.at(m).log < l ? a = m : b = m; }
    await hold(b, 24);
    for (const p of pages) writeFileSync(resolve(out, `${mode}-u${u.toFixed(2)}-${p.id}.png`), await p.shot());
    const s = await lead.js('__reachCosmic.status()'); list.push({ u, t: +b.toFixed(2), l: +l.toFixed(3), layers: s.layers });
  }
  writeFileSync(resolve(out, mode + '.json'), JSON.stringify({ list, errors }, null, 1)); console.log(JSON.stringify(list), JSON.stringify(errors));
});
