"""Stage a live-cadence comparison using the hash-verified R29 candidate."""
import json
import shutil
import uuid

from r28_prepare import ROOT, DEV, digest, replace_once


HOST_METHOD = r'''        [StructLayout(LayoutKind.Explicit, Size = 220)]
        private struct ActiveDisplayMode
        {
            [FieldOffset(68)] public ushort Size;
            [FieldOffset(72)] public uint Fields;
            [FieldOffset(172)] public uint Width;
            [FieldOffset(176)] public uint Height;
            [FieldOffset(184)] public uint Frequency;
        }

        [DllImport("user32.dll", EntryPoint = "EnumDisplaySettingsW", CharSet = CharSet.Unicode)]
        [return: MarshalAs(UnmanagedType.Bool)]
        private static extern bool EnumDisplaySettings(string device, int mode, ref ActiveDisplayMode result);

        private static object CurrentMode(string name)
        {
            var mode = new ActiveDisplayMode { Size = (ushort)Marshal.SizeOf<ActiveDisplayMode>() };
            var ok = EnumDisplaySettings(name, -1, ref mode);
            return new { ok, mode.Width, mode.Height,
                refreshHz = ok && (mode.Fields & 0x400000) != 0 && mode.Frequency > 1 ? mode.Frequency : (uint?)null };
        }

        private async Task CaptureR31()
        {
            var epoch = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds() + 2000;
            File.WriteAllText(Path.Combine(_metrics, "r31-environment.json"), JsonSerializer.Serialize(new
            {
                epoch, hostPid = Environment.ProcessId,
                runtime = _environment?.BrowserVersionString, fixtureId = _fixtureId, layout = _layout.VirtualBounds,
                processes = _environment?.GetProcessInfos().Select(p => new { pid = p.ProcessId, kind = p.Kind.ToString() }),
                displays = _windows.Select(w => new { w.Display.Name, w.Display.Bounds, w.Display.IsPrimary,
                    w.Display.DpiX, w.Display.DpiY, mode = CurrentMode(w.Display.Name), w.StateKey, w.LastStatus })
            }));
            var start = await Task.WhenAll(_windows.Select(w => w.R29Query($"window.__r31Start({epoch})")));
            File.WriteAllText(Path.Combine(_metrics, "r31-start.json"), JsonSerializer.Serialize(start));
            var remaining = epoch + 11500 - DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
            if (remaining > 0) await Task.Delay((int)remaining);
            var reports = await Task.WhenAll(_windows.Select(w => w.R29Query("window.__r31Report()")));
            File.WriteAllText(Path.Combine(_metrics, "r31-live.json"), JsonSerializer.Serialize(reports));
            File.WriteAllText(Path.Combine(_metrics, "r31-end.json"), JsonSerializer.Serialize(new
            {
                hostPid = Environment.ProcessId,
                processes = _environment?.GetProcessInfos().Select(p => new { pid = p.ProcessId, kind = p.Kind.ToString() }),
                displays = _windows.Select(w => new { w.Display.Name, mode = CurrentMode(w.Display.Name) })
            }));
            if (reports.Any(r => r.GetProperty("phase").GetString() != "done"
                || r.GetProperty("contextLost").GetBoolean() || r.GetProperty("glError").GetInt32() != 0))
                throw new InvalidOperationException("R31 animation failed. Telemetry retained.");
            string[] poses = ["6.78", "6.815", "6.86"];
            var metadata = new List<object>();
            foreach (var pose in poses)
            {
                string? state = null;
                foreach (var window in _windows)
                {
                    var capture = await window.R29Query($"window.__r31Capture({pose})");
                    var key = capture.GetProperty("stateKey").GetString();
                    state ??= key;
                    if (state != key) throw new InvalidOperationException("R31 still pose differs across contexts.");
                    var display = capture.GetProperty("display").GetString();
                    var path = Path.Combine(_captures, $"r31-yaw{pose}-{display}.png");
                    File.WriteAllBytes(path, Convert.FromBase64String(capture.GetProperty("image").GetString()!));
                    metadata.Add(new { path, display, pose, stateKey = key, width = capture.GetProperty("w").GetInt32(),
                        height = capture.GetProperty("h").GetInt32() });
                    File.WriteAllText(Path.Combine(_metrics, "r31-stills.json"), JsonSerializer.Serialize(metadata));
                }
            }
        }

'''


def draw_addon(r29):
    """Retain R29's camera, geometry validation and pixel-producing hook."""
    start = r29.index('window.__r29Step = tick')
    body = r29[r29.index('  const yaw=', start):r29.index('    if(!warmed)', start)]
    body = replace_once(body, 'const yaw=sweep[tick], e=Q.cylindrical,', 'const e=Q.cylindrical,')
    body = replace_once(body, '  const result={arm,tick,yaw,display:Z,controlled:false,images:{},traces:{},checks:{}};\n', '')
    body = body[:body.index('  const temporary=')] + body[body.index('  try {\n    const view='):]
    body = replace_once(body, 'yaw===undefined || tick!==lastTick+1', '!Number.isFinite(yaw) || yaw<6 || yaw>7')
    body = replace_once(body, '    lastTick=tick;\n', '')
    body = body[:body.index('    result.stateKey=')] + body[body.index('    let extraDraws='):]
    return 'const arm=window.__r29Arm;\nlet candidate=null;\nfunction r31Draw(yaw) {\n' + body + '''
    Q.render();
    if (extraDraws !== (camera ? 14 : 0)) throw Error('Unexpected S3 draw count');
    return JSON.stringify({...Jm,yawDegrees:yaw,cameraQuaternion:Q.camera.quaternion.toArray()});
  } finally {
    e.lensPass.render=pass; mesh.material=original; r.setRenderTarget(savedTarget);
    r.toneMapping=savedTone; r.autoClear=savedClear;
  }
}
'''


def main():
    source = ROOT / 'artifacts/r29-build-1474e94093ca4f4095fcafcd8bc75339'
    manifest = json.loads((source / 'r29-preparation.json').read_text())
    prior = DEV / 'r29_browser.js'
    prior_host = source / 'src/Application/ReachDeveloperApplication.cs'
    if digest(prior) != manifest['browserSHA256'] or digest(prior_host) != manifest['hostSourceSHA256']:
        raise ValueError('R29 source mismatch')
    addon = (draw_addon(prior.read_text()) + (DEV / 'r31_browser.js').read_text()).encode()
    prep = ROOT / 'artifacts' / ('r31-build-' + uuid.uuid4().hex)
    src = prep / 'src'
    shutil.copytree(source / 'src', src, ignore=shutil.ignore_patterns('bin', 'obj'))
    code = replace_once(prior_host.read_text(encoding='utf-8'), 'else await CaptureR29();', 'else await CaptureR31();')
    code = replace_once(code, 'R29 sweep completed.', 'R31 live cadence completed.')
    host = src / 'Application/ReachDeveloperApplication.cs'
    host.write_text(replace_once(code, '        private async Task CaptureR29()', HOST_METHOD +
                                 '        private async Task CaptureR29()'), encoding='utf-8')
    staged = {}
    for arm, sha in manifest['payloads'].items():
        shutil.copytree(source / arm, prep / arm)
        bundle = prep / arm / 'assets/index-CNOk6mb0.js'
        if digest(bundle) != sha:
            raise ValueError(f'{arm} payload mismatch')
        original = bundle.read_bytes()
        if original.count(prior.read_bytes()) != 1:
            raise ValueError('Unexpected addon count')
        bundle.write_bytes(original.replace(prior.read_bytes(), addon))
        staged[arm] = digest(bundle)
    info = {'preparation':str(prep), 'project':str(src / 'R24Host.csproj'), 'publish':str(prep / 'publish'),
            'retainedR29Payloads':manifest['payloads'], 'payloads':staged, 'hostSourceSHA256':digest(host)}
    (prep / 'r31-preparation.json').write_text(json.dumps(info, indent=2), encoding='utf-8')
    print(json.dumps(info, indent=2))


if __name__ == '__main__':
    main()
