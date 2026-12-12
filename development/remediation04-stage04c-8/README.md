# V12 band reveals | Stage 04C-8 review

[All four boards and four original WebPs](../../artifacts/v17-remediation04-stage04c-8/visual-review.zip)
are available locally. Use the archive if a viewer flattens the animation.
Each board reads left to right from historical revision 1 to candidate revision 2.
The bottom strip shows a wide viewport. Clips begin 0.1 s into observation
and sample every 10 visit seconds. Playback is time-compressed.

| Destination | Token | Zero dwell budget | Comparison | Observation |
| --- | --- | --- | --- | --- |
| NGC 4625 | 140 | 32 s | [Board](visual-review/ngc4625-board.jpg) | [UV arms](visual-review/ngc4625-motion.webp) |
| IC 342 | 134 | 34 s | [Board](visual-review/ic342-board.jpg) | [Infrared spiral](visual-review/ic342-motion.webp) |
| NGC 5253 | 137 | 38 s | [Board](visual-review/ngc5253-board.jpg) | [Host after radio detail](visual-review/ngc5253-motion.webp) |
| NGC 4532 / DDO 137 | 142 | 38 s | [Board](visual-review/ngc4532-board.jpg) | [Hydrogen tail](visual-review/ngc4532-motion.webp) |

## Isolated windowed review

From `C:\Storage\Screensaver` in PowerShell, launch the Destination Planner.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04c-8\recipe-host-review
```

Choose the listed TO token, an adjacent APPROACH FROM, DEV RECIPE
`@2 (candidate-04c-8)` and OBSERVATION (s) `360`. Use Preview recipe.
For comparison select `@1`. Use `3600` for extended observation or the
listed demonstration budget for immediate departure. Each preview uses
an isolated journey and profile.

Alternatively run one windowed browser preview at a time. For NGC 5253,
start at the radio close-up to see why the subsequent hold shows the host.

```powershell
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview ngc4625 --batch 04c-8 --revision 2 --observation 360 --at join-after
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview ic342 --batch 04c-8 --revision 2 --observation 360 --at join-after
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview ngc5253 --batch 04c-8 --revision 2 --observation 360 --at demo-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview ngc4532 --batch 04c-8 --revision 2 --observation 3600 --at join-after
```

[Report](../REACH-V17-REMEDIATION-04-STAGE-04C-8.md) /
[Validation](numeric/validation.json) / [Browser records](numeric/browser-review.json) /
[Provenance](numeric/provenance.json) / [Protected state](numeric/protected-state.json) /
[Exact inventories](numeric/inventory.json) / [Roster](numeric/roster.json)
