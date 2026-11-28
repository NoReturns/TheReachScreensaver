# Reach V13 Stage 2 results

November 28, 2026. Isolated review for the owner and Aster.

The five authorized Stage 2 encounters are implemented. The cumulative placement fixture contains **154 destinations and 306 directed round-trip legs**, including conditional Fornax 5. It retains the accepted V12 order, jump mappings and M87* turnaround. The [Stage 2 jump launcher](../artifacts/v13-stage2/Jump-V13Stage2.ps1) accepts HH1177, SN1885A, SMCX1, SN1993J, Mrk71, Fornax5 or NGC185. It starts from Earth, visits the selected target and returns toward Earth. Escape dismisses ordinary review playback. The launcher uses the separate Stage 2 profile and state root.

## Encounter verdicts

| Encounter | Verdict for review |
| --- | --- |
| HH 1177 | **Recommend acceptance.** Two narrow, knotted jets cross the plane of a warm tilted disc at the forming star. The oblique pass separates the disc and jet axes from the broader Tarantula field. Disc size is exaggerated relative to the jets for legibility. The upper jet tip crosses the primary frame edge in the close native shot, while the disc and both jet bases remain readable. [Geometry and context](../artifacts/v13-stage2/evidence/stage2-comparisons.jpg) |
| SN 1885A | **Recommend acceptance with an iron-band contrast check.** A rounded calcium shadow and a more diffuse, lobed iron shadow absorb a locally authored bulge field. The first capture's generic M31 backdrop competed with the silhouette. The final pass fades that layer near the encounter and suppresses the inherited S Andromedae proxy. The iron pattern is subtler than the calcium pattern. The source never lights up as ejecta. [Calcium and iron views](../artifacts/v13-stage2/evidence/sn1885a-bands-detail.jpg) |
| SMC X-1 | **Recommend acceptance.** A blue supergiant crosses in front of the compact source. Outside eclipse, the warm bent disc remains separately legible, with its own phase-dependent obscuration of the source. M33 X-7 and LMC X-1 provide controls for compact binaries. The light curve and combined eclipse/warp sequence are schematic. [Binary comparisons](../artifacts/v13-stage2/evidence/stage2-comparisons.jpg) |
| SN 1993J | **Recommend acceptance.** The camera holds scale while the radio shell steps through 1993, 1995, 1998 and 2001. Older radii remain faint for reference. Fireworks portrays events across a galaxy, while SN 1987A emphasizes shock illumination at an existing ring. Here the visible change is the radius of one remnant. [Four epochs](../artifacts/v13-stage2/evidence/radio-epochs.jpg) |
| Mrk 71 | **Recommend acceptance.** Two compact knots sit at the base of an open channel. The channel exits into the field, with dark space between its bright margins. Compared directly with NGC 604, N44 and NGC 602, the open wedge remains distinct from a filled emission region, a closed cavity and pillar geometry. The card identifies the escape path as an interpretation. [H II region and superbubble comparison](../artifacts/v13-stage2/evidence/mrk71-comparison.jpg) |

[Both directions](../artifacts/v13-stage2/evidence/outbound-and-return.jpg) / [Three-screen capture board](../artifacts/v13-stage2/evidence/native-panorama-review.jpg)

## Stage 1 follow-up

- **Fornax 5 remains conditional.** One pass reframed the establishing shot toward the dwarf, extended the wide framing through 24% of observation and raised only the existing host-point weights by roughly 11-14%. The resolved cluster and point count are unchanged. The host is easier to locate before the zoom, but it still depends on dark-field contrast and the motion between scales to distinguish it from G1 and M60-UCD1. The pass adds no rendering layer. [Before, after and resolved view](../artifacts/v13-stage2/evidence/stage1-refinement.jpg)
- **NGC 185 contrast check passed in the captured views.** The central dust remains readable in both directions and in a conservative reduced-contrast image simulation. A representative outbound dark-lane crop averaged 24% of the neighboring linear-light sample. This measures the captured image, with room illumination and display calibration still subject to owner review. The accepted NGC 185 treatment was retained. [Contrast data](../artifacts/v13-stage2/evidence/ngc185-contrast.json) / [Reduced-contrast image](../artifacts/v13-stage2/evidence/ngc185-low-contrast-simulation.jpg)

## Position, timing and checkpoints

| Destination | ICRS RA, Dec in degrees | Adopted distance | Outbound neighbors | In/out leg estimate | Hold |
| --- | --- | --- | --- | --- | ---: |
| HH 1177 | 87.23004, -70.08627 | 50 kpc | NGC 1850 / SMC | 10.99 / 78.06 kly | 36 s |
| SMC X-1 | 19.27144, -73.44334 | 61 kpc | NGC 346 / NGC 602 | 7.83 / 7.26 kly | 38 s |
| SN 1885A | 10.67963, +41.26783 | 780 kpc | Hubble's V1 / M31* | 51.31 / 0.19 kly | 34 s |
| SN 1993J | 148.85323, +69.02047 | 3.63 Mpc | NGC 4449 / Mrk 71 | 6,652.99 / 2,678.85 kly | 40 s |
| Mrk 71 | 112.17833, +69.18917 | 3.40 Mpc | SN 1993J / Centaurus A | 2,678.85 / 21,233.83 kly | 36 s |

Distances for hosted objects use rounded host distances and the accepted model's neighboring positions. The 18 directed legs touching a Stage 2 stop fit the existing interstellar timing profile of 240-900 seconds, with a 570-second midpoint. Native review uses an eight-second cruise. The M81-area placement preserves the audited order after NGC 4449. Its backtrack and the longer subsequent Centaurus A leg remain integration pacing considerations. [Coordinate, leg and placement evidence](../artifacts/v13-stage2/evidence/checkpoints.json)

The Stage 2 compact preview covered 12 directed legs and 90 checkpoint reconstructions across cruise, observation and departure in both directions. Stage 1 replay added another 90 reconstructions and checked the 296-leg placement separately. The cumulative fixture traversed 306 directed legs, retained the complete 149-stop provisional Stage 1 subsequence and compared every V12 numeric jump with the accepted registry. Invalid and cross-stage tokens were rejected. The V12 parser rejected the isolated checkpoints.

The browser captured 81 observations including both directions, nine existing destination controls and both Stage 1 follow-ups. All 40 Stage 2 observation samples held the same measured card bounds and scale within each encounter and direction. The two Stage 1 follow-ups held the same bounds as well. Calcium/iron and all four radio years matched their checkpoint progress. [Browser evidence](../artifacts/v13-stage2/evidence/browser-captures.json) / [Info-card samples](../artifacts/v13-stage2/evidence/info-card-layout.json)

## Native three-monitor validation

The final review ran seven isolated native WebView2 visits at 3840 x 2160, 2560 x 1440 and 1920 x 1080. Each launch used one shared panorama session and one primary. The native harness retained physical fullscreen bounds and used non-activating windows and disabled background throttling, as in the accepted V12 sustained comparison. These short runs include CDP capture overhead and desktop activity. Exclusive foreground or overnight playback was outside this sample. [V12 baseline](REACH-V12-INTEGRATION-RESULTS.md#sustained-native-three-display-validation)

| Encounter | FPS range across views | Worst p95 / p99 / max interval | Worst cold entry | Points / GPU attribute bytes per view | Aggregate private MiB active / released | Whole-adapter GPU MiB before / active / released |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [HH 1177](../artifacts/v13-stage2/evidence/native-hh1177.json) | 29.92-29.95 | 33.4 / 33.5 / 105.6 ms | 105.6 ms | 16,850 / 606,600 | 3,304 / 3,210 | 1,702 / 3,529 / 3,536 |
| [SN 1885A](../artifacts/v13-stage2/evidence/native-sn1885a.json) | 29.89-29.95 | 33.4 / 39.0 / 89.0 ms | 89.0 ms | 24,900 / 896,400 | 3,264 / 3,146 | 1,912 / 3,733 / 3,739 |
| [SMC X-1](../artifacts/v13-stage2/evidence/native-smcx1.json) | 29.92-29.97 | 33.4 / 33.5 / 94.4 ms | 94.4 ms | 17,830 / 641,880 | 3,261 / 3,164 | 1,926 / 3,761 / 3,772 |
| [SN 1993J](../artifacts/v13-stage2/evidence/native-sn1993j.json) | 29.95-29.98 | 33.4 / 33.5 / 94.4 ms | 94.4 ms | 14,400 / 518,400 | 3,047 / 3,059 | 1,946 / 3,744 / 3,744 |
| [Mrk 71](../artifacts/v13-stage2/evidence/native-mrk71.json) | 29.97-29.97 | 33.4 / 33.5 / 89.0 ms | 89.0 ms | 16,940 / 609,840 | 3,015 / 2,995 | 1,983 / 3,749 / 3,765 |
| [Fornax 5 follow-up](../artifacts/v13-stage2/evidence/native-fornax5.json) | 29.97-29.97 | 33.4 / 33.5 / 88.8 ms | 88.8 ms | 14,501 / 522,036 | 3,141 / 3,108 | 2,038 / 3,863 / 3,870 |
| [NGC 185 follow-up](../artifacts/v13-stage2/evidence/native-ngc185.json) | 29.95-29.95 | 33.4 / 38.9 / 111.2 ms | 111.2 ms | 19,100 / 687,600 | 3,123 / 3,051 | 2,066 / 3,872 / 3,879 |

Across the 21 measured views, mean rendered cadence ranged from 29.89 to 29.98 FPS. The worst Stage 2 cold entry was 105.6 ms at HH 1177. The NGC 185 follow-up produced the overall maximum of 111.2 ms. Cold entry includes the interval leading to the first frame with the layer and the next interval. The counters include screenshot collection. Per-view attribute bytes are the three Float32 arrays uploaded by the encounter and exclude driver overhead. All 21 encounter layers detached and disposed their geometry and material, and the scoped byte count returned to zero. Process memory counts the host and its WebView2 descendants. Whole-adapter readings also include other desktop processes and driver pools.

The information card remained on the primary and held its measured bounds at the sampled observation beats. The isolated profiles had empty journey storage, and all WebGL contexts remained live. [Three-display representative captures](../artifacts/v13-stage2/evidence/native-panorama-review.jpg)

## Independent development and research

The [development roadmap](REACH-DEVELOPMENT-ROADMAP.md), [Screensaver instructions](../AGENTS.md) and [Universe instructions](../../Universe/AGENTS.md) now record the independent development policy. Historical attribution, licenses and ancestry remain in place. The Stage 2 review bundle retained 50 offline files byte-for-byte from the internal Stage 1 baseline. The new encounters use seeded procedural geometry, phase cues and the existing single scoped point layer. Research references are credited here and the inherited license documents ship with the isolated host. [Offline resource hashes](../artifacts/v13-stage2/evidence/offline-assets.json) / [Bundled attribution](../artifacts/v13-stage2/host/ATTRIBUTION.md)

- HH 1177 uses McLeod et al.'s adopted source position and observed jet/disc relation. Apparent geometry and emissivity are locally authored. [Disc measurements and position](https://www.eso.org/public/archives/releases/sciencepapers/eso2318a.pdf) / [Jet discovery](https://www.nature.com/articles/nature25189)
- SN 1885A's calcium and iron patterns follow the qualitative differences in Hubble absorption imaging. S Andromedae and the existing l-sandr proxy are the same object. [Absorption observations](https://arxiv.org/abs/1412.3815)
- SMC X-1 uses Sk 160's coordinates and an illustrative eclipse plus warped obscuration. No pulse cadence is shown. [SIMBAD position](https://simbad.u-strasbg.fr/simbad/sim-basic?Ident=SMC+X-1) / [Warped-disc analysis](https://academic.oup.com/mnras/article/546/4/stag168/8439543)
- SN 1993J uses radio common-point outer radii of 0.67, 2.11, 3.74 and 4.94 mas. The selected observations are 22 November 1993, 19 December 1995, 7 December 1998 and 14 February 2001. The first three were at 8.4 GHz and the last at 5 GHz. Presentation normalizes the radii to one common scale and uses original azimuthal structure. [VLBI dates and measurements](https://arxiv.org/html/1007.2552) / [Distance and expansion](https://arxiv.org/abs/0707.0881)
- Mrk 71 is the star-forming complex in NGC 2366. The lower-density opening is a schematic interpretation of gas observations and does not assert a measured escape fraction. [Catalogue identification](https://simbad.u-strasbg.fr/simbad/sim-basic?Ident=Mrk+71) / [Integral-field observations](https://arxiv.org/abs/1902.03952)

## Source scope and regressions

Stage 2 code is in the isolated [Universe source](../artifacts/v13-stage2/Universe/src) and [host source](../artifacts/v13-stage2/Screensaver). ReachV13Stage2.ts owns the anchors, poses, observation holds and radio epoch data. ReachV13Stage2Samples.ts builds the original point fields. ReachStage1View.ts handles bounded absorption, eclipse and epoch weights. ReachVoyageDirector.ts and JourneyState.ts wire the review routes and parser bounds. main.ts and UI.ts bind the scoped camera, placement and card cues. The only Stage 1 scene edit is the Fornax 5 pass in ReachV13Stage1.ts and ReachV13Stage1Samples.ts. The host copy keeps the native Stage 1 jump selectors and adds the five Stage 2 selectors and private state roots. [Changed source inventory](../artifacts/v13-stage2/evidence/source-scope.json)

The V12 integration regression passed 144 stops, 286 directed legs, 1,142 checkpoint reconstructions and 24 Fireworks cases. Destination Jump passed all 144 V12 numeric indices, the 15 V12 direct and return queues and retained earlier direct trips. Card, journey and interstellar regressions passed. Web typecheck, the offline Vite build and the native Release build passed with the existing build warnings. [V12 regression](../artifacts/v13-stage2/evidence/v12-regression.log) / [Jump regression](../artifacts/v13-stage2/evidence/destination-jump-regression.log) / [Journey regression](../artifacts/v13-stage2/evidence/journey-regression.log)

The installed V12 package still matched all 100 manifest entries. The two rollback copies passed their 100-entry manifests. Archive, Windows settings and hashed live settings and journey storage matched before and after the final tests. [Owner integrity](../artifacts/v13-stage2/evidence/owner-integrity-after.json)

Development stopped at the isolated Stage 2 review build.

**Stop for owner and Aster review.**
