# Stage 04C-4 review package

The seven boards pair historical and candidate demonstrations, show the candidate observation
entry and departure, and include a near-end inbound sample from a one-hour visit. Captions show
deterministic seek time. The on-screen countdown can retain an earlier label after a seek.
The clips each show 24 frames sampled every ten visit seconds and played at 180 ms per frame.

| Encounter | Review media |
| --- | --- |
| NGC 3079 | [Board](visual-review/ngc3079-board.jpg) |
| Pictor A | [Board](visual-review/pictora-board.jpg) / [Jet and lobes clip](visual-review/pictora-motion.webp) |
| LEDA 074886 | [Board](visual-review/leda074886-board.jpg) |
| RBH-1 | [Board](visual-review/rbh1-board.jpg) / [Streak and gas knot clip](visual-review/rbh1-motion.webp) |
| NGC 4214 | [Board](visual-review/ngc4214-board.jpg) |
| NGC 1569 | [Board](visual-review/ngc1569-board.jpg) |
| Infinity Galaxy | [Board](visual-review/infinity-board.jpg) |

## Destination Planner

Run from `C:\Storage\Screensaver`.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04c-4\recipe-host
```

In **TO**, choose the encounter by name or token from the technical report. Select
`@2 (candidate-04c-4)` in **DEV RECIPE**, choose a neighbor in **APPROACH FROM** and enter
`360` in **OBSERVATION (s)**. **Preview recipe** opens a windowed visit with a fresh isolated
profile and journey under `artifacts\destination-jump\review-sessions`. Select `@1` to
compare the historical composition. Enter `3600` for the extended visit or the exact
demonstration duration for zero dwell.

Check both directions for Pictor A's lobes and hotspot, RBH-1's host-to-tip extent,
NGC 4214's cavity rims, and Infinity Galaxy's two rings and contact region.

[Technical report](../REACH-V17-REMEDIATION-04-STAGE-04C-4.md) /
[Validation](numeric/validation.json) /
[Review ZIP](../../artifacts/v17-remediation04-stage04c-4/visual-review.zip)
