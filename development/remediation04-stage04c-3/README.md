# Stage 04C-3 review package

The nine boards show the historical demonstration and hold, the candidate demonstration and
observation, the outbound departure join and a near-end inbound view at a one-hour visit budget.
Captions use deterministic seek time. A held screenshot can retain an earlier countdown label.
The two clips show 24 frames each, sampled every ten visit seconds and played at 180 ms per frame.

| Encounter | Review media |
| --- | --- |
| NGC 3314 | [Board](visual-review/ngc3314-board.jpg) / [Overlap clip](visual-review/ngc3314-motion.webp) |
| Umbrella Galaxy (NGC 4651) | [Board](visual-review/ngc4651-board.jpg) |
| NGC 55 | [Board](visual-review/ngc55-board.jpg) |
| AM 0644-741 | [Board](visual-review/am0644-board.jpg) |
| Arp 194 | [Board](visual-review/arp194-board.jpg) |
| JO206 | [Board](visual-review/jo206-board.jpg) |
| IC 3418 | [Board](visual-review/ic3418-board.jpg) |
| NGC 4485 / 4490 (Cocoon) | [Board](visual-review/ngc4490-board.jpg) |
| NGC 4676 (Mice) | [Board](visual-review/ngc4676-board.jpg) / [Camera clip](visual-review/ngc4676-motion.webp) |

## Destination Planner

Run from `C:\Storage\Screensaver`.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04c-3\recipe-host
```

Choose the encounter in **TO**, select `@2 (candidate-04c-3)` in **DEV RECIPE**, choose either
neighbor in **APPROACH FROM**, and enter `360` in **OBSERVATION (s)**. **Preview recipe** opens a
windowed visit under a new development journey in `artifacts\destination-jump\review-sessions`.
For historical comparison select `@1`. Use `3600` for the extended view or the demonstration
duration in the report for zero dwell. For NGC 3314, view both approach directions to compare
the foreground silhouette at the start and end of observation.

[Technical report](../REACH-V17-REMEDIATION-04-STAGE-04C-3.md) /
[Validation](numeric/validation.json) /
[Projection probe](numeric/projection-probe.json) /
[Review ZIP](../../artifacts/v17-remediation04-stage04c-3/visual-review.zip)
