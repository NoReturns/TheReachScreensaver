"""Stage isolated R30 timing instrumentation on the retained R29 fixture."""
import json
from pathlib import Path
import shutil
import uuid

from r28_prepare import DEV, ROOT, digest, replace_once


HOST_METHOD = r'''        private async Task CaptureR30()
        {
            const int warm = 12, measured = 96, periodMs = 250;
            var windows = _windows.OrderBy(w => w.Display.Bounds.X).ToArray();
            File.WriteAllText(Path.Combine(_metrics, "r30-environment.json"), JsonSerializer.Serialize(new
            {
                sessionId = _session, fixtureId = _fixtureId, webViewRuntime = _environment?.BrowserVersionString,
                initialStateKey = windows[0].StateKey, initialStatuses = windows.Select(w => w.LastStatus),
                layout = new { desktop = _layout.VirtualBounds,
                    displays = _layout.Displays.Select(d => new { d.Name, d.Bounds, d.DpiX, d.DpiY, d.IsPrimary }) },
                warm, measured, periodMs
            }));
            var clock = System.Diagnostics.Stopwatch.StartNew();
            double dueMs = 0;
            for (var tick = 0; tick < warm + measured; tick++)
            {
                var delay = dueMs - clock.Elapsed.TotalMilliseconds;
                if (delay > 0) await Task.Delay((int)Math.Ceiling(delay));
                var batchStartMs = clock.Elapsed.TotalMilliseconds;
                var utc = DateTimeOffset.UtcNow;
                string? state = null;
                foreach (var window in windows)
                {
                    var submitMs = clock.Elapsed.TotalMilliseconds;
                    int retries = 0;
                    JsonElement result;
                    do
                    {
                        if (retries > 0) await Task.Delay(25);
                        result = await window.R29Query($"window.__r30Frame({tick})");
                        if (!result.TryGetProperty("deferred", out _)) break;
                        retries++;
                    } while (retries < 20);
                    File.AppendAllText(Path.Combine(_metrics, "r30-frames.jsonl"), JsonSerializer.Serialize(new
                        { tick, submitMs, returnMs = clock.Elapsed.TotalMilliseconds, retries, result }) + "\n");
                    if (!result.TryGetProperty("controlled", out var controlled) || !controlled.GetBoolean())
                        throw new InvalidOperationException("R30 frame control/backlog failed. Frame evidence saved.");
                    var actual = result.GetProperty("stateKey").GetString();
                    state ??= actual;
                    if (state != actual) throw new InvalidOperationException("R30 pose differs across contexts.");
                }
                var processes = _environment?.GetProcessInfos().Select(info =>
                    new { pid = info.ProcessId, kind = info.Kind.ToString() });
                var endMs = clock.Elapsed.TotalMilliseconds;
                File.AppendAllText(Path.Combine(_metrics, "r30-progress.jsonl"), JsonSerializer.Serialize(new
                    { tick, utc, dueMs, batchStartMs, endMs, hostPid = Environment.ProcessId, processes }) + "\n");
                // Keep a minimum separation between submissions. Never catch up with a burst.
                dueMs = Math.Max(batchStartMs + periodMs, endMs);
            }
            await Task.Delay(periodMs);
            foreach (var window in windows)
            {
                JsonElement timing;
                var attempts = 0;
                do
                {
                    if (attempts++ > 0) await Task.Delay(25);
                    timing = await window.R29Query("window.__r30Collect()");
                } while (timing.GetProperty("unresolved").GetArrayLength() > 0 && attempts < 20);
                var display = window.Display.Name.Replace('\\', '_').Replace('.', '_');
                File.WriteAllText(Path.Combine(_metrics, $"r30-timers-{display}.json"), timing.GetRawText());
            }
        }

'''


def browser_addon(original):
    """Keep R29's exact pose verification, camera, shader and render hook."""
    prefix = original[original.index('const arm ='):original.index('    if(!warmed)')]
    prefix = prefix[:prefix.index('const sweep =')] + prefix[prefix.index('let candidate ='):]
    prefix = prefix[:prefix.index('let timerExtension;')] + prefix[prefix.index('let lastTick ='):]
    prefix = replace_once(prefix, 'window.__r29Step = tick => {', 'window.__r30Frame = tick => {')
    prefix = replace_once(prefix, 'const yaw=sweep[tick],', '''const warm=tick<12;
  const slot=warm ? tick : tick-12;
  const yaw=[6,6.2,6.4,6.6,6.815,7][Math.floor(slot/2)%6];
  const''')
    prefix = replace_once(prefix, 'const result={arm,tick,yaw,display:Z,controlled:false,images:{},traces:{},checks:{}};',
                          '''const status=gpuTiming.enter(gl,tick);
  if(status.unresolved) return {deferred:true,tick,display:Z,...status};
  const component=Z==='left' && !warm && slot%2===1;
  const result={arm,tick,yaw,warm,component,display:Z,controlled:false,...status};''')
    prefix = prefix[:prefix.index('  const temporary=')] + prefix[prefix.index('  try {\n    const view='):]
    prefix = prefix[:prefix.index('    const rect=')] + prefix[prefix.index('    let extraDraws='):]
    prefix = replace_once(prefix, '      if(camera) {', '''      lensPassCount++;
      if(component) {
        gpuTiming.end();
        if(camera) gpuTiming.start('s3');
      }
      if(camera) {''')
    prefix = replace_once(prefix, '    e.lensPass.render=function', '    let lensPassCount=0;\n    e.lensPass.render=function')
    prefix = replace_once(prefix, '      mesh.material=selected;', '''      if(component) {
        gpuTiming.end();
        gpuTiming.start('afterS3');
      }
      mesh.material=selected;''')
    return prefix + r'''
    const start=performance.now();
    if(!warm) gpuTiming.start(component ? 'beforeS3' : 'full');
    try { Q.render(); } finally { gpuTiming.end(); }
    result.cpuSubmissionMs=performance.now()-start;
    gl.flush();
    const error=gl.getError();
    if(error || gl.isContextLost()) throw Error('R30 WebGL failure: '+error);
    gpuTiming.check();
    result.resources={legacy:e.targets.length,added:camera?1:0,extraDrawCalls:extraDraws,
      s3Target:sourceTarget ? {width:sourceTarget.width,height:sourceTarget.height,samples:sourceTarget.samples,
        type:sourceTarget.texture.type,depth:sourceTarget.depthBuffer} : null};
    if(lensPassCount!==1 || (camera ? extraDraws!==14 : extraDraws!==0)) throw Error('R30 draw count control failed');
    result.controlled=true;
  } catch(error) { result.error=String(error.stack || error); }
  finally {
    e.lensPass.render=pass; mesh.material=original; r.setRenderTarget(savedTarget);
    r.toneMapping=savedTone; r.autoClear=savedClear;
  }
  return result;
};
'''


def main():
    retained = ROOT / 'artifacts/r29-build-1474e94093ca4f4095fcafcd8bc75339'
    manifest = json.loads((retained / 'r29-preparation.json').read_text())
    prior_script = DEV / 'r29_browser.js'
    prior_host = retained / 'src/Application/ReachDeveloperApplication.cs'
    if digest(prior_script) != manifest['browserSHA256'] or digest(prior_host) != manifest['hostSourceSHA256']:
        raise ValueError('R29 fixture source hash mismatch')
    addon = (DEV / 'r30_gpu.js').read_text() + '\n' + browser_addon(prior_script.read_text())
    prep = ROOT / 'artifacts' / ('r30-build-' + uuid.uuid4().hex)
    src = prep / 'src'
    shutil.copytree(retained / 'src', src, ignore=shutil.ignore_patterns('bin', 'obj'))
    code = replace_once(prior_host.read_text(encoding='utf-8'), 'else await CaptureR29();', 'else await CaptureR30();')
    code = replace_once(code, 'R29 sweep completed.', 'R30 paced measurement completed.')
    codefile = src / 'Application/ReachDeveloperApplication.cs'
    codefile.write_text(replace_once(code, '        private async Task CaptureR29()',
                                    HOST_METHOD + '        private async Task CaptureR29()'), encoding='utf-8')
    staged = {}
    for arm, sha in manifest['payloads'].items():
        dist = prep / arm
        shutil.copytree(retained / arm, dist)
        bundle = dist / 'assets/index-CNOk6mb0.js'
        if digest(bundle) != sha:
            raise ValueError(f'{arm} payload hash mismatch')
        original = bundle.read_bytes()
        if original.count(prior_script.read_bytes()) != 1:
            raise ValueError('R29 addon must occur exactly once')
        bundle.write_bytes(original.replace(prior_script.read_bytes(), addon.encode()))
        staged[arm] = digest(bundle)
    info = {'preparation':str(prep), 'project':str(src / 'R24Host.csproj'), 'publish':str(prep / 'publish'),
            'retainedR29Payloads':manifest['payloads'], 'payloads':staged, 'hostSourceSHA256':digest(codefile)}
    (prep / 'r30-preparation.json').write_text(json.dumps(info, indent=2), encoding='utf-8')
    print(json.dumps(info, indent=2))


if __name__ == '__main__':
    main()
