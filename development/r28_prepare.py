"""Prepare the single R28 proof in a fresh copy of the R24 host and R20 payload."""
import hashlib
import json
from pathlib import Path
import shutil
import uuid

ROOT = Path(__file__).resolve().parent.parent
DEV = ROOT / 'development'
TEMPLATE = ROOT / 'artifacts/r24-build-89d1eb04cce94fe5a9fe21b4ca38327e'


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def replace_once(text, old, new):
    if text.count(old) != 1:
        raise ValueError(f'Unexpected copied-host anchor count for {old}')
    return text.replace(old, new)


def main():
    source = json.loads((TEMPLATE / 'r24-preparation.json').read_text())['sourceBundle']
    bundle = Path(source['bundle'])
    if digest(bundle) != source['sha256']:
        raise ValueError('R20 control payload hash mismatch')
    prep = ROOT / 'artifacts' / ('r28-build-' + uuid.uuid4().hex)
    src = prep / 'src'
    shutil.copytree(TEMPLATE / 'src', src, ignore=shutil.ignore_patterns('bin', 'obj'))
    codefile = src / 'Application/ReachDeveloperApplication.cs'
    code = replace_once(codefile.read_text(encoding='utf-8'), 'await CaptureR24();',
                        'if (_mode == "rectilinear") await Capture();\n                else await CaptureR28();')
    code = replace_once(code, 'R24 bounded diagnostic completed.', 'R28 frozen-pose proof completed.')
    group = r'''        private async Task CaptureR28()
        {
            File.WriteAllText(Path.Combine(_metrics, "r28-environment.json"), JsonSerializer.Serialize(new
            {
                sessionId = _session, fixtureId = _fixtureId, webViewRuntime = _environment?.BrowserVersionString,
                initialStateKey = _windows[0].StateKey, initialStatuses = _windows.Select(w => w.LastStatus),
                layout = new { desktop = _layout.VirtualBounds,
                    displays = _layout.Displays.Select(d => new { d.Name, d.Bounds, d.DpiX, d.DpiY, d.IsPrimary }) }
            }));
            double[] poses = [6.815, -12, -6, 0];
            for (var tick = 0; tick < poses.Length; tick++)
            {
                string? state = null;
                foreach (var window in _windows.OrderBy(w => w.Display.Bounds.X))
                {
                    if (_closing) throw new InvalidOperationException("R28 group closed during proof.");
                    var result = await window.R28Step(tick);
                    var display = window.Display.Name.Replace('\\', '_').Replace('.', '_');
                    var stem = $"r28-{tick:D2}-{display}";
                    File.WriteAllText(Path.Combine(_metrics, stem + ".json"), result.GetRawText());
                    if (result.TryGetProperty("images", out var images))
                        foreach (var image in images.EnumerateObject())
                            File.WriteAllBytes(Path.Combine(_captures, stem + "-" + image.Name + ".png"),
                                Convert.FromBase64String(image.Value.GetString()!));
                    if (!result.TryGetProperty("controlled", out var ok) || ok.ValueKind != JsonValueKind.True)
                        throw new InvalidOperationException("R28 control failed at " + stem + ". Evidence saved.");
                    var actual = result.GetProperty("stateKey").GetString();
                    state ??= actual;
                    if (actual != state || result.GetProperty("yaw").GetDouble() != poses[tick])
                        throw new InvalidOperationException("R28 frozen pose differs across contexts.");
                    Log.Info("R28 controlled " + stem);
                }
            }
        }

'''
    # The C# char literal needs one escaped backslash in the generated source.
    code = replace_once(code, '        private async Task CaptureR24()\n', group + '        private async Task CaptureR24()\n')
    window = '''        public async Task<JsonElement> R28Step(int tick)
        {
            var encoded = await _view.CoreWebView2.ExecuteScriptAsync($"JSON.stringify(window.__r28Step({tick}))");
            var json = JsonSerializer.Deserialize<string>(encoded);
            if (string.IsNullOrEmpty(json)) throw new InvalidOperationException("R28 returned no capture JSON.");
            using var result = JsonDocument.Parse(json);
            return result.RootElement.Clone();
        }

'''
    codefile.write_text(replace_once(code, '        public async Task<JsonElement> R24Step(string request)\n',
                                     window + '        public async Task<JsonElement> R24Step(string request)\n'), encoding='utf-8')
    shutil.copytree(DEV / 'r20-variants/control-2x', prep / 'dist')
    payload = prep / 'dist/assets' / bundle.name
    browser = DEV / 'r28_browser.js'
    payload.write_bytes(bundle.read_bytes() + b'\n' + browser.read_bytes() + b'\n')
    manifest = {'preparation': str(prep), 'project': str(src / 'R24Host.csproj'), 'publish': str(prep / 'publish'),
                'sourceBundle': source, 'payloadSHA256': digest(payload), 'browserSHA256': digest(browser),
                'hostSourceSHA256': digest(codefile), 'frozenPoses': [6.815, -12, -6, 0]}
    (prep / 'r28-preparation.json').write_text(json.dumps(manifest, indent=2), encoding='utf-8')
    print(json.dumps(manifest, indent=2))


if __name__ == '__main__':
    main()
