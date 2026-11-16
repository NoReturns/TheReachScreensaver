"""Prepare an isolated R24 host copy and append diagnostics to R20 control-2x.

This never edits the application project or a retained fixture bundle. Building
and launching are separate, explicit steps recorded by r24_run.ps1.
"""
from pathlib import Path
import hashlib
import json
import shutil
import subprocess
import uuid
import xml.etree.ElementTree as ET


ROOT = Path(__file__).resolve().parent.parent
DEV = ROOT / 'development'


def replace_once(text, old, new):
    if text.count(old) != 1:
        raise RuntimeError(f'R24 host anchor count {text.count(old)}: {old[:100]}')
    return text.replace(old, new)


def schedule():
    # Retain original R21 times at every fourth 60-Hz tick. Insert only the
    # required anchors missing from that subset; never exceed the 241 limit.
    rows = []
    for tick in range(0, 241, 4):
        ms = tick * 1000 / 60
        yaw = -12 + ms * .012 if ms <= 2000 else 36 - ms * .012
        rows.append({'virtualMs': ms, 'yaw': yaw, 'r21Tick': tick})
    for yaw in (-12, -6, 0, 5.75, 6.815):
        ms = (yaw + 12) / .012
        match = next((r for r in rows if abs(r['virtualMs'] - ms) < 1e-7), None)
        if match is None:
            rows.append({'virtualMs': ms, 'yaw': yaw, 'r21Tick': None})
    rows.sort(key=lambda row: row['virtualMs'])
    for index, row in enumerate(rows):
        row['tick'] = index
        row['trace'] = any(abs(row['yaw'] - y) < 1e-7 for y in (-12, -6, 0, 5.75, 6.815))
    assert len(rows) <= 241
    return rows


def main():
    browser = DEV / 'r24_browser.js'
    if not browser.is_file():
        raise SystemExit('Missing r24_browser.js; no preparation created')
    old_manifest = json.loads((DEV / 'r20-variants/manifest.json').read_text())
    old = next(row for row in old_manifest if row['variant'] == 'control-2x')
    retained = Path(old['bundle'])
    assert hashlib.sha256(retained.read_bytes()).hexdigest() == old['sha256']
    prep = ROOT / 'artifacts' / ('r24-build-' + uuid.uuid4().hex)
    src = prep / 'src'
    src.mkdir(parents=True)
    files = subprocess.check_output(
        ['rg', '--files', '-g', '*.cs', '-g', '!artifacts/**', '-g', '!bin/**', '-g', '!obj/**'],
        cwd=ROOT, text=True).splitlines()
    copied = []
    for name in files:
        source = ROOT / name
        target = src / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, target)
        copied.append({'path': name, 'sha256': hashlib.sha256(source.read_bytes()).hexdigest()})
    project = ET.parse(ROOT / 'TheReachScreensaver.csproj')
    for member in project.getroot().iter():
        if member.tag == 'ApplicationManifest' and member.text:
            member.text = str(ROOT / member.text)
        if member.tag in ('EmbeddedResource', 'None'):
            for attribute in ('Include', 'Update'):
                if attribute in member.attrib:
                    member.attrib[attribute] = str(ROOT / member.attrib[attribute])
    project.write(src / 'R24Host.csproj', encoding='unicode')
    shutil.copy2(ROOT / 'global.json', src / 'global.json')
    codefile = src / 'Application/ReachDeveloperApplication.cs'
    code = codefile.read_text(encoding='utf-8-sig')
    first = '                _watch.Start();\n                await Capture();'
    last = '                if (_fixtureId is not null && !_closing) Stop("Matched fixture capture completed.", true);'
    begin, end = code.index(first), code.index(last) + len(last)
    code = code[:begin] + '''                await CaptureR24();
                if (!_closing) Stop("R24 bounded diagnostic completed.", true);''' + code[end:]
    group_method = '''        private async Task CaptureR24()
        {
            var planPath = CheckedPath(Path.GetDirectoryName(_dist)!, "r24-plan.json");
            using var plan = JsonDocument.Parse(File.ReadAllText(planPath));
            var rows = plan.RootElement.GetProperty("ticks");
            if (rows.GetArrayLength() > 241) throw new InvalidOperationException("R24 tick bound exceeded.");
            File.WriteAllText(Path.Combine(_metrics, "r24-environment.json"), JsonSerializer.Serialize(new
            {
                schema = 1, experiment = "R24 matched-source ON/OFF/ON-repeat",
                sourcePolicy = "R20 control-2x; no additional perspective sector",
                sourceProbe = "R22 live-source technique; trace anchors named by r24-plan.json",
                plan = plan.RootElement.Clone(), sessionId = _session, fixtureId = _fixtureId,
                initialStateKey = _windows[0].StateKey,
                layout = new { desktop = _layout.VirtualBounds,
                    displays = _layout.Displays.Select(d => new { d.Name, d.Bounds, d.DpiX, d.DpiY, d.IsPrimary }) },
                initialStatuses = _windows.Select(w => w.LastStatus).ToArray(),
                webViewRuntime = _environment?.BrowserVersionString,
                os = Environment.OSVersion.ToString(), hostVersion = System.Reflection.Assembly.GetExecutingAssembly().GetName().Version?.ToString(),
                hostProcess = Environment.ProcessPath, mode = _mode, guardPhysicalPixels = _guard,
                bloomMipMode = _bloomMips, post = _post
            }));
            var completed = new List<object>();
            var started = DateTimeOffset.UtcNow;
            foreach (var row in rows.EnumerateArray())
            {
                if (_closing) throw new InvalidOperationException("R24 group closed during replay.");
                var tick = row.GetProperty("tick").GetInt32();
                var results = await Task.WhenAll(_windows.Select(async window =>
                {
                    var result = await window.R24Step(row.GetRawText());
                    var name = window.Display.Name.Replace('\\\\', '_').Replace('.', '_');
                    var path = Path.Combine(_metrics, $"r24-{tick:D3}-{name}.json");
                    using (var file = new FileStream(path, FileMode.CreateNew, FileAccess.Write, FileShare.None))
                    using (var writer = new StreamWriter(file)) await writer.WriteAsync(result.GetRawText());
                    return new { display = window.Display.Name, path, window, data = result,
                        controlled = result.TryGetProperty("controlled", out var ok) && ok.ValueKind == JsonValueKind.True };
                }));
                completed.Add(new { tick, results = results.Select(r => new { r.display, r.path, r.controlled }).ToArray() });
                File.WriteAllText(Path.Combine(_metrics, "r24-progress.json"), JsonSerializer.Serialize(new
                {
                    schema = 1, startedUtc = started, sessionId = _session, plannedTicks = rows.GetArrayLength(),
                    completed, failed = results.Any(r => !r.controlled)
                }));
                Log.Info($"R24 tick {tick + 1}/{rows.GetArrayLength()} recorded; controls={results.All(r => r.controlled)}.");
                if (results.Any(r => !r.controlled))
                    throw new InvalidOperationException("R24 control failed; remaining replay stopped.");
                var tracePoints = new Dictionary<string, List<int[]>>();
                foreach (var region in new[] { "left-primary", "primary-right" })
                {
                    var pair = results.Where(r => r.data.GetProperty("captures").TryGetProperty(region, out _)).ToArray();
                    if (pair.Length != 2) throw new InvalidOperationException("R24 join pair missing.");
                    var a = pair[0].data.GetProperty("captures").GetProperty(region);
                    var b = pair[1].data.GetProperty("captures").GetProperty(region);
                    var selected = R24Discrepancy(a, b, "on", "raw", true)
                        ?? R24Discrepancy(a, b, "off", "raw", true)
                        ?? R24Discrepancy(a, b, "on", "post", false)
                        ?? R24Discrepancy(a, b, "off", "post", false);
                    if (selected is null) continue;
                    foreach (var item in pair)
                    {
                        if (!tracePoints.TryGetValue(item.display, out var points))
                            tracePoints[item.display] = points = new List<int[]>();
                        points.Add(selected);
                    }
                }
                foreach (var item in results.Where(r => tracePoints.ContainsKey(r.display)))
                {
                    var extra = await item.window.R24Trace(JsonSerializer.Serialize(tracePoints[item.display]));
                    var name = item.display.Replace('\\\\', '_').Replace('.', '_');
                    var path = Path.Combine(_metrics, $"r24-trace-{tick:D3}-{name}.json");
                    using (var file = new FileStream(path, FileMode.CreateNew, FileAccess.Write, FileShare.None))
                    using (var writer = new StreamWriter(file)) await writer.WriteAsync(extra.GetRawText());
                    if (!extra.TryGetProperty("controlled", out var ok) || ok.ValueKind != JsonValueKind.True)
                        throw new InvalidOperationException("R24 frozen trace control failed; remaining replay stopped.");
                }
            }
        }

        private static int[]? R24Discrepancy(JsonElement a, JsonElement b, string comparison, string stage, bool linear)
        {
            var ac = a.GetProperty(comparison).GetProperty(stage);
            var bc = b.GetProperty(comparison).GetProperty(stage);
            var av = Convert.FromBase64String(ac.GetProperty("base64").GetString()!);
            var bv = Convert.FromBase64String(bc.GetProperty("base64").GetString()!);
            if (av.Length != bv.Length || av.Length % 8 != 0)
                throw new InvalidOperationException("R24 pair readback sizes differ.");
            var box = a.GetProperty("box");
            var width = box.GetProperty("width").GetInt32();
            var height = box.GetProperty("height").GetInt32();
            var best = -1; var peak = 0.0;
            for (var pixel = 0; pixel < width * height; pixel++)
                for (var channel = 0; channel < 3; channel++)
                {
                    var offset = (pixel * 4 + channel) * 2;
                    var x = (double)BitConverter.UInt16BitsToHalf(BitConverter.ToUInt16(av, offset));
                    var y = (double)BitConverter.UInt16BitsToHalf(BitConverter.ToUInt16(bv, offset));
                    if (!double.IsFinite(x) || !double.IsFinite(y))
                        throw new InvalidOperationException("R24 pair contains nonfinite values.");
                    var delta = Math.Abs(x - y);
                    var limit = linear ? Math.Max(0.002, 0.01 * Math.Max(Math.Abs(x), Math.Abs(y))) : 1.0 / 255;
                    if (delta > limit && delta > peak) { peak = delta; best = pixel; }
                }
            return best < 0 ? null : new[] { box.GetProperty("x").GetInt32() + best % width,
                box.GetProperty("y").GetInt32() + height - 1 - best / width };
        }

'''
    code = replace_once(code, '        private async Task Capture()\n', group_method + '        private async Task Capture()\n')
    window_method = '''        public async Task<JsonElement> R24Step(string request)
        {
            var script = "JSON.stringify(window.__r24Step(" + request + "))";
            var encoded = await _view.CoreWebView2.ExecuteScriptAsync(script);
            var json = JsonSerializer.Deserialize<string>(encoded);
            if (string.IsNullOrEmpty(json)) throw new InvalidOperationException("R24 returned no JSON.");
            using var result = JsonDocument.Parse(json);
            return result.RootElement.Clone();
        }

        public async Task<JsonElement> R24Trace(string points)
        {
            var encoded = await _view.CoreWebView2.ExecuteScriptAsync("JSON.stringify(window.__r24TraceFrozen(" + points + "))");
            var json = JsonSerializer.Deserialize<string>(encoded);
            if (string.IsNullOrEmpty(json)) throw new InvalidOperationException("R24 frozen trace returned no JSON.");
            using var result = JsonDocument.Parse(json);
            return result.RootElement.Clone();
        }

'''
    code = replace_once(code, '        public async Task RenderAgain(int frame)\n', window_method + '        public async Task RenderAgain(int frame)\n')
    codefile.write_text(code, encoding='utf-8')
    payload = prep / 'dist'
    shutil.copytree(DEV / 'r20-variants/control-2x', payload)
    bundle = payload / 'assets' / retained.name
    with bundle.open('a', encoding='utf-8') as stream:
        stream.write('\n' + browser.read_text(encoding='utf-8') + '\n')
    plan = {'schema': 1, 'trajectory': 'R21 four-second -12/+12/-12; every fourth 60-Hz tick plus required frozen anchors', 'ticks': schedule()}
    (prep / 'r24-plan.json').write_text(json.dumps(plan, indent=2))
    manifest = {'preparation': str(prep), 'project': str(src / 'R24Host.csproj'),
                'publish': str(prep / 'publish'), 'ticks': len(plan['ticks']),
                'sourceBundle': old, 'diagnosticSHA256': hashlib.sha256(browser.read_bytes()).hexdigest(),
                'payloadSHA256': hashlib.sha256(bundle.read_bytes()).hexdigest(),
                'hostSources': copied,
                'modifiedHostCopySHA256': hashlib.sha256(codefile.read_bytes()).hexdigest()}
    (prep / 'r24-preparation.json').write_text(json.dumps(manifest, indent=2))
    print(json.dumps(manifest, indent=2))


if __name__ == '__main__':
    main()
