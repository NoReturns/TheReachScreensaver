using System.Text.Json;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using TheReachScreensaver.Diagnostics;

namespace TheReachScreensaver.Persistence;

internal static class JourneyResetSelfTest
{
    private const string Host = "reach.example";
    private const string Url = "https://reach.example/index.html?reach=1";
    private const string PopulatedCheckpoint = """
        {"schema":1,"itinerary":{"id":"solar-system-41","version":17},"destinationId":"mars",
        "routeIndex":5,"direction":"outbound","cycleItineraryVersion":17,"phase":{"kind":"observe","elapsed":8,"duration":30},
        "simulation":{"jd":2460000,"rate":1},"frame":{"starId":"c0"},
        "odometer":{"completedKm":123456789,"roundTrips":3,"leg":null},
        "camera":{"position":[1000000,2000000,3000000],"orientation":[0,0,0,1],
        "referenceId":"mars","targetId":"mars","autoOrbit":0.012,"flight":null}}
        """;
#if REACH_LOCAL_171
    // A mid-journey save written by the V18 bundle: Mars, 538,556,655 km, 152.5 s into its stay.
    private const string PopulatedJourney = """
        {"schema":2,"timing":{"contract":2,"configSchemaVersion":1,"profileId":"screensaver-power",
        "configRevision":"audit03-defaults-1","seed":"061551ef-f509-4254-8957-30cf56577b33"},
        "itinerary":{"id":"local:v17-1","version":10},"metric":"reach-comoving-chord-v1",
        "destinationId":"mars","routeIndex":9,"direction":"outbound","cycleItineraryVersion":10,
        "phase":{"kind":"dwell","completedDemonstration":0,"elapsed":152.5,"duration":380.63798820599914},
        "simulation":{"jd":2461378.039162243,"rate":1},"frame":{"starId":"c0"},
        "odometer":{"completedKm":538556655.1175239,"roundTrips":0,"completedDistanceParts":[0,0,538556655.1175239],
        "completedEstimatedLegs":7,"leg":null},"cosmicFinale":{"latchRoundTrip":0},
        "camera":{"position":[-105106440.57853082,7183307.157892984,-219221900.13548908],
        "orientation":[-0.35681802675668156,0.6884848578651205,0.5885321464787431,0.22869064002061532],
        "referenceId":"mars","targetId":"mars","autoOrbit":0.012,"flight":null,"rollQuarterTurns":3}}
        """;
    private const string MarkerFile = "pending-journey-reset-local171.txt";
    private const int CurrentItinerary = JourneyReset.TimingItineraryVersion;
#else
    private const string PopulatedJourney = PopulatedCheckpoint;
    private const string MarkerFile = "pending-journey-reset-v17.txt";
    private const int CurrentItinerary = JourneyReset.ItineraryVersion;
#endif
    // Captured from the isolated Universe timing bundle by DeveloperTools/test-reach-timing-headless.mjs.
    private const string WebTimingCheckpoint = """
        {"schema":2,"timing":{"contract":2,"configSchemaVersion":1,"profileId":"screensaver-power","configRevision":"audit03-defaults-1","seed":"199c6bed-39c9-4e94-91f1-d5fabcd8ce6d"},"itinerary":{"id":"development:v17-timing","version":10},"metric":"reach-comoving-chord-v1","destinationId":"earth","routeIndex":0,"direction":"outbound","cycleItineraryVersion":10,"phase":{"kind":"dwell","completedDemonstration":0,"elapsed":0,"duration":549.7799138585106},"simulation":{"jd":2461384.4783324767,"rate":1},"frame":{"starId":"c0"},"odometer":{"completedKm":0,"roundTrips":0,"completedDistanceParts":[0,0,0],"completedEstimatedLegs":0,"leg":null},"camera":{"position":[31809328.679807726,-2521.0337564800348,-143835915.15336457],"orientation":[-0.12316129142634849,-0.11949143692396966,-0.014940024627012011,0.9850532414342807],"referenceId":"earth","targetId":"earth","autoOrbit":0.012,"flight":null,"rollQuarterTurns":0}}
        """;

    public static int Run()
    {
        if (!OperatingSystem.IsWindows()) return 1;
        var root = Path.Combine(Path.GetTempPath(), "ReachJourneyResetFixture-" + Guid.NewGuid().ToString("N"));
        Log.Initialize(root);
        var result = 1;
        try { CheckFreshCheckpointValidation(); }
        catch (Exception ex)
        {
            Log.Error("Reach journey checkpoint validation: FAIL", ex);
            return result;
        }
        System.Windows.Forms.Application.EnableVisualStyles();
        using (var form = new Form
        {
            Text = "Reach journey reset fixture",
            Size = new Size(800, 600),
            ShowInTaskbar = false,
            StartPosition = FormStartPosition.CenterScreen
        })
        {
            form.Shown += async (_, _) =>
            {
                try
                {
                    await RunFixture(form, root);
                    Log.Info("Reach journey reset fixture: PASS");
                    result = 0;
                }
                catch (Exception ex) { Log.Error("Reach journey reset fixture: FAIL", ex); }
                finally { form.Close(); }
            };
            System.Windows.Forms.Application.Run(form);
        }
        for (var attempt = 0; attempt < 10; attempt++)
        {
            try
            {
                var full = Path.GetFullPath(root);
                var temp = Path.GetFullPath(Path.GetTempPath()).TrimEnd(Path.DirectorySeparatorChar) + Path.DirectorySeparatorChar;
                if (full.StartsWith(temp, StringComparison.OrdinalIgnoreCase) && Directory.Exists(full))
                    Directory.Delete(full, true);
                break;
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
            {
                if (attempt == 9) Log.Warn($"Could not remove temporary reset fixture: {ex.Message}");
                else Thread.Sleep(250);
            }
        }
        return result;
    }

    public static int RunCheckpointValidation()
    {
        try
        {
            CheckFreshCheckpointValidation();
            Console.WriteLine("Reach journey checkpoint validation: PASS");
            return 0;
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine($"Reach journey checkpoint validation: FAIL {ex}");
            return 1;
        }
    }

    private static void CheckFreshCheckpointValidation()
    {
        static string Probe(string? checkpoint) => JsonSerializer.Serialize(JsonSerializer.Serialize(
            new { applied = true, checkpoint }));
        static string Fresh(int version, string destinationId = "earth", double completedKm = 0) =>
            JsonSerializer.Serialize(new
            {
                schema = 1,
                itinerary = new { id = "solar-system-41", version },
                destinationId,
                direction = "outbound",
                cycleItineraryVersion = version,
                routeIndex = 0,
                phase = new { kind = "observe" },
                odometer = new { completedKm, roundTrips = 0, leg = (object?)null }
            });

        foreach (var version in Enumerable.Range(4, JourneyReset.ItineraryVersion - 4))
            Check(!JourneyReset.IsFreshCheckpoint(Probe(Fresh(version))), $"prior checkpoint {version} rejected");
        Check(JourneyReset.IsFreshCheckpoint(Probe(Fresh(JourneyReset.ItineraryVersion))), "fresh checkpoint accepted");
        Check(!JourneyReset.IsFreshCheckpoint(Probe(Fresh(JourneyReset.ItineraryVersion, destinationId: "mars"))),
            "non-Earth checkpoint rejected");
        Check(!JourneyReset.IsFreshCheckpoint(Probe(Fresh(JourneyReset.ItineraryVersion, completedKm: 1))),
            "nonzero odometer rejected");
#if REACH_LOCAL_171
        var local = WebTimingCheckpoint.Replace("development:v17-timing", "local:v17-1");
        Check(JourneyReset.CheckpointKey == "the-reach:journey:local:v17-1:v10:reach-comoving-chord-v1",
            "private key matches the calibrated web route");
        Check(JourneyReset.IsFreshCheckpoint(Probe(local), JourneyReset.ProductionTimingMode), "fresh local Earth");
        Check(!JourneyReset.IsFreshCheckpoint(Probe(WebTimingCheckpoint), JourneyReset.ProductionTimingMode)
            && !JourneyReset.IsFreshCheckpoint(Probe(Fresh(17)), JourneyReset.ProductionTimingMode)
            && !JourneyReset.IsFreshCheckpoint(Probe(local.Replace("earth", "mars")), JourneyReset.ProductionTimingMode),
            "legacy, development and non-Earth saves cannot acknowledge local reset");
#endif
        var freshV17 = Fresh(JourneyReset.ItineraryVersion);
        Check(!JourneyReset.IsFreshCheckpoint(Probe(freshV17.Insert(1, "\"metric\":\"reach-comoving-chord-v1\","))),
            "recalibrated metric cannot acknowledge a V17 reset");
        Check(!JourneyReset.IsFreshCheckpoint(Probe(freshV17.Replace("\"completedKm\":",
            "\"completedDistanceParts\":[0,0,0],\"completedKm\":", StringComparison.Ordinal))),
            "split recalibrated mileage cannot acknowledge a V17 reset");
        Check(!JourneyReset.IsFreshCheckpoint(Probe(null)), "missing checkpoint rejected");
        Check(!JourneyReset.IsFreshCheckpoint(Probe("invalid")), "invalid checkpoint rejected");

        var timing = JsonSerializer.Serialize(new
        {
            schema = 2,
            metric = "reach-comoving-chord-v1",
            itinerary = new { id = JourneyReset.TimingItinerary("screensaver"), version = JourneyReset.TimingItineraryVersion },
            destinationId = "earth",
            direction = "outbound",
            cycleItineraryVersion = JourneyReset.TimingItineraryVersion,
            routeIndex = 0,
            phase = new { kind = "dwell", elapsed = 0, duration = 600, completedDemonstration = 0 },
            timing = new { contract = 2, configSchemaVersion = 1, profileId = "screensaver-power", configRevision = "test", seed = "fixture" },
            odometer = new { completedKm = 0, roundTrips = 0, leg = (object?)null, completedEstimatedLegs = 0,
                completedDistanceParts = new[] { 0, 0, 0 } }
        });
        Check(JourneyReset.IsFreshCheckpoint(Probe(timing), "screensaver"), "fresh timing envelope accepted");
        Check(!JourneyReset.IsFreshCheckpoint(Probe(timing)), "timing checkpoint cannot acknowledge production reset");
        Check(!JourneyReset.IsFreshCheckpoint(Probe(timing), "game"), "screensaver timing cannot acknowledge game reset");
        Check(!JourneyReset.IsFreshCheckpoint(Probe(freshV17), "screensaver"), "production cannot acknowledge timing reset");
        Check(!JourneyReset.IsFreshCheckpoint(Probe(timing.Replace("\"duration\":600", "\"duration\":3601")),
            "screensaver"), "timing dwell exceeds fixed ceiling");
        Check(!JourneyReset.IsFreshCheckpoint(Probe(timing.Replace("\"roundTrips\":0", "\"roundTrips\":1")),
            "screensaver"), "non-fresh timing journey rejected");
        Check(JourneyReset.TimingCheckpointKey("screensaver")
            == "the-reach:journey:development:v17-timing:v10:reach-comoving-chord-v1", "timing key matches the web bundle");
        Check(JourneyReset.IsFreshCheckpoint(Probe(WebTimingCheckpoint), "screensaver"),
            "web-produced fresh timing checkpoint acknowledges the timing reset");
        Check(!JourneyReset.IsFreshCheckpoint(Probe(WebTimingCheckpoint)), "web timing checkpoint cannot acknowledge production reset");
        Check(!JourneyReset.IsFreshCheckpoint(Probe(WebTimingCheckpoint), "game"), "web screensaver checkpoint cannot acknowledge game reset");
        Check(!JourneyReset.IsFreshCheckpoint(Probe(WebTimingCheckpoint.Replace("\"elapsed\":0,", "\"elapsed\":600,")),
            "screensaver"), "elapsed beyond duration rejected");

        var root = Path.Combine(Path.GetTempPath(), "ReachTimingReset-" + Guid.NewGuid().ToString("N"));
        try
        {
            JourneyReset.Schedule(root, @"Local\ReachTimingFixture-" + Guid.NewGuid(), "screensaver");
            var token = JourneyReset.PendingToken(root, "screensaver");
            Check(token is not null, "timing marker is scheduled");
            Check(JourneyReset.PendingToken(root) is null && JourneyReset.PendingToken(root, "game") is null,
                "timing marker is mode-isolated");
            Check(JourneyReset.Complete(token!, root, "screensaver"), "timing marker is acknowledged");
            Check(JourneyReset.PendingToken(root, "screensaver") is null, "timing marker removed once");
        }
        finally
        {
            if (Directory.Exists(root)) Directory.Delete(root);
        }
    }

    private static async Task RunFixture(Form form, string root)
    {
        var dist = Environment.GetEnvironmentVariable("REACH_RESET_FIXTURE_DIST");
        if (string.IsNullOrWhiteSpace(dist))
        {
            dist = Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "..", "..", "..", "..", "Universe", "dist"));
            if (!File.Exists(Path.Combine(dist, "index.html")))
                dist = Path.GetFullPath(Path.Combine(Environment.CurrentDirectory, "..", "Universe", "dist"));
        }
        Check(File.Exists(Path.Combine(dist, "index.html")), "Universe dist is required for the reset fixture");

        Directory.CreateDirectory(root);
        // Files that share the data folder with the reset marker. A reset must not change, add or remove any of them.
        foreach (var (name, text) in new[]
        {
            ("settings.json", "{\"Mode\":\"Enhanced\",\"CountdownEnabled\":false}"), ("reach.ini", "Mode=Enhanced"),
            ("timing-v17.1.json", "retained timing"), ("state.json", "retained legacy state"),
            (@"Assets\earth\image.jpg", "verified-fixture-asset"), (@"WebView2Prototype\journey", "retained v1.2.0 profile"),
#if REACH_LOCAL_171
            ("pending-journey-reset-v17.txt", Guid.NewGuid().ToString("N")),
#endif
        })
        {
            var file = Path.Combine(root, name);
            Directory.CreateDirectory(Path.GetDirectoryName(file)!);
            File.WriteAllText(file, text);
        }

        var v9Marker = Path.Combine(root, "pending-journey-reset-v9.txt");
        var v9Token = Guid.NewGuid().ToString("N");
        File.WriteAllText(v9Marker, v9Token);
        var v10Marker = Path.Combine(root, "pending-journey-reset-v10.txt");
        var v10Token = Guid.NewGuid().ToString("N");
        File.WriteAllText(v10Marker, v10Token);
        var v11Marker = Path.Combine(root, "pending-journey-reset-v11.txt");
        var v11Token = Guid.NewGuid().ToString("N");
        File.WriteAllText(v11Marker, v11Token);
        var v12Marker = Path.Combine(root, "pending-journey-reset-v12.txt");
        var v12Token = Guid.NewGuid().ToString("N");
        File.WriteAllText(v12Marker, v12Token);
        var v13Marker = Path.Combine(root, "pending-journey-reset-v13.txt");
        var v13Token = Guid.NewGuid().ToString("N");
        File.WriteAllText(v13Marker, v13Token);
        var v14Marker = Path.Combine(root, "pending-journey-reset-v14.txt");
        var v14Token = Guid.NewGuid().ToString("N");
        File.WriteAllText(v14Marker, v14Token);
        var v15Marker = Path.Combine(root, "pending-journey-reset-v15.txt");
        var v15Token = Guid.NewGuid().ToString("N");
        File.WriteAllText(v15Marker, v15Token);
        var v16Marker = Path.Combine(root, "pending-journey-reset-v16.txt");
        var v16Token = Guid.NewGuid().ToString("N");
        File.WriteAllText(v16Marker, v16Token);
        var marker = Path.Combine(root, MarkerFile);
        var ownerData = OwnerData(root);
        var declined = TheReachScreensaver.Application.ConfigurationDialog.TryScheduleTripReset(
            () => DialogResult.No, () => JourneyReset.Schedule(root, "Local\\ReachResetCancelledFixture"));
        Check(!declined && JourneyReset.PendingToken(root) is null && !File.Exists(marker), "cancelled reset leaves no marker");
        var heldName = "Local\\ReachJourneyResetFixtureHeld-" + Guid.NewGuid().ToString("N");
        using (var held = new Mutex(false, heldName))
        using (var acquired = new ManualResetEventSlim())
        using (var release = new ManualResetEventSlim())
        {
            var holder = Task.Run(() =>
            {
                held.WaitOne();
                acquired.Set();
                release.Wait();
                held.ReleaseMutex();
            });
            acquired.Wait();
            try
            {
                try { JourneyReset.Schedule(root, heldName); throw new Exception("Active fullscreen mutex was ignored."); }
                catch (InvalidOperationException) { }
                Check(!File.Exists(marker), "active fullscreen blocks reset without a marker");
            }
            finally { release.Set(); await holder; }
        }

        var site = Path.Combine(root, "seed-site");
        Directory.CreateDirectory(site);
        File.WriteAllText(Path.Combine(site, "index.html"), "<!doctype html><title>Reach reset fixture</title>");
        var profile = Path.Combine(root, "WebView2Fixture");
        var environment = await CoreWebView2Environment.CreateAsync(userDataFolder: profile,
            options: new CoreWebView2EnvironmentOptions("--no-proxy-server"));

        var seed = await NewView(form, environment, site);
        await Navigate(seed.CoreWebView2, "https://reach.example/index.html");
        static string PriorCheckpoint(int version) => PopulatedCheckpoint
            .Replace("\"version\":17", $"\"version\":{version}")
            .Replace("\"cycleItineraryVersion\":17", $"\"cycleItineraryVersion\":{version}");
        var v9Checkpoint = PriorCheckpoint(9);
        var v10Checkpoint = PriorCheckpoint(10);
        var v11Checkpoint = PriorCheckpoint(11);
        var v12Checkpoint = PriorCheckpoint(12);
        var v13Checkpoint = PriorCheckpoint(13);
        var v14Checkpoint = PriorCheckpoint(14);
        var v15Checkpoint = PriorCheckpoint(15);
        var v16Checkpoint = PriorCheckpoint(16);
        const string developmentKey = "the-reach:journey:development:stage2:v1:reach-comoving-chord-v1";
        var developmentPath = Environment.GetEnvironmentVariable("REACH_STAGE2_FIXTURE_CHECKPOINT");
        var developmentCheckpoint = string.IsNullOrWhiteSpace(developmentPath)
            ? "retained development fixture" : File.ReadAllText(developmentPath);
        const string astronomicalKey = "the-reach:journey:development:v17-astronomical-pilot:v1:reach-comoving-chord-v1";
        var astronomicalPath = Environment.GetEnvironmentVariable("REACH_ASTRONOMICAL_FIXTURE_CHECKPOINT");
        var astronomicalCheckpoint = string.IsNullOrWhiteSpace(astronomicalPath)
            ? "retained astronomical pilot fixture" : File.ReadAllText(astronomicalPath);
        var setupScript = "localStorage.setItem('the-reach:journey:v9',"
            + JsonSerializer.Serialize(v9Checkpoint) + "); "
            + "localStorage.setItem('the-reach:journey:v10'," + JsonSerializer.Serialize(v10Checkpoint) + "); "
            + "localStorage.setItem('the-reach:journey:v11'," + JsonSerializer.Serialize(v11Checkpoint) + "); "
            + "localStorage.setItem('the-reach:journey:v12'," + JsonSerializer.Serialize(v12Checkpoint) + "); "
            + "localStorage.setItem('the-reach:journey:v13'," + JsonSerializer.Serialize(v13Checkpoint) + "); "
            + "localStorage.setItem('the-reach:journey:v14'," + JsonSerializer.Serialize(v14Checkpoint) + "); "
            + "localStorage.setItem('the-reach:journey:v15'," + JsonSerializer.Serialize(v15Checkpoint) + "); "
            + "localStorage.setItem('the-reach:journey:v16'," + JsonSerializer.Serialize(v16Checkpoint) + "); "
            + "localStorage.setItem('the-reach:journey:v1','retained V8 fixture history'); localStorage.setItem('" + JourneyReset.CheckpointKey + "', "
            + JsonSerializer.Serialize(PopulatedJourney) + "); "
#if REACH_LOCAL_171
            + "localStorage.setItem('the-reach:journey:v17'," + JsonSerializer.Serialize(PopulatedCheckpoint) + "); "
#endif
            + "localStorage.setItem('" + developmentKey + "'," + JsonSerializer.Serialize(developmentCheckpoint) + "); "
            + "localStorage.setItem('" + astronomicalKey + "'," + JsonSerializer.Serialize(astronomicalCheckpoint) + "); "
            + "localStorage.setItem('reach:test:preference', 'keep'); "
            + "localStorage.setItem('the-reach:journey:pilot-proxima:v4', 'pilot-keep'); true";
        Check(await seed.CoreWebView2.ExecuteScriptAsync(setupScript) == "true", "populated checkpoint seeded");
        RemoveView(form, seed);

        var oldVoyage = await NewView(form, environment, dist);
        await Navigate(oldVoyage.CoreWebView2, Url);
        await WaitForReady(oldVoyage.CoreWebView2);
        using (var saved = JsonDocument.Parse(PopulatedJourney))
        {
            // A rejected save would stay in place unchanged, so wait until the program has advanced it.
            var before = saved.RootElement;
            var old = await ReadCheckpoint(oldVoyage.CoreWebView2);
            for (var attempt = 0; attempt < 160 && Elapsed(old) <= Elapsed(before); attempt++)
            {
                await Task.Delay(250);
                old = await ReadCheckpoint(oldVoyage.CoreWebView2);
            }
            Check(Elapsed(old) > Elapsed(before) && Same(old, before, "itinerary", "version") && Same(old, before, "destinationId")
                && Same(old, before, "odometer", "completedKm") && Same(old, before, "odometer", "roundTrips"),
                "Universe restores and continues the populated voyage, distance, and round trips");
        }
        RemoveView(form, oldVoyage);

        var mutexName = "Local\\ReachJourneyResetFixture-" + Guid.NewGuid().ToString("N");
        Check(TheReachScreensaver.Application.ConfigurationDialog.TryScheduleTripReset(
            () => DialogResult.Yes, () => JourneyReset.Schedule(root, mutexName)), "confirmed reset schedules the current trip");
        var token = JourneyReset.PendingToken(root);
        Check(token is not null && File.Exists(marker), "reset request survives process boundary");
        var resetVoyage = await NewView(form, environment, dist);
        await resetVoyage.CoreWebView2.AddScriptToExecuteOnDocumentCreatedAsync(JourneyReset.RemovalScript);
        await Navigate(resetVoyage.CoreWebView2, Url);
        var fresh = false;
        for (var attempt = 0; attempt < 80; attempt++)
        {
            if (JourneyReset.IsFreshCheckpoint(await resetVoyage.CoreWebView2.ExecuteScriptAsync(JourneyReset.ProbeScript),
                JourneyReset.ProductionTimingMode))
            {
                fresh = true;
                break;
            }
            await Task.Delay(250);
        }
        Check(fresh, "reset starts a fresh Earth voyage with zero odometer and round trips");
        var freshCheckpoint = await ReadCheckpoint(resetVoyage.CoreWebView2);
        Check(freshCheckpoint.GetProperty("itinerary").GetProperty("version").GetInt32() == CurrentItinerary
            && freshCheckpoint.GetProperty("cycleItineraryVersion").GetInt32() == CurrentItinerary,
            "reset confirms a fresh journey on the current itinerary");
        Check(JourneyReset.PendingToken(root) == token, "marker remains until fresh checkpoint confirmation");
        Check(JourneyReset.Complete(token!, root) && JourneyReset.PendingToken(root) is null,
            "marker cleared only after fresh checkpoint");
        var otherKeys = await resetVoyage.CoreWebView2.ExecuteScriptAsync(
            "JSON.stringify([localStorage.getItem('reach:test:preference'), "
            + "localStorage.getItem('the-reach:journey:pilot-proxima:v4'), localStorage.getItem('the-reach:journey:v1')])");
        Check(JsonSerializer.Deserialize<string>(otherKeys) == "[\"keep\",\"pilot-keep\",\"retained V8 fixture history\"]",
            "unrelated localStorage keys remain unchanged");
#if REACH_LOCAL_171
        var retainedV17 = await resetVoyage.CoreWebView2.ExecuteScriptAsync("localStorage.getItem('the-reach:journey:v17')");
        Check(JsonSerializer.Deserialize<string>(retainedV17) == PopulatedCheckpoint, "V17 checkpoint remains byte-identical");
#endif
        var retainedV9 = await resetVoyage.CoreWebView2.ExecuteScriptAsync("localStorage.getItem('the-reach:journey:v9')");
        Check(JsonSerializer.Deserialize<string>(retainedV9) == v9Checkpoint, "V9 checkpoint remains byte-identical");
        Check(File.ReadAllText(v9Marker) == v9Token, "V9 reset marker remains unchanged");
        var retainedV10 = await resetVoyage.CoreWebView2.ExecuteScriptAsync("localStorage.getItem('the-reach:journey:v10')");
        Check(JsonSerializer.Deserialize<string>(retainedV10) == v10Checkpoint, "V10 checkpoint remains byte-identical");
        Check(File.ReadAllText(v10Marker) == v10Token, "V10 reset marker remains unchanged");
        var retainedV11 = await resetVoyage.CoreWebView2.ExecuteScriptAsync("localStorage.getItem('the-reach:journey:v11')");
        Check(JsonSerializer.Deserialize<string>(retainedV11) == v11Checkpoint, "V11 checkpoint remains byte-identical");
        Check(File.ReadAllText(v11Marker) == v11Token, "V11 reset marker remains unchanged");
        var retainedV12 = await resetVoyage.CoreWebView2.ExecuteScriptAsync("localStorage.getItem('the-reach:journey:v12')");
        Check(JsonSerializer.Deserialize<string>(retainedV12) == v12Checkpoint, "V12 checkpoint remains byte-identical");
        Check(File.ReadAllText(v12Marker) == v12Token, "V12 reset marker remains unchanged");
        var retainedV13 = await resetVoyage.CoreWebView2.ExecuteScriptAsync("localStorage.getItem('the-reach:journey:v13')");
        Check(JsonSerializer.Deserialize<string>(retainedV13) == v13Checkpoint, "V13 checkpoint remains byte-identical");
        Check(File.ReadAllText(v13Marker) == v13Token, "V13 reset marker remains unchanged");
        var retainedV14 = await resetVoyage.CoreWebView2.ExecuteScriptAsync("localStorage.getItem('the-reach:journey:v14')");
        Check(JsonSerializer.Deserialize<string>(retainedV14) == v14Checkpoint, "V14 checkpoint remains byte-identical");
        Check(File.ReadAllText(v14Marker) == v14Token, "V14 reset marker remains unchanged");
        var retainedV15 = await resetVoyage.CoreWebView2.ExecuteScriptAsync("localStorage.getItem('the-reach:journey:v15')");
        Check(JsonSerializer.Deserialize<string>(retainedV15) == v15Checkpoint, "V15 checkpoint remains byte-identical");
        Check(File.ReadAllText(v15Marker) == v15Token, "V15 reset marker remains unchanged");
        var retainedV16 = await resetVoyage.CoreWebView2.ExecuteScriptAsync("localStorage.getItem('the-reach:journey:v16')");
        Check(JsonSerializer.Deserialize<string>(retainedV16) == v16Checkpoint, "V16 checkpoint remains byte-identical");
        Check(File.ReadAllText(v16Marker) == v16Token, "V16 reset marker remains unchanged");
        RemoveView(form, resetVoyage);

        var restarted = await NewView(form, environment, dist);
        await Navigate(restarted.CoreWebView2, Url);
        await WaitForReady(restarted.CoreWebView2);
        var afterRestart = await ReadCheckpoint(restarted.CoreWebView2);
        Check(afterRestart.GetProperty("destinationId").GetString() == "earth"
            && afterRestart.GetProperty("routeIndex").GetInt32() == 0
            && afterRestart.GetProperty("odometer").GetProperty("completedKm").GetDouble() == 0
            && afterRestart.GetProperty("odometer").GetProperty("roundTrips").GetInt32() == 0,
            "fresh voyage persists through restart without stale restoration");
        var retainedDevelopment = await restarted.CoreWebView2.ExecuteScriptAsync("localStorage.getItem('" + developmentKey + "')");
        Check(JsonSerializer.Deserialize<string>(retainedDevelopment) == developmentCheckpoint,
            "development metric checkpoint remains byte-identical after V17 reset and restart");
        var retainedAstronomical = await restarted.CoreWebView2.ExecuteScriptAsync("localStorage.getItem('" + astronomicalKey + "')");
        Check(JsonSerializer.Deserialize<string>(retainedAstronomical) == astronomicalCheckpoint,
            "astronomical pilot checkpoint remains byte-identical after V17 reset and restart");
        RemoveView(form, restarted);

        // Optional bounded production encounter review, confined to this temporary profile.
        var smokePath = Environment.GetEnvironmentVariable("REACH_V13_SMOKE_FIXTURES");
        if (!string.IsNullOrWhiteSpace(smokePath))
        {
            using var smokes = JsonDocument.Parse(File.ReadAllText(smokePath));
            var captures = Environment.GetEnvironmentVariable("REACH_V13_SMOKE_OUTPUT")
                ?? Path.Combine(root, "captures");
            var benchmark = Environment.GetEnvironmentVariable("REACH_STAGE2_BENCHMARK") == "1";
            Directory.CreateDirectory(captures);
            foreach (var sample in smokes.RootElement.EnumerateArray())
            {
                var name = sample.GetProperty("name").GetString()!;
                if (name.Any(c => !char.IsAsciiLetterOrDigit(c) && c != '-'))
                    throw new InvalidDataException("Invalid fixture capture name.");
                var seedView = await NewView(form, environment, site);
                await Navigate(seedView.CoreWebView2, "https://reach.example/index.html");
                await seedView.CoreWebView2.ExecuteScriptAsync("localStorage.setItem('" + JourneyReset.CheckpointKey
                    + "', " + JsonSerializer.Serialize(sample.GetProperty("state").GetRawText()) + ")");
                RemoveView(form, seedView);
                var view = await NewView(form, environment, dist);
                await Navigate(view.CoreWebView2, Url);
                await WaitForReady(view.CoreWebView2);
                await Task.Delay(sample.GetProperty("dwellMs").GetInt32());
                var actual = await ReadCheckpoint(view.CoreWebView2);
                var card = await view.CoreWebView2.ExecuteScriptAsync("document.getElementById('info-name')?.textContent");
                var performance = benchmark ? await MeasureFrameCadence(view.CoreWebView2) : (JsonElement?)null;
                using (var capture = File.Create(Path.Combine(captures, name + ".png")))
                    await view.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png, capture);
                File.WriteAllText(Path.Combine(captures, name + ".json"), JsonSerializer.Serialize(new
                    { checkpoint = actual, card, url = view.CoreWebView2.Source, performance }));
                Check(actual.GetProperty("itinerary").GetProperty("version").GetInt32() == CurrentItinerary,
                    name + " production itinerary, normal-speed dwell and native render");
                var legacy = await view.CoreWebView2.ExecuteScriptAsync("localStorage.getItem('the-reach:journey:v1')");
                Check(JsonSerializer.Deserialize<string>(legacy) == "retained V8 fixture history", name + " V8 key unchanged");
                RemoveView(form, view);
            }
        }

        Check(OwnerData(root) == ownerData, "imagery, preferences, legacy profile and older reset markers remain unchanged");
    }

    /// <summary>Path and hash of each file that the fixture did not create for its own browser and log.</summary>
    private static string OwnerData(string root) => string.Join('\n', Directory.EnumerateFiles(root, "*", SearchOption.AllDirectories)
        .Select(file => Path.GetRelativePath(root, file))
        .Where(name => name.Split(Path.DirectorySeparatorChar)[0] is not ("WebView2Fixture" or "logs" or "seed-site" or "captures"))
        .Order(StringComparer.Ordinal)
        .Select(name => name + ' ' + Convert.ToHexString(
            System.Security.Cryptography.SHA256.HashData(File.ReadAllBytes(Path.Combine(root, name))))));

    private static double Elapsed(JsonElement state) => state.GetProperty("phase").GetProperty("elapsed").GetDouble();

    private static bool Same(JsonElement a, JsonElement b, params string[] path)
    {
        foreach (var name in path) (a, b) = (a.GetProperty(name), b.GetProperty(name));
        return a.GetRawText() == b.GetRawText();
    }

    private static async Task<JsonElement> MeasureFrameCadence(CoreWebView2 core)
    {
        await core.ExecuteScriptAsync("""
            (() => {
                const intervals = [];
                const drawIntervals = [];
                const prototype = WebGL2RenderingContext.prototype;
                const methods = ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced'];
                const originals = methods.map(name => prototype[name]);
                let draws = 0;
                methods.forEach((name, index) => {
                    prototype[name] = function (...args) {
                        draws++;
                        return originals[index].apply(this, args);
                    };
                });
                let previous;
                let previousDraw;
                let lastCount = 0;
                window.__reachFixtureFrameSample = null;
                const sample = now => {
                    if (previous !== undefined) intervals.push(now - previous);
                    previous = now;
                    if (draws !== lastCount) {
                        if (previousDraw !== undefined) drawIntervals.push(now - previousDraw);
                        previousDraw = now;
                        lastCount = draws;
                    }
                    if (intervals.length < 240) requestAnimationFrame(sample);
                    else {
                        methods.forEach((name, index) => { prototype[name] = originals[index]; });
                        window.__reachFixtureFrameSample = {
                            intervals, drawIntervals, jsHeapUsedBytes: performance.memory?.usedJSHeapSize ?? null
                        };
                    }
                };
                requestAnimationFrame(sample);
            })()
            """);
        for (var attempt = 0; attempt < 80; attempt++)
        {
            await Task.Delay(250);
            var raw = await core.ExecuteScriptAsync("window.__reachFixtureFrameSample");
            if (raw != "null")
            {
                using var sample = JsonDocument.Parse(raw);
                return sample.RootElement.Clone();
            }
        }
        throw new TimeoutException("The WebView2 frame cadence sample did not finish.");
    }

    private static async Task<WebView2> NewView(Form form, CoreWebView2Environment environment, string contentRoot)
    {
        var view = new WebView2 { Dock = DockStyle.Fill };
        form.Controls.Add(view);
        await view.EnsureCoreWebView2Async(environment);
        view.CoreWebView2.SetVirtualHostNameToFolderMapping(Host, contentRoot,
            CoreWebView2HostResourceAccessKind.DenyCors);
        return view;
    }

    private static void RemoveView(Form form, WebView2 view)
    {
        form.Controls.Remove(view);
        view.Dispose();
    }

    private static async Task Navigate(CoreWebView2 core, string url)
    {
        var done = new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);
        EventHandler<CoreWebView2NavigationCompletedEventArgs>? handler = null;
        handler = (_, args) =>
        {
            core.NavigationCompleted -= handler;
            if (args.IsSuccess) done.TrySetResult(true);
            else done.TrySetException(new InvalidOperationException($"Fixture navigation failed: {args.WebErrorStatus}"));
        };
        core.NavigationCompleted += handler;
        core.Navigate(url);
        await done.Task.WaitAsync(TimeSpan.FromSeconds(30));
    }

    private static async Task WaitForReady(CoreWebView2 core)
    {
        for (var attempt = 0; attempt < 80; attempt++)
        {
            if (await core.ExecuteScriptAsync("document.getElementById('loader')?.classList.contains('done') === true") == "true")
                return;
            await Task.Delay(250);
        }
        throw new TimeoutException("Universe did not finish loading in the reset fixture.");
    }

    private static async Task<JsonElement> ReadCheckpoint(CoreWebView2 core)
    {
        var scriptResult = await core.ExecuteScriptAsync("localStorage.getItem('" + JourneyReset.CheckpointKey + "')");
        var checkpoint = JsonSerializer.Deserialize<string>(scriptResult);
        Check(checkpoint is not null, "Universe checkpoint exists");
        using var document = JsonDocument.Parse(checkpoint!);
        return document.RootElement.Clone();
    }

    private static void Check(bool condition, string name)
    {
        if (!condition) throw new InvalidOperationException(name);
    }
}
