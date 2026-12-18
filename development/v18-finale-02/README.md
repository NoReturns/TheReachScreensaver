# REACH-V18-FINALE-02: continuous cosmic scale journey (R3, accepted)

Status, 18 December 2026: **owner visual acceptance granted**, see [ACCEPTANCE.md](ACCEPTANCE.md). Local checkpoint only: not integrated into
production, installed or pushed. Further artistic refinement and pacing adjustments are deferred until after the public 2.0 release. Native
fullscreen certification and the WMAP licence remain open. R2 is preserved unchanged.

One uninterrupted zoom from Earth to the particle horizon, a finite stay there, and the same way back. It replaces R2's flight to
J0313-1806, the dwell and the separate pull-back. J0313-1806 remains an ordinary destination; the 259 stops are unchanged.

## Launch

Prebuilt host, no rebuilding: `artifacts/v18-integration/planner-host-cmb-r3-candidate-261218`. The launcher checks every file
against `FINALE-R3-MANIFEST.json` and uses a new root and browser profile for each launch. Run from the repository folder.

    .\DeveloperTools\Launch-DestinationJump.ps1 -V18Integration -ScaleJourney -Fullscreen
    .\DeveloperTools\Launch-DestinationJump.ps1 -V18Integration -ScaleJourney -PlaybackSpeed 4
    .\DeveloperTools\Launch-DestinationJump.ps1 -V18Integration

The third opens the Destination Planner: choose TO = "Cosmic Scale Journey - Earth to the horizon and back (R3) [DEV]", then Launch single.

| Parameter | Default | Range | Planner control |
| --- | --- | --- | --- |
| `-OutwardSeconds` | 120 | 20-1800 | CRUISE DURATION |
| `-ObservationSeconds` | 20 | 5-3600 | OBSERVATION |
| `-ReturnSeconds` | 120 | 20-1800 | RETURN |
| `-PlaybackSpeed` | 1 | 1-20 | PLAYBACK SPEED |
| `-StartSecond` | 0 | before the end | command line only |
| `-Fullscreen` | a 1280x720 window | | the planner is always fullscreen |
| `-ValidateOnly` | | | prints the launch plan, starts nothing |

These are development defaults, not production timing. No setting of ordinary destinations changes.

## How it works

- `path.js`: the logarithm of the distance from Earth is the only coordinate. Every layer, exposure and card is a function of it,
  so the return mirrors the way out and any moment is restored from its time alone. Speed is continuous; the camera rests only at the two ends
  and, for the chosen time, at the horizon, where it turns by up to 0.1 degrees a second. That turn unwinds in the first 60% of the return.
- `finale.js`: owns the clock and the camera. The voyage never advances and no destination is approached. The primary display sends time and pose
  through the existing panorama messages. A black cover stays until every display is ready (at most 20 s).
- `sky.js`: R2's composite with its shader text unchanged. The web comes from R2's `web.js`, imported as it is.
- `integrate.mjs`: source changes applied to the Universe application at build time, all inactive outside this journey. The Universe repository is not changed.
- `build.mjs`: built the accepted host. `--replace` would overwrite it: change the output folder before any later build. Executable and data come from the preserved R2 host.

## What is observed, modelled and illustrative

- Observed: planet positions, catalogued stars and galaxies at their distances, the WMAP temperature map.
- Modelled: faint stars, the shape of the Milky Way, background galaxies, the cosmic web (a simulation, not a map of our region), the horizon distance.
- Illustrative: seeing the CMB or the horizon from outside, the fog, all CMB and web colours, the pace of the zoom.
- The CMB (45.2 billion light-years) and the particle horizon (46.1) stay separate, as in R2. The view beyond shows fog, not an edge.

## Validation

Headless Edge on the owner's GPU unless noted. Receipts: `artifacts/v18-integration/cosmic-journey/validation`.

| Check | Result |
| --- | --- |
| `node --test test.mjs` | 7 of 7: no pause or jump in speed, mirrored return, independent durations, continuous layers, R2 shader and host checksums, 259 stops, asset exclusion |
| `validate.mjs checks` | a new process in reverse order reproduces each moment (mean difference at most 0.15 of 255); completes, frees its resources once, reloads identically |
| `validate.mjs slices` | all three displays match one page that draws the whole desktop (mean at most 0.61) |
| `validate.mjs play r3` | 60 frames a second, as R2; 95% of frames within 22.2 ms; display clocks within 17 ms. One 72 ms frame on the two side displays in the first seconds |
| memory, three displays | browser processes 4.0-5.1 GB private (R2 4.4-5.0); GPU 3.9-4.0 GB in total (R2 4.0); no paging pressure; everything returned after exit |
| video | no cut or pop in 7,800 frames |
| `native-window.mjs` | the packaged executable in a WebView2 window: whole journey at 5x, no errors, exit code 0 |
| launcher | `-ValidateOnly`, refused combinations, `-V18Integration -UiSelfTest` pass |

After the last pacing, slice and repeatability runs, one line changed (the horizon card keeps its text until it fades). Video, stills, native window
and unit tests are from the final build.

Found and fixed here: a 225 ms stall on the return (the application rebuilt its galaxy star clouds; they are now kept), a shader compiled in flight,
a missing 60 frame limit, and the web drawn 1.5 times too large on a display with 150% scaling. **R2 has that last fault too**: on the left display its
web does not join the centre. R2 was left as accepted; see `r2-r3-panorama-comparison.jpg`.

Not done: native fullscreen (needs owner authorization), endurance, native panorama.

## Known limitations and presentation choices (accepted by the owner)

- The Local Group (about 60-80 s, and again on the way back) is dark and sparse at its true scale. Only its own galaxies are made to stand out.
- Stars are shown up to 3.5 magnitudes brighter in the neighbourhood stage, and background galaxies 4 magnitudes fainter inside the Local Group.
- The camera leans toward the Sun, the galactic centre, then Andromeda, instead of looking at Earth throughout.
- The catalogued galaxies fade out as the modelled web takes over. The web is centred on Earth for continuity.
- Return cards show titles only. There is no distance display. After the journey Earth stays on screen until exit.
- At R2's position 0.64 the CMB pattern sits slightly differently, because R2 is then elsewhere inside the sphere. The fog differs with the clock.

## Files

- New: this folder. Changed: `DeveloperTools/Launch-DestinationJump.ps1` (the `-ScaleJourney` option and planner entry; `-V18Integration` now also
  accepts the installed V18 Local RC1, which had stopped that planner from opening).
- The committed launcher already failed `-V18ProductionSuccessor -UiSelfTest`; that is unchanged.
- During this work `ensure-integration-planner.mjs` was run by mistake and rebuilt the working `planner-host` and `web` folders under
  `artifacts/v18-integration` from current sources. The preserved R2 host was not touched.

## Artifact retention (all git-ignored)

- Canonical accepted build: `planner-host-cmb-r3-candidate-261218`. Reference: `planner-host-cmb-r2-accepted-261218`.
- Keep under `cosmic-journey/`: `review` (video, sheets, stills), `validation`, `r2-reference`, `compare`.
- Disposable, with owner authorization: `cosmic-journey/dev1` to `dev7`, `cosmic-journey/native`, and the four browser profiles of an
  interrupted render: `profile-BfstSN`, `profile-G7PzjD`, `profile-ZiwXOw`, `profile-iOAE3Z`.
- The video and stills hold imagery derived from the uncleared WMAP map. Do not commit or distribute them.
