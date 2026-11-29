# Reach V14 Stage 4 results

November 29, 2026. Isolated development build for owner and Aster review.

Stage 4 adds the six remaining audit destinations. The cumulative review route contains **185 destinations and 368 directed round-trip legs**. It preserves the 164 V13 destinations and all numeric jump mappings, plus the 15 accepted V14 encounters. Sunburst Arc remains the provisional turnaround and M87* remains on the route. [Accepted audit](REACH-V14-DESTINATION-AUDIT.md) / [Stage 3R results](REACH-V14-STAGE3R-RESULTS.md)

Use the isolated launcher with `NGC6240`, `AT2022tsd`, `GW170817`, `UGC3697`, `NGC5291` or `DF2`. It uses an eight-second review cruise and the full observation hold. Escape closes playback. [Stage 4 launcher](../artifacts/v14-stage4/Jump-V14Stage4.ps1)

## Encounter treatments

| Encounter | Presentation | Hold | Review insertion after |
| --- | --- | ---: | --- |
| NGC 6240 | A warm, dust-obscured merger opens into a false-color X-ray view. Two fixed nuclei brighten at different rates, then diffuse violet shocked gas becomes visible on the pullback. | 48 s | NGC 4650A |
| AT2022tsd (Tasmanian Devil) | A blue point fades, then three gentle, localized pulses return at that exact position. The strongest represents the Magellan flare near day 100. The card identifies the compressed epochs. | 54 s | 3C 273 |
| AT2017gfo / GW170817 | A point offset from NGC 4993 starts blue. The blue channel declines faster as warmer light takes over, then the red point fades. The card tracks the observed progression over days. | 49 s | Fornax A |
| Integral Sign Galaxy (UGC 3697) | A narrow stellar disc has opposite bends at its ends. A shallow camera arc and a separate cyan H I layer show the wider, asymmetric gas warp. | 45 s | Needle Galaxy |
| NGC 5291 | The host and Seashell anchor the field. The camera visits the brighter northern tidal dwarf and then the southern group, separated by gaps in the gas and star-forming debris. | 48 s | NGC 4532 / DDO 137 |
| NGC 1052-DF2 | The faint, broad stellar field remains visible under the brighter, resolved globular clusters. Background objects remain visible through the body. Cluster positions and apparent brightness are illustrative. | 45 s | Antennae Galaxies |

The AT2022tsd playback uses representative observer-frame episodes around days 27, 100 and 104. Relative gains use the reported peak-luminosity ordering with display compression. Each pulse ramps up over at least 1.35 seconds and affects a compact source. The cadence is illustrative. The kilonova compresses and interpolates the observed color trend, with display gains chosen for perceptibility. [Flare measurements and bandpasses](https://arxiv.org/html/2311.10195) / [Kilonova photometry compilation](https://arxiv.org/abs/1710.11576) / [Measured optical decay by band](https://escholarship.org/content/qt8k19n0p9/qt8k19n0p9.pdf)

The Stage 4 insertions are review placements. The distance anchors are 120 Mpc for NGC 6240, 950 Mpc for AT2022tsd, 40 Mpc for GW170817, 46 Mpc for UGC 3697, 61 Mpc for NGC 5291 and 22.1 Mpc for DF2. The UGC 3697 anchor follows the audit's redshift scale. Matthews and Uson adopted 18 Mpc for their optical and H I morphology analysis. [Route data](../artifacts/v14-stage4/Universe/src/reach/ReachV14Stage4.ts) / [UGC 3697 observations](https://arxiv.org/abs/astro-ph/0412391)

## Route and reconstruction

- The compact review route completed **14 directed legs**. **132** cruise, observation and departure checkpoints restored and continued with matching pose, phase and odometer in both directions. The three existing turnaround previews passed nine additional restores. [Reconstruction log](../artifacts/v14-stage4/evidence/reconstruction.log) / [Checkpoint fixtures](../artifacts/v14-stage4/evidence/checkpoints.json)
- The cumulative fixture completed all **368 directed legs**. Removing the Stage 4 insertions reproduces the accepted Stage 3 review order. Existing numeric jumps match the accepted V13 registry. The Stage 3R J0313-1806 camera data remains byte-identical, and its background attenuation retains the same gain. [Source scope](../artifacts/v14-stage4/evidence/source-scope.json)
- The arrival fixture checked both directions at the eight-second review clock and ordinary voyage timing. All **24** cruise-to-observation handoffs kept the same live point layer, opacity and field of view. The largest consecutive-frame target shift was **0.054 px** at 2560 x 1440, and the largest scale change was **0.051%**. [Arrival continuity](../artifacts/v14-stage4/evidence/arrival-continuity.json)

## Visual review

[Single-display sequences](../artifacts/v14-stage4/evidence/single-display-review.jpg) / [Native panoramic board](../artifacts/v14-stage4/evidence/native-panorama-review.jpg)

The single-display set contains **84 captures** at 2560 x 1440 from approach, observation and departure in both directions. All sampled cards stayed within bounds and held their position and dimensions across the observation beats. The native board places the three WebView2 surfaces at their physical display offsets in an 8320 x 2160 desktop. The individual strips show the full primary surface at each beat, scaled for comparison. The original primary captures are 2560 x 1440. [Single-display metadata](../artifacts/v14-stage4/evidence/browser-captures.json) / [Card layout checks](../artifacts/v14-stage4/evidence/info-card-layout.json)

[NGC 6240](../artifacts/v14-stage4/evidence/ngc6240-review.jpg) / [Tasmanian Devil](../artifacts/v14-stage4/evidence/at2022tsd-review.jpg) / [GW170817](../artifacts/v14-stage4/evidence/gw170817-review.jpg) / [Integral Sign](../artifacts/v14-stage4/evidence/ugc3697-review.jpg) / [NGC 5291](../artifacts/v14-stage4/evidence/ngc5291-review.jpg) / [DF2](../artifacts/v14-stage4/evidence/df2-review.jpg)

[Dual nuclei](../artifacts/v14-stage4/evidence/native-ngc6240-nuclei-primary.jpg) / [Day 100 flare](../artifacts/v14-stage4/evidence/native-at2022tsd-flare-primary.jpg) / [Blue kilonova](../artifacts/v14-stage4/evidence/native-gw170817-blue-primary.jpg) / [Red kilonova](../artifacts/v14-stage4/evidence/native-gw170817-red-primary.jpg) / [H I warp](../artifacts/v14-stage4/evidence/native-ugc3697-hydrogen-primary.jpg) / [Tidal dwarf field](../artifacts/v14-stage4/evidence/native-ngc5291-south-primary.jpg) / [Diffuse galaxy and clusters](../artifacts/v14-stage4/evidence/native-df2-clusters-primary.jpg)

The transient changes are easiest to see at full resolution. The host field stays visible while the Tasmanian Devil dims and returns three times. The kilonova color change is confined to the optical counterpart. Both NGC 6240 nuclei stay inside the primary display during the close view, with some diffuse plume material reaching the edge. In the southern NGC 5291 view, a smaller northern condensation reaches the upper screen edge while both main groupings remain identifiable. DF2's stellar body and clusters are distinct in the captures. Room-light readability was assessed from the rendered contrast and awaits owner review on the physical display.

## Native three-monitor cadence

The isolated host recorded **90 native frames** across 3840 x 2160, 2560 x 1440 and 1920 x 1080 displays on an RTX 4080 SUPER using WebView2/D3D11. The windows were non-activating and used the established review flags for background throttling. The six full observation visits averaged near the 30 FPS target. Samples include capture overhead and the interval between creation and release of each encounter layer. A continuous 185-destination playback soak is outside this review evidence.

| Encounter | Mean FPS across displays | Worst p95 / p99 interval | Largest cold-entry interval | Points per display |
| --- | ---: | ---: | ---: | ---: |
| [NGC 6240](../artifacts/v14-stage4/evidence/native-ngc6240.json) | 29.90-29.92 | 33.4 / 33.5 ms | 188.9 ms | 16,496 |
| [AT2022tsd](../artifacts/v14-stage4/evidence/native-at2022tsd.json) | 29.87-29.95 | 33.4 / 33.5 ms | 166.7 ms | 4,307 |
| [GW170817](../artifacts/v14-stage4/evidence/native-gw170817.json) | 29.90-29.92 | 33.4 / 33.5 ms | 166.8 ms | 8,356 |
| [Integral Sign](../artifacts/v14-stage4/evidence/native-ugc3697.json) | 29.89-29.91 | 33.4 / 33.5 ms | 172.3 ms | 14,450 |
| [NGC 5291](../artifacts/v14-stage4/evidence/native-ngc5291.json) | 29.94 | 33.4 / 33.5 ms | 161.1 ms | 8,900 |
| [DF2](../artifacts/v14-stage4/evidence/native-df2.json) | 29.91-29.94 | 33.4 / 33.5 ms | 161.1 ms | 14,460 |

The displays were within one shared frame at the observation samples. Information cards appeared on the primary display. All scoped layers detached and released their geometry and materials after departure. WebGL contexts stayed live, review journey stores stayed empty, and the sampled approach, observation and departure frames recorded zero external resource URLs. [Native summary](../artifacts/v14-stage4/evidence/native-summary.json)

## Source and attribution

[ReachV14Stage4.ts](../artifacts/v14-stage4/Universe/src/reach/ReachV14Stage4.ts) defines anchors, cards, observation paths and transient cues. [ReachV14Stage4Samples.ts](../artifacts/v14-stage4/Universe/src/reach/ReachV14Stage4Samples.ts) supplies seeded original artwork. [ReachStage1View.ts](../artifacts/v14-stage4/Universe/src/reach/ReachStage1View.ts) uses the existing point renderer for the spectral fades. [ReachVoyageDirector.ts](../artifacts/v14-stage4/Universe/src/reach/ReachVoyageDirector.ts), [JourneyState.ts](../artifacts/v14-stage4/Universe/src/reach/JourneyState.ts), [main.ts](../artifacts/v14-stage4/Universe/src/main.ts) and [UI.ts](../artifacts/v14-stage4/Universe/src/ui/UI.ts) connect the scoped route, checkpoint parser, fixed card and transient epoch display.

No new image files are required. Scientific sources informed the treatments, and credits are kept in the documentation. [Stage 4 attribution](../artifacts/v14-stage4/host/ATTRIBUTION.md)

The isolated native Release host and the offline web bundle built successfully. TypeScript and the launcher syntax checks passed. The web chunk advisory and the inherited WindowsBase and WinForms DPI warnings remain. The review host used a Stage 4 profile and fullscreen mutex. [TypeScript](../artifacts/v14-stage4/evidence/typecheck.log) / [Web build](../artifacts/v14-stage4/evidence/web-build.log) / [Native build](../artifacts/v14-stage4/evidence/native-build.log)

## Owner data preservation

Before-and-after fingerprints matched for the installed V13 payload, the sampled journey and settings files, reset markers, Windows screensaver selection and the rollback checkpoint archive. Both rollback copies matched the saved 101-file recovery manifest. The Stage 4 source and runnable review host are under `artifacts/v14-stage4`. [Owner data integrity](../artifacts/v14-stage4/evidence/owner-integrity.log)

**STOP FOR OWNER/ASTER REVIEW.**
