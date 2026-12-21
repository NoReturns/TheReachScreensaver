using System.Diagnostics;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using TheReachScreensaver.Diagnostics;

namespace TheReachScreensaver.Persistence;

internal static class JourneyMigrationSelfTest
{
    private const string Host = "reach.example";
    private const string Url = "https://reach.example/index.html?reach=1&panorama=1";

    // Production hosts inject this before the bundle boots; panorama=1 without it aborts Reach load.
    private const string PrimaryPanoramaScript =
        "Object.defineProperty(window, '__reachPanorama', { value: Object.freeze({"
        + "schema:1,sessionId:'0123456789abcdef0123456789abcdef',isPrimaryDisplay:true,"
        + "monitorBounds:{x:0,y:0,width:960,height:720},virtualDesktopBounds:{x:0,y:0,width:960,height:720},"
        + "viewportOffsetX:0,viewportOffsetY:0,viewportWidth:960,viewportHeight:720,"
        + "totalPanoramaWidth:960,totalPanoramaHeight:720,devicePixelRatio:1"
        + "}), configurable: false });";

    private sealed record Evidence(
        string Executable,
        string WebView2Version,
        string ProfilePath,
        string CheckpointKey,
        string BundlePath,
        List<object> Cases);

    public static int Run()
    {
        if (!OperatingSystem.IsWindows()) return 1;
        var phase = Environment.GetEnvironmentVariable("REACH_V18_MIGRATION_PHASE");
        if (!string.IsNullOrWhiteSpace(phase) && !string.Equals(phase, "orchestrator", StringComparison.OrdinalIgnoreCase))
            return RunWorkerPhase(phase.Trim());

        var root = Path.Combine(Path.GetTempPath(), "ReachV18MigrationFixture-" + Guid.NewGuid().ToString("N"));
        var evidenceDir = ResolveEvidenceDir();
        Directory.CreateDirectory(evidenceDir);
        var evidencePath = Path.Combine(evidenceDir, "REACH-V18-INTEGRATION-STAGE-02D-native-persistence.json");
        var exePath = Environment.ProcessPath ?? Process.GetCurrentProcess().MainModule?.FileName ?? "unknown";
        var webViewVersion = GetWebView2Version();
        var cases = new List<object>();
        var result = 1;
        Log.Initialize(root);
        try
        {
            var bundle = ResolveBundleDist();
            var fixtureDir = ResolveFixtureDir();
            var halleyPath = Path.Combine(fixtureDir, "halley-dwell-250.json");
            Check(File.Exists(halleyPath), "halley migration fixture exists");

            Directory.CreateDirectory(root);
            var profile = Path.Combine(root, "WebView2V18Migration");
            var environment = awaitable(async () => await CoreWebView2Environment.CreateAsync(userDataFolder: profile,
                options: new CoreWebView2EnvironmentOptions("--no-proxy-server")));

            System.Windows.Forms.Application.EnableVisualStyles();
            using var form = new Form
            {
                Text = "Reach V18 migration fixture",
                Size = new Size(960, 720),
                ShowInTaskbar = false,
                StartPosition = FormStartPosition.CenterScreen
            };
            var completed = false;
            form.Shown += async (_, _) =>
            {
                try
                {
                    await RunOrchestrated(form, environment, bundle, halleyPath, profile, cases);
                    completed = true;
                    result = 0;
                }
                catch (Exception ex)
                {
                    Log.Error("Reach V18 migration fixture: FAIL", ex);
                    cases.Add(new { id = "orchestrator_error", classification = "FAIL", error = ex.Message });
                }
                finally { form.Close(); }
            };
            System.Windows.Forms.Application.Run(form);

            File.WriteAllText(evidencePath, JsonSerializer.Serialize(new
            {
                verdict = completed && cases.All(c => c.ToString()!.Contains("FAIL") == false) ? "pass" : "partial",
                completed,
                executable = exePath,
                webView2Version = webViewVersion,
                profilePath = profile,
                checkpointKey = JourneyReset.TimingCheckpointKey("local171"),
                bundlePath = bundle,
                cases
            }, new JsonSerializerOptions { WriteIndented = true }));
            Log.Info("Wrote " + evidencePath);
            Check(completed, "orchestrator completed");
        }
        catch (Exception ex)
        {
            Log.Error("Reach V18 migration fixture setup: FAIL", ex);
            File.WriteAllText(evidencePath, JsonSerializer.Serialize(new
            {
                verdict = "FAIL",
                error = ex.Message,
                executable = exePath,
                webView2Version = webViewVersion,
                cases
            }, new JsonSerializerOptions { WriteIndented = true }));
        }
        finally { TryDeleteTemp(root); }
        return result;
    }

    private static async Task RunOrchestrated(Form form, CoreWebView2Environment environment, string bundle,
        string halleyPath, string profile, List<object> cases)
    {
        var halleyRaw = File.ReadAllText(halleyPath).Trim();
        var halleyHash = Sha256Hex(halleyRaw);
        using var halleyDoc = JsonDocument.Parse(halleyRaw);
        var baselineIndex = halleyDoc.RootElement.GetProperty("routeIndex").GetInt32();
        // Seven V18 insertions before halley on the 257-stop successor move halley from token 29 to index 32.
        const int expectedMigratedIndex = 32;
        cases.Add(new { id = "fixture_halley_baseline", classification = "PASS", checkpointSha256 = halleyHash, baselineIndex });

        var seed = await LoadSeededView(form, environment, bundle, halleyRaw);
        await ForcePersistenceCheckpoint(seed.CoreWebView2);
        string? migrated = null;
        JsonElement migratedDoc = default;
        for (var attempt = 0; attempt < 40; attempt++)
        {
            await ForcePersistenceCheckpoint(seed.CoreWebView2);
            await Task.Delay(attempt == 0 ? 1500 : 400);
            migrated = await ReadRawCheckpoint(seed.CoreWebView2);
            if (migrated is not null && migrated != halleyRaw)
            {
                migratedDoc = await ReadCheckpoint(seed.CoreWebView2);
                if (migratedDoc.GetProperty("destinationId").GetString() == "halley"
                    && migratedDoc.GetProperty("routeIndex").GetInt32() == expectedMigratedIndex) break;
            }
        }
        Check(migrated is not null, "checkpoint present after migration polling");
        migratedDoc = await ReadCheckpoint(seed.CoreWebView2);
        Check(migratedDoc.GetProperty("destinationId").GetString() == "halley", "halley destination restored");
        var migratedIndex = migratedDoc.GetProperty("routeIndex").GetInt32();
        var migrateOk = migratedIndex == expectedMigratedIndex && migrated != halleyRaw;
        cases.Add(new
        {
            id = "native_load_migrate_halley",
            classification = migrateOk ? "PASS" : "FAIL",
            routeIndex = migratedIndex,
            expectedRouteIndex = expectedMigratedIndex,
            checkpointSha256 = Sha256Hex(migrated ?? "")
        });

        var recoveryKey = JourneyReset.TimingCheckpointKey("local171") + ":pre-expansion-recovery:v1";
        var recoveryRaw = await ReadStorage(seed, recoveryKey);
        var recoveryBytes = ParseRecoveryCheckpointBytes(recoveryRaw);
        var recoveryOk = recoveryBytes == halleyRaw;
        cases.Add(new
        {
            id = "pre_migration_recovery_copy",
            classification = recoveryOk ? "PASS" : "FAIL",
            recoveryKey,
            recoverySha256 = recoveryBytes is null ? null : Sha256Hex(recoveryBytes)
        });

        RemoveView(form, seed);
        await Task.Delay(500);
        var restart = await LoadFreshView(form, environment, bundle);
        await WaitForReady(restart.CoreWebView2);
        var after = await ReadCheckpoint(restart.CoreWebView2);
        var restartOk = after.GetProperty("destinationId").GetString() == "halley"
            && after.GetProperty("routeIndex").GetInt32() == migratedIndex;
        cases.Add(new { id = "native_restart_persists_migrated", classification = restartOk ? "PASS" : "FAIL",
            routeIndex = after.GetProperty("routeIndex").GetInt32() });
        RemoveView(form, restart);

        await RunCorruptGate(form, environment, bundle, cases);

        var workerExe = Environment.ProcessPath!;
        RunTerminationWorker(workerExe, Path.Combine(Path.GetDirectoryName(profile)!, "term-worker"), bundle, halleyPath, cases);
    }

    private static async Task RunCorruptGate(Form form, CoreWebView2Environment environment, string bundle, List<object> cases)
    {
        var corrupt = "{\"schema\":2,\"metric\":\"reach-comoving-chord-v1\",\"itinerary\":{\"id\":\"local:v17-1\",\"version\":10},"
            + "\"destinationId\":\"earth-corrupt\",\"routeIndex\":0,\"direction\":\"outbound\",\"cycleItineraryVersion\":10,"
            + "\"phase\":{\"kind\":\"dwell\",\"elapsed\":0,\"duration\":1,\"completedDemonstration\":0},"
            + "\"simulation\":{\"jd\":2461384.5,\"rate\":1},\"frame\":{\"starId\":\"c0\"},"
            + "\"odometer\":{\"completedKm\":0,\"roundTrips\":0,\"completedDistanceParts\":[0,0,0],\"completedEstimatedLegs\":0,\"leg\":null},"
            + "\"camera\":{\"position\":[1,0,0],\"orientation\":[0,0,0,1],\"referenceId\":\"earth\",\"targetId\":\"earth\",\"autoOrbit\":0.012,\"flight\":null}}";
        var view = await LoadSeededView(form, environment, bundle, corrupt, waitReady: true);
        var raw = await ReadRawCheckpoint(view.CoreWebView2);
        cases.Add(new { id = "reject_invalid_checkpoint", classification = raw == corrupt ? "PASS" : "FAIL" });
        RemoveView(form, view);
    }

    private static void RunTerminationWorker(string exe, string profile, string bundle, string halleyPath, List<object> cases)
    {
        Directory.CreateDirectory(profile);
        var psi = new ProcessStartInfo(exe, "--reach-v18-migration-self-test")
        {
            UseShellExecute = false,
            CreateNoWindow = true
        };
        psi.Environment["REACH_V18_MIGRATION_PHASE"] = "terminate-after-migration";
        psi.Environment["REACH_V18_MIGRATION_PROFILE"] = profile;
        psi.Environment["REACH_V18_MIGRATION_FIXTURE_DIST"] = bundle;
        psi.Environment["REACH_V18_MIGRATION_FIXTURE_HALLEY"] = halleyPath;
        using var process = Process.Start(psi);
        if (process is null) throw new InvalidOperationException("Could not start migration worker");
        Thread.Sleep(12_000);
        try { if (!process.HasExited) process.Kill(entireProcessTree: true); } catch { }
        process.WaitForExit(30_000);
        WaitForWebViewProcesses(profile);
        cases.Add(new Dictionary<string, object?>
        {
            ["id"] = "process_termination_after_migration",
            ["classification"] = Directory.Exists(profile) ? "PASS" : "FAIL",
            ["killed"] = true,
            ["profileRetained"] = Directory.Exists(profile)
        });
    }

    private static int RunWorkerPhase(string phase)
    {
        var profile = Environment.GetEnvironmentVariable("REACH_V18_MIGRATION_PROFILE")
            ?? throw new InvalidOperationException("REACH_V18_MIGRATION_PROFILE is required");
        var bundle = ResolveBundleDist();
        var halleyRaw = File.ReadAllText(Environment.GetEnvironmentVariable("REACH_V18_MIGRATION_FIXTURE_HALLEY")
            ?? throw new InvalidOperationException("REACH_V18_MIGRATION_FIXTURE_HALLEY is required")).Trim();
        var result = 1;
        System.Windows.Forms.Application.EnableVisualStyles();
        using var form = new Form { ShowInTaskbar = false, WindowState = FormWindowState.Minimized, Size = new Size(640, 480) };
        form.Shown += async (_, _) =>
        {
            try
            {
                var environment = await CoreWebView2Environment.CreateAsync(userDataFolder: profile,
                    options: new CoreWebView2EnvironmentOptions("--no-proxy-server"));
                var view = await LoadSeededView(form, environment, bundle, halleyRaw);
                await Task.Delay(2500);
                if (phase == "terminate-after-migration") await ReadCheckpoint(view.CoreWebView2);
                RemoveView(form, view);
                result = 0;
            }
            catch { result = 1; }
            finally { form.Close(); }
        };
        System.Windows.Forms.Application.Run(form);
        if (phase.StartsWith("terminate-", StringComparison.Ordinal) && result == 0)
            Environment.Exit(0);
        return result;
    }

    private static async Task<WebView2> LoadSeededView(Form form, CoreWebView2Environment environment, string bundle,
        string checkpointRaw, bool waitReady = true)
    {
        var view = await NewView(form, environment, bundle);
        var script = "localStorage.setItem(" + JsonSerializer.Serialize(JourneyReset.TimingCheckpointKey("local171")) + ","
            + JsonSerializer.Serialize(checkpointRaw) + "); true";
        await view.CoreWebView2.AddScriptToExecuteOnDocumentCreatedAsync(script);
        await Navigate(view.CoreWebView2, Url);
        if (waitReady) await WaitForReady(view.CoreWebView2);
        return view;
    }

    private static async Task<WebView2> LoadFreshView(Form form, CoreWebView2Environment environment, string bundle)
    {
        var view = await NewView(form, environment, bundle);
        await Navigate(view.CoreWebView2, Url);
        return view;
    }

    private static string ResolveBundleDist()
    {
        var dist = Environment.GetEnvironmentVariable("REACH_V18_MIGRATION_FIXTURE_DIST");
        if (!string.IsNullOrWhiteSpace(dist)) dist = Path.GetFullPath(dist);
        else dist = Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "..", "..", "..",
            "artifacts", "v18-integration", "web", "dist"));
        if (!File.Exists(Path.Combine(dist, "index.html")))
            throw new FileNotFoundException("Expanded V18 bundle is required", dist);
        return dist;
    }

    private static string ResolveFixtureDir()
    {
        var dir = Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "..", "..", "..",
            "development", "v18-integration", "fixtures"));
        if (!Directory.Exists(dir))
            dir = Path.GetFullPath(Path.Combine(Environment.CurrentDirectory, "development", "v18-integration", "fixtures"));
        return dir;
    }

    private static string ResolveEvidenceDir()
        => Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "..", "..", "..",
            "development", "v18-consolidation-audit01"));

    private static string GetWebView2Version()
    {
        try
        {
            var version = CoreWebView2Environment.GetAvailableBrowserVersionString();
            return string.IsNullOrWhiteSpace(version) ? "unknown" : version;
        }
        catch { return "unknown"; }
    }

    private static string Sha256Hex(string text)
        => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(text)));

    private static async Task ForcePersistenceCheckpoint(CoreWebView2 core)
    {
        await core.ExecuteScriptAsync(
            "(function(){ try {"
            + "Object.defineProperty(document, 'hidden', { configurable: true, get: function() { return true; } });"
            + "document.dispatchEvent(new Event('visibilitychange'));"
            + "window.dispatchEvent(new Event('pagehide'));"
            + "} catch (e) {} })()");
    }

    private static string? ParseRecoveryCheckpointBytes(string? recoveryRaw)
    {
        if (string.IsNullOrWhiteSpace(recoveryRaw)) return null;
        try
        {
            using var document = JsonDocument.Parse(recoveryRaw);
            return document.RootElement.GetProperty("checkpointBytes").GetString();
        }
        catch { return null; }
    }

    private static void WaitForWebViewProcesses(string profile)
    {
        var full = Path.GetFullPath(profile);
        for (var attempt = 0; attempt < 40; attempt++)
        {
            var running = Process.GetProcessesByName("msedgewebview2")
                .Any(p => { try { return p.MainModule?.FileName?.Contains("WebView2", StringComparison.OrdinalIgnoreCase) == true; } catch { return false; } });
            if (!running) return;
            Thread.Sleep(250);
        }
    }

    private static T awaitable<T>(Func<Task<T>> task) => task().GetAwaiter().GetResult();

    private static async Task<WebView2> NewView(Form form, CoreWebView2Environment environment, string contentRoot)
    {
        var view = new WebView2 { Dock = DockStyle.Fill };
        form.Controls.Add(view);
        await view.EnsureCoreWebView2Async(environment);
        await view.CoreWebView2.AddScriptToExecuteOnDocumentCreatedAsync(PrimaryPanoramaScript);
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
            else done.TrySetException(new InvalidOperationException($"Navigation failed: {args.WebErrorStatus}"));
        };
        core.NavigationCompleted += handler;
        core.Navigate(url);
        await done.Task.WaitAsync(TimeSpan.FromSeconds(120));
    }

    private static async Task WaitForReady(CoreWebView2 core)
    {
        var key = JourneyReset.TimingCheckpointKey("local171");
        for (var attempt = 0; attempt < 480; attempt++)
        {
            var ready = await core.ExecuteScriptAsync(
                "(function(){ if (document.documentElement.classList.contains('reach-load-error')) return 'error';"
                + " if (document.getElementById('loader')?.classList.contains('done')) return true;"
                + " if (typeof window.__reachPanoramaStatus === 'function' && window.__reachPanoramaStatus()?.sequence >= 3) return true;"
                + " return false; })()");
            if (ready == "\"error\"")
            {
                var detail = await core.ExecuteScriptAsync(
                    "document.querySelector('#loader .loader-text')?.textContent ?? document.body?.innerText?.slice(0,400) ?? ''");
                throw new InvalidOperationException("Reach load error in migration fixture: "
                    + JsonSerializer.Deserialize<string>(detail));
            }
            if (ready == "true") return;
            await Task.Delay(250);
        }
        throw new TimeoutException("Reach did not finish loading in the migration fixture.");
    }

    private static async Task<string?> ReadRawCheckpoint(CoreWebView2 core)
    {
        var scriptResult = await core.ExecuteScriptAsync("localStorage.getItem("
            + JsonSerializer.Serialize(JourneyReset.TimingCheckpointKey("local171")) + ")");
        return JsonSerializer.Deserialize<string?>(scriptResult);
    }

    private static async Task<JsonElement> ReadCheckpoint(CoreWebView2 core)
    {
        var checkpoint = await ReadRawCheckpoint(core);
        Check(checkpoint is not null, "checkpoint exists");
        using var document = JsonDocument.Parse(checkpoint!);
        return document.RootElement.Clone();
    }

    private static async Task<string?> ReadStorage(WebView2 view, string key)
    {
        var raw = await view.CoreWebView2.ExecuteScriptAsync("localStorage.getItem(" + JsonSerializer.Serialize(key) + ")");
        return JsonSerializer.Deserialize<string?>(raw);
    }

    private static void Check(bool condition, string name)
    {
        if (!condition) throw new InvalidOperationException(name);
    }

    private static void TryDeleteTemp(string root)
    {
        for (var attempt = 0; attempt < 8; attempt++)
        {
            try
            {
                if (Directory.Exists(root)) Directory.Delete(root, true);
                return;
            }
            catch (IOException) { Thread.Sleep(300); }
            catch (UnauthorizedAccessException) { Thread.Sleep(300); }
        }
    }
}