using System.IO.Pipes;
using System.Text.Json;
using System.Threading.Channels;
using Microsoft.Web.WebView2.Core;
using TheReachScreensaver.Display;

namespace TheReachScreensaver.Diagnostics;

// No filesystem, command channel or remote debugging. A missing listener is the default.
internal static class Soak
{
    private static Channel<string>? queue;
    internal static bool Active => queue != null;
    private static int dropped;

    internal static void Start(DisplayLayout layout, string mode)
    {
        if (!string.Equals(Path.GetExtension(Environment.ProcessPath), ".scr", StringComparison.OrdinalIgnoreCase)) return;
        var pipe = new NamedPipeClientStream(".", "Reach.Soak.1", PipeDirection.Out,
            PipeOptions.CurrentUserOnly | PipeOptions.Asynchronous);
        try
        {
            pipe.Connect(0);
            var channel = Channel.CreateBounded<string>(256);
            queue = channel;
            _ = Task.Run(async () =>
            {
                try
                {
                    using (pipe)
                    using (var writer = new StreamWriter(pipe) { AutoFlush = true })
                        await foreach (var line in channel.Reader.ReadAllAsync()) await writer.WriteLineAsync(line);
                }
                catch { /* Independent monitor disconnected. */ }
                finally { queue = null; }
            });
            Send("layout", new { mode, displays = layout.DisplaysLeftToRight.Select(d => new {
                id = d.Name, primary = d.IsPrimary, dpi = d.DpiX, x = d.Bounds.X, y = d.Bounds.Y,
                w = d.Bounds.Width, h = d.Bounds.Height }) });
        }
        catch { pipe.Dispose(); }
    }

    internal static void Send(string kind, object data, string? display = null)
    {
        if (queue is not { } channel) return;
        try
        {
            var lost = Interlocked.Exchange(ref dropped, 0);
            if (!channel.Writer.TryWrite(JsonSerializer.Serialize(new { kind, display, data, lost })))
                Interlocked.Add(ref dropped, lost + 1);
        }
        catch { Interlocked.Increment(ref dropped); }
    }

    internal static void Error(string message, Exception? ex)
    {
        // Keep diagnostic categories, never raw URLs, console arguments, stacks or local paths.
        var category = message.Split(new[] { ':', '\r', '\n' }, 2)[0];
        if (category.Contains('/') || category.Contains('@') || category.Length > 96) category = "Host diagnostic";
        Send("error", new { category, exception = ex?.GetType().Name });
    }

    internal static async Task Attach(CoreWebView2 core, string display)
    {
        try
        {
            using var reader = new StreamReader(typeof(Soak).Assembly.GetManifestResourceStream("reach.soak.js")!);
            core.Settings.IsWebMessageEnabled = true;
            core.WebMessageReceived += (_, args) =>
            {
                try
                {
                    if (!args.Source.StartsWith("https://reach.example/", StringComparison.Ordinal)) return;
                    if (!Active) { core.PostWebMessageAsString("stop"); return; }
                    var raw = args.WebMessageAsJson;
                    if (raw.Length <= 8192) Send("web", JsonSerializer.Deserialize<JsonElement>(raw), display);
                    else Send("observerError", "oversize", display);
                }
                catch { Send("observerError", "decode", display); }
            };
            core.ProcessFailed += (_, e) => Send("processFailed", e.ProcessFailedKind.ToString(), display);
            core.NavigationCompleted += async (_, e) =>
            {
                Send("navigation", e.IsSuccess, display);
                try
                {
                    var frames = await core.Environment.GetProcessExtendedInfosAsync();
                    var renderer = frames.FirstOrDefault(p => p.AssociatedFrameInfos.Any(f => f.FrameId == core.FrameId));
                    Send("mapping", new { renderer = renderer?.ProcessInfo.ProcessId, browser = core.BrowserProcessId }, display);
                }
                catch { Send("mapping", new { renderer = (int?)null }, display); }
            };
            await core.AddScriptToExecuteOnDocumentCreatedAsync(reader.ReadToEnd());
        }
        catch { Send("observerError", "attach", display); }
    }
}
