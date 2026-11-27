# Reach V12 Stage 1 results

27 November 2026. Owner/Aster review of four isolated developer encounters.

The review route runs from Earth through N44, M31N 2008-12a, M77 and NGC 4532 / DDO 137 to M87*, then returns along the same route. The four new targets exist in the isolated preview and Destination Jump only. The source copies are based on Screensaver `a4f6e6f22f7a41c4a61ed3f652c6165a01004bab` and Universe `258ff7a5ce05aea59908a536432f32c24a6e35cf`.

## Owner Destination Jump

Run one command at a time in PowerShell. The default is eight seconds of cruise. The jump starts at Earth, plays the selected encounter and its departure, then returns to Earth. Escape closes the review. The script resolves the isolated offline bundle and uses its own WebView2 profile and state directory. [Jump launcher](../artifacts/v12-stage1/Jump-V12Stage1.ps1)

```powershell
$jump = (Resolve-Path '.\artifacts\v12-stage1\Jump-V12Stage1.ps1').Path
& $jump M77
& $jump NGC4532
& $jump M31Nova
& $jump N44
```

| Target | Jump token | Observation |
| --- | --- | ---: |
| M77 | `v12-stage1:l-v12-m77` | 28 s |
| NGC 4532 / DDO 137 | `v12-stage1:l-v12-ngc4532` | 38 s |
| M31N 2008-12a | `v12-stage1:l-v12-m31nova` | 28 s |
| N44 | `v12-stage1:l-v12-n44` | 26 s |

## Treatments and individual recommendations

| Encounter | Approach, observation and departure | Comparison and recommendation |
| --- | --- | --- |
| **M77 ionization cone** | Approach obliquely through the warm host. Cross the dominant blue-green wedge of ionized gas while the obscured core and fainter countercone stay visible. Recede across the inclined stellar disc. The camera uses a different azimuth on return. | **Recommend acceptance for Stage 1.** M82's roughly symmetric wind rises from a bright extended disc. M77 concentrates the defining structure around a compact nucleus and an uneven cone. The cone tips sit near the top in the closest shot and the outer host remains stippled. [M77 middle frame](../artifacts/v12-stage1/evidence/single-m77-outbound-0.48-primary.jpg), [Hubble narrow-line core](https://esahubble.org/images/opo9013a/), [Webb host](https://esawebb.org/images/potm2604b/) |
| **NGC 4532 / DDO 137 hydrogen bridge and tail** | Approach the two compact optical dwarfs with space between them. A false-color 21 cm view then reveals the connected cyan bridge. The camera moves laterally, rises and backs out late in the hold to put the longer purple-blue tail in frame. The complete structure recedes on departure. | **Recommend acceptance for Stage 1.** The bridge visibly joins two sources, unlike the separated radio lobes in Fornax A. The part-radio interpretation also distinguishes it from the Antennae and Tadpole's stellar tails. The route card identifies the radio visualization as false color. The rendered tail is compressed, and the diffuse survey field is represented as a more slender structure. [Optical pair](../artifacts/v12-stage1/evidence/single-ngc4532-outbound-0.12-primary.jpg), [bridge](../artifacts/v12-stage1/evidence/single-ngc4532-outbound-0.48-primary.jpg), [late tail](../artifacts/v12-stage1/evidence/single-ngc4532-outbound-0.96-primary.jpg), [WALLABY observations](https://arxiv.org/html/2509.17848) |
| **M31N 2008-12a recurrent nova** | Approach a faint off-axis elliptical shell in Andromeda's outer field. Sweep across the persistent shell while one compact central flare rises and fades between roughly 10 and 18 seconds. The shell then fades with the departing camera. | **Recommend acceptance for Stage 1, with a dark-display check in owner review.** The outer shell retains its shape and brightness through the flash. V11 SN 1987A has three distinct rings and staged shock illumination. V838 lights successive dusty structures. The old shell's subdued red detail will depend on the display black level. [Before flash](../artifacts/v12-stage1/evidence/single-m31nova-outbound-0.12-primary.jpg), [flash](../artifacts/v12-stage1/evidence/single-m31nova-outbound-0.48-primary.jpg), [after flash](../artifacts/v12-stage1/evidence/single-m31nova-outbound-0.83-primary.jpg), [Darnley et al.](https://www.nature.com/articles/s41586-018-0825-4) |
| **N44 superbubble** | Arrive outside the bright rim. Slide across the hollow with a small group of hot stars inside and a dimmer, recessed wall. The layered near filaments shift across the far wall. Depart toward the broken quadrant. | **Recommend acceptance for Stage 1.** The nearly continuous concave rim and sparse interior give a different focal shape from the pillar ridges and bright cluster of V11 NGC 602. The far wall is intentionally low contrast. Its depth reads best in motion. [N44 close frame](../artifacts/v12-stage1/evidence/single-n44-outbound-0.48-primary.jpg), [Hubble cavity](https://esahubble.org/images/potm2608a/), [ESO framing and position](https://eso.org/public/images/eso1125a/) |

- [Single-display early, middle, late and return views](../artifacts/v12-stage1/evidence/single-review-board.jpg)
- [Outbound and return approaches and departures](../artifacts/v12-stage1/evidence/directional-transitions.jpg)
- [Side-by-side V11 comparisons](../artifacts/v12-stage1/evidence/v11-comparisons.jpg)

## Implementation and provenance

- [ReachV12Stage1.ts](../artifacts/v12-stage1/Universe/src/reach/ReachV12Stage1.ts) defines four point anchors, card text, shared-axis camera keyframes and per-target holds. The M77 anchor uses the existing catalogue centre. The bridge uses the WALLABY system centre and the study's nominal 13.8 Mpc. The nova uses the published sky position and 0.78 Mpc host distance, with presentation radius based on the approximately 134 x 90 pc projected shell. N44 uses the rounded LMC location and a 33 pc presentation radius. The model depths, relative scales and colors are artistic. [Nova position](https://academic.oup.com/mnras/article/528/2/3531/7588862), [N44 scale](https://esahubble.org/images/potm2608a/), [WALLABY bridge and tail scales](https://arxiv.org/html/2509.17848)
- [ReachV12Stage1Samples.ts](../artifacts/v12-stage1/Universe/src/reach/ReachV12Stage1Samples.ts) builds compact seeded point layers. The existing Reach view uses true relative vectors for parallax before projecting to the sky shell. Two new shader channels handle the radio reveal and the central transient. The super-remnant uses a static channel. The V12-only M77 branch attenuates foreground galaxy cloud density at close range. The existing 30 FPS schedule and panorama projection supply the views. [Point renderer](../artifacts/v12-stage1/Universe/src/reach/ReachStage1View.ts), [scene binding](../artifacts/v12-stage1/Universe/src/main.ts)
- [ReachVoyageDirector.ts](../artifacts/v12-stage1/Universe/src/reach/ReachVoyageDirector.ts) resolves the stage tokens and observation timing. [JourneyState.ts](../artifacts/v12-stage1/Universe/src/reach/JourneyState.ts) recognizes the isolated anchors and destination coordinate bounds. The same stage content can be reached through the developer-only Vite preview or the native queue. The isolated native entry point accepts only the four V12 review queues, with local settings, logging and profile paths beneath the review host. [Isolated host entry point](../artifacts/v12-stage1/Screensaver/Program.cs)
- All four layers use original procedural geometry and require only the existing point renderer. The source copies start from the local MIT V11 revisions. All 45 inspected image, model and catalogue files match the V11 payload byte for byte. The offline host carries the existing software licenses and asset notices, including the decoder notices. [MIT boundary](REACH-UPSTREAM-MIT-CUTOFF-01.md), [offline asset check](../artifacts/v12-stage1/evidence/offline-assets.json), [source scope](../artifacts/v12-stage1/evidence/source-scope.json)

## Restoration, transitions and regression checks

- The isolated review completed the intended 10 legs, with one full round trip and an Earth return. The fixture rebuilt and advanced 72 cruise, observation and departure checkpoints across the four targets in both directions. Camera position and orientation matched within fixture tolerances and effect progress matched within `1e-12`. The odometer and phase continuity passed. The production parser rejected all V12 checkpoints. The four source jump queues exercised cruise, observation and departure. The fixture rejected an invalid token and an attempt to jump to the preview's turnaround through the V12 token prefix. [Checkpoint and route evidence](../artifacts/v12-stage1/evidence/checkpoints.json)
- The single-view and three-view browser runs sampled both directions, including approach, late departure and the distinctive observation beats. Each target was rebuilt and released three times per direction in each layout. Point attribute hashes matched between reconstructions and displays. Every old layer detached and disposed its geometry and material. Encounter buffer bytes returned to zero and texture counts were unchanged. After pauses propagated, the three browser views agreed on motion, orientation, effect progress and sequence within the fixture tolerance. Their WebGL contexts stayed live and their journey stores stayed empty. [Single-view metrics](../artifacts/v12-stage1/evidence/browser-single-metrics.json), [three-view metrics](../artifacts/v12-stage1/evidence/browser-panorama-metrics.json)
- The existing developer path, information card, journey, interstellar and V9 integration tests passed in the isolated copy. Typecheck and the offline Vite build passed. The native Debug build passed with the existing WindowsBase and WinForms DPI warnings. Vite reported its bundle size warning. [Focused test outputs](../artifacts/v12-stage1/evidence/)
- The production route decoder retained the accepted 129-stop checksum `362f37531b721c488ef4a044036ac7dec37c9d2e3e1200ad9b90a0e6e21883ca`. A read-only installed check matched all 100 files, the manifest hash and the Windows screensaver selection values against the V11 receipt. Original production source and installed files were outside the edit. [Installed integrity check](../artifacts/v12-stage1/evidence/v11-integrity.json)

## Cadence, memory and cold entry

Single-display Edge used 2560 x 1440. The three-view fixture used 3840 x 2160, 2560 x 1440 and 1920 x 1080 with ANGLE D3D11 on the RTX 4080 SUPER. The frame p95 and maximum columns use the worst view in the short three-view observation window. Cold entry captures late cruise into observation after the previous layer was released. The GPU byte estimate counts the Three.js float attributes uploaded per view. Driver totals are whole-adapter snapshots including monitor surfaces and other GPU users. Encounter-specific cleanup comes from the buffer counts and disposal checks. Sustained driver residency remains unmeasured. Render-return timing measures CPU submission time around the render call.

| Encounter | Single / mean three-view FPS | Three-view p95 / max frame interval | Three-view max cold interval | Single max cold interval | Points / attribute bytes per view | Three-view GPU MiB active / departure |
| --- | --- | --- | --- | --- | --- | --- |
| M77 | 30.00 / 30.06 | 39.0 / 39.0 ms | 44.5 ms | 33.4 ms | 15,550 / 559,800 | 3648 / 3648 |
| NGC 4532 / DDO 137 | 30.00 / 30.00 | 33.4 / 33.8 ms | 33.5 ms | 33.7 ms | 16,860 / 606,960 | 3641 / 3641 |
| M31N 2008-12a | 30.00 / 30.00 | 33.4 / 33.5 ms | 33.5 ms | 33.5 ms | 9,361 / 336,996 | 3615 / 3615 |
| N44 | 30.00 / 30.00 | 33.4 / 39.0 ms | 50.0 ms | 33.5 ms | 16,180 / 582,480 | 3638 / 3640 |

The largest encounter attribute allocation was approximately 1.74 MiB across three renderers, before driver overhead. The three-view CPU render-return p95 was 0.30-0.40 ms. N44 had the longest measured cold-entry interval at 50.0 ms in the three-view fixture. M77 averaged 30.06 FPS with a worst-view p95 interval of 39.0 ms. This evidence covers short runs and one GPU. [Browser measurements](../artifacts/v12-stage1/evidence/browser-panorama-metrics.json), [accepted developer cadence](B1_DEVELOPER_BASELINE.md)

## Native three-display review

The isolated native host opened all four Jump tokens through WebView2 on the physical 3840 x 2160, 2560 x 1440 and 1920 x 1080 displays. Captures cover cruise, early observation, the defining observation beat and departure. The stage retained one primary card and the peripheral views carried the sky field. The sampled windows were within one panorama sequence at each capture. All three reported empty journey storage and live WebGL contexts. [Physical display comparison board](../artifacts/v12-stage1/evidence/native-review-board.jpg)

| Jump | Sequence rate across views | Whole-adapter GPU MiB before launch / observing / departing | Raw evidence |
| --- | --- | --- | --- |
| M77 | 29.86-30.19 Hz | 1859 / 3635 / 3624 | [M77 native](../artifacts/v12-stage1/evidence/native-m77-status.json) |
| NGC 4532 / DDO 137 | 29.90 Hz | 1970 / 3736 / 3724 | [Bridge native](../artifacts/v12-stage1/evidence/native-ngc4532-status.json) |
| M31N 2008-12a | 29.88 Hz | 2010 / 3825 / 3806 | [Nova native](../artifacts/v12-stage1/evidence/native-m31nova-status.json) |
| N44 | 29.98-30.31 Hz | 2042 / 3874 / 3900 | [N44 native](../artifacts/v12-stage1/evidence/native-n44-status.json) |

The recapture moved the main structures farther inside the primary view. M77's wispiest cone tips still reach the top edge at the close angle. The outer tip of the hydrogen tail skims the card during the pullback. The main bridge, dwarf pair, nova flare and N44 cavity read clearly in the sampled frames. N44's whole-adapter memory rose by 26 MiB from the observation snapshot to early departure. That snapshot includes live render surfaces, driver pools and background activity. Late-departure release events and repeated buffer counts in the browser fixture supply the encounter-specific cleanup evidence. [Primary M77](../artifacts/v12-stage1/evidence/native-m77-feature-primary.jpg), [primary bridge](../artifacts/v12-stage1/evidence/native-ngc4532-feature-primary.jpg), [primary nova](../artifacts/v12-stage1/evidence/native-m31nova-feature-primary.jpg), [primary N44](../artifacts/v12-stage1/evidence/native-n44-feature-primary.jpg)

**Stop for owner/Aster review.**
