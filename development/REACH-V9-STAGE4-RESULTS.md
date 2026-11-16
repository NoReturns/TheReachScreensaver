# REACH-V9-IMPLEMENTATION-04

## Stage 4 results - CONDITIONAL

November 16, 2026. Functional PASS for all seven approved internal destinations in `preview:v9-stage4`: canonical references, approach, observation, automatic departure, 28 fresh checkpoint reconstructions, seven parent-galaxy round trips and route isolation. All seven targets are visibly rendered in actual browser captures. Overall recommendation: CONDITIONAL, pending owner presentation review. This does not authorize production integration or Stage 5.

The existing models limit recognizability. G1 and NGC 206 use the same generic cluster morphology; the LMC companions are poorly framed; the three nuclei have existing discs/lensing but no modeled jets. Dense clouds, sampling boundaries and short allocation/initial-render stalls remain. No renderer repair was undertaken.

Confidence: implemented behavior below is proven by inspected code and deterministic fixtures; visibility is observed in captured browser frames. Astronomical recognizability and owner visual acceptance remain conditional. Performance numbers are bounded browser observations, not GPU presentation certification.

## Scope and exact changed files

| File | Stage 4 change |
| --- | --- |
| `C:\Storage\Universe\src\reach\ReachDestinations.ts` | Optional `hostGalaxyId` and `blackHolePresentation` presentation metadata on `ReachStop` |
| `C:\Storage\Universe\src\reach\ReachBlackHoleEncounter.ts` | New small `reachBlackHoleVantage()` geometry helper using the existing body radius, pole and disc bounds |
| `C:\Storage\Universe\src\reach\ReachVoyageDirector.ts` | Seven definitions, explicit preview route, strict host validation, internal-host cloud priority and existing body-flight framing hook |
| `C:\Storage\Universe\scripts\test-reach-v9-stage4.mjs` | Deterministic identity, model, lifecycle, reconstruction, parent-transition, invalid-reference and isolation fixture |
| `C:\Storage\Screensaver\development\REACH-V9-STAGE4-RESULTS.md` | This report |
| `C:\Storage\Screensaver\development\v9-stage4-evidence\` | Pre-task source copies, task-only diff, identities, validation output, served-only browser fixture, seven captures, contact sheet, measurements, hash verification and isolated build |

The [task-only source diff](v9-stage4-evidence/stage4-source.diff) compares the two edited source files against their pre-task dirty contents and includes the two new files. Other working-tree changes predate this task. No cleanup, staging, commit, branch operation or remote operation occurred.

No Stage 4 changes to `main.ts`, `JourneyState.ts`, `ReachTiming.ts`, `ReachGalaxyEncounter.ts`, UI, galaxy/black-hole/landmark catalogues, model geometry, cloud allocator, shaders, photographs, native host or reset handler. Fourteen protected source files match their pre-task SHA-256 values in [protected-verification.json](v9-stage4-evidence/protected-verification.json).

The route is fixture version 1, Earth as source plus seven targets, repeating through Earth. Outbound order follows the approved host grouping: LMC binaries, M31 internals, Centaurus A nucleus, M87 nucleus. Activation is explicit: `?reach=1&reachPreview=v9-stage4&lang=en`. Existing preview isolation selects no persistent journey store. Production selection remains V8 (`solar-system-41`, version 8), 86 stops and 170 round-trip legs. `reachStopIdsForVersion(9)` and `reachPreviewRoute('v9')` remain null. The complete 112-stop journey is not registered.

## Resolved identities and existing models

References were resolved from actual local catalogues and `Universe`, not inferred from display names. Full runtime geometry/body details are in [identities.json](v9-stage4-evidence/identities.json).

| Target | Route ID | Canonical reference | Host | Existing representation |
| --- | --- | --- | --- | --- |
| LMC X-1 | `lmcx1` | body `lmcx1`, system `lmcx1` | LMC `g3` | Existing barycentric X-ray binary, companion `lmcx1-star`, BH/disc/lens |
| LMC X-3 | `lmcx3` | body `lmcx3`, system `lmcx3` | LMC `g3` | Existing barycentric X-ray binary, companion `lmcx3-star`, BH/disc/lens |
| Mayall II / G1 | `l-g1` | landmark `l-g1`, point in `c0` | M31 `g1` | `kind: cluster`, radius 15 pc, old-cluster colour |
| NGC 206 | `l-ngc206` | landmark `l-ngc206`, point in `c0` | M31 `g1` | `kind: cluster`, radius 500 pc, young-cluster colour |
| M31* | `m31star` | body/system `m31star` | M31 `g1` | Single existing galaxy-core BH |
| Centaurus A* | `cenastar` | body/system `cenastar` | Centaurus A `g17` | Single existing galaxy-core BH |
| M87* | `m87star` | body `m87star`, system/catalogue entry `b1` | Virgo A `g25` | Single existing BH; system identity is not `m87star` |

All seven are unique; no catalogue ordering or existing route identity changed. `star:l23` and all four V8 LMC encounters remain covered by earlier-stage/V8 regressions.

### Position and parent geometry

`Universe` constructs landmarks from `LANDMARKS`; explicit distance uses `raDecToScene()`, otherwise `Universe.galaxyPlanePoint()`. This intersects the existing host plane along the authored RA/Dec ray, uses the host distance for near-edge-on rays, and clamps the inferred distance to 0.8-1.2 times the host distance. These are retained positional approximations, not new astrometric measurements.

| Target | Existing placement contract | Resolved scene-frame position/origin, pc relative to Sun (rounded) |
| --- | --- | --- |
| X-1 | LMC plane at RA 84.9117, Dec -69.7433 degrees | (1562.057310, -50763.410603, 2887.857861) |
| X-3 | LMC plane at RA 84.7358, Dec -64.0836 degrees | (2032.461208, -50600.930844, -2104.913189) |
| G1 | RA 10.0942, Dec 39.5742; explicit 765000 pc | (580534.724642, 406038.003586, -288682.478044) |
| NGC 206 | M31 plane at RA 10.1, Dec 40.73 degrees | (613083.402893, 448516.776800, -313484.618203) |
| M31* | Exact existing M31 catalogue centre | (576099.437500, 428792.062500, -304379.375000) |
| Centaurus A* | Exact existing host centre | (-2587356.750000, -1975975.625000, 1959873.875000) |
| M87* | Exact existing host centre | (-15873323.000000, 4083116.500000, 570779.125000) |

Coordinates use the existing Y-up scene basis: ecliptic math (x,y,z) maps to scene (x,z,-y). Catalogue positions are parsecs relative to the Sun; active system positions and cameras are kilometres relative to `StarSystem.origin`. Existing conversions add/subtract the current origin and multiply/divide `PARSEC_KM`. No historical position was rewritten to reconcile labels.

For binaries, the listed position is the system origin; body positions include existing orbital offsets. `StarSystem` barycentric conversion yields three bodies: invisible `<id>-bary`, luminous `<id>-star` and the BH, with star and BH both parented to the barycentre. X-1 retains O7III/31.8 solar-mass companion, 33000 K and 3.9092-day orbit; X-3 retains B3V/3.63 solar-mass companion, 18000 K and 1.7049-day orbit. The nuclei each have one BH and no authored companion system.

G1's description mentions a possible central BH, but no such body exists locally. None was fabricated. NGC 206 has coordinates and a procedural cluster representation, but no separate resolved association renderer. No missing reference or geometry prevents these seven encounters.

## Framing and lifecycle implementation

`ReachStop.hostGalaxyId` retains authored parent context. The director constructor compares it to the actual landmark or black-hole catalogue host and rejects mismatches. `galaxyTargetIndex` exposes that host to the unchanged Stage 2 cloud allocator, preserving its three-cloud limit and prioritizing the relevant host. The ordinary galaxy route path remains unchanged.

`reachBlackHoleVantage()` projects the incoming direction onto the existing pole plane, then combines that direction with the pole at the chosen camera viewing angle. A deterministic orthogonal fallback handles a pole-aligned incoming vector. Camera up uses the existing pole. The helper rejects non-BH targets, non-finite parameters, viewing angles outside (0,85) degrees and standoffs within 1.8 times the existing outer-disc radius. These are presentation settings, not new physical inclinations or disc properties.

| Target | Observation standoff | Camera angle from authored pole | Existing disc inner/outer radii, temperature, brightness |
| --- | --- | --- | --- |
| X-1 | 182 body radii, about 5858.66 km | 55 degrees | 3/26 Rs, 28000 K, 1.4 |
| X-3 | 168 body radii, about 3463.10 km | 65 degrees | 3/24 Rs, 20000 K, 1.0 |
| M31* | 96 body radii, about 3.96917e10 km | 50 degrees | 3/12 Rs, 5000 K, 0.12 |
| Centaurus A* | 144 body radii, about 2.33897e10 km | 65 degrees | 3/18 Rs, 8000 K, 1.1 |
| M87* | 128 body radii, about 2.45710e12 km | 25 degrees | 3/16 Rs, 7500 K, 0.9 |

Here the existing BH body radius is Schwarzschild radius Rs. All lens/disc parameters come from the unchanged body appearance. No disc, jet, luminous companion, photon photograph or new lensing algorithm was added. Existing screen-space `BlackHolePass.target()` is enabled for all five bodies in the fixture and browser observations. This reuses the local lens at quality 1 (existing 260-step shader path); it does not establish astrophysical accuracy.

Landmarks reuse `reachLandmarkObservationDistance(radius,fov) = radius / (0.4*tan(fov/2))`. At the 50-degree fixture FOV this gives G1 about 80.4 pc and NGC 206 about 2680.6 pc, both about 10.57 degrees angular radius. Their different physical scales are retained. `LandmarkSprites` uses the existing generic core/halo/speckle cluster shader, differentiated by authored colour and scale. Neither has a photographic asset.

The director uses the existing `goToVantage()` body flight or `goToPoint()` landmark flight, arrival roll, observation drift, departure and next-stop machinery. BH cameras reference/target the actual BH body; point cameras use the existing Sun reference and point anchor, with no fake body. No new phase or save-schema field was introduced. Flight endpoint direction, distance, up, orientation and existing reference IDs are already checkpointed. Saved phases reconstruct through the accepted parser/director paths.

Odometer accounting remains geometric centre-to-centre travel, not camera-path length. Parent galaxy to nucleus is exactly co-located in the authored catalogue, so those three parent/core legs legitimately account for zero km despite nonzero camera travel to/from observation standoffs. The fixture verifies both directions and exactly-once accounting without inventing distances.

## Functional verification

Commands ran from `C:\Storage\Universe`. No owner journey was used. The Stage 4 deterministic fixture uses 0.1-second updates, 4-second travel, 2-second observation and 1-second departure. Each reconstruction creates a fresh Universe, camera, time system and director from parsed JSON.

| Coverage | Evidence/result |
| --- | --- |
| Seven canonical IDs/unique references | Correct body/system/landmark IDs, expected parents, model radii, catalogue centres and no invented bodies |
| Lifecycle | Each target reaches approach, observation, departure and the next target in outbound order; last target returns to Earth |
| Reconstruction matrix | Every target: early travel, late approach, observation, departure; 7 x 4 = 28 fresh reconstructions |
| Camera continuity | Immediate position matches exactly; reference/target IDs, point-anchor name/position/radius and quaternion match; continued quaternion tolerance 1e-6 radians |
| Continued flight state | After two more updates on original and reconstructed runs, phase and odometer match exactly; position tolerance 1e7 km accommodates extragalactic frame magnitudes |
| Framing | BH endpoint/body-radius ratio, angle to pole and up vector checked; forward direction aligns with BH; binary camera stays outside companion surface |
| Invalid inputs | Missing landmark/body, wrong authored host and unsafe standoff throw; missing flight target, valid but wrong Earth flight target and mismatched saved camera target reject for every target |
| Parent transitions | Seven separate repeating parent/internal routes exercise both directions, c0/body frame changes, return anchor and total exactly twice the geometric leg |
| Cloud capacity | Host receives first slot even with competing live clouds; at most three slots. Browser confirms host cloud visibly allocated for all seven |
| Production isolation | Stage 4 checkpoint rejected against production; V8 order hash unchanged; V9 production registration absent |

[Stage 4 test output](v9-stage4-evidence/stage4-test-output.txt) and the [fixture source diff](v9-stage4-evidence/stage4-source.diff) provide executable reconstruction evidence. The 1e7 km comparison tolerance is about 0.000000324 pc; initial saved camera values themselves compare exactly. These are numerical/lifecycle tests, not proof of continuous visual smoothness or signature-feature recognizability.

| Executed command | Result |
| --- | --- |
| `node scripts/test-reach-v9-stage4.mjs` | PASS, exit 0; seven lifecycles, 28 fresh reconstructions, seven parent round trips |
| `node scripts/test-reach-v9-stage1.mjs` | PASS, exit 0; earlier three targets and nine reconstructions |
| `node scripts/test-reach-v9-stage2.mjs` | PASS, exit 0; accepted foundation and 12 reconstructions |
| `node scripts/test-reach-v9-stage3.mjs` | PASS, exit 0; all 16 galaxies and 64 reconstructions |
| `node scripts/test-reach-landmark.mjs` | PASS, exit 0; existing landmark round trips and reconstruction |
| `node scripts/test-reach-dev-path.mjs` | PASS, exit 0; single/queue paths and invalid/terminal cases |
| `node scripts/test-reach-v4.mjs` | PASS, exit 0; 86 stops/170 legs, 90 V8 phase restarts, legacy migrations and reload guards |
| `npm run typecheck` | PASS, exit 0 |
| `npm run build -- --outDir C:/Storage/Screensaver/development/v9-stage4-evidence/build` | PASS, exit 0; tsc/Vite, 153 modules; REACH_PACKAGE=1, BUILD_ID=reach-v9-stage4-development-20261116 |
| `git diff --check` | PASS, exit 0; existing LF/CRLF notices only |

Build warnings: external output directory is intentionally not emptied; main chunk exceeds 500 kB. No installer, packaging/deployment operation or installed bundle modification occurred. Tests added after the build only extend checkpoint rejection assertions; runtime source did not change after build/capture.

## Actual browser observations

Seven original 1280 x 720 frames are in [captures](v9-stage4-evidence/captures/). This [labeled contact sheet](v9-stage4-evidence/stage4-contact-sheet.jpg) combines those actual frames with captions; thumbnails are half resolution. Target cards and ordinary voyage HUD remain; diagnostic panels are hidden.

![Seven actual Stage 4 observations](v9-stage4-evidence/stage4-contact-sheet.jpg)

Capture method: local Vite server on loopback port 5192, explicit isolated preview route, served-only development harness in `visual-server.mjs`/`browser-fixture.txt`. F8 advances normal Universe/camera/director updates through the next encounter to observation t+5 seconds, then pauses simulation for consistent capture. Floating-point stepping yields t+5.1 for the two landmarks; all others t+5.0. Viewport, FOV and observation age are consistent within one 0.1-second fixture step.

The served-only harness changes preview star observation from 6 to 20 seconds to keep the normal card clear at t+5 instead of fading at the end of the standard six-second preview. On-disk timing is unchanged. Landmark observation stays at its existing 90-second preview duration. This is a frozen observation smoke check, not a full wall-clock voyage or native WebView2 presentation test. The server was stopped after capture. No console warnings/errors were returned by the final browser log query.

| Target / frame | Observed visibility | Recognizability and visual verdict |
| --- | --- | --- |
| X-1 / `01-lmcx1.jpg` | Bright blue-white flattened disc, central dark shadow and background lens distortion are clear | CONDITIONAL: existing luminous companion centre is off the left edge (NDC x=-1.378); not a clean two-body portrait. Bright core is saturated and a thin blue orbital line crosses the field. No jet claim |
| X-3 / `02-lmcx3.jpg` | Distinct tilted blue-white disc/shadow; sparse upper field and a conspicuous lower spiral-like background distortion | CONDITIONAL: companion centre is off the right edge (NDC x=1.343); warped background/cloud boundary competes with target. Different from X-1 by view and environment, but not unmistakably identifiable without card |
| G1 / `03-l-g1.jpg` | Warm white/yellow core and speckled halo are clear; host field partly clips the upper-left view | CONDITIONAL: plausible generic globular cluster, strong saturated core; not a resolved G1 reconstruction and no modeled central BH |
| NGC 206 / `04-l-ngc206.jpg` | Cool white/blue cluster core and halo are clear against a relatively empty field | CONDITIONAL: generic compact cluster appearance does not convincingly express a loose stellar association within M31's arm. Host cloud is allocated but M31 context is weak in this view |
| M31* / `05-m31star.jpg` | Fainter brown/orange disc, dark central shadow and circular background distortion are visible | CONDITIONAL: low-brightness authored disc retained; dense sampled host field and boundaries dominate much of the frame. No resolved P1/P2/P3 nuclear star structure |
| Centaurus A* / `06-cenastar.jpg` | Bright inclined gold/white disc with dark centre is clear | CONDITIONAL: highly sampled host background and lens rings dominate; no modeled radio lobes or jets, despite factual text mentioning them |
| M87* / `07-m87star.jpg` | Broad near-face-on gold disc and central dark shadow are clearly visible | CONDITIONAL: dense speckled host field and strong concentric distortion; no modeled jet or EHT image. Existing procedural lensing only |

No target core is hidden behind its card in these captures. Visibility of the authored target is established; unique astronomical recognizability is not. Companion surface models exist, but the captured binary compositions do not demonstrate both companions fully visible. Runtime measurement lists stars in the active frame under `frameStars`; the distant Sun listed for c0 landmarks is only a frame reference, not a physical companion. Disabled landmark lens uniforms retain previous values internally; only `lens.enabled=false` is relevant there.

## Bounded performance observations

[Raw browser measurements](v9-stage4-evidence/browser-measurements.json) record one 1-second post-advance allocation/initial-render window and one approximately 2-second frozen-observation window per target. The first RAF interval includes any outstanding synchronous allocation/render work after advancing. The phase sequence was advanced synchronously, so these windows do not profile the full real-time transition animation.

| Target | Advance CPU ms | Transition RAF max ms | Steady RAF p95 / max ms | Visible cloud points |
| --- | --- | --- | --- | --- |
| X-1 | 7.4 | 94.4 | 5.7 / 6.0 | 387100 |
| X-3 | 1.5 | 11.1 | 5.7 / 6.1 | 387100 |
| G1 | 17.1 | 33.3 | 5.7 / 5.7 | 207500 |
| NGC 206 | 26.3 | 38.9 | 5.6 / 5.7 | 215600 |
| M31* | 18.6 | 61.1 | 5.7 / 6.3 | 263100 |
| Centaurus A* | 0.9 | 83.4 | 5.7 / 5.9 | 115000 |
| M87* | 0.9 | 116.6 | 5.6 / 5.7 | 480000 |

All host clouds were allocated and marked visible; cloud count never exceeded three. M87's retained nearby clouds occupy indices 21589 and 21603 in addition to host index 25. Point counts are actual allocated cloud geometry positions, not all scene primitives.

Steady RAF callback cadence stayed around 180 callbacks/second (mean about 5.556 ms), likely the browser scheduling ceiling. This is not measured GPU presentation rate, GPU frame time, native screensaver performance or proof that every callback presents a unique frame. No GPU timer query or compositor/presentation trace was collected. Renderer statistics here show the final postprocess pass (one call/triangle), not the whole multi-pass scene. Geometry/texture object counts are not GPU byte usage. JS used heap ranged about 163-431 MB and varied with garbage collection; this short sequence does not establish memory-leak behavior.

The 94.4/83.4/116.6 ms first-window stalls for X-1/Centaurus A*/M87* remain recorded defects/risks. Their exact cause is not isolated; attributing all of them solely to cloud generation would be assumption-based. No related optimization, lensing investigation or Stage 3 visual repair was attempted.

## Licensing, protected scope and next prerequisites

Existing local MIT-era source/models and original Reach navigation integration only. No upstream code was downloaded or used as a template. The established cutoff remains last MIT `e52056897364e060fbd6d00951628f163b57d7a1`; first AGPL `cdbf6c29d0872ba8c81c57a6d9bf02206744ea43` is excluded. No newer peculiar-galaxy renderer, survey integration, volumetric change, shader or asset was imported.

Preserve Universe `LICENSE` (2026 BigBrains credit), `NOTICE.md`, existing third-party notices and Screensaver packaging attribution when preparing any later authorized bundle. Procedural representations are not photographs; factual catalogue values and source-code permissions remain separate categories. The bundled HYG-derived star catalogue retains its existing CC BY-SA 4.0 notice. No new image, model or astronomical download was added. NGC 604 photograph credit remains separately tracked in Stage 1 attribution work and must be resolved before packaging that content.

Installed V8, native host/reset recognition, owner journey/checkpoints, settings, cache and Windows screensaver selection were not modified. The original dirty native reset files and unrelated renderer/development work remain. No B1 investigation, full V9 route, migration or Stage 5 work occurred.

Recommendation: CONDITIONAL for owner review of this isolated Stage 4 result. Functional integration is ready for review. Before a separately authorized full V9 integration, decide whether the documented generic NGC 206 appearance, incomplete binary companion framing and absent nucleus signature features are acceptable; review transition stalls in the intended runtime if smoothness is required. Preserve the established identities/host geometry and zero-distance core-leg accounting when assembling any later route. Complete the separate Stage 1 visual/NGC 604 credit work and retain Stage 3 conditional visual findings. Full itinerary registration, historical save migration, native reset recognition, packaging and production deployment each remain future authorized work.

STOP: Stage 4 report completed for owner review. No production integration or Stage 5 is authorized by this result.
