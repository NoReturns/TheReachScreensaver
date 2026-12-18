// One short native WebView2 window (not fullscreen) of the packaged R3 host: node native-window.mjs. 20+5+20 s at 5x with a disposable profile.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { evaluate, poll } from '../../DeveloperTools/native/cdp.mjs';
import { nativeRun } from '../../DeveloperTools/native/native-harness.mjs';
import { R3, root } from './bench.mjs';
const out = resolve(root, 'cosmic-journey/validation');
await nativeRun(resolve(R3, '..'), async ({ clients: [c], pages }) => {
  const js = e => evaluate(c, e), seen = new Set(), errors = [];
  await poll(() => js('!!window.__reachCosmic?.status().ready').catch(() => false), 'R3 ready', 60000);
  const s = await poll(async () => { const s = await js('(s=>({phase:s.phase,clock:s.clock,begun:s.begun,error:s.error,lost:s.lost,disposed:s.disposed,frames:s.frames,l:s.l,time:s.time}))(__reachCosmic.status())'); seen.add(s.phase); return s.phase === 'complete' && s.disposed ? s : null; }, 'completion', 60000);
  errors.push(...c.events.filter(e => /exception/i.test(e.method ?? '')));
  const r = { evidence: 'native WebView2 window', url: pages[0].url.replace(/^(https:..[^/]+).*/, '$1'), size: await js('[innerWidth,innerHeight,devicePixelRatio]'), gpu: await js(`(()=>{const g=document.createElement('canvas').getContext('webgl2'),e=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(e.UNMASKED_RENDERER_WEBGL)})()`), seen: [...seen], final: s, errors };
  writeFileSync(resolve(out, 'native-window.json'), JSON.stringify(r, null, 1)); console.log(JSON.stringify(r));
  assert.ok(!s.error && !s.lost); for (const p of ['outward', 'observation', 'return', 'complete']) assert.ok(seen.has(p), p);
}, { workRoot: resolve(root, 'cosmic-journey/native'), displays: ['window'], args: ['--reach-dev-astronomy', '/w'], staged: true, windowed: true, profileFolder: 'WebView2TimingPilot',
  origin: 'https://reach-astronomy.example/', environment: { REACH_DEV_TIMING_PROFILE: 'cosmic-20-5-20-x5-s0' } });
