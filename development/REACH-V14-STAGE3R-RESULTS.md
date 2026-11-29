# Reach V14 Stage 3R | J0313-1806 presentation review

The discrepancy reproduced with fresh checkpoints and the corrected J0313-1806 anchor. At identical camera poses, the native primary display's panorama crop magnified and shifted the subject relative to the full single-display view. In the original framing, the nucleus stayed visible while part of the shell extended past the right edge. Bright inherited galaxy sprites also competed with the nucleus in the opening and overlapped the shell after the reveal. [Baseline native evidence](../artifacts/v14-stage3r/evidence/baseline/native-j0313.json) / [Matched baseline browser evidence](../artifacts/v14-stage3r/evidence/baseline/matched-browser.json) / [Original framing at full reveal](../artifacts/v14-stage3r/evidence/baseline/native-j0313-full-reveal-primary.png)

The revision changes J0313-1806's camera aim and slightly widens the closest part of the pass. During this encounter, the far-galaxy layer fades to 28% of its usual contribution at full encounter opacity and eases back with departure. The background still supplies depth, and the pointlike nucleus and original H-beta shell now draw the eye. The corrected anchor, shell geometry, reveal timing and 49-second hold are retained. [Camera](../artifacts/v14-stage3r/Universe/src/reach/ReachV14Stage3.ts) / [Background fade](../artifacts/v14-stage3r/Universe/src/main.ts) / [Source scope](../artifacts/v14-stage3r/evidence/source-scope.json)

## Full-resolution captures

Each image is an uncropped 2560 x 1440 PNG. The single-display captures restore the exact checkpoints recorded by the live native primary at each beat, including the same position, orientation and observation time. Both runs read right ascension **48.432667 deg**, declination **-18.110111 deg**, route distance **3,924 Mpc** and the **1,170 pc** framing radius from the live landmark. The corrected capture set supersedes the earlier J0313-1806 review images. [Native checkpoints](../artifacts/v14-stage3r/evidence/review/native-j0313.json) / [Single-display reconstruction](../artifacts/v14-stage3r/evidence/review/matched-browser.json)

| Beat | Native panorama primary | Matched single display |
| --- | --- | --- |
| Establishing view | [Full PNG](../artifacts/v14-stage3r/evidence/review/native-j0313-establishing-primary.png) | [Full PNG](../artifacts/v14-stage3r/evidence/review/single-establishing.png) |
| Full H-beta reveal | [Full PNG](../artifacts/v14-stage3r/evidence/review/native-j0313-full-reveal-primary.png) | [Full PNG](../artifacts/v14-stage3r/evidence/review/single-full-reveal.png) |
| Final pullback | [Full PNG](../artifacts/v14-stage3r/evidence/review/native-j0313-final-pullback-primary.png) | [Full PNG](../artifacts/v14-stage3r/evidence/review/single-final-pullback.png) |

## Verification and scope

The original panorama clipped at least one shell point center in 197 of 247 observation samples. The worst sample placed 119 of 9,600 centers beyond the right edge. In the revised panorama, the nucleus and all shell point centers stayed within the primary display in **248 samples spanning the observation**, with a minimum edge margin of **73 px**. The three matched single-display beats also fit within the frame. The framing measurements apply to the tested layout and use point centers. [Revised native framing samples](../artifacts/v14-stage3r/evidence/review/native-j0313.json)

The Stage 3 route and checkpoint fixtures passed with all 164 V13 identities and numeric jumps, 120 encounter restores and nine turnaround restores. All 24 arrival continuity checks passed. The native J0313-1806 preview reached the inbound cruise to Earth. Sunburst Arc remains provisional. The other accepted encounters and shipped artwork match the Stage 3 source and asset inventory. [Route validation](../artifacts/v14-stage3r/evidence/reconstruction.log) / [Arrival checks](../artifacts/v14-stage3r/evidence/arrival-continuity.log) / [Review launcher](../artifacts/v14-stage3r/Jump-V14Stage3.ps1)

TypeScript and the offline review bundle passed. Before-and-after fingerprints matched for installed V13, the sampled journey and settings files, Windows screensaver selection and the rollback archive. Both rollback copies matched the saved 101-file recovery manifest. [Typecheck](../artifacts/v14-stage3r/evidence/typecheck.log) / [Offline build](../artifacts/v14-stage3r/evidence/review-build.log) / [Owner data integrity](../artifacts/v14-stage3r/evidence/owner-integrity.log)

**STOP FOR OWNER/ASTER REVIEW.**
