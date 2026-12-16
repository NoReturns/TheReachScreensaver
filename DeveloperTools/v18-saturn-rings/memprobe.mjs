// Memory of the headless browser process tree for the control and each budget, with system-wide context.
//   node memprobe.mjs [--build host] [--budgets control,15000,60000,120000] [--pose saturn-graze@30]
//   node memprobe.mjs --build host-s2 --budgets s1sheet,a,b,c --pose traverse@125      (S2: S1 renderer alone, then each treatment)
// Reads only: Windows process counters (private bytes, working sets), per-process GPU memory counters and system memory,
// before launch, at a held steady pose, and after close. Nothing is closed, cleared or reclaimed. The tree is identified by
// its disposable --user-data-dir. Headless Edge, not the host's WebView2: indicative of the page's incremental cost only.
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { artifacts, openSession } from './session.mjs';

const args = process.argv.slice(2);
const option = (name, fallback) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : fallback; };
const build = option('build', 'host'), budgets = option('budgets', 'control,15000,60000,120000').split(',');
const [fixture, t] = option('pose', 'saturn-graze@30').split('@');

const SYSTEM = `$os = Get-CimInstance Win32_OperatingSystem; $pf = Get-CimInstance Win32_PerfFormattedData_PerfOS_Memory
[pscustomobject]@{ totalMB = [math]::Round($os.TotalVisibleMemorySize / 1024); availableMB = [math]::Round($pf.AvailableMBytes);
  committedMB = [math]::Round($pf.CommittedBytes / 1MB); commitLimitMB = [math]::Round($pf.CommitLimit / 1MB); pagesPerSec = $pf.PagesPerSec } | ConvertTo-Json -Compress`;
const tree = pid => `$root = Get-CimInstance Win32_Process -Filter "ProcessId=${pid}"
$dir = [regex]::Match($root.CommandLine, '--user-data-dir=(\\S+)').Groups[1].Value
$procs = Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($dir) }
$gpu = @{}; try { (Get-Counter '\\GPU Process Memory(*)\\Dedicated Usage','\\GPU Process Memory(*)\\Shared Usage' -ErrorAction Stop).CounterSamples | ForEach-Object {
  if ($_.InstanceName -match '^pid_(\\d+)_') { $k = $matches[1] + '|' + ($_.Path -replace '.*\\\\', ''); $gpu[$k] = [double]$gpu[$k] + $_.CookedValue } } } catch {}
@($procs | ForEach-Object { $p = Get-Process -Id $_.ProcessId -ErrorAction SilentlyContinue
  $type = [regex]::Match($_.CommandLine, '--type=(\\S+)').Groups[1].Value; if (!$type) { $type = 'browser' }
  [pscustomobject]@{ pid = $_.ProcessId; type = $type; privateMB = [math]::Round($p.PrivateMemorySize64 / 1MB, 1); workingSetMB = [math]::Round($p.WorkingSet64 / 1MB, 1);
    gpuDedicatedMB = [math]::Round([double]$gpu["$($_.ProcessId)|dedicated usage"] / 1MB, 1); gpuSharedMB = [math]::Round([double]$gpu["$($_.ProcessId)|shared usage"] / 1MB, 1) } }) | ConvertTo-Json -Compress`;
const ps = script => JSON.parse(execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], { encoding: 'utf8' }));
const sum = (list, key) => Math.round(list.reduce((s, p) => s + p[key], 0) * 10) / 10;

const rows = [];
for (const budget of budgets) {
  const before = ps(SYSTEM);
  const session = await openSession({ build, size: [1920, 1080] });
  let steady, procs;
  try {
    const s2 = fixture === 'traverse';
    const query = s2 ? (budget === 's1sheet' ? 'treatment=b&l0=sheet&hold=1&card=0' : `treatment=${budget}&hold=1&card=0`)
      : budget === 'control' ? 'mode=control&hold=1&card=0' : `mode=candidate&hold=1&card=0&swarms=${budget}`;
    const page = await session.openPage(query);
    await page.js(s2 ? `__saturn.seek(${Number(t)}), 0` : `__saturn.seek(${JSON.stringify(fixture)}, ${Number(t)})`);
    await delay(15000);
    procs = [].concat(ps(tree(session.browserPid)));
    steady = ps(SYSTEM);
  } finally { await session.close(); }
  await delay(5000);
  const after = ps(SYSTEM);
  const row = { budget, pose: `${fixture}@${t}`, before, steady, after, processes: procs,
    privateMB: sum(procs, 'privateMB'), workingSetMB: sum(procs, 'workingSetMB'), gpuDedicatedMB: sum(procs, 'gpuDedicatedMB'), gpuSharedMB: sum(procs, 'gpuSharedMB') };
  rows.push(row);
  console.log(budget, 'private', row.privateMB, 'ws', row.workingSetMB, 'gpuDed', row.gpuDedicatedMB, 'gpuShared', row.gpuSharedMB,
    'gpuProc', JSON.stringify(procs.filter(p => p.type === 'gpu-process').map(p => [p.privateMB, p.gpuDedicatedMB])),
    'avail', before.availableMB, '->', steady.availableMB, '->', after.availableMB, 'commit', before.committedMB, '/', before.commitLimitMB);
}
await mkdir(resolve(artifacts, 'reports'), { recursive: true });
const file = resolve(artifacts, 'reports', `memprobe-${build}.json`);
await writeFile(file, JSON.stringify(rows, null, 1));
console.log('Wrote', file);
