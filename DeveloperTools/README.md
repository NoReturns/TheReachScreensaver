# Destination jump testing

Run from PowerShell:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\Storage\Screensaver\DeveloperTools\Launch-DestinationJump.ps1
```

Requires the sibling Universe checkout and its installed npm dependencies, Node,
and the .NET SDK/packages described in BUILD_FROM_SOURCE.md. Select a supported
V8 FROM and any TO, then Launch single. Cruise defaults to 8 seconds and accepts
2 to 120 seconds. Move the mouse or press a key to exit fullscreen. Exit the
current test before launching another, including after reopening the launcher.

The TO list groups V8 production content and V9 Stage 1, 2, 3 and 4 development
content. It reads live route definitions through list-destination-jumps.mjs.
There are currently 86 retained V8 entries and 29 stage preview selections (26
unique targets; Stage 2's three galaxies also appear in Stage 3). No coordinates
or presentation settings are copied into the launcher. Sagittarius A* remains
available as its V8 production entry.

V9 single trips use the existing developer queue with the selected encounter
followed by FROM. Queues containing V9 content also append FROM when needed.
This permits observing departure from the final selected encounter. V8 single
trips and V8-only queues retain their existing terminal behavior. Photographic
landmarks cannot be FROM; V9 entries are TO selections only.

The native parser accepts stage-qualified tokens, and Universe's
reachDestinationQueueRoute resolves each against reachPreviewRoute's authored
entries. The retained V8 index list is unchanged. Normal production now uses the separate 112-stop V9 itinerary and V9 checkpoint key.
main.ts already gates this path behind a development build flag, disables its
journey store, and starts at developer departure. The native host uses the
WebView2DestinationTest profile and skips pending owner resets. Settings are read
for presentation; this path does not save settings or owner progress. Logs are
still appended under the usual application logs folder.

Build output is confined to artifacts/destination-jump/web and
artifacts/destination-jump/host. The launcher runs the local EXE directly. It
does not install, select a screensaver, overwrite production web output, or
register a production V9 itinerary. All rendering and encounter presentation
remain owned by Universe's existing implementations.

## Verification on 2026-11-16

- ValidateOnly: 86 V8 entries and 29 V9 stage selections loaded.
- UiSelfTest: Add, Remove, Up, Down, Clear and every V9 selection identity passed.
- node DeveloperTools/test-destination-jumps.mjs: V8 direct/queue regressions,
  invalid inputs and panorama messaging passed. Every V9 selection completed
  an independent direct trip at both 8-second and 2-second cruise, observation,
  departure and return, using the exact authored entry and finite camera poses.
- npm run build with VITE_REACH_DEV_TEST=1 and the isolated outDir: typecheck and
  build passed. Vite reported its existing large-chunk warning and external
  output-directory notice.
- dotnet build TheReachScreensaver.csproj -c Debug --no-restore -o
  artifacts/destination-jump/host: passed. Warnings concerned unavailable NuGet
  vulnerability metadata, WindowsBase versions and manifest DPI configuration.
- Live browser rendering: approach, observation and departure inspected for
  NGC 346, Andromeda, LMC X-1, LMC X-3, M31*, Centaurus A*, M87* and V8 Mars.
  Correct identity cards, camera targets/anchors and enabled black-hole lens
  were observed. The served QA fixture advances the normal director in small
  steps and freezes phases for inspection; it does not replace the renderer.
  Journey storage was disabled and the fixture recorded no storage writes,
  including an explicit pagehide event at each inspected phase.
- Native smoke: the isolated built bundle loaded successfully in all three
  WebView2 panorama windows on the current 8320x2160 virtual desktop, with shared
  panorama sequencing. Only the spawned test process was stopped afterward.
- settings.json and reach.ini SHA-256 hashes matched their pre-smoke baseline.

All Stage 1-4 targets can be selected. Native one-monitor fullscreen playback,
interactive launcher appearance and sustained panorama visual continuity were
not inspected. Native desktop automation was unavailable; the form's controls
were exercised by UiSelfTest. Browser checks used a single viewport. Existing
galaxy and black-hole visual limitations remain; owner visual acceptance and
performance are unverified. No installer, deployment, commit or push was run.

For repeatable browser inspection, run node
DeveloperTools/destination-jump-visual-server.mjs, then open the printed loopback
address with a developer queue query, for example:

```text
/?reach=1&reachPreview=destination-queue&reachTestStart=departure&reachTestFrom=0&reachTestQueue=v9-stage4:lmcx1,0&reachTestCruise=8&lang=en
```

The Show approach, Show observation and Show departure controls advance only
that isolated document. This fixture is never included in the built bundle.
