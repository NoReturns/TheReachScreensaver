# Reach V14 Stage 4R | Transient presentation review

The revised isolated build brings AT2022tsd and AT2017gfo forward as the subjects of their encounters. Both open wide enough to establish the offset from the host. An oblique approach brings the point source forward as the host moves toward the edge of the view. [Stage 4 results](REACH-V14-STAGE4-RESULTS.md) / [Stage 4R launcher](../artifacts/v14-stage4r/Jump-V14Stage4R.ps1)

## Presentation changes

- **AT2022tsd.** The opening blue source is visible above and beside its host. The camera closes in before the first recurring flare and drifts gently through the quiet interval and the day 100 peak. The later, weaker pulse remains visible before the pullback. The quiet exposure leaves a small residual point while the host remains visible at the edge. The three pulse ramps, spacing and 54-second hold follow Stage 4.
- **AT2017gfo / GW170817.** The opening frame establishes NGC 4993 and the off-center counterpart. A raised oblique approach closes while the light is blue and holds through the red phase. The blue spill recedes, the red light takes over, and its halo contracts and fades before the wide departure. The color curve and 49-second hold follow Stage 4.

The close shots use roughly 1.6 to 1.9 local framing radii along the viewing axis. The original principal shots used about 3.6 to 4.2. Only the two transient treatments dim their host during the close view. Their soft halo is an optical illustration centered on the same unresolved point as the core. It follows the band gain and shrinks as the light fades. The artwork adds no resolved ejecta or engine geometry. [Camera paths](../artifacts/v14-stage4r/Universe/src/reach/ReachV14Stage4.ts) / [Source geometry](../artifacts/v14-stage4r/Universe/src/reach/ReachV14Stage4Samples.ts) / [Optical exposure](../artifacts/v14-stage4r/Universe/src/reach/ReachStage1View.ts)

A browser trial also tested a head-on close-up at 1.2 framing radii. Going close immediately enlarged the points but cut the hosts into the lower-right corner during the establishing beat. The gradual oblique approach preserved the source-to-host relationship before directing attention to the events. During the native close-up, part of AT2022tsd's host extends past the primary display. The host returns to the wide frame as the light recedes. [Head-on and oblique trial](../artifacts/v14-stage4r/evidence/camera-trial.jpg)

## Native before and after

The comparison boards use the saved Stage 4 native primary as the baseline and new Stage 4R playback on the same three-display layout. The establishing frames are chosen for matching narrative beats. The day 100 flare and red-phase captures use the same nominal playback fractions as Stage 4. [AT2022tsd before and after](../artifacts/v14-stage4r/evidence/at2022tsd-before-after.jpg) / [GW170817 before and after](../artifacts/v14-stage4r/evidence/gw170817-before-after.jpg)

The revised primary captures below are uncropped 2560 x 1440 PNGs. Full native side-display frames accompany each beat in the evidence folder.

| Encounter | Establishing view | Principal event | Departure |
| --- | --- | --- | --- |
| AT2022tsd | [Source and host](../artifacts/v14-stage4r/evidence/native-at2022tsd-establishing-primary.png) | [Day 100 flare](../artifacts/v14-stage4r/evidence/native-at2022tsd-principal-flare-primary.png) | [Wide departure](../artifacts/v14-stage4r/evidence/native-at2022tsd-departure-primary.png) |
| AT2017gfo / GW170817 | [Counterpart and NGC 4993](../artifacts/v14-stage4r/evidence/native-gw170817-establishing-primary.png) | [Blue phase](../artifacts/v14-stage4r/evidence/native-gw170817-blue-primary.png) / [Red phase](../artifacts/v14-stage4r/evidence/native-gw170817-principal-red-primary.png) | [Wide departure](../artifacts/v14-stage4r/evidence/native-gw170817-departure-primary.png) |

[AT2022tsd quiet interval](../artifacts/v14-stage4r/evidence/native-at2022tsd-quiet-primary.png) / [AT2022tsd late pulse](../artifacts/v14-stage4r/evidence/native-at2022tsd-late-flare-primary.png) / [GW170817 late fade](../artifacts/v14-stage4r/evidence/native-gw170817-fading-primary.png)

## Verification and preservation

- The compact Stage 4 route passed **132 encounter checkpoint restores** with matching pose, phase and odometer after continuation. The cumulative fixture completed **185 destinations and 368 directed legs**. Three turnaround comparisons passed nine additional restores. The fixture checked all **164** V13 identities and numeric jump mappings. [Reconstruction](../artifacts/v14-stage4r/evidence/reconstruction.log)
- All **24** arrival handoffs passed at review and production voyage timing in both directions. The same point layer, opacity and field of view were retained across the cruise-to-observation boundary. [Arrival samples](../artifacts/v14-stage4r/evidence/arrival-continuity.json)
- The Stage 4 native host executable and public assets match byte for byte. Only the two transient camera and point treatments changed in the web source. The other **19** accepted encounters are preserved, including J0313-1806. Sunburst Arc remains the provisional turnaround. [Source scope](../artifacts/v14-stage4r/evidence/source-scope.json)
- The revised set contains **45 full-resolution native captures** and **28 single-display captures** covering both directions. The three native displays were within one shared frame at every sampled observation beat. All six encounter layers detached and released geometry and materials after departure. The captures recorded zero external resource URLs and the isolated run wrote no journey key. [AT2022tsd native run](../artifacts/v14-stage4r/evidence/native-at2022tsd.json) / [GW170817 native run](../artifacts/v14-stage4r/evidence/native-gw170817.json) / [Single-display capture log](../artifacts/v14-stage4r/evidence/browser-capture.log)
- Native capture averages were **29.92 to 29.93 FPS** on the primary and **29.29 to 29.53 FPS** on followers during lossless capture. The worst follower p99 interval was **33.6 ms**, with one maximum of about **317 ms**. This was a capture pass with PNG collection on all three displays. [Native capture log](../artifacts/v14-stage4r/evidence/native-capture.log)
- TypeScript and the offline web build passed. Before-and-after records matched for installed V13, sampled journey and settings files, reset markers, Windows screensaver selection and the rollback archive. Both rollback copies matched the saved 101-file manifest. [TypeScript](../artifacts/v14-stage4r/evidence/typecheck.log) / [Offline build](../artifacts/v14-stage4r/evidence/web-build.log) / [Owner data integrity](../artifacts/v14-stage4r/evidence/owner-integrity.log)

**STOP FOR OWNER/ASTER REVIEW.**
