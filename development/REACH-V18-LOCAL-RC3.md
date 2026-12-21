# V18 Local RC3: production readiness and go/no-go

REACH-V18-PRODUCTION-READINESS-01, December 20, 2026. Private local release for the owner's computer only.

**RC3 is installed (December 20, 2026, 22:25 UTC), after the owner's authorization and after the 259-stop V18
production cycle passed.** NATIVE-01 is still to run in an owner-authorized session. No-go for any public release until
RIGHTS-01 is closed and the private finale assets are removed.

Windows selection, the 300 s idle timeout, `reach.ini`, `settings.json` and `state.json` are byte-identical before and
after. The owner's journey continues; see [Installation](#installation).

## Installed build and candidate

| | Installed: V18 Local RC2 SOAK-02 | Candidate: V18 Local RC3 |
|---|---|---|
| Build ID | `reach-v18-local-rc2-soak02` | `reach-v18-local-rc3` |
| Universe | `68665fc` (REACH-SOAK-02); metadata says `753cc19` "with local changes", the web source hashes match `68665fc` exactly | `bd1f020`, committed, clean tree |
| Screensaver | metadata says `fae4c86` "with local changes"; host source matches `813f2b9`, committed after the install | `5d33c32`, committed |
| Host version | `17.1.0-local.1+fae4c86` | `18.0.0-local.3+5d33c32` |
| EXE and SCR SHA-256 | `CA084EC20DA1...` | `B4FD784DD7921C2C407C44CFB3B2A69D1E175E583CEB994CB92BCF55E6700B4C` |
| Payload manifest SHA-256 | `EB784F109BCA582BB385A93950FC394E65A715FED30AEC93B691C26B677BF162`, 127 files | `F1D4E9A21AF884619B1AC9C22A01F766F72BE573D35BDB0FB649605D5920A4B4`, 137 files |
| Destinations | 259 | 259 |
| Finale | integrated, 2700/20/2700 s, expedition lifecycle | unchanged |

The candidate is built only from committed source: the build and package scripts refuse a dirty Universe tree or
changed host sources. Package: `artifacts/v18-local-rc3/package`. Build record: `artifacts/v18-local-rc3/web-build.json`.

Payload difference from the installed build: 20 files added, 10 removed, 10 changed. Added: the 15 maps from VISUAL-01
and VISUAL-02 (Earth clouds and lights, Phobos and Deimos, Ganymede and Callisto, Mimas, Triton, Mercury, the five
Uranian moons, Charon) and the renamed script chunks. Removed: the five older Phobos, Deimos, Ganymede, Callisto and
Mimas maps they replace, and the old chunks. Changed: host binaries, `index.html`, the asset manifest, credits,
notices, release metadata and notes. All 25 bundled maps match their manifest hashes. The private finale assets match
the accepted FINALE-03 hashes. Spacecraft models are unchanged from RC2.

**Planner and production.** The V18 Destination Planner builds from the same Universe tree with the same V18 flags, so
it shows the same destinations, maps, spacecraft and cards. It differs on purpose in four ways: no integrated finale,
the astronomical pilot route path instead of the local route key, its jump and timing transform, and an isolated
profile. It takes the ephemeris kernel from the installed package and its host from current source.
`test-destination-jumps` passes for all 250 production indices.

The test commits made after the package (`5573361` in Universe, `bcd24af` in Screensaver) change only tests and
test fixtures; no shipped file depends on them.

## Changes since the installed build

Universe, in order: VISUAL-01 Earth (`64dcbd2`); VISUAL-02 Passes 01 to 08 (`f4945ed` to `9d11ab4`: maps, spacecraft
framing, Triton, coverage disclosures, 21 moon cards); JOURNEY-01 repair of older journeys (`a2a8632`); DATA-02 Eris
rotation (`5becd63`); DATA-01 moon orbit direction (`6e4e187`); notices (`bd1f020`).

Screensaver: staged imagery mode in the planner (`e5691ee`), visual asset self-test, RC3 build, package and install
tooling, credits for the new maps.

**DATA-01.** The Uranian moons and Charon orbited against their planets' spin, because Uranus and Pluto carry negative
rotation periods and the moons used the catalogue pole. They now orbit about the spin pole. Their maps are flipped to
match, and the approach directions for those six moons keep the photographed hemispheres in view. Effects checked:

- `test-reach-moon-orbit-sense.mjs`: all 21 moons with a rotating parent orbit in their planet's sense (Triton
  retrograde, as observed). It fails without the fix (Miranda -0.997) and passes with it.
- `test-reach-data01-migration.mjs`: 12 saves written by the build before DATA-01, cruising to and flying past each of
  the six moons, open with the new build, keep destination, phase and elapsed time, and continue to the next stop.
- Headless captures before and after: Miranda and Titania look the same; Charon shows the same terrain at a lower
  phase angle (64 to 42 degrees). Navigation anchors outside the Solar System are not involved.

## Backlog classification

| Item | Finding | Classification |
|---|---|---|
| HOST-01 | Reproduced with a minimal WinForms and WebView2 single-file program on .NET 10.0.2 and 10.0.15: a new extraction folder given with forward slashes ends in 0xC00000FD or 0x800080A0 before `Main`. It is the .NET single-file launcher, not Reach code. Only occurs if the owner sets `DOTNET_BUNDLE_EXTRACT_BASE_DIR` that way. | Non-blocking, documented. 2.0: publish without native self-extraction, or a fixed runtime. |
| TEST-01 timing | Fixed (`bcd24af`). The test bundle could not evaluate the locale glob; the M1 to Crab Pulsar check predated the SOAK-02 coincident default. The check now covers both cases. | Resolved |
| TEST-02 group: recipes, stage04a, stage04b-1, -2, -3, timing-headless | V17 remediation goldens and counts: for example 161 recipe revisions expected, 280 present; director orientation differs only when leaving. All also fail on the installed RC2. Rebaselining means accepting new reference output, so they were left failing. Production replay tests pass (250-stop cycle, destination jumps, pinned recipes). | Non-blocking, documented. Rebaseline or retire with owner acceptance. |
| TEST-03 info card | Fixed (`d5b1aeb`), with the 21 moon-card checks the owner asked for. | Resolved |
| TEST-04 Mars surface | Fixed (`d5b1aeb`); the surface preview is still excluded from the journey store. | Resolved |
| TEST-05 translation checker | Fixed so it runs on Windows (`d5b1aeb`). It reports 28 English card labels, such as "Observed", "Reconstructed" and "Light-travel distance", missing from all four dictionaries. Cards show those labels in English in every language. | Non-blocking, documented. 2.0 translation pass. |
| TEST-06 roll | Bisected to `a02384d`, the accepted V17.1 camera alignment. The test shortened a running flight without its alignment time. Fixed (`5573361`); expectations unchanged. | Resolved |
| TEST-07 cinematic | Bisected to `a02384d`. Since alignment finishes within 12 s, only the cruise drift moves the view. In a 900 s Neptune cruise one 30 s window turns 0.26 degrees against the test's 0.5; the others turn 1 to 9 degrees. Product behavior, not a test error; changing the drift is artistic refinement, which is frozen. | Non-blocking, documented. Test kept failing as a record. |
| Cosmic finale lifecycle tests | The test switches off the expedition lifecycle and runs the older finale flow, which the SOAK-02 parser refuses to restore. Production always enables the lifecycle in its bundled timing. It becomes reachable only if an owner timing file sets `expeditionFinaleLifecycle` false or omits it. The production-default test passes (`d5b1aeb`). | Non-blocking, documented. 2.0: retire the older flow or make parser and director agree. |
| PERF-01 Moon hitch | Encounter resources are prepared ahead only for star systems, never for the Solar System, so the Moon's shader and map load on first view. A fix changes GPU memory use and needs native measurement. | Non-blocking, documented. Measure in NATIVE-01, fix in 2.0. |
| DATA-01 | Fixed and tested (above). | Resolved |
| DATA-02 | Fixed (`5becd63`). | Resolved |
| NATIVE-01 | Not run: native fullscreen needs the owner's authorization. | Pending owner session. Blocks owner acceptance of RC3, not installation. |
| RIGHTS-01 Mercury | The MESSENGER image use policy still could not be read (its site did not answer). | Non-blocking for this private build. **Blocks any public release.** |
| Other licensing | Credits and notices now name every bundled map; see below. | Resolved for local use |

Also not passing, and not product faults: `test-integration-stage03c-recovery` needs a rebuilt development planner
bundle; `test-reach-lens-pilot` and `test-near-earth-placement` need archived V17 fixtures; the Edge migration harness
`test-reach-v18-migration-native` has never completed (its December 18 receipt is also "incomplete"), and headless
migration tests cover the same ground.

## Test results

Run on the final source: Universe `bd1f020` (roll rerun at the test-only `5573361`), Screensaver `5d33c32` (timing rerun
at `bcd24af`). No fullscreen
launch: `test-reach-v18-production-native` ran the native host in a 1920 x 1080 window with an isolated profile.

- **V18 production cycle, 259 stops** (`DeveloperTools/test-reach-v18-production-cycle.mjs`, added after the owner found
  that the cycle tests counted only 250): the RC3 build switches, checked against `build-local-v18-rc3.mjs`; the package
  kernel; production timing with shortened cruise and observation only. One whole expedition: 258 outward legs, the
  direct Earth return, the finale at its shipped 2700/20/2700 s, and the first leg of the next expedition; 260 legs as the
  V18 lifecycle defines them. 937 checkpoint restores through the production store path with the finale durations, each
  continued beside the original: 105 on the nine V18 destinations (Didymos, Saturn Rings, Hyperion, 3I/ATLAS, Chariklo,
  TRAPPIST-1, WD 1856+534, Kepler-16, Coma) in cruise, demonstration and departure, and 6 in the finale. One expedition is
  counted once and the finale latch moves with it. Receipt `development/v18-local-rc3/v18-production-cycle.json`.
  The FINALE-04 lifecycle test had the same gap; it now runs on the 259-stop route with the V18 kernel (14/14).
- Universe: 32 of 35 pass, including the **V17** 250-stop production cycle (498 legs, 2,573 restorations), kept as the V17
  regression; it builds without the V18 switches and so never covered the nine V18 destinations. Also journey,
  navigation persistence, visual assets, moon orbit sense, info card with moon cards, Mars surface and the finale defaults.
  Failing: cinematic (TEST-07), cosmic-scale lifecycle (older finale flow) and lens pilot (archived V17 fixtures).
- Screensaver: 28 of 36 headless tests pass, including destination jumps (250, V17 route), JOURNEY-01 legacy journeys,
  the FINALE-04 expedition lifecycle (14/14), finale asset recovery, V18 migration, persistence and downgrade, alignment
  and binary departure on the V18 kernel, timing (TEST-01), and the DATA-01 save restore. Failing: the six TEST-02
  tests, the cosmic-scale lifecycle test and the stale planner bundle check. The finale runtime check passes 8 of 12,
  the other 4 being GPU observations that need a display. Eight tests that start the native host were not run, by the
  fullscreen policy.
- Package checks: manifest regenerated and verified; 25 bundled maps and the private finale assets match their hashes;
  `test-local-171` on the RC3 package passes (D-H order, Earth, 139 preferred recipes, five observation restores);
  `verify-v18-local-rc2-timing` passes on the RC3 timing example.

## Installation rehearsal

All in sandbox folders under the session scratch area, with synthetic owner files. The owner's journey was not used.

- **Clean install.** The shipped `Install-ReachScreensaver.ps1`, pointed at an empty folder: 137 files, manifest
  `F1D4E9A2...`, verified.
- **Upgrade.** `install-v18-local-rc3.ps1 -LocalDataRoot` over a copy of RC2 SOAK-02 (manifest `EB784F...`):
  backup of the old program and of the journey folder, both verified by hash; payload installed and verified;
  settings, `reach.ini` and state unchanged.
- **Rollback.** `Complete-ReachUpgrade.ps1 -Recover`: RC2 restored byte for byte (manifest `EB784F...`, host
  `17.1.0-local.1`), owner files unchanged, no pending record left.
- **Upgrade again after rollback.** Succeeded. Receipts: `artifacts/v18-local-rc3/rehearsal-upgrade-1.json` and
  `rehearsal-upgrade-2-after-rollback.json`.
- **Preflight against the real installation**: passed and changed nothing. The installed payload is RC2 SOAK-02
  (manifest `EB784F...`, 127 files verified), Reach is selected, the RC2 rollback package matches, and the RC3
  timing and finale assets verify.

Fixed on the way: the RC2 installer, outside soak mode, backed up a WebView2 profile that production does not use. The
December 18 RC2 journey backups therefore contain no journey. The RC3 installer always backs up `WebView2Local171` and
checks the copy file by file.

## Licensing and attribution

- `CREDITS.txt` (Screensaver) and `NOTICE.md` (Universe) name every bundled map source: NASA, JPL, USGS, SVS, Philip
  Stooke's PDS maps, Cassini, Voyager 2, New Horizons, MESSENGER, and the VIIRS layers through NASA GIBS.
  `dist/textures/reach-assets.manifest.json` lists source, credit, terms and processing for each of the 25 maps.
- **RIGHTS-01 is open.** Mercury (PIA15063) is credited, but the MESSENGER use policy has not been read. For a public
  release: read and record that policy, get written permission, or replace the map with a public-domain USGS MDIS
  mosaic (owner decision).
- The WMAP-derived finale assets are private to this build and are not for distribution.
- No upstream project content added.

## Known limitations

- JOURNEY-01: one kind of RC2 save, a returning journey saved at Earth while still marked as returning, cannot be
  resumed. It is kept unchanged and a temporary voyage plays (owner-accepted).
- New Horizons is drawn with the Pioneer model.
- 28 card labels are English in every language (TEST-05).
- Moon first-view hitch (PERF-01).
- HOST-01, TEST-07 and the older finale flow, as classified above.
- Cards show on the primary display only on panoramic setups.

## Remaining release blockers

**Superseded on December 21, 2026** by [release readiness](release-v18/RELEASE-READINESS.md): the soak and TEST-02 passed, the Mercury
terms were read, the WMAP clearance noted here as private-only was already closed, and RECIPE-01 is new. The original list follows.

- Local RC3: installed; none outstanding from automated evidence. The overnight soak is pending.
- Owner acceptance of RC3: NATIVE-01 (one consolidated, owner-authorized native session on one display and on all
  displays: spacecraft framing, moon cards, first moon flybys, frame times and memory on the ordinary desktop).
- Any public release: RIGHTS-01, removal of the private finale and ephemeris assets, and a decision on the TEST-02
  group.

## Installation

Authorized by the owner on December 20, 2026, after the 259-stop suite passed. Receipt
`artifacts/v18-local-rc3/installation.json`.

- **Installed:** V18 Local RC3, host `18.0.0-local.3+5d33c32`, Universe `bd1f020`, manifest
  `F1D4E9A21AF884619B1AC9C22A01F766F72BE573D35BDB0FB649605D5920A4B4`; all 137 files verified against it after install,
  and again independently with `package-manifest.py --check`. No pending upgrade record.
- **Replaced:** RC2 SOAK-02, manifest `EB784F...`. Program backup, verified:
  `%LOCALAPPDATA%\TheReachScreensaver\DeploymentBackups\pre-inno-v1.0.0-20261220T222522Z-5edf838963904f48820482d81609961c`
  (with `.original` and `.manifest.json`). Rollback package: `artifacts/reach-soak-02-repair/package`.
- **Journey backup**, verified file by file: `artifacts/v18-local-rc3/journey-backup-20261220T222522Z` (the
  `WebView2Local171` LevelDB store and the owner settings files, 16 files).
- **Journey continuation.** Read only, from the backup copy, in memory: the newest save is outbound at Saturn Rings,
  91 of 240 s into its demonstration, one expedition complete. RC3's production store path opens it, may keep saving
  it, and runs it on through dwell and departure into the cruise to Mimas; the continued state saves and reopens. Nothing
  was written, and the backup's hashes are unchanged. The production store was still byte-identical to the backup after
  the planner checks. The store also keeps a checkpoint rejected on December 18 under its
  `rejected-checkpoint` key, untouched (the JOURNEY-01 case; the current journey superseded it). The first activation
  of the installed screensaver will show continuation on screen; the soak recorder logs it.
- **Imagery, monitors, timing:** Enhanced is the saved mode; no owner timing file exists, so the bundled timing applies.

## Destination Planner

Run with Windows PowerShell 5.1, as right-click "Run with PowerShell" does. Commit `3b26c06` adds the RC3 manifest to
the planner's list of known installs.

- `-ValidateOnly`: all 28,749 FROM/TO pairs, 259 V18 destinations, "Verified installed V18 Local RC3". Universe had
  changed, so the planner rebuilt its renderer (`artifacts/v18-planner/host`, Universe `5573361`).
- `-UiSelfTest`: 259 TO entries, sorts, queue, isolated launch plans for tokens 0 to 258, imagery choices with
  "My setting: Enhanced".
- `-ReviewPlanSelfTest`, also with `-ImageryMode basic`, `procedural` and `enhanced`: 279 isolated review plans, each
  passing the explicit mode through.
- **Parity with production:** same Universe source and V18 switches. Bundled maps (26 files including the manifest),
  moon data and the ephemeris kernel are byte-identical to RC3. The planner also carries `dawn.glb` and `galileo.glb`,
  used only by the non-Reach mission mode; production does not load them. By design the planner has no integrated
  finale and uses the pilot route path.
- **Isolation:** every launch plan gets a new root and its own WebView2 profile; the production journey store was
  unchanged after all planner checks.
- **Stale bundles:** none in use. The planner compares Universe on every launch and rebuilds `host`. Under
  `artifacts/v18-planner` there are also 53 per-launch preview roots from earlier reviews today (about 6.4 GB). They are
  disposable but deleting them needs the owner's authorization with exact paths.
- **Coverage:** the 250-stop cycle and destination-jump tests are the V17 regression; the 259-stop V18 cycle above
  covers production.

## Overnight soak: RC3

`DeveloperTools/soak/Soak.ps1` and the SoakWatch recorder, changed in `3b26c06`:

- It now arms on RC3. RC3's committed host and web bundle carry the same diagnostics as the SOAK-02 build. They are
  dormant: the host connects only to a recorder that is already listening, and the page hook exists only while it does.
  Nothing else in the production package changes.
- `-Hours` ends a session by itself; the report counts that as a clean stop, even if the screensaver is still running.
- Already in place: a sample every 5 s; 50 MB files that roll over to the next file; the process tree with private and
  committed memory and CPU; system commit, available memory, compression, paging and disk; GPU memory, load and
  temperature (NVML device 0); per-display frames, frozen frames, stalls (15 s without a beat), display sync, layout and
  monitor settings; journey phase, destination and checkpoint writes; host exits with exit codes, unexpected
  terminations and renderer failures. It keeps recording across a crash and picks up the next activation. A disk reserve
  (2 GiB by default) stops it cleanly. Each Arm creates a new session folder; earlier sessions are kept.
- Tests: the recorder fixture test passes, including a new timed-stop case. Smoke test on the installed RC3, without
  activating the screensaver: armed for 40 s, 8 samples, stopped at session end. Session
  `artifacts/soak-sessions/9f9690aeddbd44bd96bfc73f736f6eb4` (verdict inconclusive, as expected with no screensaver
  activity). The link between the running screensaver and the recorder was covered by the fixture test, not by a live
  activation.
- The recorder is **not armed**. Its `current.txt` now names the smoke session; the next Arm replaces it.

Owner steps for tonight, in this order, with nothing else running fullscreen:

1. Arm a 10-hour session (the screensaver must not be running yet):

   `powershell -ExecutionPolicy Bypass -File C:\Storage\Screensaver\DeveloperTools\soak\Soak.ps1 Arm -Hours 10`

2. Set a one-minute screensaver timeout. This is the owner's Windows setting change; agents do not make it:

   `Add-Type -Namespace W -Name S -MemberDefinition '[DllImport("user32.dll")] public static extern bool SystemParametersInfo(int a, int b, System.IntPtr c, int d);'; [W.S]::SystemParametersInfo(15, 60, [IntPtr]::Zero, 3)`

3. Leave the computer.

Tomorrow morning:

1. Restore the 300 s timeout:

   `Add-Type -Namespace W -Name S -MemberDefinition '[DllImport("user32.dll")] public static extern bool SystemParametersInfo(int a, int b, System.IntPtr c, int d);'; [W.S]::SystemParametersInfo(15, 300, [IntPtr]::Zero, 3)`

2. Stop (if still running) and write the report:

   `powershell -ExecutionPolicy Bypass -File C:\Storage\Screensaver\DeveloperTools\soak\Soak.ps1 Report`

   The verdict and findings are in `report.md` and `summary.json` in the session folder the command prints.

## Rollback

`& "$env:LOCALAPPDATA\Programs\TheReachScreensaver\windows\Complete-ReachUpgrade.ps1" -Recover -BackupPath "$env:LOCALAPPDATA\TheReachScreensaver\DeploymentBackups\pre-inno-v1.0.0-20261220T222522Z-5edf838963904f48820482d81609961c"`

It restores RC2 SOAK-02 byte for byte and leaves settings and the journey alone (rehearsed). Restore the journey backup
only if the journey itself must go back, with the screensaver not running.
