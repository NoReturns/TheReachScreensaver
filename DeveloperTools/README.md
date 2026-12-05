# Destination jump testing

Run from PowerShell:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\Storage\Screensaver\DeveloperTools\Launch-DestinationJump.ps1
```

Requires the sibling Universe checkout and its installed npm dependencies, Node,
and the .NET SDK/packages described in BUILD_FROM_SOURCE.md. Select a supported
production FROM and any TO, then Launch single. Cruise defaults to 8 seconds and accepts
2 to 120 seconds. Move the mouse or press a key to exit fullscreen. Exit the
current test before launching another, including after reopening the launcher.

The picker opens with Earth as FROM and the Moon as TO. FROM lists supported
route destinations alphabetically. TO lists route destinations alphabetically,
followed by any DEV-only destinations, also alphabetically. Each destination
appears once per list. Centaurus A and Centaurus A* have separate jump tokens.

The launcher uses the newest manifest-checked staged registry present: V17 (250
stops), V16 (230) or V15 (207). Once the installed manifest matches the selected
candidate, the picker uses the installed EXE and registry. Each jump uses a
fresh profile under the candidate's `jump-sessions` directory. Ordinary
playback uses the installation selected in Windows.

`list-destination-jumps.mjs` supplies isolated preview choices. A preview is
labeled DEV only while its destination is outside the selected route.

For the V15 isolated DEV entries, select Earth as FROM. **Launch single** visits the selected V15 stop
and then the Moon. **Start journey** accepts an ordered queue of V15 stops and
also ends at the Moon. V15 uses the existing executable and offline bundle in
`artifacts/v15-consolidation/host` with a fresh isolated WebView2 profile.
Keep the isolated DEV entries in a separate queue from the production and earlier preview entries.

V17 stage previews use tokens such as `v17-stage1:<destination id>`. They appear in
TO once the destination is listed in Universe's `REACH_SCOPED_PREVIEW_STOPS`; that
registry is empty for V17. Select Earth as FROM and launch one at a time. Each launch
builds the current checkouts, uses a new profile under
`artifacts/destination-jump/profiles`, and plays Earth, the encounter and the Moon.

Earlier development single trips use the existing developer queue with the selected
encounter followed by FROM. Mixed queues also append FROM when needed.
This permits observing departure from the final selected encounter. Production single
trips and production-only queues retain their existing terminal behavior. Photographic
landmarks cannot be FROM. Development entries are TO selections only.

The native parser accepts stage-qualified tokens, and Universe's
reachDestinationQueueRoute resolves each against reachPreviewRoute's authored
entries. Sorting the picker preserves each numeric token. Tokens 0 through 128 retain
their V11 destinations. Tokens 129 through 143 retain their V12 stops. Tokens 144 through 163 select the V13 additions. Tokens 164 through 184 select the V14 additions. Tokens 185 through 206 select the production V15 additions. Tokens 207 through 229 select the V16 additions. Tokens 230 through 249 select the staged V17 additions.
Use `-StagedToken 206` for a direct two-second test from Earth. Numeric
staged queues use only production entries. Mixed queues for earlier previews
accept the retained numeric range 0-184. Use `-UniverseRepo` to supply an
alternate local checkout for those earlier previews. Their separate builds
still use `artifacts/destination-jump/web` and
`artifacts/destination-jump/host`. Both developer paths use native fullscreen
and start at developer departure with production journey storage disabled.

In Universe's Vite development server, `?reach=1&reachPreview=v10-stage1-route`
selects the 114-stop isolated round trip. The developer queue tokens
`v10-stage1:galaxy:g48` and `v10-stage1:galaxy:g49` select the individual
encounters. The full preview and the queue have no journey store.

`?reach=1&reachPreview=v10-stage2-route` selects the 117-stop Stage 2 round
trip. The individual queue tokens are `v10-stage2:l-ngc1850`,
`v10-stage2:galaxy:g33` (M64), and `v10-stage2:galaxy:g55` (Cartwheel).
The developer build carries the three local assets and their provenance under
`nebulae/ngc1850.jpg` and `reach-encounters/`.

`?reach=1&reachPreview=v10-stage3-route` selects the 119-stop isolated round
trip. The two individual queue tokens are `v10-stage3:galaxy:g56` (Stephan's
Quintet) and `v10-stage3:galaxy:g57` (Cosmic Horseshoe).

V11 Stage 1 has four isolated queue targets:
`v11-stage1:galaxy:g20`, `v11-stage1:l-sn1987a`,
`v11-stage1:l-markarian-chain` and `v11-stage1:l-v838-echo`.
The M82 and SN 1987A treatments also play at their original production
numbers. Use Earth or another supported production FROM
stop to compare each treatment. Universe's Vite development URL
`?reach=1&reachPreview=v11-stage1` runs the short outbound/return review route
with M87* as its turnaround. Stage 1 routes use the 30 FPS review schedule and
do not write journey checkpoints.

V11 Stage 2 adds `v11-stage2:l-sgr-stream` and `v11-stage2:l-ngc4650a`.
The Vite developer URL `?reach=1&reachPreview=v11-stage2` runs Earth,
Sagittarius Dwarf and Tidal Stream, NGC 4650A and M87*, then returns along
the same order in reverse. Stage 1 retains its own selections and preview route.

V11 Stage 3 adds ten choices under **V11 stage 3 DEV**. Select Earth as FROM
and look up the encounter by name in TO. The Vite development URL
`?reach=1&reachPreview=v11-stage3` runs the ten Stage 3 encounters from Earth
to M87* and back. Stage 1 and Stage 2 still have their own review routes and
choices. All three Stage 3 groups share the same preview and queue prefix.

## Production replay, native checks and package manifest

Universe's `scripts/test-reach-production-cycle.mjs` replays one complete production
round trip and compares it with the independently recorded counts and checksums in
`scripts/reach-production-release.json`. Update that file from the approved route
when a release changes it, and list new landmark modules in the script. `--out`
writes `cycle-result.json` and `checkpoints.json`; `--baseline` compares with an
earlier `cycle-result.json`. The replay takes about seven minutes.

`native/test-native.mjs` runs an isolated package fullscreen, checks cadence on each
listed display, restores a replay checkpoint above the former 1e25 km limit, and
checks clean shutdown, jumps and stage previews:

```powershell
node DeveloperTools\native\test-native.mjs --package <package> --work <new folder> --displays 1920x1080,2560x1440,3840x2160 --checkpoints <checkpoints.json> --tag 'outbound|l-v14-herculesa|cruise|0.48' --jumps 87,217,229
```

The package folder needs the published EXE and `dist`. Profiles are created under
`--work`, and the harness refuses the installed copy and owner data folders. Input
ends a run, so leave the mouse and keyboard alone. Ordinary playback still reads the
owner's display settings and appends to the owner's daily log, because Windows
resolves that folder independently of the environment.

`python DeveloperTools\release\package-manifest.py <stage>` writes
`PAYLOAD-SHA256.json`. Add `--check` to compare a package with its manifest.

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
