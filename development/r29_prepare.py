"""Stage both arms of one R29 sweep from the verified R28 developer payload."""
import hashlib
import json
from pathlib import Path
import shutil
import uuid

from r28_prepare import ROOT, DEV, digest, replace_once


def main():
    retained = ROOT / 'artifacts/r28-build-706a67a466bb4775932784820ab75367'
    manifest = json.loads((retained / 'r28-preparation.json').read_text())
    filename = Path(manifest['sourceBundle']['bundle']).name
    payload = retained / 'dist/assets' / filename
    if digest(payload) != manifest['payloadSHA256']:
        raise ValueError('R28 payload hash mismatch')
    original = payload.read_bytes()
    join = b'})();'
    split = original.rfind(join)
    if split < 0 or original[split + len(join):].strip():
        raise ValueError('Unexpected R28 addon closure')
    prep = ROOT / 'artifacts' / ('r29-build-' + uuid.uuid4().hex)
    src = prep / 'src'
    shutil.copytree(retained / 'src', src, ignore=shutil.ignore_patterns('bin', 'obj'))
    codefile = src / 'Application/ReachDeveloperApplication.cs'
    code = replace_once(codefile.read_text(encoding='utf-8'), 'else await CaptureR28();', 'else await CaptureR29();')
    code = replace_once(code, 'R28 frozen-pose proof completed.', 'R29 sweep completed.')
    group = r'''        private async Task CaptureR29()
        {
            File.WriteAllText(Path.Combine(_metrics, "r29-environment.json"), JsonSerializer.Serialize(new
            {
                sessionId = _session, fixtureId = _fixtureId, webViewRuntime = _environment?.BrowserVersionString,
                initialStateKey = _windows[0].StateKey, initialStatuses = _windows.Select(w => w.LastStatus),
                layout = new { desktop = _layout.VirtualBounds,
                    displays = _layout.Displays.Select(d => new { d.Name, d.Bounds, d.DpiX, d.DpiY, d.IsPrimary }) }
            }));
            for (var tick = 0; tick < 27; tick++)
            {
                string? state = null;
                foreach (var window in _windows.OrderBy(w => w.Display.Bounds.X))
                {
                    var result = await window.R29Query($"window.__r29Step({tick})");
                    var display = window.Display.Name.Replace('\\', '_').Replace('.', '_');
                    var stem = $"r29-{tick:D2}-{display}";
                    File.WriteAllText(Path.Combine(_metrics, stem + ".json"), result.GetRawText());
                    foreach (var image in result.GetProperty("images").EnumerateObject())
                        File.WriteAllBytes(Path.Combine(_captures, stem + "-" + image.Name + ".png"),
                            Convert.FromBase64String(image.Value.GetString()!));
                    if (!result.GetProperty("controlled").GetBoolean())
                    {
                        var error = result.GetProperty("error").GetString() ?? "";
                        Log.Warn("R29 invalid comparison " + stem + ": " + error);
                        if (!error.Contains("repeat gate failed") && !error.Contains("diagnostic parity failed"))
                            throw new InvalidOperationException("R29 fixture failed at " + stem + ". Evidence saved.");
                    }
                    var actual = result.GetProperty("stateKey").GetString();
                    state ??= actual;
                    if (state != actual) throw new InvalidOperationException("R29 pose differs across contexts.");
                }
                var processes = _environment?.GetProcessInfos().Select(info =>
                    new { pid = info.ProcessId, kind = info.Kind.ToString() });
                File.AppendAllText(Path.Combine(_metrics, "r29-progress.jsonl"), JsonSerializer.Serialize(new
                    { tick, utc = DateTimeOffset.UtcNow, hostPid = Environment.ProcessId, processes }) + "\n");
            }
            foreach (var window in _windows)
            {
                var timers = await window.R29Query("window.__r29Timers()");
                var display = window.Display.Name.Replace('\\', '_').Replace('.', '_');
                File.WriteAllText(Path.Combine(_metrics, $"r29-timers-{display}.json"), timers.GetRawText());
            }
        }

'''
    code = replace_once(code, '        private async Task CaptureR28()\n', group + '        private async Task CaptureR28()\n')
    window = '''        public async Task<JsonElement> R29Query(string expression)
        {
            var encoded = await _view.CoreWebView2.ExecuteScriptAsync($"JSON.stringify({expression})");
            var json = JsonSerializer.Deserialize<string>(encoded);
            if (string.IsNullOrEmpty(json)) throw new InvalidOperationException("R29 returned no capture JSON.");
            using var result = JsonDocument.Parse(json);
            return result.RootElement.Clone();
        }

'''
    codefile.write_text(replace_once(code, '        public async Task<JsonElement> R28Step(int tick)\n',
                                     window + '        public async Task<JsonElement> R28Step(int tick)\n'), encoding='utf-8')
    addon = (DEV / 'r29_browser.js').read_bytes()
    staged = {}
    for arm in ['control', 'candidate']:
        dist = prep / arm
        shutil.copytree(retained / 'dist', dist)
        copied = dist / 'assets' / filename
        copied.write_bytes(f'window.__r29Arm={json.dumps(arm)};\n'.encode() + original[:split] + addon + b'\n' + original[split:])
        staged[arm] = digest(copied)
    info = {'preparation': str(prep), 'project': str(src / 'R24Host.csproj'), 'publish': str(prep / 'publish'),
            'retainedR28PayloadSHA256': manifest['payloadSHA256'], 'payloads': staged,
            'browserSHA256': hashlib.sha256(addon).hexdigest(), 'hostSourceSHA256': digest(codefile),
            'sweep': sorted([i / 5 for i in range(20,46)] + [6.815]), 'warmFrames':8}
    (prep / 'r29-preparation.json').write_text(json.dumps(info,indent=2),encoding='utf-8')
    print(json.dumps(info,indent=2))


if __name__=='__main__':
    main()
