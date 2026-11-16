# REACH-V9-IMPLEMENTATION-01

## Stage 1 results - CONDITIONAL

November 16, 2026. The three working encounters and bounded verification are complete. Functional checks pass. Owner visual acceptance and NGC 604's original-image attribution discrepancy remain open. This is a development fixture, not a release-ready V9 voyage. Stop here for owner review; Stage 2 has not begun.

## Implemented functionality

Added three candidate presentations and one isolated `preview:v9-stage1` route through the existing Reach voyage director. No new celestial catalogue objects, rendering algorithms or upstream code were imported. Existing autonomous approach, observation, photographic drift, departure, frame switching, odometer and checkpoint reconstruction mechanisms perform the work.

| Outbound fixture order | Stable route ID | Catalogue reference | Encounter path | Current model distance from Sun |
| --- | --- | --- | --- | --- |
| NGC 346 / SMC | `l-ngc346` | landmark `l-ngc346` | Photographic landmark / gotoPoint / point anchor | 59,570.816 pc |
| Hubble's V1 / M31 | `star:l23` | star system `l23`, authored landmark `l-m31v1` | Existing stellar body / goto / body orbit | 795,329.405 pc |
| NGC 604 / M33 | `l-ngc604` | landmark `l-ngc604` | Photographic landmark / gotoPoint / point anchor | 836,214.896 pc |

These three are part of the approved 26 additions, not an expansion of that total. Fixture order preserves SMC, M31, M33 grouping and increasing model distance. Earth is only the departure/loop source. The final NGC 604 encounter departs to Earth so that its departure and continuation can be verified without a fourth new destination.

The V1 ID follows the existing `landmarkStar()` convention. The test pins its current catalogue index at 23. Preserve LANDMARKS ordering for future checkpoint compatibility; do not renumber this identity casually. No serialization or route-history schema change was made.

## Files changed and why

| File | Stage 1 change |
| --- | --- |
| `C:\Storage\Universe\src\reach\ReachVoyageDirector.ts` | Adds `REACH_V9_STAGE1_STOPS` via existing photographedLandmark()/landmarkStar() helpers and a `reachPreviewRoute('v9-stage1')` branch; 12 added lines relative to the pre-task dirty source |
| `C:\Storage\Universe\scripts\test-reach-v9-stage1.mjs` | New deterministic identity, coordinates, lifecycle, nine reconstructions, isolation, fallback, V8 order and asset-identity checks |
| `C:\Storage\Screensaver\development\REACH-V9-STAGE1-ATTRIBUTION.md` | Standalone eventual-packaging attribution inventory with exact asset hashes and unresolved concerns |
| `C:\Storage\Screensaver\development\REACH-V9-STAGE1-RESULTS.md` | This report |
| `C:\Storage\Screensaver\development\v9-stage1-evidence\` | Baseline hashes, exact task-only source diff, test output, image metadata, isolated build and browser smoke captures/server |

`ReachDestinations.ts`, `JourneyState.ts`, main.ts, vite.config.ts and the two source photographs match their pre-task SHA-256 values. No native source changed during this stage. Previously dirty voyage/journey scripts, native reset work, README files and development evidence were preserved. The task-only diff is [stage1-source.diff](v9-stage1-evidence/stage1-source.diff), separate from the repositories' pre-existing diffs.

## Route and history isolation

Proven by code and checks:

- `REACH_PRODUCTION_ROUTE` remains `solar-system-41`, version 8, 86 stops. Historical V1-V8 lists are untouched; `reachStopIdsForVersion(9)` returns null.
- Ordered V8 IDs retain SHA-256 `610c3064f5faac9f788a1dc44234a84dca961559da9caec4a1fcd921242facfd` over JSON.stringify(V8_STOP_IDS).
- The existing four LMC destinations remain: R136a1 (`star:l15`), Tarantula (`l-30dor`), SN 1987A (`l-sn1987a`), WOH G64 (`star:l17`).
- Stage 1 is selected explicitly with `?reach=1&reachPreview=v9-stage1&lang=en` through the existing development preview gate. The route's version 1 identifies this fixture, not production V9.
- main.ts keeps the production journey store disabled for this preview. The special persisted WOH/Tarantula preview is a different route. Preview startup ignores production saved journeys, and all nine generated fixture checkpoints are rejected against the production route.
- An ordinary production bundle does not enable this preview through the development gate. No development-test exception was added for Stage 1, and no production selection/migration fallback was changed.
- Reconstruction fixtures use in-memory JSON only. No owner checkpoint or WebView2 profile was used.

No full V9 route, V9 migration, native reset recognition, installed binary, Windows selection, installer or deployment change was made.

## Positioning and encounter contracts

Proven by source and tests: NGC 346/NGC 604 use their existing landmark identities, world-space points and radii. V1 resolves the authored stellar system at the same point as its landmark; its body list contains only `l-m31v1`, with no invented planets. Missing landmark/body identities throw rather than becoming Earth or another fallback body.

Tests cover finite coordinates, expected host galaxy indices, catalogue sightlines, ascending distances, correct point/body autopilot targets, model-point/world-frame agreement and geometric leg separation. Every arrival adds its leg distance exactly once; final departure/return increases the odometer appropriately.

The positions retain Universe.galaxyPlanePoint()'s host-disc intersection approximation, including its existing distance clamp. They are not new precise 3D measurements. Consequently NGC 346's 62 kpc fact, V1's 765 kpc M31 fact and the model distances above differ. Existing catalogue facts were not silently rewritten. Future host/child galaxy encounters must reconcile presentation of these approximations without moving existing checkpoints unexpectedly.

The stellar path reuses the authored V1 appearance. Physical Cepheid pulsation, new models and new photographs are outside this stage.

## Attribution inventory

See [REACH-V9-STAGE1-ATTRIBUTION.md](REACH-V9-STAGE1-ATTRIBUTION.md) for full credits, source URLs, licenses, intended processing and uncertainties.

| Packaged filename | SHA-256 | Rights evidence / concern |
| --- | --- | --- |
| `dist/nebulae/ngc346.jpg` | `1385aff660c53a5ccb3b30775d123022ab34e85ab1fddbba19010419c5f84f61` | Original ESA/Hubble release and usage page verified; CC BY 4.0, full authors and modification notice required |
| `dist/nebulae/ngc604.jpg` | `0487bc8bbfece099ef701315c07a589e5925a4f57c25a557dd3ea5d6e3434259` | Commons declares public domain/NASA, but Credit field names NGC 3132; exact original image/credit chain unresolved |

Both isolated-build images match current source bytes. Both are 512 x 512. No image was downloaded or changed. The acquisition script specifies center cropping, resizing and JPEG encoding; a historic per-run derivation log is not available. Original source-image byte identity is not newly certified.

The eventual package must carry a complete offline inventory. Existing on-screen photo credit is not the whole license record. Source code retains the existing Berk Comba / BigBrains MIT attribution and third-party notices. No post-AGPL implementation was inspected or imported for this stage.

## Executed tests and results

| Command, from Universe | Result | Coverage / limit |
| --- | --- | --- |
| `node scripts/test-reach-v9-stage1.mjs` | PASS; exit 0 | Three correct encounter types/IDs; model positions/distance order; all approach/observe/departure paths; nine fresh reconstructions; continued camera/phase/odometer agreement; V8 checksum; absent production V9; invalid-target rejection; no duplicates/invented bodies; unchanged images |
| `node scripts/test-reach-landmark.mjs` | PASS; exit 0 | Existing photographic landmark framing, transitions and reconstruction |
| `node scripts/test-reach-dev-path.mjs` | PASS; exit 0 | Existing single/ordered developer routes, transitions and invalid destinations |
| `node scripts/test-reach-journey.mjs` | PASS; exit 0 | Existing save/load guards, timing, migrations, odometer and short deterministic journeys |
| `node scripts/test-reach-interstellar.mjs` | PASS; exit 0 | Existing stellar frames, arrivals, nearby-star/Alpha preview and save isolation |
| `node scripts/test-reach-v4.mjs` | PASS; exit 0 | Existing production 86-stop ordering, reversed 170-leg return, 90 V8 phase restarts, historical migrations and deterministic fixtures |
| `npm run typecheck` | PASS; exit 0 | Current dirty source plus Stage 1 |

The new fixture uses 2-second simulated travel, 1-second observation and 0.5-second departure with deterministic 0.1-second steps. Production timing is untouched. These are fast in-memory fixtures, not a real-time full screensaver voyage or cinematic certification. Existing deterministic regression scripts cover broader V8 contracts; their pass is not native deployment/owner acceptance.

The journey test emits its existing EMPTY_IMPORT_META warning when bundling a development overlay to CommonJS. It exits successfully. During fixture authoring a baseline checksum placeholder and a Windows-encoding issue in a new assertion were corrected; the final fixture passes. No production defect was identified by those test-authoring errors.

Final Stage 1 output: [stage1-test-output.txt](v9-stage1-evidence/stage1-test-output.txt).

## Build result

PASS: normal `npm run build -- --outDir C:/Storage/Screensaver/development/v9-stage1-evidence/build`, with `REACH_PACKAGE=1` and `BUILD_ID=reach-v9-stage1-development-20261116`. This runs `tsc --noEmit` and Vite. It transformed 151 modules and exited 0. Output includes the existing offline assets and Basis transcoders.

The first sandbox attempt encountered Vite subprocess `spawn EPERM`; the same isolated build succeeded with approved subprocess access. Vite warned that the outDir is outside the web project and would not be emptied, and reported its existing large-chunk advisory. No build/config workaround or source optimization was added. Universe/dist and installed V8 were not build targets. No native build was needed because native source was unchanged.

## Brief isolated visual smoke

Observed in the in-app browser at 1280 x 720 using a separate loopback origin and `preview:v9-stage1`. The evidence-only Vite server transforms served preview timings to 3-second travel, 12-second landmark/star observations and existing short departures. It adds a visible development/phase label. These transformations are not source edits and are not in the normal build.

All three targets visibly rendered using current local renderers. NGC 346 shows its photo-derived cloud and credit-bearing card. V1 shows its procedural stellar disc/corona; NGC 604 shows its photo-derived cloud. The V1/NGC 604 captures are early observation frames, with HUD/card fade still settling. No browser console errors were returned by the inspected log query. This is a rendering smoke check, not final composition or motion acceptance. No B1 or black-hole investigation was performed.

![NGC 346 isolated development encounter](C:/Storage/Screensaver/development/v9-stage1-evidence/ngc346.jpg)

![Hubble V1 early observation frame](C:/Storage/Screensaver/development/v9-stage1-evidence/hubble-v1.jpg)

![NGC 604 early observation frame](C:/Storage/Screensaver/development/v9-stage1-evidence/ngc604.jpg)

The smoke server was stopped after captures. No installed screensaver was launched.

## Remaining prerequisites and Stage 2 recommendation

1. Owner review of these three development encounters and their intended presentation. Resolve NGC 604's exact image/source-credit chain before release clearance. Incorporate the offline inventory into eventual package notices, retaining complete ESA/Hubble credit.
2. After separate Stage 2 authorization, add a shared whole-galaxy reference/approach/observe/departure path around existing local GalaxyIndex/Model and camera point support. Begin with SMC, M31 and M87; use local source, not later upstream renderers.
3. Preserve existing stable indexed star IDs, model/host positioning and frame units. Integrate restart, saved anchors and geometric distances explicitly. Treat host-vs-child distance approximations as known presentation constraints.
4. Register the full approved 26-addition V9 route/history/migration and paired host reset recognition only in its later authorized integration stage. Retain V8 inbound journeys and the existing LMC encounters. Stage 1 must not be promoted as the complete 112-stop release.

No commits, pushes, deployment, owner-data reset or Stage 2 implementation occurred. Verdict remains CONDITIONAL for owner review, with functional verification complete and the limitations above explicit.
