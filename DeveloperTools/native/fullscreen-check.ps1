#requires -Version 7
<#
One native fullscreen check of the V18 planner host: coverage, log errors, imagery mode and exit by mouse movement.

  -SelfTest         Tests this harness. It never opens a fullscreen window.
  -Preflight        Reports whether a run could start now. It launches nothing.
  -OwnerAuthorized  Runs the check once. Use it only when the owner has approved this fullscreen session.

Every guard fails closed. If input cannot be simulated or idle time cannot be read, nothing is launched.
There is no retry. Results go to result.json in -Out. An exit that was never exercised is "not-tested", not "pass".
#>
param(
    [switch]$SelfTest,
    [switch]$Preflight,
    [switch]$OwnerAuthorized,
    [ValidateRange(1, 258)][int]$StagedToken = 1,
    [ValidateSet('inherit', 'basic', 'procedural', 'enhanced')][string]$ImageryMode = 'inherit',
    [string]$Out,
    [ValidateRange(20, 600)][int]$IdleSeconds = 60,
    [ValidateRange(0, 1800)][int]$MaxWaitSeconds = 300,
    [int[]]$SampleSeconds = @(10, 20, 32, 44),
    [switch]$Capture
)
Set-StrictMode -Version 3
$ErrorActionPreference = 'Stop'
if (@($SelfTest, $Preflight, $OwnerAuthorized).Where({ $_ }).Count -ne 1) { throw 'Choose one of -SelfTest, -Preflight or -OwnerAuthorized.' }
$repo = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..\..')).Path
$launcher = Join-Path $repo 'DeveloperTools\Launch-DestinationJump.ps1'
$hostPath = Join-Path $repo 'artifacts\v18-planner\host\TheReachScreensaver.exe'
$movePixels = 120   # One event must pass the host's 16 px threshold: the host swallows moves, so small ones never add up.

Add-Type -AssemblyName System.Windows.Forms, System.Drawing
# A fault here stops the script before anything is launched.
Add-Type -ReferencedAssemblies System.Windows.Forms, System.Windows.Forms.Primitives, System.Threading, System.Threading.Thread, System.Collections, System.ComponentModel.Primitives, Microsoft.Win32.Primitives, System.Runtime.InteropServices -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Runtime.InteropServices;
using System.Threading;
public static class ReachDesktop {
    [StructLayout(LayoutKind.Sequential)] public struct Point { public int X, Y; }
    [StructLayout(LayoutKind.Sequential)] public struct Rect { public int Left, Top, Right, Bottom; }
    public sealed class Window { public int Pid; public Rect Bounds; }
    [StructLayout(LayoutKind.Sequential)] struct LastInput { public uint Size, Time; }
    [StructLayout(LayoutKind.Sequential)] struct MouseInput { public int X, Y; public uint Data, Flags, Time; public UIntPtr Extra; }
    [StructLayout(LayoutKind.Sequential)] struct Input { public uint Type; public MouseInput Mouse; }
    [StructLayout(LayoutKind.Sequential)] struct HookData { public Point Position; public uint Data, Flags, Time; public UIntPtr Extra; }
    [StructLayout(LayoutKind.Sequential)] struct Message { public IntPtr Window; public uint Id; public UIntPtr W; public IntPtr L; public uint Time; public Point Position; }
    delegate bool Visit(IntPtr window, IntPtr extra);
    delegate IntPtr Hook(int code, IntPtr message, IntPtr data);
    [DllImport("user32.dll", SetLastError = true)] static extern bool GetLastInputInfo(ref LastInput value);
    [DllImport("user32.dll", SetLastError = true)] static extern bool GetCursorPos(out Point value);
    [DllImport("user32.dll", SetLastError = true)] static extern uint SendInput(uint count, Input[] inputs, int size);
    [DllImport("user32.dll")] static extern short GetAsyncKeyState(int key);
    [DllImport("user32.dll")] static extern bool EnumWindows(Visit visit, IntPtr extra);
    [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr window);
    [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr window, out Rect value);
    [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr window, out uint pid);
    [DllImport("dwmapi.dll")] static extern int DwmGetWindowAttribute(IntPtr window, int attribute, out int value, int size);
    [DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr context);
    [DllImport("user32.dll", SetLastError = true)] static extern IntPtr SetWindowsHookEx(int id, Hook hook, IntPtr module, uint thread);
    [DllImport("user32.dll")] static extern bool UnhookWindowsHookEx(IntPtr hook);
    [DllImport("user32.dll")] static extern IntPtr CallNextHookEx(IntPtr hook, int code, IntPtr message, IntPtr data);
    [DllImport("user32.dll")] static extern bool PeekMessage(out Message message, IntPtr window, uint min, uint max, uint remove);
    [DllImport("kernel32.dll")] static extern IntPtr GetModuleHandle(string name);
    static readonly UIntPtr Tag = new UIntPtr(0x52454143);

    public static void UsePhysicalPixels() { SetProcessDpiAwarenessContext(new IntPtr(-4)); }

    public static double IdleSeconds() {
        var value = new LastInput { Size = (uint)Marshal.SizeOf<LastInput>() };
        if (!GetLastInputInfo(ref value)) throw new Win32Exception(Marshal.GetLastWin32Error(), "Windows did not report the last input time.");
        if (value.Time == 0) throw new InvalidOperationException("Windows reported no last input time.");
        return unchecked((uint)Environment.TickCount - value.Time) / 1000.0;
    }
    // A held button covers a drag, during which the mouse can be still.
    public static bool ButtonHeld() {
        foreach (var key in new[] { 1, 2, 4, 5, 6 }) if ((GetAsyncKeyState(key) & 0x8000) != 0) return true;
        return false;
    }
    public static Point Cursor() {
        if (!GetCursorPos(out var value)) throw new Win32Exception(Marshal.GetLastWin32Error(), "Could not read the cursor position.");
        return value;
    }
    public static void Move(int dx) {
        var input = new[] { new Input { Type = 0, Mouse = new MouseInput { X = dx, Flags = 1, Extra = Tag } } };
        if (SendInput(1, input, Marshal.SizeOf<Input>()) != 1)
            throw new Win32Exception(Marshal.GetLastWin32Error(), "Windows refused the simulated mouse movement.");
    }
    public static List<Window> Windows() {
        var list = new List<Window>();
        EnumWindows((window, extra) => {
            if (!IsWindowVisible(window) || !GetWindowRect(window, out var bounds)) return true;
            if (DwmGetWindowAttribute(window, 14, out var cloaked, 4) == 0 && cloaked != 0) return true;
            GetWindowThreadProcessId(window, out var pid);
            list.Add(new Window { Pid = (int)pid, Bounds = bounds });
            return true;
        }, IntPtr.Zero);
        return list;
    }
    /// Sends one movement to a hook like the host's. The hook swallows it, so the cursor stays where it is.
    /// Returns how far the event would have moved the cursor, or 0 if it never arrived.
    public static int ProbeMove(int dx) {
        int distance = 0; Exception failure = null;
        var thread = new Thread(() => {
            IntPtr handle = IntPtr.Zero;
            try {
                var start = Cursor();
                Hook hook = (code, message, data) => {
                    if (code >= 0 && message == new IntPtr(0x0200)) {
                        var move = Marshal.PtrToStructure<HookData>(data);
                        if (move.Extra == Tag) { distance = Math.Abs(move.Position.X - start.X); return new IntPtr(1); }
                    }
                    return CallNextHookEx(handle, code, message, data);
                };
                handle = SetWindowsHookEx(14, hook, GetModuleHandle(null), 0);
                if (handle == IntPtr.Zero) throw new Win32Exception(Marshal.GetLastWin32Error(), "Could not install the probe hook.");
                var sender = new Thread(() => { try { Move(dx); } catch (Exception ex) { failure = ex; } });
                sender.Start();
                var until = Environment.TickCount64 + 1500;
                while (distance == 0 && failure == null && Environment.TickCount64 < until) { PeekMessage(out _, IntPtr.Zero, 0, 0, 1); Thread.Sleep(5); }
                sender.Join(1000);
                GC.KeepAlive(hook);
            } catch (Exception ex) { failure = ex; }
            finally { if (handle != IntPtr.Zero) UnhookWindowsHookEx(handle); }
        });
        thread.Start(); thread.Join();
        if (failure != null) throw failure;
        return distance;
    }
}
'@
[ReachDesktop]::UsePhysicalPixels()
$screens = [Windows.Forms.Screen]::AllScreens

function Test-Covers($window, $screen) {
    $b = $window.Bounds; $s = $screen.Bounds
    return $b.Left -le $s.Left -and $b.Top -le $s.Top -and $b.Right -ge $s.Right -and $b.Bottom -ge $s.Bottom
}
function Get-SafeMove {
    # Away from the nearer side of the desktop, so the edge cannot absorb the movement.
    $desktop = [Windows.Forms.SystemInformation]::VirtualScreen
    if ([ReachDesktop]::Cursor().X -gt $desktop.Left + $desktop.Width / 2) { return -$movePixels } else { return $movePixels }
}
function Get-DesktopState {
    $own = @('explorer', 'TextInputHost', 'ApplicationFrameHost')
    $covering = foreach ($window in [ReachDesktop]::Windows()) {
        if (!@($screens).Where({ Test-Covers $window $_ }).Count) { continue }
        $name = (Get-Process -Id $window.Pid -ErrorAction SilentlyContinue)?.ProcessName
        if ($name -notin $own) { $name ?? "process $($window.Pid)" }
    }
    [pscustomobject]@{
        Idle = [ReachDesktop]::IdleSeconds()
        ButtonHeld = [ReachDesktop]::ButtonHeld()
        Fullscreen = @($covering | Select-Object -Unique)
        ReachRunning = @(Get-Process | Where-Object ProcessName -Match '^TheReach' | ForEach-Object Id)
    }
}
function Get-Blocker($state, [double]$needIdle) {
    if ($state.ReachRunning.Count) { return 'a Reach process is already running' }
    if ($state.Fullscreen.Count) { return "a fullscreen window is open: $($state.Fullscreen -join ', ')" }
    if ($state.ButtonHeld) { return 'a mouse button is held' }
    if ($state.Idle -lt $needIdle) { return "the desktop was used $([int]$state.Idle) s ago" }
    return $null
}
function Get-ExitResult([bool]$sent, [bool]$exited, [string]$log) {
    if (!$sent) { return 'not-tested' }
    if (!$exited) { return 'fail' }
    if ($log -match 'closing all windows: mouse movement|exit: mouse movement') { return 'pass' }
    return 'unconfirmed'
}
function Test-Input {
    # Throws unless one simulated movement reaches a low-level hook with enough distance to end the host.
    $before = [ReachDesktop]::Cursor()
    $distance = [ReachDesktop]::ProbeMove((Get-SafeMove))
    if ($distance -le 16) { throw "Simulated mouse movement does not work here (the hook saw $distance px). Nothing was launched." }
    $after = [ReachDesktop]::Cursor()
    return [pscustomobject]@{ Distance = $distance; CursorKept = $before.X -eq $after.X -and $before.Y -eq $after.Y }
}
function Wait-Desktop([double]$needIdle, [double]$limit) {
    $clock = [Diagnostics.Stopwatch]::StartNew()
    while ($true) {
        $blocker = Get-Blocker (Get-DesktopState) $needIdle
        if (!$blocker) { return $null }
        if ($clock.Elapsed.TotalSeconds -ge $limit) { return $blocker }
        Start-Sleep -Milliseconds 500
    }
}

if ($SelfTest) {
    $script:failed = 0
    function Check([bool]$ok, [string]$name) { if ($ok) { "PASS $name" } else { $script:failed++; "FAIL $name" } }
    $clear = { [pscustomobject]@{ Idle = 90.0; ButtonHeld = $false; Fullscreen = @(); ReachRunning = @() } }
    Check ($null -eq (Get-Blocker (& $clear) 60)) 'a clear, idle desktop is accepted'
    foreach ($case in @('Idle', 59.0), @('ButtonHeld', $true), @('Fullscreen', @('game')), @('ReachRunning', @(1))) {
        $state = & $clear; $state.($case[0]) = $case[1]
        Check ([bool](Get-Blocker $state 60)) "refused: $($case[0])"
    }
    Check ((Get-ExitResult $false $true 'closing all windows: mouse movement') -ceq 'not-tested') 'an exit without simulated input is not a pass'
    Check ((Get-ExitResult $true $false '') -ceq 'fail') 'a host that stays open fails'
    Check ((Get-ExitResult $true $true 'closing all windows: keyboard') -ceq 'unconfirmed') 'an exit for another reason is not a pass'
    Check ((Get-ExitResult $true $true 'Reach panorama closing all windows: mouse movement.') -ceq 'pass') 'a logged mouse exit passes'

    $idle = [ReachDesktop]::IdleSeconds()
    Check ($idle -ge 0 -and $idle -lt [Environment]::TickCount64 / 1000 - 1) "idle time is read ($([Math]::Round($idle, 1)) s)"
    $blocker = Wait-Desktop 5 120
    if ($blocker) { throw "The input tests need five idle seconds: $blocker." }
    $probe = Test-Input
    Check ($probe.Distance -gt 16) "a simulated movement arrives ($($probe.Distance) px)"
    Check $probe.CursorKept 'the probe leaves the cursor in place'

    # The host's real input monitor, compiled from source, without a window. It holds input for about two seconds at most.
    $folder = Join-Path ([IO.Path]::GetTempPath()) ('reach-input-' + [Guid]::NewGuid().ToString('N'))
    [void][IO.Directory]::CreateDirectory($folder)
    try {
        $stub = Join-Path $folder 'stub.cs'
        [IO.File]::WriteAllText($stub, @'
global using System;
namespace TheReachScreensaver.Diagnostics { internal static class Log { internal static void Info(string text) { } } }
public static class ReachMonitorFixture {
    public static string Run(Action send, int limitMs) {
        string reason = null; Exception failure = null;
        var thread = new System.Threading.Thread(() => {
            try {
                using var monitor = new TheReachScreensaver.Application.ReachWebInputMonitor(why => reason = why);
                monitor.Start();
                var clock = System.Diagnostics.Stopwatch.StartNew();
                var sent = false;
                while (reason == null && clock.ElapsedMilliseconds < limitMs) {
                    System.Windows.Forms.Application.DoEvents();
                    if (!sent && clock.ElapsedMilliseconds > 900) { sent = true; if (send != null) new System.Threading.Thread(() => send()).Start(); }
                    System.Threading.Thread.Sleep(5);
                }
            } catch (Exception ex) { failure = ex; }
        });
        thread.SetApartmentState(System.Threading.ApartmentState.STA);
        thread.Start(); thread.Join();
        if (failure != null) throw failure;
        return reason;
    }
    public static Action Mover(int dx) {
        var move = (Action<int>)Delegate.CreateDelegate(typeof(Action<int>), Type.GetType("ReachDesktop") ?? Find(), "Move");
        return () => move(dx);
    }
    static Type Find() {
        foreach (var assembly in AppDomain.CurrentDomain.GetAssemblies()) { var type = assembly.GetType("ReachDesktop"); if (type != null) return type; }
        throw new InvalidOperationException("ReachDesktop is not loaded.");
    }
}
'@)
        Add-Type -Path (Join-Path $repo 'Application\ReachWebInputMonitor.cs'), $stub -IgnoreWarnings -WarningAction SilentlyContinue -CompilerOptions '-nullable:enable' `
            -ReferencedAssemblies System.Windows.Forms, System.Windows.Forms.Primitives, System.Threading, System.Threading.Thread, System.ComponentModel.Primitives, Microsoft.Win32.Primitives, System.Diagnostics.Process, System.Runtime.InteropServices, System.Runtime.Extensions, System.Collections
        $reason = [ReachMonitorFixture]::Run([ReachMonitorFixture]::Mover((Get-SafeMove)), 2500)
        Check ($reason -ceq 'mouse movement') "the host's input monitor exits on the harness movement ($reason)"
        $blocker = Wait-Desktop 1 60
        if ($blocker) { throw "Could not finish the input tests: $blocker." }
        $reason = [ReachMonitorFixture]::Run($null, 1500)
        Check (!$reason) "the host's input monitor stays armed without movement"
    } finally { Remove-Item -LiteralPath $folder -Recurse -Force }
    if ($script:failed) { throw "$($script:failed) harness checks failed." }
    'PASS fullscreen harness; no fullscreen window was opened'
    return
}

$probe = Test-Input
if ($Preflight) {
    $state = Get-DesktopState
    [pscustomobject]@{ SimulatedInput = "$($probe.Distance) px"; Blocker = (Get-Blocker $state 0) ?? 'none'; Monitors = $screens.Count }
    return
}

if (!$Out) { throw 'Name a results folder with -Out.' }
[void][IO.Directory]::CreateDirectory($Out)
$Out = (Resolve-Path -LiteralPath $Out).Path
# Any rebuild happens before the idle wait, so the launch follows the last check at once.
# The launcher was not written for strict mode, which child scopes inherit.
$null = & { Set-StrictMode -Off; & $launcher -ValidateOnly -ImageryMode $ImageryMode }
$result = [ordered]@{ token = $StagedToken; requestedImagery = $ImageryMode; launched = $false; reason = $null; imagery = $null
    monitors = $screens.Count; samples = @(); exit = 'not-tested'; exitSeconds = $null; logProblems = @(); leftover = @(); verdict = 'not-run' }
$target = $null
try {
    $blocker = Wait-Desktop $IdleSeconds $MaxWaitSeconds
    if ($blocker) { $result.reason = "Not launched: $blocker."; return }
    $launch = & { Set-StrictMode -Off; & $launcher -StagedToken $StagedToken -ImageryMode $ImageryMode } | Where-Object { $_.PSObject.Properties['ProcessId'] }
    $clock = [Diagnostics.Stopwatch]::StartNew()
    $result.launched = $true; $result.imagery = $launch.Imagery; $result.root = $launch.Root
    $target = Get-Process -Id $launch.ProcessId -ErrorAction SilentlyContinue
    if ($target) { $null = $target.Handle }
    $children = @()
    foreach ($second in $SampleSeconds) {
        while ($clock.Elapsed.TotalSeconds -lt $second -and $target -and !$target.HasExited) { Start-Sleep -Milliseconds 100 }
        if (!$target -or $target.HasExited) { $result.reason = 'The test ended before the exit check, probably by owner input. It was not repeated.'; break }
        $windows = @([ReachDesktop]::Windows()).Where({ $_.Pid -eq $target.Id })
        $covered = @($screens.Where({ $screen = $_; $windows.Where({ Test-Covers $_ $screen }).Count }).DeviceName)
        $result.samples += [ordered]@{ second = $second; covered = $covered.Count }
        if ($Capture) {
            foreach ($screen in $screens.Where({ $_.DeviceName -in $covered })) {
                $bitmap = [Drawing.Bitmap]::new($screen.Bounds.Width, $screen.Bounds.Height)
                $graphics = [Drawing.Graphics]::FromImage($bitmap)
                try { $graphics.CopyFromScreen($screen.Bounds.Location, [Drawing.Point]::Empty, $screen.Bounds.Size); $bitmap.Save((Join-Path $Out "t$second-$($screen.DeviceName.Substring(4)).png")) }
                finally { $graphics.Dispose(); $bitmap.Dispose() }
            }
        }
        $children = @(Get-CimInstance Win32_Process -Filter "ParentProcessId=$($target.Id)").ForEach({ [int]$_.ProcessId })
    }
    if ($target -and !$target.HasExited) {
        $timer = [Diagnostics.Stopwatch]::StartNew()
        [ReachDesktop]::Move((Get-SafeMove))
        $exited = $target.WaitForExit(15000)
        $result.exitSeconds = [Math]::Round($timer.Elapsed.TotalSeconds, 2)
        Start-Sleep -Seconds 3
        $log = (Get-ChildItem -LiteralPath (Join-Path $launch.Root 'logs') -Filter 'reach-*.log' | Get-Content -Raw) -join "`n"
        $result.exit = Get-ExitResult $true $exited $log
    }
    $result.logProblems = @(Get-ChildItem -LiteralPath (Join-Path $launch.Root 'logs') -Filter 'reach-*.log' | Get-Content | Where-Object { $_ -match '\[(WARN|ERROR)\]' })
    $result.leftover = @($children | Where-Object { Get-Process -Id $_ -ErrorAction SilentlyContinue })
    $complete = $result.samples.Count -eq $SampleSeconds.Count -and !@($result.samples).Where({ $_.covered -ne $screens.Count }).Count
    $result.verdict = if ($result.exit -ceq 'not-tested') { 'incomplete' }
        elseif ($complete -and $result.exit -ceq 'pass' -and !$result.logProblems.Count -and !$result.leftover.Count -and $result.imagery -notmatch '^WARNING') { 'pass' } else { 'fail' }
} catch {
    $result.reason = "Harness error: $($_.Exception.Message)"
    $result.verdict = 'incomplete'
} finally {
    # Only the process this script started, through its own handle.
    if ($target -and !$target.HasExited) {
        $null = $target.CloseMainWindow()
        if (!$target.WaitForExit(8000) -and $target.Path -eq $hostPath) { $target.Kill() }
        $result.stoppedByHarness = $true
    }
    [IO.File]::WriteAllText((Join-Path $Out 'result.json'), ($result | ConvertTo-Json -Depth 5) + "`n")
    [pscustomobject]$result
}
