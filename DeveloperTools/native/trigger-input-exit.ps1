# Low-level input nudge so ReachWebInputMonitor (WH_MOUSE_LL / WH_KEYBOARD_LL) requests native exit.
param([int]$MovePixels = 12)
$ErrorActionPreference = 'Stop'
Add-Type @"
using System;
using System.Runtime.InteropServices;
public static class ReachFixtureInput {
    [DllImport("user32.dll")] public static extern void mouse_event(int flags, int dx, int dy, int data, int extra);
    [DllImport("user32.dll")] public static extern void keybd_event(byte vk, byte scan, int flags, int extra);
}
"@
[ReachFixtureInput]::mouse_event(0x0001, $MovePixels, $MovePixels, 0, 0)
Start-Sleep -Milliseconds 80
[ReachFixtureInput]::keybd_event(0x1B, 0, 0, 0)
[ReachFixtureInput]::keybd_event(0x1B, 0, 2, 0)