# Stage 04C-22 | One-sided V17 shots

[Three boards and three original WebPs](../../artifacts/v17-remediation04-stage04c-22/visual-review.zip).
The first four tiles show 04C-21 revision 1. Compare the labeled times
with revision 2 and the wide strip below. Clips compress 24 outbound
samples at ten-second intervals, starting 0.1 s into observation dwell.

## Destination Planner

From C:\Storage\Screensaver in PowerShell, open the isolated Planner.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04c-22\recipe-host
```

Select TO and DEV RECIPE on `candidate-04c-22`. Use APPROACH FROM
in the order below for outbound or inbound. Set OBSERVATION (s) to
360 or 600 including the demonstration. Select Preview recipe. Compare
with @1 on accepted, use the demo duration alone for zero dwell, 60 for
short dwell or 3600 for a long hold. Each preview isolates its profile.

- PDS 70 (236), `l-v17-pds70@2`, 50 s. Vela Pulsar / AR Scorpii. [Board](visual-review/pds70-board.jpg) / [WebP](visual-review/pds70-motion.webp)
- Slug Nebula (248), `l-v17-slug@2`, 54 s. J0313-1806 / ORC-1 (ORC J2103-6200). [Board](visual-review/slug-board.jpg) / [WebP](visual-review/slug-motion.webp)
- SDSS J1531+3414 (249), `l-v17-j1531@2`, 52 s. Einstein Zigzag / Cosmic Horseshoe. [Board](visual-review/j1531-board.jpg) / [WebP](visual-review/j1531-motion.webp)

## Windowed browser alternatives

Run individually. Change direction to inbound or use --revision 1 for
the historical recipe. Use --at demo-view to inspect the close approach.

```powershell
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview pds70 --batch 04c-22 --direction outbound --revision 2 --observation 600 --at dwell-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview slug --batch 04c-22 --direction outbound --revision 2 --observation 600 --at dwell-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview j1531 --batch 04c-22 --direction outbound --revision 2 --observation 600 --at dwell-view
```

[Report](../REACH-V17-REMEDIATION-04-STAGE-04C-22.md) /
[Validation](numeric/validation.json) / [Measurements](numeric/browser-review.json) /
[Provenance](numeric/provenance.json) / [Protection](numeric/protected-state.json) /
[Inventory](numeric/inventory.json) / [Roster](numeric/roster.json)
