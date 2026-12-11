# Stage 04C-1 review package

Boards show both revisions at representative demonstration views. Outbound observation and departure
tiles use a 360-second total visit. Each board also has a separate inbound endpoint just before
departure at 3,600 seconds. Captions use the voyage seek time. The HUD can retain prior countdown text
on a held seek. Mira and Taffy clips show the slow observation camera using 10-second seek steps played
back at 180 ms per step.

| Encounter | What to inspect | Media |
| --- | --- | --- |
| Guitar Nebula | Unequal bow bubbles and the oblique X-ray filament | [Board](visual-review/guitar-board.jpg) |
| Red Rectangle | Reconstructed walls and rungs with a dark waist | [Board](visual-review/red-rectangle-board.jpg) |
| Mira | The amber wake head, blue bow, and long tail clear of the card | [Board](visual-review/mira-board.jpg) / [Clip](visual-review/mira-motion.webp) |
| Taffy Galaxies | Both discs and the false-color CO bridge | [Board](visual-review/taffy-board.jpg) / [Clip](visual-review/taffy-motion.webp) |
| 3C 321 | The companion and the jet bend | [Board](visual-review/3c321-board.jpg) |

## Destination Planner

Run from `C:\Storage\Screensaver`.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04c-1\recipe-host-final
```

Select the target in **TO**, its `@2 (candidate-04c-1)` in **DEV RECIPE**, either neighbor in
**APPROACH FROM**, and `360` in **OBSERVATION (s)**. Click **Preview recipe** for the isolated windowed
visit. Select `@1` for the historical comparison. The total includes the demonstration. Use 42, 44,
46, 44 or 45 s respectively for zero dwell. Each preview gets a separate journey under
`artifacts\destination-jump\review-sessions`.

[Technical report](../REACH-V17-REMEDIATION-04-STAGE-04C-1.md) /
[Duplicate-source evidence](numeric/duplicate-source.json) /
[Validation](numeric/validation.json)
