// Names what stalls the return: node hitch.mjs [start second] [seconds] [all]. CPU profile of one page; prints the longest tasks' functions.
import { setTimeout as delay } from 'node:timers/promises';
import { R3, bench, single } from './bench.mjs';
const [from = 185, seconds = 25] = process.argv.slice(2, 4).map(Number), all = process.argv[4] === 'all';
await bench({ dist: R3, profile: 'cosmic-120-20-120-x1-s0', layout: single() }, async ({ lead, hold, cdp }) => {
  for (const t of all ? [0, 30, 55, 60, 70, 100, 130, from] : [from]) await hold(t, 30); // all: the way out first, as in a real journey
  await lead.js(`(()=>{window.__gaps=[];let last=0,n=-1;const f=t=>{const s=__reachCosmic.status();if(s.frames!==n){if(last&&t-last>30)__gaps.push([+s.clock.toFixed(2),+(t-last).toFixed(1),JSON.stringify(s.memory)]);last=t;n=s.frames}requestAnimationFrame(f)};requestAnimationFrame(f)})()`);
  await cdp.call('Profiler.enable', {}, lead.sessionId); await cdp.call('Profiler.start', {}, lead.sessionId);
  await lead.js('__reachCosmic.hold(null)'); await delay(seconds * 1000);
  const { profile } = await cdp.call('Profiler.stop', {}, lead.sessionId);
  console.log('gaps', JSON.stringify(await lead.js('__gaps')));
  const nodes = new Map(profile.nodes.map(n => [n.id, n])), parent = new Map(); for (const n of profile.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
  // Runs of one busy stretch: samples between idle ones.
  let run = [], ms = 0; const runs = [];
  profile.samples.forEach((id, i) => { const name = nodes.get(id).callFrame.functionName; if (name === '(idle)' || name === '(program)') { if (ms > 25) runs.push([ms, run]); run = []; ms = 0; } else { run.push([id, profile.timeDeltas[i] / 1e3]); ms += profile.timeDeltas[i] / 1e3; } });
  for (const [total, list] of runs.toSorted((a, b) => b[0] - a[0]).slice(0, 4)) {
    const sum = new Map(); for (const [id, d] of list) { const seen = new Set(); for (let k = id; k; k = parent.get(k)) { const f = nodes.get(k).callFrame, key = f.functionName + '@' + f.lineNumber + ':' + f.columnNumber; if (!seen.has(key)) { seen.add(key); sum.set(key, (sum.get(key) ?? 0) + d); } } }
    console.log(total.toFixed(0) + ' ms', [...sum].sort((a, b) => b[1] - a[1]).slice(0, 16).map(([k, v]) => k + ' ' + v.toFixed(0)).join(' | '));
  }
});
