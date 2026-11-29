# Reach V14 Stage 2 results

November 29, 2026. Isolated development build for owner and Aster review.

Supernova Refsdal, Einstein Cross, Sunburst Arc, Abell 3376 and the Abell 1367 orphan cloud are available for review. The cumulative placement fixture has **173 destinations and 344 directed legs**. It retains all four accepted Stage 1 encounters and all 164 V13 destination identities, including M87* and its numeric jump token 118. Every V13 token matches the accepted mapping. [Accepted audit](REACH-V14-DESTINATION-AUDIT.md) / [Stage 1 results](REACH-V14-STAGE1-RESULTS.md)

Launch an individual scene with `Refsdal`, `EinsteinCross`, `Sunburst`, `Abell3376` or `Abell1367`. The review launcher uses an eight-second cruise by default, each authored hold and a two-second review departure. Escape dismisses it. The build uses a workspace-local WebView2 profile and state root and a private fullscreen mutex. [Stage 2 jump launcher](../artifacts/v14-stage2/Jump-V14Stage2.ps1)

## Encounter design

| Encounter | Presentation | Hold |
| --- | --- | ---: |
| **Supernova Refsdal** | Four lavender transient images rise around the left-hand lens galaxy. The camera moves across the same field and the same pulse shape appears at SX in a different image of the host. Timing compresses the 376-day delay and stretches the shorter delays for readability. The camera keeps the earlier site in the field during the late appearance. | 52 s |
| **Einstein Cross** | A slowly approached barred spiral reveals four steady blue images of Q2237+0305 around its soft nucleus. CASTLES offsets determine the four positions. Brightness drifts slightly without a timed event. | 40 s |
| **Sunburst Arc** | Three separated arcs with recurring warm knots and cooler companion features curve around the cluster. The camera follows the northern arcs and widens until the southwestern counterarc joins the full field. The broad final view is staged as a possible ending. | 48 s |
| **Abell 3376** | Two asymmetric, inward-facing radio relics flank a quiet galaxy field. A lateral move changes the depth relationship between their fine filaments. The radio palettes are false color. | 43 s |
| **Abell 1367 orphan cloud** | Warm H-alpha filaments establish a compact patch. A wider blue X-ray component then surrounds and extends past it. Cluster galaxies remain outside the cloud and the donor is left unidentified. | 42 s |

The lens treatments use three different cues. Refsdal depends on a delayed recurrence at a second site. Einstein Cross depends on a fixed four-point arrangement close to one nucleus. Sunburst depends on repeated structure within separated, extended arcs. The placements and false-color palettes are illustrative. The Sunburst copies use an original repeated source motif with reflected ordering, and the scene does not assign model-verified parities or magnification ratios to every individual knot.

Quipu's first camera depth moved from 2.72 to 2.46 framing radii, roughly 10% closer along its approach axis. Its subsequent shots, model and hold were retained. Stage 2 uses the same interpolation for its own camera paths. [Quipu control capture](../artifacts/v14-stage2/evidence/comparison-quipu.jpg)

## Route and playback verification

| Encounter | Route anchor | Outbound neighbors in placement fixture | Approximate modeled in / out |
| --- | --- | --- | ---: |
| Refsdal | MACS J1149 field, 177.397917, +22.400639 deg, 1,640 Mpc | Bullet Cluster / Tadpole | 6.78 / 5.13 Gly |
| Einstein Cross | Q2237+0305 foreground lens, 340.126, +3.3584 deg, 165 Mpc | NGC 4532 / NGC 4522 | 0.58 / 0.59 Gly |
| Sunburst Arc | PSZ1 G311.65-18.48 field, 237.529167, -78.191992 deg, 1,416 Mpc | M87* / turnaround | 4.62 Gly on the final outbound leg |
| Abell 3376 | Cluster field, 90.425833, -39.985056 deg, 195 Mpc | Quipu / Hoag | 0.37 / 1.16 Gly |
| Abell 1367 orphan cloud | Chandra target, 176.1105, +20.2025 deg, 92 Mpc | Hanny's Voorwerp / NGC 4532 | 0.42 / 0.26 Gly |

These lengths use the existing odometer's Euclidean route model. The placement fixture rehearses Sunburst as a provisional endpoint after M87* and keeps the accepted V13 order and Stage 1 subsequence. The compact route retains M87* as its test turnaround so each new scene is exercised in both directions. Final production placement and turnaround are still open. [Placement and distance evidence](../artifacts/v14-stage2/evidence/checkpoints.json)

- **Stage 2 replay.** All 12 compact directed legs and 344 cumulative placement legs completed. There were 100 sampled cruise, observation and departure restores. The restored pose, clock and odometer matched after continuation. All five Stage 2 queue selections passed. Invalid and cross-stage selections were rejected. The production parser rejected review checkpoints. [Replay log](../artifacts/v14-stage2/evidence/reconstruction.log)
- **Arrival continuity.** All 20 scripted boundaries passed across both directions and the accelerated and 570-second midpoint cruise clocks. The largest one-frame target shift was 0.097 px at 2560 x 1440. Aim changed by less than 0.005 degrees and apparent scale by less than 0.05%. Point allocations held across the transition. [Arrival evidence](../artifacts/v14-stage2/evidence/arrival-continuity.json)
- **Retained Stage 1.** The cumulative fixture retained all four canonical IDs and Stage 1 developer aliases. The Stage 1 replay and comparison captures exercised its original scenes, including the closer Quipu approach. [Stage 1 replay](../artifacts/v14-stage2/evidence/retained-stage1.log)
- **V13 production replay.** The candidate source preserved the production route's 326 directed legs, 1,518 checkpoint reconstructions including 830 spatial samples, and the 50 h 42 min 31 s active midpoint. The ordered registry hash remained `63f705dc6a3c5276541ae34cb61f7091f626ab2c5efa1d1c1c3087a45ff4d6e3`. [V13 regression](../artifacts/v14-stage2/evidence/v13-regression.log)

## Captures and visual review

| Encounter | Physical primary-display sequence | Presentation limit |
| --- | --- | --- |
| Refsdal | [Establishing field, early quad and delayed reappearance](../artifacts/v14-stage2/evidence/refsdal-review.jpg) | The faint open rings identify transient positions. Some of the host arc reaches the upper edge during the closer four-image beat. |
| Einstein Cross | [Host and stable four-image configuration](../artifacts/v14-stage2/evidence/einsteincross-review.jpg) | The foreground spiral extends outside the close view. The final framing widens the shot around all four quasar images. |
| Sunburst | [Repeated knots and counterarc](../artifacts/v14-stage2/evidence/sunburst-review.jpg) | The counterarc is deliberately subdued until the pullback. The recurring warm knot is clearest in the closer view. |
| Abell 3376 | [Approach and opposing relics](../artifacts/v14-stage2/evidence/abell3376-review.jpg) | The unequal relic widths, colors and internal filaments are illustrative. |
| Abell 1367 | [H-alpha core and wider X-ray reveal](../artifacts/v14-stage2/evidence/abell1367-review.jpg) | The cloud's depth and small-scale turbulence are illustrative. |

[Single-display sequences](../artifacts/v14-stage2/evidence/single-display-review.jpg) / [Physical three-monitor panorama board](../artifacts/v14-stage2/evidence/native-panorama-review.jpg)

The final browser fixture covers 55 captures at 2560 x 1440, including cruise, observation and departure in both directions and five controls. The card bounds remained stable across the observation samples. The fixture blocks external requests and uses an empty temporary journey store. Native screenshots include the isolated review queue label. [Browser evidence](../artifacts/v14-stage2/evidence/browser-captures.json) / [Card layout](../artifacts/v14-stage2/evidence/info-card-layout.json)

## Physical three-monitor performance

Each scene ran through a complete native WebView2 visit on 3840 x 2160, 2560 x 1440 and 1920 x 1080 displays. The isolated host used non-activating fullscreen windows and disabled background throttling. The measurements include the authored observation holds and screenshot collection. The Einstein Cross row uses the recapture after widening the shot to keep the quartet inside the primary display.

| Encounter | Mean FPS across displays | Worst p95 / p99 | Largest cold-entry interval | Scoped points per view |
| --- | ---: | ---: | ---: | ---: |
| [Refsdal](../artifacts/v14-stage2/evidence/native-refsdal.json) | 29.87-29.91 | 33.4 / 38.9 ms | 172.3 ms | 8,618 |
| [Einstein Cross](../artifacts/v14-stage2/evidence/native-einsteincross.json) | 29.83-29.90 | 33.4 / 33.5 ms | 144.5 ms | 10,012 |
| [Sunburst](../artifacts/v14-stage2/evidence/native-sunburst.json) | 29.92 | 33.4 / 33.5 ms | 144.5 ms | 16,499 |
| [Abell 3376](../artifacts/v14-stage2/evidence/native-abell3376.json) | 29.91-29.94 | 33.4 / 38.9 ms | 133.4 ms | 13,133 |
| [Abell 1367](../artifacts/v14-stage2/evidence/native-abell1367.json) | 29.93 | 33.4 / 33.5 ms | 133.4 ms | 14,272 |

Each visit shared one panorama session. The three views were within one frame at the sampled beats. Point geometry and materials detached and disposed after departure on all displays. The sampled WebGL contexts stayed live, the review journey stores stayed empty, and the native resource samples contained zero external URLs. Cadence held near the target over each visit. Refsdal's 172.3 ms entry interval exceeded Stage 1's 161.1 ms peak in the comparable short review runs. A continuous V14 voyage soak remains unmeasured. [Stage 1 performance baseline](REACH-V14-STAGE1-RESULTS.md#physical-three-monitor-performance)

TypeScript, the offline web bundle and the isolated native Release build passed. The existing web chunk advisory, WindowsBase warning and WinForms DPI warning remain. [TypeScript](../artifacts/v14-stage2/evidence/typecheck.log) / [Web build](../artifacts/v14-stage2/evidence/web-build.log) / [Native build](../artifacts/v14-stage2/evidence/native-build.log)

## Installed V13 preservation

The installed V13 package matched all 100 manifest entries. Windows selection, live settings and journey fingerprints, and the V12 checkpoint archive hash matched the pre-run record. Both rollback trees matched all 101 files in the saved recovery manifest. The work was confined to the Stage 2 review copy and this report. [Before fingerprints](../artifacts/v14-stage2/evidence/owner-integrity-before.json) / [After fingerprints](../artifacts/v14-stage2/evidence/owner-integrity-after.json)

## Source and credit

- [ReachV14Stage2.ts](../artifacts/v14-stage2/Universe/src/reach/ReachV14Stage2.ts) owns the new anchors, camera paths, cards and holds. [ReachV14Stage2Samples.ts](../artifacts/v14-stage2/Universe/src/reach/ReachV14Stage2Samples.ts) authors all five point fields. [ReachStage1View.ts](../artifacts/v14-stage2/Universe/src/reach/ReachStage1View.ts) supplies the staged light, color and band gains within the existing point draw.
- [ReachV14Stage1.ts](../artifacts/v14-stage2/Universe/src/reach/ReachV14Stage1.ts) supplies the common shot interpolation and Quipu's opening adjustment. [ReachStage1.ts](../artifacts/v14-stage2/Universe/src/reach/ReachStage1.ts), [ReachVoyageDirector.ts](../artifacts/v14-stage2/Universe/src/reach/ReachVoyageDirector.ts), [JourneyState.ts](../artifacts/v14-stage2/Universe/src/reach/JourneyState.ts) and [main.ts](../artifacts/v14-stage2/Universe/src/main.ts) connect the scenes to the render and review paths. [Native review host](../artifacts/v14-stage2/Screensaver/Program.cs)
- Refsdal uses the HST CLASH-frame positions and delay ordering in Kelly and collaborators' tables. SX is displaced by about eight arcseconds, with its relative magnitude and timing adapted for the replay. The spiral images are schematic. Credit NASA, ESA, STScI and the Hubble and Refsdal teams. [Measurements](https://arxiv.org/html/2305.06377) / [Hubble field](https://science.nasa.gov/asset/hubble/supernova-refsdal-and-galaxy-cluster-macs-j114952223/) / [Chandra anchor](https://chandra.harvard.edu/photo/2006/clusters/)
- Einstein Cross uses CASTLES optical offsets relative to the foreground galaxy, as tabulated by Evans and Witt. Credit CASTLES and the ESA/NASA Faint Object Camera observing team. [Offsets](https://adsabs.harvard.edu/pdf/2003MNRAS.345.1351E) / [Archive image](https://esahubble.org/images/opo9020a/)
- Sunburst uses the four projected arc groups and the 12 repeated clump observations. The adopted route distance follows the audit's legacy Horseshoe convention. Credit ESA/Hubble, NASA, Rivera-Thorsen, Sharon and their collaborators. [Hubble field and anchor](https://esahubble.org/images/heic1920a/) / [Source-plane analysis](https://arxiv.org/abs/2209.03417)
- Abell 3376 uses the approximate axis, opposing arcs and rim structure from published MeerKAT observations. Credit MeerKAT and the survey team. [Relic structure](https://doi.org/10.1093/pasj/psac009) / [Catalogue center](https://academic.oup.com/mnras/article/543/2/1638/8250033)
- The Abell 1367 cloud uses the relative sizes and offset reported by Ge and collaborators for the H-alpha and X-ray phases. Credit the XMM-Newton, Subaru and MUSE observation teams. [Multiphase study](https://arxiv.org/abs/2104.03993) / [ESA reference](https://www.esa.int/ESA_Multimedia/Images/2021/06/Orphan_cloud_discovered_in_galaxy_cluster) / [Chandra target](https://cxc.cfa.harvard.edu/target_lists/stscheds/stschedMAR1723A.html)

The artwork is procedurally authored and the sources are documented here and in the workspace review package. Reference imagery and third-party figure assets stayed outside the review bundle. The inherited public assets match the accepted Stage 1 copy by SHA-256. [Package attribution](../artifacts/v14-stage2/host/ATTRIBUTION.md) / [Source and asset scope](../artifacts/v14-stage2/evidence/source-scope.json)

**Stop for owner and Aster review.**
