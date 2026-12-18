# CMB journey, revision 2

Date: 2026-12-18. Development only. **Owner visual acceptance granted**; open requirements and the deferred
refinement are in [ACCEPTANCE.md](ACCEPTANCE.md).

Owner direction: keep the screensaver's own departure and flight, go to its furthest destination, zoom out from there to the
filaments, slowly overlay the measured CMB, then zoom out a little to the particle horizon. Revision 1 (`../journey`) was a
separate page with its own departure. It is no longer in the planner host.

## Sequence

| Part | Content | Status on the card |
|-|-|-|
| Flight, 45 s by default | The application's own Earth departure, cruise, and J0313-1806 encounter (about 49 s) | unchanged |
| Pull-back, 100 s by default | Galaxies, then the cosmic web | Modelled |
| from 59% | The CMB fades in evenly over the whole view; the web fades out | Observed (WMAP) |
| from 87% | Out past the CMB sphere to the particle horizon, then a slow drift until exit. Moving fog fills the space beyond the horizon, never in front of the globe or its rim | Modelled; fog illustrative |

Launch: `Launch-DestinationJump.ps1 -V18Integration -CmbJourney -JourneySeconds 45 -FinaleSeconds 100 -Fullscreen`, or the
planner's CMB [DEV] entry.

## How it works

- `integrate.mjs` changes the planner's build of the Universe application; the Universe repository is untouched. Every change
  is inactive without the `reachFinale` parameter. It also turns the profile id `cmb-journey-<flight>-<pull-back>`, the only
  thing the pinned host can pass, into the planner's ordinary Earth to J0313-1806 jump.
- `finale.js` moves the camera, composes the image and shows the cards. Followers take the time and pose from the primary's
  existing panorama messages.
- `web.js` draws the web. Larger distances use sparser samples.
- The camera retreats along the line from J0313-1806 to Earth and passes 20 Mpc beside Earth.

## Science

- The web is an original dark-matter simulation (`../web/Program.cs`: particle mesh, 512^3 particles, 800 Mpc box, 40 steps).
  It is not a map of the region around J0313-1806. The box repeats in distant views. Galaxies are placed by density, and
  their brightness and the colours are illustrative.
- The CMB is the WMAP nine-year ILC map on a sphere of 13.86 Gpc (45.2 Gly) about Earth. The ILC map keeps some foreground
  residue near the galactic plane; the small dark red spot is an example.
- The horizon shell is at 14.14 Gpc (46.1 Gly). It is a calculated limit, not a visible object. Seeing either sphere from
  outside is illustrative. So is the fog: nothing beyond the horizon is observable.

## Data

`assets/web.bin` is git-ignored (67 MB, SHA-256 `e438d98298f58e4dd5df1025626660d60b7dd4dea4da58476f19819a530e5454`).
To regenerate it and `web.json` (about 3 minutes), from `web/`: `dotnet build -c Release`, then
`../private/web/bin/Release/net10.0/web.exe 512 800 40 <folder>`.
WMAP redistribution is still unresolved, so the CMB asset stays out of Git and is not for release.

## Validation (2026-12-18)

| Check | Result |
|-|-|
| Three displays at the owner's layout, headless Edge, 20 s + 100 s | No errors, none frozen, clock spread at most 39 ms. Frame interval p95 at most 16.7 ms. Isolated frames over 50 ms: 1 per display in flight (max 133 ms), 1 to 3 in the web and 3 to 4 in the CMB fade (max 78 ms) |
| Native WebView2 window, 1280x720, 20 s + 60 s | No errors. p95 5.7 ms. Two frames over 50 ms, both in flight (max 111 ms) |
| Memory, native window | Reach private 1.27-1.44 GB; system commit 16.8 to 18.0-18.3 GB; 47 GB available |
| **Native fullscreen, three displays, 45 s + 100 s** | Owner-authorized, one run. No errors, none frozen, clock spread at most 39 ms, exit code 0, no process left. Draws 60 frames/s except from about 53% to 65% of the pull-back, where it falls to about 28 for about 12 s with the GPU at 100% in the one sample there. Isolated frame intervals over 50 ms: 5 to 14 per display, max 117 ms |
| Memory, native fullscreen | Reach private 4.6-5.0 GB; system commit 16.2 to 21.2-21.6 GB; available RAM 48.2 to 45.7-46.0 GB; total GPU memory 1.5 to 3.8-4.0 GB; no paging in. Commit back within 0.1 GB of baseline after closing |
| Launcher | Planner self-tests (integration and production), launch plan, parameter limits: pass |
| Integration planner and deliverable tests | pass |

The fullscreen run was closed by a window-close message and took seven sets of screenshots. Not tested: mouse or key exit; a launch by clicking in
the planner window.

### After the fullscreen run: fog and slowdown fix

The rows above describe the build before this change. The slowdown came from drawing the web at full size although its smallest
splats did not need it. It now stays at half size on large panoramas.

| Check | Result |
|-|-|
| Three displays, headless Edge, 20 s + 100 s | 60 drawn frames/s in every second of the pull-back, no interval over 12 ms from the web onward. One interval per display over 50 ms in flight (max 172 ms), one of 56 ms at the quasar. Clock spread at most 17 ms. No errors |
| Integration planner, deliverable and launcher self-tests | pass |

Not run in native fullscreen since this change.

## Limits

- The web thins into an even texture just before the CMB appears. That is how the real universe behaves at that scale.
- Objects at the far left of the left display are stretched by perspective.

## Fallback and artifacts

- Revision 1: tag `v18-cmb-journey-r1-fallback`, host `artifacts/v18-integration/planner-host-cmb-r1-fallback-261218`.
- Accepted host, preserved: `artifacts/v18-integration/planner-host-cmb-r2-accepted-261218`. Checksums: [accepted-host.sha256](accepted-host.sha256).
- Working host, used by the launcher: `artifacts/v18-integration/planner-host`. The next planner build replaces it.
- Evidence: `artifacts/v18-integration/cmb-journey/{play-r2c,s7,s8,window-r2,native-r2,play-r3,s9,s10}`.
- Disposable, not deleted: `cmb-journey/{f1,f2,f3,f4,f5,f6,play-r2,play-r2b}` and `artifacts/v18-integration/building-planner-*`.
