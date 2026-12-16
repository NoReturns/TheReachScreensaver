using TheReachScreensaver.Application;
using TheReachScreensaver.Diagnostics;
using TheReachScreensaver.Journey;
using TheReachScreensaver.Persistence;
using TheReachScreensaver.VisualAssets;
using System.Globalization;

namespace TheReachScreensaver;

internal static class Program
{
    [STAThread]
    private static int Main(string[] args)
    {
#if REACH_DEVELOPER_BUILD
        return ReachDeveloperApplication.Run(args);
#else
        if (args.Any(a => a.StartsWith("--reach-dev-projection", StringComparison.OrdinalIgnoreCase)
            || a.Equals("--sandbox-root", StringComparison.OrdinalIgnoreCase)
            || a.Equals("--reach-dev-smoke-seconds", StringComparison.OrdinalIgnoreCase)
            || a.Equals("--reach-dev-fault", StringComparison.OrdinalIgnoreCase)
            || a.Equals("--reach-dev-fixture", StringComparison.OrdinalIgnoreCase)
            || a.Equals("--reach-dev-post", StringComparison.OrdinalIgnoreCase)
            || a.Equals("--reach-dev-guard", StringComparison.OrdinalIgnoreCase)
            || a.Equals("--reach-dev-bloom-mips", StringComparison.OrdinalIgnoreCase)
            || a.Equals("--reach-dev-motion", StringComparison.OrdinalIgnoreCase)
            || a.Equals("--reach-dev-continuous", StringComparison.OrdinalIgnoreCase)
            || a.Equals("--reach-dev-yaw", StringComparison.OrdinalIgnoreCase)
            || a.Equals("--reach-dev-forensics", StringComparison.OrdinalIgnoreCase)
            || a.Equals("--reach-dev-source-probe", StringComparison.OrdinalIgnoreCase)
            || a.Equals("--reach-dev-sector-parity", StringComparison.OrdinalIgnoreCase)
            || a.Equals("--reach-dev-sector-motion", StringComparison.OrdinalIgnoreCase)
            || a.Equals("--reach-dev-negative-probe", StringComparison.OrdinalIgnoreCase)
            || a.Equals("--reach-dev-zero-target", StringComparison.OrdinalIgnoreCase)))
        {
            Console.Error.WriteLine("Developer projection is unavailable in this build.");
            return 1;
        }
        if (args.Length == 1 && string.Equals(args[0], "--reach-assets-status", StringComparison.OrdinalIgnoreCase))
        {
            Log.Initialize(ReachVisualConfiguration.RootDirectory);
            return ReachVisualSetup.Status();
        }
        if (args.Length == 1 && string.Equals(args[0], "--reach-assets-setup", StringComparison.OrdinalIgnoreCase))
        {
            Log.Initialize(ReachVisualConfiguration.RootDirectory);
            return ReachVisualSetup.Run();
        }
        if (args.Length == 1 && string.Equals(args[0], "--reach-assets-self-test", StringComparison.OrdinalIgnoreCase))
        {
            Log.Initialize(ReachVisualConfiguration.RootDirectory);
            return ReachAssetSelfTest.Run();
        }
        if (args.Length == 1 && string.Equals(args[0], "--reach-journey-reset-self-test", StringComparison.OrdinalIgnoreCase))
            return JourneyResetSelfTest.Run();
        if (args.Length == 1 && string.Equals(args[0], "--reach-v18-migration-self-test", StringComparison.OrdinalIgnoreCase))
            return JourneyMigrationSelfTest.Run();
        if (args.Length == 1 && string.Equals(args[0], "--reach-journey-checkpoint-self-test", StringComparison.OrdinalIgnoreCase))
            return JourneyResetSelfTest.RunCheckpointValidation();
        if (args.Length == 1 && string.Equals(args[0], "--reach-web-display-self-test", StringComparison.OrdinalIgnoreCase))
            return ReachWebApplication.RunDisplayFixtures();
        if (args.Length > 0 && string.Equals(args[0], "--reach-dev-astronomy", StringComparison.OrdinalIgnoreCase))
        {
            var root = Environment.GetEnvironmentVariable("REACH_STAGED_JUMP_ROOT");
            if (args.Length is not (2 or 4) || args[1] is not ("/w" or "/s")
                || string.IsNullOrWhiteSpace(root) || !Path.IsPathFullyQualified(root)
                || !string.IsNullOrEmpty(Environment.GetEnvironmentVariable("WEBVIEW2_USER_DATA_FOLDER")))
                return 1;
            int? token = null;
            if (args.Length == 4)
            {
                if (!int.TryParse(args[2], NumberStyles.None, CultureInfo.InvariantCulture, out var target)
                    || target is < 0 or > 249 || args[3] is not ("outbound" or "inbound"))
                    return 1;
                token = target;
            }
            var timingProfile = Environment.GetEnvironmentVariable("REACH_DEV_TIMING_PROFILE");
            var timingMode = Environment.GetEnvironmentVariable("REACH_DEV_TIMING_MODE") ?? "screensaver";
            var timingArrival = Environment.GetEnvironmentVariable("REACH_DEV_TIMING_ARRIVAL") == "1";
            var timingReset = Environment.GetEnvironmentVariable("REACH_DEV_TIMING_RESET") == "1";
            if (timingMode is not ("screensaver" or "game") || timingProfile is { } id
                && (id.Length is < 1 or > 96 || !id.All(c => char.IsAsciiLetterOrDigit(c) || c is '-' or '_' or '.' or ':'))
                || timingProfile is null && (timingReset || timingArrival || timingMode != "screensaver")
                || timingArrival && !token.HasValue || timingReset && token.HasValue)
                return 1;
            var reviewChannel = Environment.GetEnvironmentVariable("REACH_DEV_RECIPE_CHANNEL");
            var reviewRecipe = Environment.GetEnvironmentVariable("REACH_DEV_RECIPE_REVIEW");
            if (reviewChannel is not null || reviewRecipe is not null)
            {
                if (timingProfile is null || timingMode != "screensaver" || !timingArrival || timingReset
                    || args[1] != "/w" || reviewChannel is null || reviewRecipe is null
                    || !System.Text.RegularExpressions.Regex.IsMatch(reviewChannel, @"\A[a-z0-9-]{1,64}\z")
                    || !System.Text.RegularExpressions.Regex.IsMatch(reviewRecipe, @"\A[a-z0-9:-]{1,96}@[1-9][0-9]{0,8}\z")
                    || !File.Exists(Path.Combine(root, "timing-profiles.json"))
                    || Path.Exists(Path.Combine(root, "WebView2TimingPilot")))
                    return 1;
            }
            if (timingReset)
                JourneyReset.Schedule(root, @"Local\TheReachTimingPilotReset", timingMode);
            var test = new ReachDevTest("astronomical-pilot", ToIndex: token, StagedRoot: root,
                AstronomicalPilot: true, AstronomicalInbound: token.HasValue && args[3] == "inbound",
                TimingProfile: timingProfile, TimingMode: timingMode, TimingArrival: timingArrival,
                ReviewChannel: reviewChannel, ReviewRecipe: reviewRecipe);
            Log.Initialize(Path.Combine(root, timingProfile is null ? "AstronomicalPilot" : "TimingPilot"));
            return args[1] == "/s" ? RunScreensaver(test) : ReachWebApplication.Run(fullscreen: false, test: test);
        }
        if (args.Length > 0 && string.Equals(args[0], "--reach-dev-pluto-sgra", StringComparison.OrdinalIgnoreCase))
        {
            if (args.Length != 2 || !string.Equals(args[1], "/s", StringComparison.OrdinalIgnoreCase))
                return 1;
            Log.Initialize(new JourneyStateStore().RootDirectory);
            return RunScreensaver(new ReachDevTest("pluto-to-sgra"));
        }
        if (args.Length > 0 && string.Equals(args[0], "--reach-dev-route", StringComparison.OrdinalIgnoreCase))
        {
            if (args.Length != 5 || !int.TryParse(args[1], NumberStyles.None, CultureInfo.InvariantCulture, out var from)
                || !int.TryParse(args[2], NumberStyles.None, CultureInfo.InvariantCulture, out var to)
                || !int.TryParse(args[3], NumberStyles.None, CultureInfo.InvariantCulture, out var cruise)
                || from < 0 || to < 0 || from == to || cruise is < 2 or > 120
                || !string.Equals(args[4], "/s", StringComparison.OrdinalIgnoreCase))
                return 1;
            return RunDestinationTest(new ReachDevTest("destination-jump", from, to, cruise));
        }
        if (args.Length > 0 && string.Equals(args[0], "--reach-dev-queue", StringComparison.OrdinalIgnoreCase))
        {
            if (args.Length != 5 || !int.TryParse(args[1], NumberStyles.None, CultureInfo.InvariantCulture, out var from)
                || from < 0 || !int.TryParse(args[3], NumberStyles.None, CultureInfo.InvariantCulture, out var cruise)
                || cruise is < 2 or > 120 || !string.Equals(args[4], "/s", StringComparison.OrdinalIgnoreCase))
                return 1;
            var queue = args[2].Split(',');
            // Only the token syntax is checked here; the web bundle decides which preview destinations exist.
            if (queue.Length == 0 || queue.Any(token => token != "sgra"
                && !System.Text.RegularExpressions.Regex.IsMatch(token, @"^v[1-9][0-9]?(-stage[1-9])?:[a-zA-Z0-9:-]+\z")
                && (!int.TryParse(token, NumberStyles.None, CultureInfo.InvariantCulture, out var index) || index < 0)))
                return 1;
            return RunDestinationTest(new ReachDevTest("destination-queue", from, null, cruise, args[2]));
        }
        if (args.Any(a => string.Equals(a, "--path-audit", StringComparison.OrdinalIgnoreCase)))
        {
            Console.WriteLine(PathAuditor.Run());
            return 0;
        }

        if (args.Length > 0 && string.Equals(args[0], "--reach-web", StringComparison.OrdinalIgnoreCase))
        {
            Log.Initialize(new JourneyStateStore().RootDirectory);
            var fullscreen = args.Length >= 2 && string.Equals(args[1], "/s", StringComparison.OrdinalIgnoreCase);
            var allAlias = fullscreen && args.Length == 3 && string.Equals(args[2], "/all", StringComparison.OrdinalIgnoreCase);
            if (args.Length != 1 && !(fullscreen && args.Length == 2) && !allAlias)
            {
                const string message = "Use --reach-web, --reach-web /s, or --reach-web /s /all.";
                Log.Error(message);
                ConfigurationDialog.ShowError(message);
                return 1;
            }
            return fullscreen ? RunScreensaver() : ReachWebApplication.Run(fullscreen: false);
        }

        if (args.Length > 0 && string.Equals(args[0], "--legacy-opentk", StringComparison.OrdinalIgnoreCase))
        {
            Log.Initialize(new JourneyStateStore().RootDirectory);
            var fullscreen = args.Length == 2 && string.Equals(args[1], "/s", StringComparison.OrdinalIgnoreCase);
            if (args.Length != 1 && !fullscreen)
            {
                const string message = "Use --legacy-opentk or --legacy-opentk /s.";
                Log.Error(message);
                ConfigurationDialog.ShowError(message);
                return 1;
            }
            return ScreensaverApplication.Run(fullscreen ? ScreensaverMode.Screensaver : ScreensaverMode.Development, IntPtr.Zero);
        }

        var parsed = ScreensaverArguments.Parse(args);
        var store = new JourneyStateStore();
        Log.Initialize(store.RootDirectory);
        Log.Info($"Arguments: '{parsed.Raw}' mode={parsed.Mode} hwnd={parsed.ParentHwnd}");

        try
        {
            return parsed.Mode switch
            {
                ScreensaverMode.Configuration => RunConfiguration(parsed.ParentHwnd),
                ScreensaverMode.Preview => ReachWebApplication.RunPreview(parsed.ParentHwnd),
                ScreensaverMode.Screensaver => RunScreensaver(),
                _ => ReachWebApplication.Run(fullscreen: false)
            };
        }
        catch (Exception ex)
        {
            Log.Error("Unhandled exception.", ex);
            if (parsed.Mode == ScreensaverMode.Development)
                ConfigurationDialog.ShowError("The Reach Screensaver failed.\n\n" + ex.Message);
            return 1;
        }
#endif
    }

    private static int RunConfiguration(IntPtr ownerHwnd)
    {
        ConfigurationDialog.Show(ownerHwnd);
        return 0;
    }

    private static int RunDestinationTest(ReachDevTest test)
    {
        var stagedRoot = Environment.GetEnvironmentVariable("REACH_STAGED_JUMP_ROOT");
        if (!string.IsNullOrEmpty(stagedRoot))
        {
            if (!Path.IsPathFullyQualified(stagedRoot) ||
                (test.Queue is { } queue && queue.Split(',').Any(token =>
                    !int.TryParse(token, NumberStyles.None, CultureInfo.InvariantCulture, out _))))
                return 1;
            test = test with { StagedRoot = stagedRoot };
        }
        Log.Initialize(new JourneyStateStore(test.StagedRoot).RootDirectory);
        return RunScreensaver(test);
    }

    private static int RunScreensaver(ReachDevTest? test = null)
    {
        var mutexName = test?.StagedRoot is null ? JourneyReset.FullscreenMutexName : "TheReachScreensaverStagedDestinationJump";
        using var mutex = new Mutex(false, mutexName);
        bool acquired;
        try { acquired = mutex.WaitOne(0); }
        catch (AbandonedMutexException) { acquired = true; }
        if (!acquired)
        {
            Log.Warn("A fullscreen Reach voyage is already running.");
            return 0;
        }
        try { return ReachWebApplication.Run(fullscreen: true, test: test); }
        finally { mutex.ReleaseMutex(); }
    }
}
