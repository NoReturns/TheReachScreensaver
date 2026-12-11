# Stage 04C-5 review package

The eight boards compare historical and candidate demonstrations and observation views.
Each includes candidate departure entry and a near-end inbound frame from a one-hour
visit. Captions report deterministic seek time. The HUD countdown can lag after a seek.
The three clips show 24 samples at ten-second visit intervals, presented at 180 ms per
frame. Use the Planner to judge real-time motion.

| Encounter | Review media |
| --- | --- |
| N44 | [Board](visual-review/n44-board.jpg) / [Shell rim clip](visual-review/n44-motion.webp) |
| M77 | [Board](visual-review/m77-board.jpg) |
| WLM | [Board](visual-review/wlm-board.jpg) |
| M60-UCD1 | [Board](visual-review/m60ucd1-board.jpg) / [Wide host and companion clip](visual-review/m60ucd1-motion.webp) |
| N49 | [Board](visual-review/n49-board.jpg) |
| Barnard's Galaxy | [Board](visual-review/ngc6822-board.jpg) |
| NGC 5474 | [Board](visual-review/ngc5474-board.jpg) / [Offset disc and M101 clip](visual-review/ngc5474-motion.webp) |
| NGC 4449 | [Board](visual-review/ngc4449-board.jpg) |

## Destination Planner

Run from `C:\Storage\Screensaver`.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04c-5\recipe-host-final
```

Choose the encounter under **TO**, select **@2 (candidate-04c-5)** under **DEV RECIPE**,
choose a neighbor under **APPROACH FROM**, and enter `360` under **OBSERVATION (s)**.
Select **Preview recipe** for the isolated windowed visit. Select **@1** for the historical
comparison. Enter `3600` for an extended visit or the exact demonstration duration for
zero extra dwell. Each preview creates a fresh isolated profile and journey under
`artifacts\destination-jump\review-sessions`.

| Encounter | TO token | Zero extra dwell budget |
| --- | ---: | ---: |
| N44 | 130 | 26 s |
| M77 | 141 | 28 s |
| WLM | 133 | 28 s |
| M60-UCD1 | 143 | 36 s |
| N49 | 129 | 28 s |
| Barnard's Galaxy | 131 | 28 s |
| NGC 5474 | 138 | 30 s |
| NGC 4449 | 136 | 32 s |

[Technical report](../REACH-V17-REMEDIATION-04-STAGE-04C-5.md) /
[Review ZIP](../../artifacts/v17-remediation04-stage04c-5/visual-review.zip)
