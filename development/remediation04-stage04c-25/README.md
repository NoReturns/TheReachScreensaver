# Stage 04C-25 | Final spatial candidates

[Three comparison boards and three motion clips](../../artifacts/v17-remediation04-stage04c-25/visual-review.zip).
The first four tiles are revision 1 from the accepted 04C-24 checkpoint.
The remaining tiles show revision 2, including late inbound and wide samples.
The 24-frame clips start 0.1 s into dwell. Seek intervals are 4 s for
Arrokoth, 0.5 s for AR Scorpii and 0.25 s for NGC 300 ULX-1. Playback
compresses time differently for each target. Judge real speed in Planner.

## Isolated Destination Planner

From C:\Storage\Screensaver in PowerShell run

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04c-25\review-host
```

Choose Preview recipe with the indicated @2 on candidate-04c-25. For
comparison use @1 on accepted. Set OBSERVATION (s) to 360 or 600 including
the demonstration. Use the demo length for zero dwell, 60 for a short
visit and 3600 for the long check. APPROACH FROM is outbound / inbound
below. Each review preview isolates its profile.

- Arrokoth (231), arrokoth@2, 48 s, New Horizons / Eris.
  [Board](visual-review/arrokoth-board.jpg) / [WebP](visual-review/arrokoth-motion.webp)
- AR Scorpii (207), l-v16-ar-scorpii@2, 44 s, PDS 70 / Barnard 68.
  [Board](visual-review/arsco-board.jpg) / [WebP](visual-review/arsco-motion.webp)
- NGC 300 ULX-1 (153), l-v13-ngc300ulx1@2, 36 s, WLM / NGC 300.
  [Board](visual-review/ulx-board.jpg) / [WebP](visual-review/ulx-motion.webp)

[Exact Planner records](numeric/validation.json) / [Review report](../REACH-V17-REMEDIATION-04-STAGE-04C-25.md)
