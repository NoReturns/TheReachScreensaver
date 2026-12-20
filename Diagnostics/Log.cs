using System.Text.Json;

namespace TheReachScreensaver.Diagnostics;

internal static class Log
{
    private static readonly object Gate = new();
    private static string? _filePath;
    private sealed class Burst(string display, long id)
    {
        public readonly string Display = display;
        public readonly long Id = id;
        public long Count = 1;
        public long Reported = 1;
        public long LastReport = Environment.TickCount64;
        public DateTime Last = DateTime.UtcNow;
    }
    private static readonly Dictionary<(string, string), Burst> Exceptions = new();
    private static long nextId;

    // DevTools assigns new object/exception IDs to every throw. Match the stable
    // description (including stack) per view, retaining the complete first payload.
    internal static void BrowserException(string display, string json)
    {
        var category = $"Reach browser exception on {display}";
        string? stack = null;
        try
        {
            using var message = JsonDocument.Parse(json);
            if (message.RootElement.TryGetProperty("exceptionDetails", out var details)
                && details.TryGetProperty("exception", out var error)
                && error.TryGetProperty("description", out var description))
                stack = description.GetString();
        }
        catch (Exception ex) when (ex is JsonException or InvalidOperationException) { }
        if (string.IsNullOrEmpty(stack)) { Error($"{category}: {json}"); return; }
        lock (Gate)
        {
            var key = (display, stack);
            if (!Exceptions.TryGetValue(key, out var burst))
            {
                if (Exceptions.Count >= 128)
                {
                    var oldest = Exceptions.MinBy(pair => pair.Value.Last);
                    Summarize(oldest.Value);
                    Exceptions.Remove(oldest.Key);
                }
                Exceptions[key] = burst = new Burst(display, ++nextId);
                if (Soak.Active) Soak.Error(category, null);
                Write("ERROR", $"{category} [exception #{burst.Id}]: {json}");
                return;
            }
            burst.Count++;
            burst.Last = DateTime.UtcNow;
            // Journal independently aggregates the telemetry stream in minute windows.
            if (Soak.Active) Soak.Error(category, null);
            if (Environment.TickCount64 - burst.LastReport >= 60000) Summarize(burst);
        }
    }

    private static void Summarize(Burst burst)
    {
        if (burst.Count == burst.Reported) return;
        Write("ERROR", $"Reach browser exception #{burst.Id} on {burst.Display} repeated " +
            $"{burst.Count - burst.Reported} times, total {burst.Count}, last {burst.Last:O}");
        burst.Reported = burst.Count;
        burst.LastReport = Environment.TickCount64;
    }

    internal static void FlushBrowserExceptions()
    {
        lock (Gate)
        {
            foreach (var burst in Exceptions.Values) Summarize(burst);
            Exceptions.Clear();
        }
    }

    public static void Initialize(string rootDirectory)
    {
        try
        {
            var directory = Path.Combine(rootDirectory, "logs");
            Directory.CreateDirectory(directory);
            _filePath = Path.Combine(directory, $"reach-{DateTime.Now:yyyyMMdd}.log");
            Info("Log started.");
        }
        catch
        {
            _filePath = null;
        }
    }

    public static void Info(string message) => Write("INFO", message);

    public static void Warn(string message) => Write("WARN", message);

    public static void Error(string message, Exception? exception = null)
    {
        if (Soak.Active) Soak.Error(message, exception);
        Write("ERROR", exception is null ? message : $"{message} {exception}");
    }

    private static void Write(string level, string message)
    {
        var line = $"{DateTime.Now:yyyy-MM-dd HH:mm:ss.fff} [{level}] {message}";
        try
        {
            Console.Error.WriteLine(line);
        }
        catch
        {
            // WinExe may have no console.
        }

        if (_filePath is null)
            return;

        try
        {
            lock (Gate)
            {
                File.AppendAllText(_filePath, line + Environment.NewLine);
            }
        }
        catch
        {
            // Persistence of logs must never take the process down.
        }
    }
}
