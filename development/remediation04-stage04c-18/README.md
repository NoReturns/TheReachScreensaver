# Stage 04C-18 | Fine circumstellar structures

[Local review ZIP](../../artifacts/v17-remediation04-stage04c-18/visual-review.zip)
contains the two boards and original animated WebPs. Each board opens
with four historical panels. The strip below shows a 3840 x 720 viewport.
The clips sample 24 outbound dwell frames at 10 s intervals from 0.1 s
after the demonstration. Playback is time-compressed.

## Destination Planner

Run in PowerShell from `C:\Storage\Screensaver`.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04c-18\recipe-host-final
```

Select TO, then DEV RECIPE on `candidate-04c-18`. Use APPROACH FROM
for each direction. Set OBSERVATION (s) to 360 and use Preview recipe.
Compare with @1 on accepted, try 3600 for an extended view or use the
demonstration duration for zero dwell. Each plan isolates journey and profile.

- LL Pegasi (243), `l-v17-llpegasi@2`, WR 140 outbound or Boomerang
  Nebula inbound. Demonstration 46 s. [Board](visual-review/llpegasi-board.jpg)
  and [original animation](visual-review/llpegasi-motion.webp).
- Pa 30 / SN 1181 (242), `l-v17-pa30@2`, Cygnus X-1 outbound or
  Cassiopeia A inbound. Demonstration 48 s. [Board](visual-review/pa30-board.jpg)
  and [original animation](visual-review/pa30-motion.webp).

For isolated windowed browser previews, run one command at a time.

```powershell
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview llpegasi --batch 04c-18 --direction outbound --revision 2 --observation 360 --at demo-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview pa30 --batch 04c-18 --direction inbound --revision 2 --observation 360 --at demo-view
```

[Report](../REACH-V17-REMEDIATION-04-STAGE-04C-18.md) /
[Validation](numeric/validation.json) / [Measurements](numeric/browser-review.json) /
[Provenance](numeric/provenance.json) / [Protection](numeric/protected-state.json) /
[Inventory](numeric/inventory.json) / [Roster](numeric/roster.json)
