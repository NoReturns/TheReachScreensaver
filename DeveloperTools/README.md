# Destination Planner

Right-click `Launch-DestinationJump.ps1` and choose **Run with PowerShell**, or run:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\Storage\Screensaver\DeveloperTools\Launch-DestinationJump.ps1
```

The default is the V18 planner (259 stops, `REACH_PRODUCTION_ROUTE`). `-V18ProductionSuccessor`
is still accepted and selects the same planner.

- Every launch compares `artifacts\v18-planner\host` with the current Universe `src`, `public`,
  `index.html`, `vite.config.ts` and `package-lock.json`, the native host source, the planner tooling
  and the installed package. Any difference, including an uncommitted edit, rebuilds the host. If the build fails,
  the planner reports the error and does not start an older build.
- The installed package must match a pinned manifest hash in `$releases`
  (`Launch-DestinationJump.ps1`). After installing a new package, add its
  `PAYLOAD-SHA256.json` hash there.
- The planner publishes its own `TheReachScreensaver.exe` from the host source with the .NET SDK, and
  keeps it until that source changes. The kernel, survey and mesh packs are copied from the installed
  package. Nothing installed is changed. Each jump uses a new profile, so the installed screensaver's
  journey is not involved.
- IMAGERY (`-ImageryMode inherit|basic|procedural|enhanced`) defaults to the mode saved in The Reach's
  settings and shows it. Enhanced reads the verified maps in the owner's asset folder and never writes
  there. Other settings stay at their defaults. After a launch the planner reports the mode and map
  count that the test itself logged. Before 2026-12-20 every planner test ran in Basic. The other
  planners use prebuilt hosts and still do.
- The planner does not write to the kept packages in `artifacts\v18-production-candidate`.

`native/fullscreen-check.ps1` (PowerShell 7) runs one fullscreen planner test and checks coverage, the
log, the imagery mode and exit by mouse movement. `-SelfTest` and `-Preflight` open no fullscreen
window. `-OwnerAuthorized -Out <folder>` launches once and needs the owner's approval for that session.
It launches only after 60 idle seconds with no button held, no fullscreen window, no Reach process and
a simulated movement that demonstrably arrives. It never retries.

Package validation has two suites. Reports go to `development/v18-package-validation`.

- `node DeveloperTools/test-production-planner.mjs` (current source) builds the web bundle and native
  host in `artifacts\v18-current-source`, refreshes the planner host, and requires each to match
  today's Universe exactly. The staging folder is removed after a pass and kept after a failure.
- `node DeveloperTools/test-archived-packages.mjs` (archive) requires the kept packages to match
  `archive-pins.json` file by file. They are older than the current source by design: `web` is the RC2
  reference, `native-host` and `planner-host` are from Stabilization-05. Change a pin only when an
  archive is deliberately replaced.

`-V171` opens the legacy planner. It needs the installed V17.1 Local RC3 package and Universe at e198b63.

**V18 integration candidate (259 stops, unified 03D-R1 bundle):**

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\Storage\Screensaver\DeveloperTools\Launch-DestinationJump.ps1 -V18Integration
```

The journey from Earth to J0313-1806, the cosmic web, the CMB and the particle horizon is the planner's CMB [DEV] entry, or directly:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\Storage\Screensaver\DeveloperTools\Launch-DestinationJump.ps1 -V18Integration -CmbJourney -JourneySeconds 45 -FinaleSeconds 100 -Fullscreen
```

See `development/v18-batch11-stage04/finale/README.md`.

The first launch builds `artifacts\v18-integration\planner-host` when missing
(`node DeveloperTools\build-integration-planner.mjs`). Requires the 03C candidate
bundle at `artifacts\v18-integration\web\dist`, the V18 expanded kernel, and the
installed V17.1 RC3 executable (copied, not modified). Isolated batch, Saturn,
stellar, and near-Earth review switches stay available without `-V18Integration`.

Requires Git, Node and the sibling Universe checkout with its npm dependencies
installed. Select a supported FROM and a different TO,
then choose Launch single. Cruise defaults to 8 seconds and accepts
2 to 120 seconds. Move the mouse or press a key to exit fullscreen. Exit the
current test before launching another, including after reopening the launcher.

The picker opens with Earth as FROM and the Moon as TO, sorted by Grouped.
SORT offers Grouped, Alphabetical, Distance from Earth and Journey Order.
Both lists use the selected mode. Grouped shows the six primary categories,
with destinations alphabetical inside each category. Category headings are not
destinations. Alphabetical keeps the previous global A–Z order. Distance uses
catalogue navigation distance, nearest first; Earth is the origin, and
destinations without a static catalogue distance follow under Distance
unavailable, including the Milky Way as a whole because Earth lies inside it. Journey Order follows the production outbound route and does not
repeat the return. Changing SORT keeps the current FROM, TO and queue.
Development entries stay at the end of TO, labeled DEV. Each destination
appears once per list. Centaurus A and Centaurus A* have separate jump tokens.
Classification for the 250 production destinations is
`destination-classification.json`, keyed by stable destination id.

## Legacy V17.1 planner (`-V171`)

The planner verifies the installed RC3 manifest and inputs. It never falls back
to a staged V17 package. The installed host requires adjacent web assets for an
isolated profile, and the installed preview bundle disables production timing.
On first launch the planner builds a private bundle and pairs it with a
hash-checked copy of the installed executable under
`artifacts/destination-jump/v17.1`. Only the bundle and executable are reused.
Each jump or recipe review gets a fresh profile. Do not launch the copy directly.

Numeric jumps use the calibrated D-H catalogue, the installed kernel and the
production timing rules, including a valid optional `timing-v17.1.json` read
at planner startup. Cruise duration overrides travel. The 250 stable tokens
are independent of D-H position. FROM excludes photographic landmarks.
Adjacent repeats, including an initial jump to FROM, are invalid.

For one of the 139 modernized encounters, choose TO, then use **Preview recipe**
for a windowed approach from the adjacent D-H stop. The preferred V17.1
revision is selected first. The cumulative production selector retains its
internal name `candidate-04c-25`. Explicit historical and development choices
apply to this preview only. Observation accepts 1 to 3600 seconds including
the demonstration, which runs to completion. The optional `-RecipeHostRoot`
is for a deliberately selected development host and matching bundle only.

`-NearEarthCandidate` opens the same planner on the isolated ISS/Hubble placement
candidate, with its own bundle and profiles under
`artifacts/destination-jump/near-earth-candidate`. Build it once from the working
Universe sources with `node DeveloperTools/build-near-earth-candidate.mjs`. Without
the switch the planner still uses the cached RC1 bundle. While Universe has
uncommitted changes, a missing RC1 bundle cannot be rebuilt, so keep that folder.
`test-near-earth-placement.mjs <kernel folder> <control tree> <output>` compares the
candidate with an extracted Universe 65128e6 tree that links `node_modules` and `public`.

Use `-ValidateOnly`, `-UiSelfTest` and `-ReviewPlanSelfTest` separately for
non-playback checks. From the repository root, the following also builds or
verifies the private package without starting playback.

```powershell
. .\DeveloperTools\Launch-DestinationJump.ps1 -ValidateOnly
Initialize-PlannerPackage
```

`list-destination-jumps.mjs` supplies isolated preview choices. A preview is
labeled DEV only while its destination is outside the selected route.

All V15 and V17 stage destinations are now on the installed route. Their
legacy DEV aliases are hidden. Use the numeric production selections above.

Earlier development single trips use the existing developer queue with the selected
encounter followed by FROM. Mixed queues also append FROM when needed.
This permits observing departure from the final selected encounter. Production single
trips and production-only queues retain their existing terminal behavior. Photographic
landmarks cannot be FROM. Development entries are TO selections only.

The native parser accepts stage-qualified tokens, and Universe's
reachDestinationQueueRoute resolves each against reachPreviewRoute's authored
entries. Sorting the picker preserves each numeric token. Tokens 0 through 128 retain
their V11 destinations. Tokens 129 through 143 retain their V12 stops. Tokens 144 through 163 select the V13 additions. Tokens 164 through 184 select the V14 additions. Tokens 185 through 206 select the production V15 additions. Tokens 207 through 229 select the V16 additions. Tokens 230 through 249 select the V17 additions retained in V17.1.
The retained `-StagedToken 206` option starts a fullscreen V17.1 jump from Earth with a two-second cruise. Numeric
V17.1 queues use only production entries. Mixed queues for earlier previews
accept the retained numeric range 0-184. An alternate `-UniverseRepo` must
provide matching V17.1 timing, route and recipe definitions. Their separate builds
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
