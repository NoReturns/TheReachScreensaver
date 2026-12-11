# Stage 04C-2 review package

Each board compares the historical and candidate views. The outbound demonstration, dwell and
departure tiles use a 360-second total visit. The separate inbound endpoint uses 3,600 seconds.
Captions give the time from demonstration start. A held screenshot may retain the prior countdown
text. The clips advance by 10-second deterministic seeks at 180 ms per step to show the small arc.

| Encounter | Review focus | Media |
| --- | --- | --- |
| Penguin and Egg | Spiral outline, compact elliptical and the gap | [Board](visual-review/penguin-egg-board.jpg) / [Clip](visual-review/penguin-egg-motion.webp) |
| SNR 0509-67.5 | Outer shock and inner calcium layers | [Board](visual-review/snr0509-board.jpg) |
| R Aquarii | Unresolved central source and both outflows | [Board](visual-review/r-aquarii-board.jpg) |
| Magellanic Stream | Branching H I segment against backdrop | [Board](visual-review/magellanic-stream-board.jpg) |
| Spaghetti Nebula | Thin filament loops and gaps | [Board](visual-review/spaghetti-board.jpg) / [Clip](visual-review/spaghetti-motion.webp) |
| Fleming 1 | Opposing knot chains and their center | [Board](visual-review/fleming1-board.jpg) |
| SN 1006 | Opposed X-ray limbs and faint remainder of the shell | [Board](visual-review/sn1006-board.jpg) |
| NGC 4622 | Oppositely winding arms and inner ring | [Board](visual-review/ngc4622-board.jpg) |
| Virgo H-alpha Bridge | Both host galaxies and projected filaments | [Board](visual-review/virgo-bridge-board.jpg) |
| CK Vulpeculae | Optical hourglass, molecular outflow and dark waist | [Board](visual-review/ck-vul-board.jpg) |

## Destination Planner

Run from `C:\Storage\Screensaver`.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04c-2\recipe-host
```

Choose the encounter in **TO**, its `@2 (candidate-04c-2)` in **DEV RECIPE**, either **APPROACH FROM**
neighbor and `360` in **OBSERVATION (s)**. **Preview recipe** opens a windowed visit on a separate
development journey. Select `@1` to compare the historical view. For zero dwell use the exact
demonstration duration from the report. Each preview gets a distinct journey under
`artifacts\destination-jump\review-sessions`.

[Technical report](../REACH-V17-REMEDIATION-04-STAGE-04C-2.md) /
[Validation](numeric/validation.json) /
[Catalogue probe](numeric/catalogue-probe.json)
