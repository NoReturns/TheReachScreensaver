# Post WM_CLOSE to one known host executable. Works in Windows PowerShell 5.1.
param(
    [Parameter(Mandatory)][int]$TargetPid,
    [Parameter(Mandatory)][string]$ExpectedPath
)
$ErrorActionPreference = 'Stop'
$process = Get-Process -Id $TargetPid
if ($process.Path -ne [IO.Path]::GetFullPath($ExpectedPath)) { throw 'The PID is not the expected host' }
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public static class ReachFixtureClose {
    private delegate bool Visit(IntPtr window, IntPtr extra);
    [DllImport("user32.dll")] private static extern bool EnumWindows(Visit visit, IntPtr extra);
    [DllImport("user32.dll")] private static extern uint GetWindowThreadProcessId(IntPtr window, out uint process);
    [DllImport("user32.dll")] private static extern bool IsWindowVisible(IntPtr window);
    [DllImport("user32.dll")] private static extern bool PostMessage(IntPtr window, uint message, IntPtr w, IntPtr l);
    public static bool Send(int pid) {
        bool posted = false;
        EnumWindows((window, extra) => {
            uint owner;
            GetWindowThreadProcessId(window, out owner);
            if (owner != pid || !IsWindowVisible(window)) return true;
            posted = PostMessage(window, 0x0010, IntPtr.Zero, IntPtr.Zero);
            return !posted;
        }, IntPtr.Zero);
        return posted;
    }
}
"@
if (![ReachFixtureClose]::Send($TargetPid)) { throw 'The host has no matching visible window' }
