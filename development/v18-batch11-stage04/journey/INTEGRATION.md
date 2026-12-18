# V18 CMB scale journey: launcher integration

> Superseded on 2026-12-18 by revision 2, see `../finale/README.md`. This page records revision 1, kept as the fallback.

Status: launchable for owner visual evaluation. Development only. Not artistically accepted.
One owner-authorized native three-display fullscreen run has passed.

## Launch

Fullscreen on every display:

    powershell -NoProfile -ExecutionPolicy Bypass -File C:\Storage\Screensaver\DeveloperTools\Launch-DestinationJump.ps1 -V18Integration -CmbJourney -JourneySeconds 60 -ObservationSeconds 60 -Fullscreen

- `-JourneySeconds` 20-1800 (default 60, the reviewed pace): Sol to CMB.
- `-ObservationSeconds` 5-3600 (default 60): time at the CMB. Then a 2 s fade and the journey restarts from Sol.
- Omit `-Fullscreen` for one 1280x720 window. `-ValidateOnly` prints the launch plan without launching.
- Planner: `-V18Integration` alone, TO = "Cosmic Microwave Background — Scale Journey from Sol [DEV]", then Launch single
  (always fullscreen). FROM locks to the Sun; CRUISE DURATION and OBSERVATION set the same two times. It cannot be queued.

## How it works

The pinned host executable is unchanged. Its existing `--reach-dev-astronomy` mode passes a development profile id to every
display; `cmb-journey-<journey>-<observation>` makes the planner bundle's `index.html` load `cmb-journey/journey.js`
(host.js + journey.js) instead of the Reach app. Any other launch loads the unchanged app script. The journey reads no
itinerary or checkpoint and writes no browser storage; every launch has a new root and WebView2 profile. The 259-stop roster,
tokens and production timing are unchanged, and so is Universe.

The primary display owns the clock and publishes time and composition; the others draw what they receive. Start waits at
most 20 s for the other displays. A stall advances the clock by at most 0.1 s, so it never jumps.

## Renderer changes (integration only)

At 1280x720 the output is unchanged: 181 of 181 sampled frames of the reviewed clip are hash-identical.

1. Display slices with a vertical offset, and padding by viewport, so points crossing a display edge draw on both sides.
2. Point sizes and fluxes scale with resolution (tuned at 720 lines), so stars and web keep their size and brightness at 2160.
3. Web contrast is normalised on the reviewed 16:9 view, not the panorama.
4. Layers that add no light are skipped; CPU copies are released after upload.
5. The shared camera is pitched so the axis stands at the centre of the primary display. Other destinations do not do this:
   their axis sits at the desktop's middle line, in the upper quarter of the owner's centre display.

Additions that need the owner's eye: a drift of 0.1 deg/s at the CMB (the accepted Saturn rate) so no display freezes, a 1.5 s
fade in, a 2 s fade out, a countdown, and a distance line with the illustrative-journey disclosure.

## Validation (2026-12-18)

| Check | Evidence | Result |
|-|-|-|
| Three displays, 20+5 s, 3 loops | headless Edge, owner layout | p95 5.6 ms, max 11.3 ms, none frozen, clock spread 6 ms |
| Three displays, 180+90 s | headless Edge | p95 5.6 ms; one 67-78 ms frame per display near the start, while launcher tests ran alongside; none frozen |
| Display boundaries | slices against one 8320x2160 render, 16 times | mean difference under 0.5 of 255; larger differences only from the text overlay and isolated points |
| Look against the reviewed clip | centre region, 16 times | mean brightness ratio 0.91-1.13; same scenes |
| GPU time, three displays summed | timer queries | 0.4-5.1 ms |
| Native WebView2 window, 30+10 s, 2 loops | real host, 1280x720 | p95 5.6 ms, max 11.2 ms, no errors, exit code 0, no process left |
| **Native fullscreen, three displays, 60+20 s and restart** | real host, owner-authorized, one run | all animated, clock spread 22 ms, max frame interval 33.5 ms, none over 50 ms, no errors, exit code 0, no process left |
| Resources over loops | all of the above | 12 geometries, 5 textures (4 until the web first draws), constant; no context loss; storage empty |
| Launcher | two real windowed launches; bad parameters; planner self-test | distinct roots, clean exits; rejected; passes |
| Existing destinations | Saturn rings, Bootes, ISS replays; planner, deliverable, jump and production self-tests | pass |

Memory, native window on the owner's ordinary desktop: about 0.77 GB private (0.43 GB private working set) and 0.25 GB
dedicated GPU memory, steady over two loops; about 49 GB RAM stayed available. The first sample was taken as the host
started, so that run has no separate baseline.

Native fullscreen, against a 10 s baseline: system commit 16.2 to 18.8-19.3 GB of 75.6 GB; available RAM 49.3 to 47.6-48.1 GB;
Reach private memory 2.2-2.7 GB, private working set 0.8-1.3 GB, dedicated GPU memory 1.2-1.35 GB; no sustained paging. Within
15 s of closing, commit was within 0.1 GB of the baseline. The sky, star, galaxy and web buffers are held once per display.

Fullscreen drew about 60 frames/s. The centre display is set to 180 Hz, left 60 Hz, right 75 Hz; headless and windowed runs
reached 180. The cause of the 60 was not investigated. Six screenshots per display were taken during the run.

An earlier window run ended with a forced close: the harness had started the window hidden. Fixed in the harness (`windowed`).
`-V18Integration -UiSelfTest` failed before this work too (its checks describe V17.1); it now runs integration checks.

## Open

- Fullscreen plays at about 60 frames/s on the 180 Hz centre display (see Validation).
- Long native fullscreen sessions and exit by mouse or key were not exercised; the run was closed by a window-close message.
- The far left of the left display is about 5,000 px from the axis, so perspective stretches objects there.
- Loading takes about 3.5 s. The first second can show the loader's dark grey fading out.
- A `favicon.ico` 404 is logged; harmless.
- WMAP map redistribution is unresolved: the CMB assets stay in git-ignored `artifacts/` and `assets/`, not for release.
- Particle horizon and return journey are not implemented, as instructed.

## Artifacts (git-ignored)

- Canonical: `artifacts/v18-integration/planner-host`.
- Rollback: `artifacts/v18-integration/planner-host-stage03d-r1-accepted-261217`, the accepted Stage 03D-R1 host, renamed and
  otherwise unaltered. The app bundle in both is byte-identical.
- Evidence: `artifacts/v18-integration/cmb-journey/{stills,whole,play-short,play-extended,window,native}`.
- Disposable, not deleted: `cmb-journey/probe-k1`, `cmb-journey/{window,native}/native-*`, `recovery/cmb-smoke-*`, and launch roots
  `9899158437c94054b1ec9efb10eb7058` and `ee022ff2e4f94632ac2aef965ab2601c`.
