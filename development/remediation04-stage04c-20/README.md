# Stage 04C-20 | V13 Stage 4

[Local review ZIP](../../artifacts/v17-remediation04-stage04c-20/visual-review.zip)
contains the three boards and original animated WebPs. Each board opens
with four historical panels. The strip below shows a 3840 x 720 viewport.
The clips sample 24 outbound dwell frames at 10 s intervals from 0.1 s
after the demonstration. Playback is time-compressed.

## Destination Planner

Run in PowerShell from `C:\Storage\Screensaver`.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04c-20\recipe-host-right
```

Select TO, then DEV RECIPE on `candidate-04c-20`. Use APPROACH FROM
for each direction. Set OBSERVATION (s) to 360 and use Preview recipe.
Compare with @1 on accepted, try 3600 for an extended view or use the
demonstration duration for zero dwell. Each plan isolates journey and profile.

For a ten-minute visit set OBSERVATION (s) to 600. This includes the demonstration.

- Boomerang Nebula (144), `l-v13-boomerang@2`, LL Pegasi outbound or
  SN 1006 inbound, 37 s. [Board](visual-review/boomerang-board.jpg)
  and [animation](visual-review/boomerang-motion.webp).
- Circinus Water Masers (159), `l-v13-circinusmasers@2`, Centaurus A*
  outbound or NGC 404 inbound, 39 s. [Board](visual-review/circinusmasers-board.jpg)
  and [animation](visual-review/circinusmasers-motion.webp).
- FRB 20200120E (156), `l-v13-frb20200120e@2`, Cigar Galaxy (M82)
  outbound or Holmberg II X-1 inbound, 38 s. [Board](visual-review/frb20200120e-board.jpg)
  and [animation](visual-review/frb20200120e-motion.webp).

For isolated windowed browser previews, run one command at a time.

```powershell
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview boomerang --batch 04c-20 --direction outbound --revision 2 --observation 360 --at demo-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview circinusmasers --batch 04c-20 --direction inbound --revision 2 --observation 360 --at demo-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview frb20200120e --batch 04c-20 --direction outbound --revision 2 --observation 600 --at dwell-final
```

[Report](../REACH-V17-REMEDIATION-04-STAGE-04C-20.md) /
[Validation](numeric/validation.json) / [Measurements](numeric/browser-review.json) /
[Provenance](numeric/provenance.json) / [Protection](numeric/protected-state.json) /
[Inventory](numeric/inventory.json) / [Roster](numeric/roster.json)
