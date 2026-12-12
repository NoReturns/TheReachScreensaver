# Stage 04C-21 | Shared shots

[Five boards and five original WebPs](../../artifacts/v17-remediation04-stage04c-21/visual-review.zip).
The first four tiles show 04C-20 revision 1. Compare the labeled times
with revision 2 and the wide strip below. Clips compress 24 outbound
samples at ten-second intervals, starting 0.1 s into observation dwell.

## Destination Planner

From C:\Storage\Screensaver in PowerShell, open the isolated Planner.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04c-21\recipe-host
```

Select TO and DEV RECIPE on `candidate-04c-21`. Use APPROACH FROM
in the order below for outbound or inbound. Set OBSERVATION (s) to
360 or 600 including the demonstration. Select Preview recipe. Compare
with @1 on accepted, use the demo duration alone for zero dwell, 60 for
short dwell or 3600 for a long hold. Each preview isolates its profile.

- Quipu (166), `l-v14-quipu@2`, 47 s. 3C 236 / 3C 273. [Board](visual-review/quipu-board.jpg) / [WebP](visual-review/quipu-motion.webp)
- Bullet Cluster (167), `l-v14-bullet@2`, 45 s. Sunburst Arc / AT2022tsd (Tasmanian Devil). [Board](visual-review/bullet-board.jpg) / [WebP](visual-review/bullet-motion.webp)
- NGC 1052-DF2 (179), `l-v14-df2@2`, 45 s. LEDA 074886 / Fornax A (NGC 1316). [Board](visual-review/df2-board.jpg) / [WebP](visual-review/df2-motion.webp)
- J0313-1806 (178), `l-v14-j0313@2`, 49 s. RBH-1 / Slug Nebula. [Board](visual-review/j0313-board.jpg) / [WebP](visual-review/j0313-motion.webp)
- Cloud-9 (187), `l-v15-cloud9@2`, 35 s. NGC 4449 / Black Eye Galaxy (M64). [Board](visual-review/cloud9-board.jpg) / [WebP](visual-review/cloud9-motion.webp)

## Windowed browser alternatives

Run individually. Change direction to inbound or use --revision 1 for
the historical recipe. Use --at demo-view to inspect the close approach.

```powershell
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview quipu --batch 04c-21 --direction outbound --revision 2 --observation 600 --at dwell-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview bullet --batch 04c-21 --direction outbound --revision 2 --observation 600 --at dwell-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview df2 --batch 04c-21 --direction outbound --revision 2 --observation 600 --at dwell-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview j0313 --batch 04c-21 --direction outbound --revision 2 --observation 600 --at dwell-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview cloud9 --batch 04c-21 --direction outbound --revision 2 --observation 600 --at dwell-view
```

[Report](../REACH-V17-REMEDIATION-04-STAGE-04C-21.md) /
[Validation](numeric/validation.json) / [Measurements](numeric/browser-review.json) /
[Provenance](numeric/provenance.json) / [Protection](numeric/protected-state.json) /
[Inventory](numeric/inventory.json) / [Roster](numeric/roster.json)
