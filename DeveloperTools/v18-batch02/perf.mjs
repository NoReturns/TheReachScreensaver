// Frame pacing, preparation time and memory of the candidate on the ordinary desktop. Headless, same GPU path as the app.
//   node perf.mjs [--displays] [--size 1920x1080] [--build host] [subject...]      controls = Arrokoth and Comet 67P, accepted irregular bodies
import { execFileSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { artifacts, openSession } from './session.mjs';
const args = process.argv.slice(2), option = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args.splice(i, 2)[1] : d; };
const size = option('size', '1920x1080').split('x').map(Number), build = option('build', 'host');
const displays = args.includes('--displays'), subjects = args.filter(a => !a.startsWith('--'));
const observation = 300, holds = { didymos: 172, hyperion: 146, chariklo: 154, arrokoth: 48, comet67p: 48 };
const script = `param([int]$root)
$os = Get-CimInstance Win32_OperatingSystem; $mem = Get-CimInstance Win32_PerfFormattedData_PerfOS_Memory
$all = Get-CimInstance Win32_Process | Select-Object ProcessId, ParentProcessId
$ids = @($root); do { $n = $ids.Count; $ids = @($ids + @($all | Where-Object { $_.ParentProcessId -in $ids -and $_.ProcessId -notin $ids } | ForEach-Object ProcessId)) } while ($ids.Count -gt $n)
$p = @(if ($root) { Get-Process -Id $ids -ErrorAction SilentlyContinue })
$gpu = @{ Dedicated = 0; Shared = 0 }; $own = 0
try { (Get-Counter '\\GPU Adapter Memory(*)\\Dedicated Usage','\\GPU Adapter Memory(*)\\Shared Usage' -ErrorAction Stop).CounterSamples | ForEach-Object { if ($_.Path -like '*dedicated*') { $gpu.Dedicated += $_.CookedValue } else { $gpu.Shared += $_.CookedValue } } } catch {}
if ($root) { try { (Get-Counter '\\GPU Process Memory(*)\\Dedicated Usage' -ErrorAction Stop).CounterSamples | ForEach-Object { if ($_.InstanceName -match 'pid_(\\d+)_' -and [int]$Matches[1] -in $ids) { $own += $_.CookedValue } } } catch {} }
[pscustomobject]@{ ramMB = [int]($os.TotalVisibleMemorySize/1kb); freeMB = [int]($os.FreePhysicalMemory/1kb); commitMB = [int]($mem.CommittedBytes/1mb); commitLimitMB = [int]($mem.CommitLimit/1mb)
 pageReadsPerSec = $mem.PageReadsPersec; cpuPercent = (Get-CimInstance Win32_PerfFormattedData_PerfOS_Processor -Filter "Name='_Total'").PercentProcessorTime
 gpuDedicatedMB = [int]($gpu.Dedicated/1mb); gpuSharedMB = [int]($gpu.Shared/1mb); processes = $p.Count
 privateMB = [int](($p | Measure-Object PrivateMemorySize64 -Sum).Sum/1mb); workingMB = [int](($p | Measure-Object WorkingSet64 -Sum).Sum/1mb); ownGpuMB = [int]($own/1mb) } | ConvertTo-Json -Compress`;
await writeFile(resolve(artifacts, 'sample.ps1'), script);
const sample = (pid = 0) => JSON.parse(execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', resolve(artifacts, 'sample.ps1'), String(pid)], { encoding: 'utf8' }));
const report = { size, displays, observation, runs: [] };
for (const subject of subjects.length ? subjects : ['arrokoth', 'comet67p', 'didymos', 'hyperion', 'chariklo']) {
  const D = holds[subject], run = { subject, before: sample(), windows: [], preparation: [] };
  const session = await openSession({ subject, size, observation, build });
  try {
    const open = async () => displays ? await session.openDisplays() : { middle: await session.openPage() };
    let set = await open();
    for (const [pass, label] of [[0, 'first visit'], [1, 'second start']]) {
      if (pass) { for (const p of [set.middle, set.left, set.right]) await p?.retire(); set = await open(); }
      const page = set.middle;
      await session.toCruise(page);
      const go = async (name, from, seconds) => {
        await page.seek(from); await delay(name === 'arrival' ? 0 : 1500);
        const starts = {};
        for (const [k, p] of Object.entries(set)) starts[k] = await p.js('performance.now()');
        await page.js('__reachTiming.hold(false)'); await delay(seconds * 1000); await page.js('__reachTiming.hold(true)');
        page.setNow(page.now() + seconds);
        const w = { pass: label, name };
        for (const [k, p] of Object.entries(set)) w[k] = await p.js(`(() => { const f = __s2probe.frames, s = [], cpu = [];
          for (let i = 0; i < f.length; i += 3) if (f[i] >= ${starts[k]}) { s.push(f[i]); cpu.push(f[i + 1]); }
          const g = s.slice(1).map((t, i) => t - s[i]).sort((a, b) => a - b), G = __s2probe.gpu, gpu = [];
          for (let i = 0; i < G.length; i += 2) if (G[i] >= ${starts[k]}) gpu.push(G[i + 1]);
          gpu.sort((a, b) => a - b); cpu.sort((a, b) => a - b); const q = (a, p) => a.length ? +a[Math.min(a.length - 1, Math.floor(p * a.length))].toFixed(1) : null;
          return { frames: s.length, p50: q(g, .5), p95: q(g, .95), p99: q(g, .99), max: q(g, 1), over50: g.filter(x => x > 50).length, over100: g.filter(x => x > 100).length,
            cpuP95: q(cpu, .95), cpuMax: q(cpu, 1), gpuP50: q(gpu, .5), gpuP95: q(gpu, .95), gpuMax: q(gpu, 1),
            slow: __s2probe.slow.filter(c => c.at >= ${starts[k]} && c.ms > 8).slice(0, 6) }; })()`);
        run.windows.push(w);
        const m = w.middle; console.log(subject, label, name, `p50 ${m.p50} p95 ${m.p95} p99 ${m.p99} max ${m.max} ms, over 50 ms ${m.over50}; gpu ${m.gpuP50}/${m.gpuP95}/${m.gpuMax}; cpu ${m.cpuP95}/${m.cpuMax}`);
      };
      await go('arrival', -7, 12);
      await go('demonstration', D * .6, subject === 'didymos' ? 24 : 12);
      if (!pass) { await go('demonstration end', D - 8, 16); await go('observation', D + 60, 15); run.during = sample(session.browserPid); await go('departure', observation - 2, 14); }
      run.preparation.push({ pass: label, layers: await page.js(`__reachReadiness.snapshot().filter(x => /^(layer|irregular):/.test(x.subject)).map(x => ({ subject: x.subject, ...x.milestones, ...x.notes }))`) });
    }
    run.errors = session.errors;
  } catch (e) { run.failure = String(e.stack); console.log(run.failure); } finally { await session.close(); }
  await delay(3000); run.after = sample(); report.runs.push(run);
  console.log(subject, 'memory', JSON.stringify(run.during));
  await writeFile(resolve(artifacts, `performance-${displays ? 'three-displays' : 'one-display'}.json`), JSON.stringify(report, null, 1));
}
