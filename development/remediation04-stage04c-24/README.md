# Stage 04C-24 | Lensing and changes of scale

[Four boards and four original WebPs](../../artifacts/v17-remediation04-stage04c-24/visual-review.zip).
The first four tiles show 04C-23 revision 1. Compare the labeled times
with revision 2 and the wide strip below. Clips compress 24 outbound
samples at ten-second intervals, starting 0.1 s into observation dwell.

## Destination Planner

From C:\Storage\Screensaver in PowerShell, open the isolated Planner.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04c-24\review-host
```

Select TO and DEV RECIPE on `candidate-04c-24`. Use APPROACH FROM
in the order below for outbound or inbound. Set OBSERVATION (s) to
360 or 600 including the demonstration. Select Preview recipe. Compare
with @1 on accepted, use the demo duration alone for zero dwell, 60 for
short dwell or 3600 for a long hold. Each preview isolates its profile.

- Dragon Arc (223), `l-v16-dragon-arc@2`, 42 s. AT2022tsd (Tasmanian Devil) / RBH-1. [Board](visual-review/dragon-board.jpg) / [WebP](visual-review/dragon-motion.webp)
- Einstein Zigzag (224), `l-v16-zigzag@2`, 30 s. 3C 273 / SDSS J1531+3414. [Board](visual-review/zigzag-board.jpg) / [WebP](visual-review/zigzag-motion.webp)
- 3C 236 (229), `l-v16-3c236@2`, 58 s. Hanny's Voorwerp / Quipu. [Board](visual-review/3c236-board.jpg) / [WebP](visual-review/3c236-motion.webp)
- 3C 279 (225), `l-v16-3c279@2`, 42 s. Supernova Refsdal / Sunburst Arc. [Board](visual-review/3c279-board.jpg) / [WebP](visual-review/3c279-motion.webp)

## Windowed browser alternatives

Run individually. Change direction to inbound or use --revision 1 for
the historical recipe. Use --at demo-view to inspect the close approach.

```powershell
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview dragon --batch 04c-24 --direction outbound --revision 2 --observation 600 --at dwell-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview zigzag --batch 04c-24 --direction outbound --revision 2 --observation 600 --at dwell-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview 3c236 --batch 04c-24 --direction outbound --revision 2 --observation 600 --at dwell-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview 3c279 --batch 04c-24 --direction outbound --revision 2 --observation 600 --at dwell-view
```

[Report](../REACH-V17-REMEDIATION-04-STAGE-04C-24.md) /
[Validation](numeric/validation.json) / [Measurements](numeric/browser-review.json) /
[Provenance](numeric/provenance.json) / [Protection](numeric/protected-state.json) /
[Inventory](numeric/inventory.json) / [Roster](numeric/roster.json)
