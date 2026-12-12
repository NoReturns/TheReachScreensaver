# Stage 04C-23 | Field transitions and host identity

[Four boards and four original WebPs](../../artifacts/v17-remediation04-stage04c-23/visual-review.zip).
The first four tiles show 04C-22 revision 1. Compare the labeled times
with revision 2 and the wide strip below. Clips compress 24 outbound
samples at ten-second intervals, starting 0.1 s into observation dwell.

## Destination Planner

From C:\Storage\Screensaver in PowerShell, open the isolated Planner.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04c-23\recipe-host
```

Select TO and DEV RECIPE on `candidate-04c-23`. Use APPROACH FROM
in the order below for outbound or inbound. Set OBSERVATION (s) to
360 or 600 including the demonstration. Select Preview recipe. Compare
with @1 on accepted, use the demo duration alone for zero dwell, 60 for
short dwell or 3600 for a long hold. Each preview isolates its profile.

- M31N 2008-12a (132), `l-v12-m31nova@2`, 28 s. NGC 206 / Hubble's V1 Cepheid. [Board](visual-review/nova-board.jpg) / [WebP](visual-review/nova-motion.webp)
- SN 1885A (152), `l-v13-sn1885a@2`, 34 s. Hubble's V1 Cepheid / M32. [Board](visual-review/sn1885a-board.jpg) / [WebP](visual-review/sn1885a-motion.webp)
- NGC 404 (Mirach's Ghost) (135), `l-v12-ngc404@2`, 34 s. Circinus Water Masers / NGC 6946 (Fireworks Galaxy). [Board](visual-review/ngc404-board.jpg) / [WebP](visual-review/ngc404-motion.webp)
- Milky Way (217), `galaxy:g0@2`, 58 s. Sagittarius A* / Magellanic Stream. [Board](visual-review/milkyway-board.jpg) / [WebP](visual-review/milkyway-motion.webp)

## Windowed browser alternatives

Run individually. Change direction to inbound or use --revision 1 for
the historical recipe. Use --at demo-view to inspect the close approach.

```powershell
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview nova --batch 04c-23 --direction outbound --revision 2 --observation 600 --at dwell-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview sn1885a --batch 04c-23 --direction outbound --revision 2 --observation 600 --at dwell-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview ngc404 --batch 04c-23 --direction outbound --revision 2 --observation 600 --at dwell-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview milkyway --batch 04c-23 --direction outbound --revision 2 --observation 600 --at dwell-view
```

[Report](../REACH-V17-REMEDIATION-04-STAGE-04C-23.md) /
[Validation](numeric/validation.json) / [Measurements](numeric/browser-review.json) /
[Provenance](numeric/provenance.json) / [Protection](numeric/protected-state.json) /
[Inventory](numeric/inventory.json) / [Roster](numeric/roster.json)
