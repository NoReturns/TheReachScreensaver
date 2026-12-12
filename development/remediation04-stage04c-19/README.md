# Stage 04C-19 | V15 Stage 3

[Local review ZIP](../../artifacts/v17-remediation04-stage04c-19/visual-review.zip)
contains the three boards and original animated WebPs. Each board opens
with four historical panels. The strip below shows a 3840 x 720 viewport.
The clips sample 24 outbound dwell frames at 10 s intervals from 0.1 s
after the demonstration. Playback is time-compressed.

## Destination Planner

Run in PowerShell from `C:\Storage\Screensaver`.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04c-19\recipe-host-final
```

Select TO, then DEV RECIPE on `candidate-04c-19`. Use APPROACH FROM
for each direction. Set OBSERVATION (s) to 360 and use Preview recipe.
Compare with @1 on accepted, try 3600 for an extended view or use the
demonstration duration for zero dwell. Each plan isolates journey and profile.

For a ten-minute visit set OBSERVATION (s) to 600. This includes the demonstration.

- Holmberg II X-1 (199), `l-v15-holmberg2x1@2`, FRB 20200120E outbound or
  NGC 4449 inbound, 39 s. [Board](visual-review/holmberg2x1-board.jpg)
  and [animation](visual-review/holmberg2x1-motion.webp).
- AT2022cmc (196), `l-v15-at2022cmc@2`, Infinity Galaxy (Cosmic Owl)
  outbound or Hoag's Object inbound, 40 s. [Board](visual-review/at2022cmc-board.jpg)
  and [animation](visual-review/at2022cmc-motion.webp).
- AT2018cow (200), `l-v15-at2018cow@2`, NGC 5291 outbound or NGC 6240
  inbound, 39 s. [Board](visual-review/at2018cow-board.jpg)
  and [animation](visual-review/at2018cow-motion.webp).

For isolated windowed browser previews, run one command at a time.

```powershell
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview holmberg2x1 --batch 04c-19 --direction outbound --revision 2 --observation 360 --at demo-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview at2022cmc --batch 04c-19 --direction inbound --revision 2 --observation 360 --at demo-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview at2018cow --batch 04c-19 --direction outbound --revision 2 --observation 600 --at dwell-final
```

[Report](../REACH-V17-REMEDIATION-04-STAGE-04C-19.md) /
[Validation](numeric/validation.json) / [Measurements](numeric/browser-review.json) /
[Provenance](numeric/provenance.json) / [Protection](numeric/protected-state.json) /
[Inventory](numeric/inventory.json) / [Roster](numeric/roster.json)
