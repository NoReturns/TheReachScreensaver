// SAT-05 investigation: what the JS heap retains across S2 corridor rebuilds. Two heap snapshots, after `--warm` and after
// `--warm + --more` rebuilds (each after a forced collection), compared by constructor: count and self size.
//   node heapdiff.mjs [--build host-s3d] [--warm 30] [--more 60] [--retainers WebGLProgram]
// Writes artifacts/v18-saturn-rings/reports/heapdiff-<build>.json. Headless browser evidence.
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { artifacts, openSession } from './session.mjs';

const args = process.argv.slice(2);
const option = (name, fallback) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : fallback; };
const build = option('build', 'host-s3d'), warm = Number(option('warm', '30')), more = Number(option('more', '60'));
const settle = async page => { await page.js('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), 0'); };
async function rebuild(page) {
  await page.js(`setTimeout(() => { __saturn.rebuild(60000); }, 0), 0`);
  for (let i = 0; i < 12; i++) { try { await settle(page); return; } catch { await new Promise(r => setTimeout(r, 5000)); } }
  throw new Error('page did not recover');
}
async function snapshot(session, page) {
  await session.cdp.call('HeapProfiler.collectGarbage', {}, page.sessionId);
  let text = '';
  const onChunk = (p, sid) => { if (sid === page.sessionId) text += p.chunk; };
  session.cdp.on('HeapProfiler.addHeapSnapshotChunk', onChunk);
  await session.cdp.call('HeapProfiler.takeHeapSnapshot', { reportProgress: false, captureNumericValue: false }, page.sessionId);
  session.cdp.off?.('HeapProfiler.addHeapSnapshotChunk', onChunk);
  const snap = JSON.parse(text);
  const meta = snap.snapshot.meta, fields = meta.node_fields, width = fields.length;
  const typeNames = meta.node_types[0], iType = fields.indexOf('type'), iName = fields.indexOf('name'), iSize = fields.indexOf('self_size');
  const byKey = new Map();
  for (let i = 0; i < snap.nodes.length; i += width) {
    const type = typeNames[snap.nodes[i + iType]];
    const name = type === 'object' || type === 'closure' || type === 'native' ? snap.strings[snap.nodes[i + iName]] : '(' + type + ')';
    const entry = byKey.get(name) ?? [0, 0];
    entry[0]++; entry[1] += snap.nodes[i + iSize];
    byKey.set(name, entry);
  }
  // Retainer chains of a few objects of the type under investigation (--retainers WebGLProgram).
  const target = option('retainers', '');
  const chains = [];
  if (target) {
    const ef = meta.edge_fields, ew = ef.length, edgeTypes = meta.edge_types[0];
    const iEdges = fields.indexOf('edge_count'), eType = ef.indexOf('type'), eName = ef.indexOf('name_or_index'), eTo = ef.indexOf('to_node');
    const nameOf = n => snap.strings[snap.nodes[n + iName]];
    const retainers = new Map();
    let e = 0;
    for (let n = 0; n < snap.nodes.length; n += width) {
      for (let k = 0; k < snap.nodes[n + iEdges]; k++, e += ew) {
        const to = snap.edges[e + eTo], type = edgeTypes[snap.edges[e + eType]];
        if (type === 'weak') continue;
        const label = type === 'element' || type === 'hidden' ? '[' + snap.edges[e + eName] + ']' : snap.strings[snap.edges[e + eName]];
        if (!retainers.has(to)) retainers.set(to, []);
        retainers.get(to).push([n, label]);
      }
    }
    const hits = [];
    const objectType = typeNames.indexOf('object');
    for (let n = 0; n < snap.nodes.length; n += width) if (nameOf(n) === target) hits.push(n);
    hits.splice(0, Math.max(0, hits.length - 4));
    for (const start of hits) {
      const chain = [];
      let n = start;
      const seen = new Set([n]);
      for (let depth = 0; depth < 16; depth++) {
        const r = (retainers.get(n) ?? []).find(([m]) => !seen.has(m));
        if (!r) break;
        chain.push(nameOf(r[0]).slice(0, 60) + ' .' + String(r[1]).slice(0, 40));
        n = r[0]; seen.add(n);
      }
      chains.push(chain);
    }
  }
  byKey.chains = chains;
  return byKey;
}
const session = await openSession({ build, size: [1280, 720] });
const record = { build, warm, more, evidence: 'headless Edge heap snapshots of the S2 fixture' };
try {
  const page = await session.openPage('treatment=c&hold=1&card=0');
  await session.cdp.call('HeapProfiler.enable', {}, page.sessionId);
  for (let i = 0; i < warm; i++) await rebuild(page);
  const a = await snapshot(session, page);
  for (let i = 0; i < more; i++) await rebuild(page);
  const b = await snapshot(session, page);
  const rows = [];
  for (const key of new Set([...a.keys(), ...b.keys()])) {
    const [ca, sa] = a.get(key) ?? [0, 0], [cb, sb] = b.get(key) ?? [0, 0];
    if (cb !== ca || sb !== sa) rows.push({ key: key.slice(0, 80), count: cb - ca, bytes: sb - sa });
  }
  rows.sort((x, y) => Math.abs(y.bytes) - Math.abs(x.bytes));
  record.retainers = b.chains;
  for (const c of b.chains) console.log('retained by: ' + c.join('  <-  '));
  const total = rows.reduce((s, r) => s + r.bytes, 0);
  record.totalBytes = total; record.bytesPerRebuild = total / more; record.top = rows.slice(0, 40);
  console.log('bytes per rebuild', (total / more).toFixed(0));
  for (const r of rows.slice(0, 20)) console.log(String(r.bytes).padStart(9), String(r.count).padStart(6), r.key);
} finally {
  await writeFile(resolve(artifacts, 'reports', `heapdiff-${build}.json`), JSON.stringify(record, null, 1));
  await session.close();
}
