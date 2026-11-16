"""Prepare one R25 single-pose run using a fresh copy of the R24 host project."""
from pathlib import Path
import hashlib
import json
import shutil
import uuid

ROOT = Path(__file__).resolve().parent.parent
DEV = ROOT / 'development'
R24 = ROOT / 'artifacts/r24-build-89d1eb04cce94fe5a9fe21b4ca38327e'


def main():
    browser = DEV / 'r25_browser.js'
    if not browser.is_file():
        raise SystemExit('Missing completed R25 browser diagnostic')
    source = json.loads((R24 / 'r24-preparation.json').read_text())['sourceBundle']
    retained = Path(source['bundle'])
    assert hashlib.sha256(retained.read_bytes()).hexdigest() == source['sha256']
    prep = ROOT / 'artifacts' / ('r25-build-' + uuid.uuid4().hex)
    src = prep / 'src'
    shutil.copytree(R24 / 'src', src, ignore=shutil.ignore_patterns('bin', 'obj'))
    codefile = src / 'Application/ReachDeveloperApplication.cs'
    code = codefile.read_text(encoding='utf-8')
    old = '                await CaptureR24();'
    assert code.count(old) == 1
    code = code.replace(old, '                await CaptureR25();').replace('R24 bounded diagnostic completed.', 'R25 single-pose diagnostic completed.')
    method = '''        private async Task CaptureR25()
        {
            File.WriteAllText(Path.Combine(_metrics, "r25-environment.json"), JsonSerializer.Serialize(new
            {
                schema = 1, experiment = "R25 single pose repeatability", yaw = -11.2,
                sessionId = _session, fixtureId = _fixtureId, initialStateKey = _windows[0].StateKey,
                layout = new { desktop = _layout.VirtualBounds,
                    displays = _layout.Displays.Select(d => new { d.Name, d.Bounds, d.DpiX, d.DpiY, d.IsPrimary }) },
                initialStatuses = _windows.Select(w => w.LastStatus).ToArray(),
                webViewRuntime = _environment?.BrowserVersionString, os = Environment.OSVersion.ToString(),
                hostProcess = Environment.ProcessPath, guardPhysicalPixels = _guard, bloomMipMode = _bloomMips, post = _post
            }));
            var left = _windows.Single(w => w.Display.Bounds.X == _layout.VirtualBounds.X);
            var result = await left.R25Run();
            var path = Path.Combine(_metrics, "r25-left.json");
            using (var file = new FileStream(path, FileMode.CreateNew, FileAccess.Write, FileShare.None))
            using (var writer = new StreamWriter(file)) await writer.WriteAsync(result.GetRawText());
            if (!result.TryGetProperty("validState", out var ok) || ok.ValueKind != JsonValueKind.True)
                throw new InvalidOperationException("R25 state/readback invalid; evidence saved, isolation stopped.");
        }

'''
    anchor = '        private async Task CaptureR24()\n'
    assert code.count(anchor) == 1
    code = code.replace(anchor, method + anchor)
    method = '''        public async Task<JsonElement> R25Run()
        {
            var encoded = await _view.CoreWebView2.ExecuteScriptAsync("JSON.stringify(window.__r25Run())");
            var json = JsonSerializer.Deserialize<string>(encoded);
            if (string.IsNullOrEmpty(json)) throw new InvalidOperationException("R25 returned no JSON.");
            using var result = JsonDocument.Parse(json);
            return result.RootElement.Clone();
        }

'''
    anchor = '        public async Task<JsonElement> R24Step(string request)\n'
    assert code.count(anchor) == 1
    codefile.write_text(code.replace(anchor, method + anchor), encoding='utf-8')
    shutil.copytree(DEV / 'r20-variants/control-2x', prep / 'dist')
    payload = prep / 'dist/assets' / retained.name
    payload.write_bytes(retained.read_bytes() + b'\n' + browser.read_bytes() + b'\n')
    manifest = {'preparation': str(prep), 'project': str(src / 'R24Host.csproj'), 'publish': str(prep / 'publish'),
                'sourceBundle': source, 'diagnosticSHA256': hashlib.sha256(browser.read_bytes()).hexdigest(),
                'payloadSHA256': hashlib.sha256(payload.read_bytes()).hexdigest(),
                'modifiedHostCopySHA256': hashlib.sha256(codefile.read_bytes()).hexdigest(),
                'r24HostTemplate': str(R24), 'yaw': -11.2, 'boundedEvaluations': 9}
    (prep / 'r25-preparation.json').write_text(json.dumps(manifest, indent=2), encoding='utf-8')
    print(json.dumps(manifest, indent=2))


if __name__ == '__main__':
    main()
