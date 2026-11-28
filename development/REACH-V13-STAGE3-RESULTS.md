# Reach V13 Stage 3 results

November 28, 2026. Isolated review for the owner and Aster.

Stage 3 adds five encounters and retains all ten Stage 1 and Stage 2 destinations. The cumulative fixture has **159 unique destinations and 316 directed round-trip legs**, with M87* as turnaround. This is a review build. The [isolated launcher](../artifacts/v13-stage3/Jump-V13Stage3.ps1) accepts S26, NGC300ULX1, NGC4631, M49, NGC4522 and the ten earlier V13 names.

## Owner-reported issues

### Fornax 5

The Stage 2 revision raised the two existing host brightness weights from 0.028 and 0.250 to 0.032 and 0.278 and held a wider pose through the start of observation. The original and revised captures both show the cluster unresolved at the opening. The brighter host did not address the framing. Stage 3 restores the original weights and point count. Cruise preserves the wide dwarf-host approach and completes the close approach ahead of the first observation frame. In both directions, the first observation frame now starts at 0.069 authored radii, versus 3.657 previously. The wide approach still shows the host at 3.43-4.19 radii across the four clock and direction cases. At the handoff the host and cluster share the same resident point layer and the observation camera eases from that same pose. Recommend acceptance of the framing correction, with the host-to-cluster scale change included in owner review. [Original, revised and corrected framing](../artifacts/v13-stage3/evidence/fornax5-framing.jpg)

### Mrk 71

The arrival camera tracked the landmark centre. Observation began from the same position but used an elevated aim, causing a 3.961-3.973 degree orientation change and 106.92-107.24 pixels of landmark displacement at 2560 x 1440. The mismatch reproduced with an eight-second review cruise and a 570-second nominal production cruise in both directions. The final approach now blends into the authored observation aim and uses it when restoring an in-flight checkpoint. In the corrected production-clock cases the aim and pixel deltas round to zero. At accelerated rate the maximum consecutive-frame displacement is 0.045 px. The FOV and resident layer stayed constant, and observation animation began at zero. [Before and after frames](../artifacts/v13-stage3/evidence/boundary-before-after.jpg)

### NGC 185

The same centre-to-authored-aim handoff caused a 1.935 degree rotation and about 52.17 px of displacement in all four pre-correction cases. With the shared fix, the largest consecutive-frame displacement is 0.012 px at accelerated rate. The existing dust treatment was retained. Its Stage 2 reduced-contrast test remains applicable. [Before and after frames](../artifacts/v13-stage3/evidence/boundary-before-after.jpg) / [Dust contrast evidence](../artifacts/v13-stage2/evidence/ngc185-contrast.json)

### SMC X-1

The earlier orange disappearance came from the explicit ray/sphere eclipse calculation. The orange compact disc had almost the same normalized extent as the donor photosphere, so around conjunction its projected footprint could fit entirely behind the star. The donor radius used for occlusion is 0.40, with a narrow 0.394-0.412 feather, and matches the visible stellar disc. The existing transparent additive layer has depth writes disabled. The existing occultation continues to operate per sample, while a sparse optically thin extension remains visible beyond the limb when its own sightline clears the star. The inner warped disc keeps its separate flux modulation and the donor still eclipses the central source. The timed review recorded 285 rendered samples over 37.9 seconds, covering ingress, conjunction, egress and the approach to the next overlap. Around 14-17 seconds the central source is eclipsed while emission clears the donor limb. [Motion cue sheet](../artifacts/v13-stage3/evidence/smcx1-motion-contact.jpg) The disc and light curve are schematic. [Before and after orbital samples](../artifacts/v13-stage3/evidence/smcx1-occlusion.jpg) / [Real-time observation](../artifacts/v13-stage3/evidence/smcx1-motion.gif)

### SN 1885A

The iron-band silhouette remains visible as a diffuse, lobed shadow in the bulge field. The sequence still uses foreground absorption and has no emitting shell. A selected shadow patch measured 4% of the neighboring field in linear luminance in the Stage 3 capture. It measured 56% after reducing image contrast and raising the black level. The older capture shows the same shadow. Patch locations follow the same feature in each framing and the samples do not establish calibrated room-light readability. Retain the existing absorption settings. [Before, after and reduced-contrast captures](../artifacts/v13-stage3/evidence/sn1885a-iron-comparison.jpg) / [Contrast samples](../artifacts/v13-stage3/evidence/sn1885a-iron-contrast.json)

## New encounter verdicts

| Destination | Review verdict |
| --- | --- |
| S26 | **Recommend acceptance.** A compact warm engine sits between two narrow jets, with separate terminal shocks and a broader faint cocoon. The shock caps keep the jet ends distinct from Fornax A's broad lobes, and N44 provides a closed superbubble control. The core is an illustrative scale cue. |
| NGC 300 ULX-1 | **Recommend acceptance.** A warm equatorial flow feeds a narrow axial funnel. Its changing axial emissivity conveys the pulsating accretor, and the funnel persists through the shot. M33 X-7 and SMC X-1 use binary separation and orbital motion as their main cues. The visible pulse cadence is illustrative. |
| NGC 4631 | **Recommend acceptance.** The stellar spine establishes the Whale Galaxy and reveals alternating field orientations across its broad radio halo. The ribbons have offset roots along the disc. Direct comparison with M82 shows the distinction from a nucleus-centred wind. Needle provides a purely stellar edge-on control. |
| M49 | **Recommend acceptance with a room-light check.** Staggered partial edges separate the shells from one another and from the warm elliptical core. Their final brightness is tapered and locally varied. The Sagittarius stream and Hoag are controls for a continuous tail and a closed ring. [Shell refinement](../artifacts/v13-stage3/evidence/m49-shell-refinement.jpg) |
| NGC 4522 | **Recommend acceptance.** The stellar disc stays coherent, with a compressed rim and a one-sided wake of gas and knots. The DDO 137 comparison shows a bridge associated with a companion. The wake direction in the preview illustrates stripping. |

[Direct comparisons](../artifacts/v13-stage3/evidence/stage3-comparisons.jpg) / [Both directions](../artifacts/v13-stage3/evidence/outbound-and-return.jpg)

## Coordinates, placement and timing

| Destination and aliases | ICRS RA, Dec in degrees | Adopted distance | Outbound neighbors | Leg lengths in/out | Observation |
| --- | --- | --- | --- | --- | ---: |
| S26, NGC 7793 S26 | 359.49958, -32.55581 | 3.70 Mpc | NGC 404 / M82 | 13.30 / 22.01 Mly | 36 s |
| NGC 300 ULX-1, SN 2010da | 13.77025, -37.69547 | 1.88 Mpc | NGC 300 / IC 342 | 0.07 / 13.54 Mly | 36 s |
| NGC 4631, Caldwell 32, Whale Galaxy | 190.53337, +32.54151 | 7.60 Mpc | M106 / NGC 4625 | 6.60 / 7.50 Mly | 37 s |
| M49, NGC 4472 | 187.44500, +8.00028 | 16.50 Mpc | Markarian's Chain / M60-UCD1 | 4.97 / 4.61 Mly | 38 s |
| NGC 4522, VCC 1516 | 188.41524, +9.17487 | 18.40 Mpc | NGC 4532 / Markarian's Chain | 15.21 / 8.33 Mly | 36 s |

The 20 directed legs touching Stage 3 destinations use the existing 240-900 s production cruise range, with a nominal 570 s midpoint. Adopted host distances and the existing route anchors explain the longer detours for S26 and NGC 4522. The distances are survey estimates and the resulting route lengths are model values. [Coordinates, route distances and checkpoint evidence](../artifacts/v13-stage3/evidence/checkpoints.json)

## Continuity and regression evidence

The V13 continuity test sampled 60 arrival boundaries: fifteen destinations, two directions, and eight-second review and nominal production clocks. It records consecutive 30 Hz samples and compares the exact final flight pose with the first observation pose. It measures position, quaternion, FOV, projected target position and scale, encounter progress, resident point layer and opacity. Across all 60 boundaries, maximum exact-end rotation was below 0.000003 degrees, maximum position error was below 0.000000000001 authored radii, and consecutive frames moved the landmark by at most 0.129 px and changed its projected scale by at most 0.111%. FOV was 50 degrees throughout these rectilinear checks. Observation began at progress zero with the same active point object and opacity. The browser replays the same windows using the rendered scene and records active cloud slots and geometry counts. The live browser repeated all 60 corrected boundaries and the 12 pre-correction controls. The largest corrected rendered shift was 0.128 px, the largest consecutive rotation was 0.010 degrees, and the projected scale changed by at most 0.111%. Point counts, point objects, active cloud slots, geometry counts and opacity stayed stable at the boundary. [Live browser before](../artifacts/v13-stage3/evidence/rendered-boundaries-before.json) / [Live browser after](../artifacts/v13-stage3/evidence/rendered-boundaries-after.json) / [Test source](../artifacts/v13-stage3/tools/test-transitions.mjs) / [Before](../artifacts/v13-stage3/evidence/transition-before.json) / [After](../artifacts/v13-stage3/evidence/transition-after.json)

The cumulative fixture traversed 316 legs and verified the preserved 154-stop Stage 2 subsequence, all 144 production identities and all numeric jump tokens. The compact Stage 3 route covered 12 legs and reconstructed 90 checkpoints across arrival, observation and departure in both directions. Stage 1 and Stage 2 replay added another 180 reconstructions. Invalid and cross-stage tokens remained rejected, and the V12 parser rejected the isolated review checkpoints. The V12 regression passed 144 stops, 286 directed legs, 1,142 checkpoint reconstructions and 24 Fireworks cases. Destination Jump passed all 144 V12 indices and the retained direct and return queues. Card, journey and interstellar regressions also passed. Typecheck, offline Vite and native Release builds passed with the inherited chunk-size, WebView2 assembly and manifest warnings. [V12 regression](../artifacts/v13-stage3/evidence/v12-regression.log) / [Jump regression](../artifacts/v13-stage3/evidence/destination-jump-regression.log) / [Journey regression](../artifacts/v13-stage3/evidence/journey-regression.log) / [Native build](../artifacts/v13-stage3/evidence/native-build.log)

The browser captured 60 Stage 3 frames across both directions and eight existing destination controls. All 40 Stage 3 observation samples stayed within a 0.25 px tolerance for card position, dimensions and scale within each encounter and direction. The capture profile stayed isolated and the rendered pages made no external network requests. [Browser captures](../artifacts/v13-stage3/evidence/browser-captures.json) / [Card positions and dimensions](../artifacts/v13-stage3/evidence/info-card-layout.json)

## Native three-monitor validation

The final review ran seven isolated native WebView2 visits at 3840 x 2160, 2560 x 1440 and 1920 x 1080. Each launch used one shared panorama session and one primary. The native harness retained physical fullscreen bounds and used non-activating windows and disabled background throttling, as in the accepted V12 sustained comparison. These short runs include CDP capture overhead and desktop activity. The native timing samples cover outbound visits. The separate live browser and route fixtures cover both directions. Exclusive foreground and sustained itinerary playback were outside this sample. [V12 baseline](REACH-V12-INTEGRATION-RESULTS.md#sustained-native-three-display-validation)

| Encounter | FPS range across views | Worst p95 / p99 / max interval | Worst cold entry | Points / GPU attribute bytes per view | Aggregate private MiB active / released | Whole-adapter GPU MiB before / active / released |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [S26](../artifacts/v13-stage3/evidence/native-s26.json) | 29.92-29.95 | 33.4 / 33.5 / 105.7 ms | 105.7 ms | 19,650 / 707,400 | 3,024 / 3,012 | 2,005 / 3,796 / 3,798 |
| [NGC 300 ULX-1](../artifacts/v13-stage3/evidence/native-ngc300ulx1.json) | 29.90-29.98 | 33.4 / 38.9 / 94.5 ms | 94.5 ms | 16,750 / 603,000 | 3,085 / 3,059 | 2,218 / 4,025 / 4,032 |
| [NGC 4631](../artifacts/v13-stage3/evidence/native-ngc4631.json) | 29.95-29.97 | 33.4 / 38.9 / 94.6 ms | 94.6 ms | 23,100 / 831,600 | 3,011 / 2,991 | 2,218 / 3,977 / 3,983 |
| [M49](../artifacts/v13-stage3/evidence/native-m49.json) | 29.93-29.95 | 33.4 / 38.9 / 100.1 ms | 100.1 ms | 22,500 / 810,000 | 3,108 / 3,091 | 5,091 / 6,900 / 6,921 |
| [NGC 4522](../artifacts/v13-stage3/evidence/native-ngc4522.json) | 29.97-29.97 | 33.4 / 33.5 / 94.5 ms | 94.5 ms | 22,320 / 803,520 | 3,076 / 3,076 | 2,267 / 4,080 / 4,086 |
| [Fornax 5](../artifacts/v13-stage3/evidence/native-fornax5.json) | 29.93-29.95 | 33.4 / 33.5 / 127.8 ms | 127.8 ms | 14,501 / 522,036 | 3,093 / 3,082 | 2,296 / 4,124 / 4,132 |
| [SMC X-1](../artifacts/v13-stage3/evidence/native-smcx1.json) | 29.75-29.95 | 33.4 / 50.0 / 127.8 ms | 127.8 ms | 19,190 / 690,840 | 3,260 / 3,162 | 2,327 / 4,162 / 4,169 |

Across the 21 measured views, mean rendered cadence ranged from 29.75 to 29.98 FPS. The largest cold-entry interval was 127.8 ms and the longest measured interval was 127.8 ms. Cold entry includes the interval leading to the first frame with the layer and the next interval. The counters include screenshot collection. Per-view attribute bytes are the three Float32 arrays uploaded by the encounter and exclude driver overhead. All 21 encounter layers detached and disposed their geometry and material, and the scoped byte count returned to zero. Process memory counts the host and its WebView2 descendants. Whole-adapter readings also include other desktop processes and driver pools.

The information card remained on the primary and held its measured bounds at the sampled observation beats. The isolated profiles had empty journey storage, and all WebGL contexts remained live. [Three-display representative captures](../artifacts/v13-stage3/evidence/native-panorama-review.jpg)

## Independent development and references

The internal Stage 3 source reuses the existing camera and scoped point layer. ReachV13Stage3.ts owns the catalogue entries, anchors, holds and poses. ReachV13Stage3Samples.ts builds the five procedural fields. ReachStage1View.ts handles the bounded visual cues and SMC X-1 occultation. CameraController.ts and ReachVoyageDirector.ts carry the authored aim through approach and checkpoint restoration for V13 landmarks. JourneyState.ts and the isolated native host accept the new preview routes. The production registry and installed files retain the accepted V12 data.

The five new fields are original procedural implementations. The 50 existing offline assets matched the internal Stage 2 bundle byte for byte. Historical licenses and attribution remain bundled. Attribution for these encounters is given here. [Changed source inventory](../artifacts/v13-stage3/evidence/source-scope.json) / [Universe source](../artifacts/v13-stage3/Universe/src) / [Isolated host source](../artifacts/v13-stage3/Screensaver) / [Offline asset hashes](../artifacts/v13-stage3/evidence/offline-assets.json) / [Bundled attribution](../artifacts/v13-stage3/host/ATTRIBUTION.md)

- S26's position and roughly 300 pc jet-inflated bubble follow the Chandra target position and the discovery paper. [Chandra target coordinates](https://cxc-newtest.cfa.harvard.edu/target_lists/cycle13/cycle13_approved_peer_targets_by_radec.html) / [Discovery](https://www.nature.com/articles/nature09168)
- NGC 300 ULX-1 uses the position of SN 2010da and published pulsation, spin-up and outflow findings. Funnel geometry and pulse tempo are illustrative. [Position](https://simbad.harvard.edu/simbad/sim-id?Ident=SN+2010da) / [Pulsation](https://authors.library.caltech.edu/records/m4d41-pfx84) / [Spin-up and outflows](https://doi.org/10.1093/mnras/stz2045)
- NGC 4631's alternating colors key schematic radio polarization structure and line-of-sight magnetic reversals. [CHANG-ES study](https://arxiv.org/abs/1910.07590) / [Position](https://simbad.u-strasbg.fr/simbad/sim-id?Ident=NGC+4631)
- M49's arcs follow the presence of multiple observed stellar shells and streams. Display depth and orientation are illustrative. [Shell photometry](https://arxiv.org/abs/1004.1473) / [Position](https://simbad.u-strasbg.fr/simbad/sim-basic?Ident=NGC+4472)
- NGC 4522 uses Hubble's quoted distance and observed extraplanar material to illustrate ram pressure in Virgo. [Hubble reference](https://esahubble.org/news/heic0911/) / [Position](https://simbad.u-strasbg.fr/simbad/sim-id?Ident=VCC+1516)
- SMC X-1 and SN 1885A retain the Stage 2 research and depiction conventions. [Stage 2 research](REACH-V13-STAGE2-RESULTS.md#independent-development-and-research) / [SN 1885A absorption study](https://arxiv.org/abs/1412.3815)

The installed V12 payload matched its 100-entry manifest. Both rollback copies each matched 100 entries. The rollback archive fingerprint, Windows screensaver selection, settings and live journey fingerprints matched before and after validation. The review used separate profiles and state roots. Stage 3 remains isolated for owner and Aster review. [Before](../artifacts/v13-stage3/evidence/owner-integrity-before.json) / [After](../artifacts/v13-stage3/evidence/owner-integrity-after.json)

**Stop for owner and Aster review.**
