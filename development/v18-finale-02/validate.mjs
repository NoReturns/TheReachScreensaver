// Bounded headless checks of the R3 candidate. Output: artifacts/v18-integration/cosmic-journey/validation.
//   node validate.mjs checks    repeatability, restoration, the way back, completion, disposal and reload (one 1280x720 page)
//   node validate.mjs slices    three displays against one page that draws the whole desktop
//   node validate.mjs play r3   one real-time 120+20+120 s journey on three displays: frame pacing, clocks, memory
//   node validate.mjs play r2   the accepted R2 the same way (20 s flight, encounter, 100 s pull-back), for comparison
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { promisify } from 'node:util';
import { gpuSample } from '../../DeveloperTools/native/cdp.mjs';
import { PANORAMA, R2, R3, bench, root, single } from './bench.mjs';
const [mode, which = 'r3'] = process.argv.slice(2), out = resolve(root, 'cosmic-journey/validation');
mkdirSync(out, { recursive: true });
const save = (name, x) => writeFileSync(resolve(out, name + '.json'), JSON.stringify(x, null, 1));
const PROFILE = 'cosmic-120-20-120-x1-s0';
/** Compares two PNGs inside the page: mean difference of 255, and the share of pixels that differ by more than 24. */
const diff = (page, a, b, crop) => page.js(`(async()=>{const load=async s=>createImageBitmap(await (await fetch('data:image/png;base64,'+s)).blob());
 const a=await load('${a.toString('base64')}'),b=await load('${b.toString('base64')}'),w=a.width,h=a.height,read=(i,x,y)=>{const c=new OffscreenCanvas(w,h).getContext('2d',{willReadFrequently:true});c.drawImage(i,-x,-y);return c.getImageData(0,0,w,h).data};
 const p=read(a,0,0),q=read(b,${crop?.[0] ?? 0},${crop?.[1] ?? 0});let sum=0,far=0;for(let i=0;i<p.length;i+=4){const d=Math.max(Math.abs(p[i]-q[i]),Math.abs(p[i+1]-q[i+1]),Math.abs(p[i+2]-q[i+2]));sum+=d;if(d>24)far++}
 return {mean:+(sum/(w*h)).toFixed(4),far:+(far/(w*h)).toFixed(6)}})()`);

if (mode === 'checks') {
  const times = [2, 14, 25, 33, 41, 50, 60, 73, 84, 92, 99, 106, 112, 118, 130], shots = {}, r = { repeat: {}, back: {}, errors: [] };
  const take = async (p, hold, t) => { await hold(t, 30); await p.js(`document.querySelectorAll('body>div').forEach(e=>{if(e.style.bottom==='7vh')e.style.visibility='hidden'})`); return p.shot(); };
  await bench({ dist: R3, profile: PROFILE, layout: single(1280, 720) }, async ({ lead: p, hold, errors }) => {
    for (const t of times) shots[t] = await take(p, hold, t);
    r.errors.push(...errors);
  });
  // A new process, another order: each moment must come back from its time alone.
  await bench({ dist: R3, profile: PROFILE, layout: single(1280, 720) }, async ({ lead: p, hold, errors }) => {
    for (const t of times.toReversed()) r.repeat[t] = await diff(p, await take(p, hold, t), shots[t]);
    for (const t of times.filter(t => t <= 106)) r.back[t] = await diff(p, await take(p, hold, 260 - t), shots[t]);
    const status = () => p.js('__reachCosmic.status()'), before = await status();
    await p.js('__reachCosmic.hold(259.5)'); await delay(300); await p.js('__reachCosmic.hold(null)');
    for (let i = 0; i < 40 && (await status()).phase !== 'complete'; i++) await delay(100);
    await delay(300);
    const after = await status(); r.complete = { phase: after.phase, clock: after.clock, disposed: after.disposed, before: before.memory, after: after.memory, l: after.l, lost: after.lost };
    assert.equal(after.phase, 'complete'); assert.equal(after.disposed, 1); assert.ok(after.memory.textures < before.memory.textures);
    const frames = after.frames; await delay(400); assert.ok((await status()).frames > frames, 'Earth stays on screen after the journey');
    await p.js('__reachCosmic.hold(99)'); for (let i = 0; i < 100 && !(await status()).ready; i++) await delay(100);
    r.reload = await diff(p, await take(p, hold, 99), shots[99]);
    await p.js('__reachCosmic.dispose()'); await delay(200); r.closed = { memory: (await status()).memory, nodes: await p.js(`document.querySelectorAll('body>div[style*="7vh"]').length`) };
    r.storage = await p.js('Object.keys(localStorage).length'); r.errors.push(...errors);
  });
  // The start second in the profile opens the journey at that moment, and playback speed multiplies the clock.
  await bench({ dist: R3, profile: 'cosmic-120-20-120-x10-s60', layout: single(1280, 720) }, async ({ lead: p }) => {
    const s = () => p.js('[__reachCosmic.status().clock,performance.now()]');
    for (let i = 0; i < 100 && (await s())[0] <= 60; i++) await delay(20);
    const a = await s(); await delay(2000); const b = await s(); r.speed = { from: a[0], rate: (b[0] - a[0]) / (b[1] - a[1]) * 1000 };
    assert.ok(a[0] >= 60 && a[0] < 70); assert.ok(Math.abs(r.speed.rate - 10) < .6, 'rate ' + r.speed.rate);
  });
  save('checks', r); console.log(JSON.stringify(r, null, 1));
}
if (mode === 'slices') {
  const full = { id: 'DESKTOP', dpr: 1, primary: false, bounds: { x: -3840, y: -720, width: 8320, height: 2160 } }, r = {};
  await bench({ dist: R3, profile: PROFILE, layout: [...PANORAMA, full] }, async ({ pages, lead, hold, errors }) => {
    for (const p of pages) await p.js(`document.querySelectorAll('body>div').forEach(e=>{if(e.style.bottom==='7vh')e.style.visibility='hidden'})`);
    for (const t of [15, 52, 85, 97, 108, 116, 130]) {
      await hold(t, 30); const shots = {}; for (const p of pages) shots[p.id] = await p.shot();
      r[t] = {}; for (const p of pages.slice(0, 3)) r[t][p.id] = await diff(lead, shots[p.id], shots.DESKTOP, [p.bounds.x + 3840, p.bounds.y + 720]);
      console.log(t, JSON.stringify(r[t]));
    }
    r.status = await Promise.all(pages.map(p => p.js('(({viewOffset,compositionShiftX,sequence,primary})=>({viewOffset,compositionShiftX,sequence,primary}))(__reachPanoramaStatus())'))); r.errors = errors;
  });
  save('slices', r);
  for (const [t, d] of Object.entries(r)) if (+t) for (const [id, x] of Object.entries(d)) assert.ok(x.mean < 2 && x.far < .02, `slice ${id} at ${t}: ${JSON.stringify(x)}`);
  console.log(JSON.stringify(r.errors));
}
if (mode === 'play') {
  const exec = promisify(execFile), r3 = which === 'r3', api = r3 ? '__reachCosmic' : '__reachFinale', T = r3 ? 266 : 108;
  const memory = async () => { const { stdout } = await exec('powershell.exe', ['-NoProfile', '-Command', `$o=Get-CimInstance Win32_OperatingSystem;$p=@(Get-CimInstance Win32_Process -Filter "Name='msedge.exe'"|?{$_.CommandLine -like '*cosmic-journey*profile-*'});$t=$p.ProcessId;` +
    `$all=Get-CimInstance Win32_Process -Filter "Name='msedge.exe'";$ids=@($all|?{$t -contains $_.ProcessId -or $t -contains $_.ParentProcessId}).ProcessId|select -Unique;$s=@(Get-Process -Id $ids -EA SilentlyContinue);` +
    `[pscustomobject]@{privateMB=[int](($s|measure PrivateMemorySize64 -Sum).Sum/1MB);processes=$s.Count;commitGB=[math]::Round(($o.TotalVirtualMemorySize-$o.FreeVirtualMemory)/1MB,2);limitGB=[math]::Round($o.TotalVirtualMemorySize/1MB,2);availableGB=[math]::Round($o.FreePhysicalMemory/1MB,2)}|ConvertTo-Json -Compress`], { windowsHide: true }); return { ...JSON.parse(stdout), gpu: await gpuSample() }; };
  const r = { which, baseline: await memory(), memory: [], samples: [], errors: null }, stage = l => l < -8 ? 'solar' : l < -3 ? 'stars' : l < -.8 ? 'milkyway' : l < .5 ? 'localgroup' : l < 1.6 ? 'galaxies' : l < 2.9 ? 'web' : l < 3.9 ? 'sky' : 'horizon';
  await bench({ dist: r3 ? R3 : R2, profile: r3 ? PROFILE : 'cmb-journey-20-100', layout: PANORAMA, api }, async ({ pages, lead, errors, startupMs }) => {
    const gaps = Object.fromEntries(pages.map(p => [p.id, {}])); let next = 0; r.startupMs = startupMs;
    // Time between new frames of the journey itself, not of the browser.
    await Promise.all(pages.map(p => p.js(`(()=>{window.__gaps=[];let last=0,n=-1;const f=t=>{const s=${api}.status();if(s.frames!==n){if(last)__gaps.push(t-last);last=t;n=s.frames}requestAnimationFrame(f)};requestAnimationFrame(f)})()`)));
    for (const limit = performance.now() + (T + 240) * 1000; performance.now() < limit;) {
      const all = await Promise.all(pages.map(p => p.js(`(s=>({clock:s.clock,frames:s.frames,l:s.l,u:s.u,ready:s.ready,disposed:s.disposed,lost:s.lost,memory:s.memory,error:s.error,gaps:__gaps.splice(0)}))(${api}.status())`)));
      const s = all[pages.indexOf(lead)], name = r3 ? (s.clock > 140 ? 'back-' : '') + stage(s.l) : s.clock <= 0 ? 'flight' : s.u < .29 ? 'galaxies' : s.u < .6 ? 'web' : s.u < .82 ? 'sky' : 'horizon';
      all.forEach((x, i) => (gaps[pages[i].id][name] ??= []).push(...x.gaps));
      r.samples.push({ clock: s.clock, name, spread: Math.max(...all.map(x => x.clock)) - Math.min(...all.map(x => x.clock)), frames: all.map(x => x.frames), lost: all.some(x => x.lost), memory: s.memory, disposed: all.map(x => x.disposed) });
      if (s.clock >= next && (s.clock > 0 || !next)) { next = s.clock + 25; r.memory.push({ clock: +s.clock.toFixed(1), name, ...await memory() }); }
      if (s.clock >= T) break;
      await delay(1000);
    }
    const stat = v => { const s = v.toSorted((a, b) => a - b), q = p => +(s[Math.min(s.length - 1, Math.floor(p * s.length))] ?? 0).toFixed(1); return { n: s.length, p50: q(.5), p95: q(.95), p99: q(.99), max: q(1), over50: s.filter(x => x > 50).length }; };
    r.pacing = Object.fromEntries(Object.entries(gaps).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).map(([n, g]) => [n, stat(g)]))]));
    r.maxClockSpreadMs = Math.round(1000 * Math.max(...r.samples.filter(s => s.clock > 0).map(s => s.spread)));
    r.frozen = r.samples.slice(1).filter((s, i) => s.frames.some((f, k) => f <= r.samples[i].frames[k])).map(s => s.clock); r.last = r.samples.at(-1); r.errors = errors;
  });
  await delay(5000); r.after = await memory(); save('play-' + which, r);
  for (const [k, v] of Object.entries(r.pacing)) console.log(k, Object.entries(v).map(([n, s]) => `${n} ${s.p50}/${s.p95}/${s.max} >50:${s.over50}`).join(' | '));
  console.log(JSON.stringify({ spread: r.maxClockSpreadMs, frozen: r.frozen, baseline: r.baseline, after: r.after, startupMs: r.startupMs, last: r.last, errors: r.errors })); r.memory.forEach(m => console.log(JSON.stringify(m)));
}
