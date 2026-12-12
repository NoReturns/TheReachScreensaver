# V14 extended gas structures | Stage 04C-11 review

[All three boards and three original WebPs](../../artifacts/v17-remediation04-stage04c-11/visual-review.zip)
are available locally. Use the archive if a viewer flattens the animation.
Each board reads left to right from historical revision 1 to candidate revision 2.
The bottom strip shows a wide viewport. Clips begin 0.1 s into observation
and sample every 10 visit seconds. Playback is time-compressed.

| Destination | Token | Zero dwell budget | Comparison | Observation |
| --- | --- | --- | --- | --- |
| NGC 1275 | 173 | 44 s | [Board](visual-review/ngc1275-board.jpg) | [Filaments](visual-review/ngc1275-motion.webp) |
| Hanny's Voorwerp | 165 | 43 s | [Board](visual-review/hannysvoorwerp-board.jpg) | [Oxygen cloud](visual-review/hannysvoorwerp-motion.webp) |
| Abell 1367 orphan cloud | 168 | 42 s | [Board](visual-review/abell1367-board.jpg) | [Gas phases](visual-review/abell1367-motion.webp) |

## Isolated windowed review

From `C:\Storage\Screensaver` in PowerShell, launch the Destination Planner.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04c-11\recipe-host-review
```

Choose the listed TO token, an adjacent APPROACH FROM, DEV RECIPE
`@2 (candidate-04c-11)` and OBSERVATION (s) `360`. Use Preview recipe.
For comparison select `@1`. Use `3600` for extended observation or the
listed demonstration budget for immediate departure. Each preview uses
an isolated journey and profile.

Alternatively run one windowed browser preview at a time.

```powershell
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview ngc1275 --batch 04c-11 --revision 2 --observation 360 --at demo-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview hannysvoorwerp --batch 04c-11 --revision 2 --observation 360 --at join-after
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview abell1367 --batch 04c-11 --revision 2 --observation 3600 --at join-after
```

[Report](../REACH-V17-REMEDIATION-04-STAGE-04C-11.md) /
[Validation](numeric/validation.json) / [Browser records](numeric/browser-review.json) /
[Provenance](numeric/provenance.json) / [Protected state](numeric/protected-state.json) /
[Exact inventories](numeric/inventory.json) / [Roster](numeric/roster.json)
