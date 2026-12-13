using System.Text.Json;

namespace TheReachScreensaver.Persistence;

internal static class JourneyReset
{
    internal const string FullscreenMutexName = @"Local\TheReachScreensaverFullscreenVoyage";
    internal const int ItineraryVersion = 17;
#if REACH_LOCAL_171
    internal static string CheckpointKey => TimingCheckpointKey("local171");
    internal const string ProductionTimingMode = "local171";
    internal const string ProductionProfile = "WebView2Local171";
    private const string MarkerName = "pending-journey-reset-local171.txt";
#else
    internal const string CheckpointKey = "the-reach:journey:v17";
    internal const string? ProductionTimingMode = null;
    internal const string ProductionProfile = "WebView2Prototype";
    private const string MarkerName = "pending-journey-reset-v17.txt";
#endif
    internal const int TimingItineraryVersion = 10;
    private const string TimingMetric = "reach-comoving-chord-v1";
    internal static string TimingItinerary(string mode) => mode switch
    {
        "local171" => "local:v17-1",
        "screensaver" => "development:v17-timing",
        "game" => "development:v17-timing-game",
        _ => throw new ArgumentOutOfRangeException(nameof(mode))
    };
    internal static string TimingCheckpointKey(string mode) =>
        $"the-reach:journey:{TimingItinerary(mode)}:v{TimingItineraryVersion}:{TimingMetric}";
    private static string TimingMarker(string mode) => mode == "game"
        ? "pending-timing-reset-game.txt" : "pending-timing-reset-screensaver.txt";

    private static string DefaultRoot => VisualAssets.ReachVisualConfiguration.RootDirectory;
    private static string MarkerPath(string root, string? timingMode) =>
        Path.Combine(root, timingMode is null ? MarkerName : TimingMarker(timingMode));

    public static string? PendingToken() => PendingToken(DefaultRoot);

    internal static string? PendingToken(string root, string? timingMode = null)
    {
        var path = MarkerPath(root, timingMode);
        string token;
        try { token = File.ReadAllText(path).Trim(); }
        catch (FileNotFoundException) { return null; }
        catch (DirectoryNotFoundException) { return null; }
        if (token.Length != 32 || !Guid.TryParseExact(token, "N", out _))
            throw new InvalidDataException("The pending journey reset marker is invalid.");
        return token;
    }

    public static void Schedule() => Schedule(DefaultRoot, FullscreenMutexName);

    internal static void Schedule(string root, string mutexName, string? timingMode = null)
    {
        using var mutex = new Mutex(false, mutexName);
        bool acquired;
        try { acquired = mutex.WaitOne(0); }
        catch (AbandonedMutexException) { acquired = true; }
        if (!acquired)
            throw new InvalidOperationException("Close the running fullscreen screensaver before resetting the trip.");
        try
        {
            if (PendingToken(root, timingMode) is not null) return;
            Directory.CreateDirectory(root);
            var marker = MarkerPath(root, timingMode);
            var temporary = marker + "." + Guid.NewGuid().ToString("N") + ".tmp";
            try
            {
                using (var file = new FileStream(temporary, FileMode.CreateNew, FileAccess.Write, FileShare.None))
                using (var writer = new StreamWriter(file))
                {
                    writer.Write(Guid.NewGuid().ToString("N"));
                    writer.Flush();
                    file.Flush(flushToDisk: true);
                }
                File.Move(temporary, marker, true);
                if (PendingToken(root, timingMode) is null) throw new IOException("Journey reset marker was not saved.");
            }
            finally { if (File.Exists(temporary)) File.Delete(temporary); }
        }
        finally { mutex.ReleaseMutex(); }
    }

    public static bool Complete(string token) => Complete(token, DefaultRoot);

    internal static bool Complete(string token, string root, string? timingMode = null)
    {
        var marker = MarkerPath(root, timingMode);
        if (PendingToken(root, timingMode) != token) return false;
        File.Delete(marker);
        if (File.Exists(marker)) throw new IOException("Journey reset marker could not be cleared.");
        return true;
    }

    internal static string RemovalScript => RemovalScriptFor(CheckpointKey);
    internal static string ProbeScript => ProbeScriptFor(CheckpointKey);

    internal static string RemovalScriptFor(string key) =>
        "try { localStorage.removeItem(" + JsonSerializer.Serialize(key) + "); window.__reachResetApplied = true; } " +
        "catch { window.__reachResetApplied = false; }";

    internal static string ProbeScriptFor(string key) =>
        "JSON.stringify({applied: window.__reachResetApplied === true, checkpoint: " +
        "localStorage.getItem(" + JsonSerializer.Serialize(key) + ")})";

    internal static bool IsFreshCheckpoint(string scriptResult, string? timingMode = null)
    {
        try
        {
            var payload = JsonSerializer.Deserialize<string>(scriptResult);
            if (payload is null) return false;
            using var probe = JsonDocument.Parse(payload);
            if (!probe.RootElement.GetProperty("applied").GetBoolean()) return false;
            var checkpointText = probe.RootElement.GetProperty("checkpoint").GetString();
            if (checkpointText is null) return false;
            using var checkpoint = JsonDocument.Parse(checkpointText);
            var state = checkpoint.RootElement;
            var itinerary = state.GetProperty("itinerary");
            var odometer = state.GetProperty("odometer");
            if (timingMode is not null)
                return IsFreshTimingCheckpoint(state, itinerary, odometer, timingMode);
            return state.GetProperty("schema").GetInt32() == 1
                && !state.TryGetProperty("metric", out _)
                && !odometer.TryGetProperty("completedDistanceParts", out _)
                && itinerary.GetProperty("id").GetString() == "solar-system-41"
                && itinerary.GetProperty("version").GetInt32() == ItineraryVersion
                && state.GetProperty("destinationId").GetString() == "earth"
                && state.GetProperty("routeIndex").GetInt32() == 0
                && state.GetProperty("cycleItineraryVersion").GetInt32() == ItineraryVersion
                && state.GetProperty("direction").GetString() == "outbound"
                && state.GetProperty("phase").GetProperty("kind").GetString() == "observe"
                && odometer.GetProperty("completedKm").GetDouble() == 0
                && odometer.GetProperty("roundTrips").GetInt32() == 0
                && odometer.GetProperty("leg").ValueKind == JsonValueKind.Null;
        }
        catch (Exception ex) when (ex is JsonException or InvalidOperationException or KeyNotFoundException
            or FormatException or OverflowException)
        {
            return false;
        }
    }

    private static bool IsFreshTimingCheckpoint(JsonElement state, JsonElement itinerary, JsonElement odometer, string mode)
    {
        var timing = state.GetProperty("timing");
        var phase = state.GetProperty("phase");
        var duration = phase.GetProperty("duration").GetDouble();
        var elapsed = phase.GetProperty("elapsed").GetDouble();
        var parts = odometer.GetProperty("completedDistanceParts");
        return state.GetProperty("schema").GetInt32() == 2
            && state.GetProperty("metric").GetString() == TimingMetric
            && itinerary.GetProperty("id").GetString() == TimingItinerary(mode)
            && itinerary.GetProperty("version").GetInt32() == TimingItineraryVersion
            && state.GetProperty("cycleItineraryVersion").GetInt32() == TimingItineraryVersion
            && state.GetProperty("destinationId").GetString() == "earth"
            && state.GetProperty("routeIndex").GetInt32() == 0
            && state.GetProperty("direction").GetString() == "outbound"
            && timing.GetProperty("contract").GetInt32() == 2
            && timing.GetProperty("configSchemaVersion").GetInt32() == 1
            && IsTimingIdentifier(timing.GetProperty("profileId").GetString())
            && IsTimingIdentifier(timing.GetProperty("configRevision").GetString())
            && IsTimingIdentifier(timing.GetProperty("seed").GetString())
            && !timing.TryGetProperty("recipe", out _)
            && phase.GetProperty("kind").GetString() == "dwell"
            && phase.GetProperty("completedDemonstration").GetDouble() == 0
            && duration is > 0 and <= 3600 && elapsed >= 0 && elapsed <= duration
            && odometer.GetProperty("completedKm").GetDouble() == 0
            && odometer.GetProperty("roundTrips").GetInt32() == 0
            && odometer.GetProperty("completedEstimatedLegs").GetInt32() == 0
            && odometer.GetProperty("leg").ValueKind == JsonValueKind.Null
            && parts.GetArrayLength() == 3 && parts.EnumerateArray().All(part => part.GetDouble() == 0);
    }

    private static bool IsTimingIdentifier(string? value) => value is { Length: > 0 and <= 96 }
        && value.All(c => char.IsAsciiLetterOrDigit(c) || c is '.' or '_' or ':' or '-');
}
