# Extended radio relics and jets | Stage 04C-12 review

[All three boards and three original WebPs](../../artifacts/v17-remediation04-stage04c-12/visual-review.zip)
are available locally. Use the archive if a viewer flattens the animation.
Each board reads left to right from historical revision 1 to candidate revision 2.
The bottom strip shows a wide viewport. Clips begin 0.1 s into observation
and sample every 10 visit seconds. Playback is time-compressed.

| Destination | Token | Zero dwell budget | Comparison | Observation |
| --- | --- | --- | --- | --- |
| Abell 3376 | 170 | 43 s | [Board](visual-review/abell3376-board.jpg) | [Relics](visual-review/abell3376-motion.webp) |
| Hercules A | 176 | 45 s | [Board](visual-review/herculesa-board.jpg) | [Lobes](visual-review/herculesa-motion.webp) |
| 3C 273 | 177 | 47 s | [Board](visual-review/3c273-board.jpg) | [Jet](visual-review/3c273-motion.webp) |

## Isolated windowed review

From `C:\Storage\Screensaver` in PowerShell, launch the Destination Planner.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04c-12\recipe-host-review
```

Choose the listed TO token, APPROACH FROM Pictor A,
Hoag's Object or Quipu respectively, DEV RECIPE
`@2 (candidate-04c-12)` and OBSERVATION (s) `360`. Use Preview recipe.
For comparison select `@1`. Use `3600` for extended observation or the
listed demonstration budget for immediate departure. Each preview uses
an isolated journey and profile.

Hercules A only has an outbound approach. Watch the return to Hoag's Object
after its demonstration and hold. Alternatively run one windowed browser preview at a time.

```powershell
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview abell3376 --batch 04c-12 --revision 2 --observation 360 --at demo-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview herculesa --batch 04c-12 --revision 2 --observation 360 --at join-after
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview 3c273 --batch 04c-12 --revision 2 --observation 3600 --at join-after
```

[Report](../REACH-V17-REMEDIATION-04-STAGE-04C-12.md) /
[Validation](numeric/validation.json) / [Browser records](numeric/browser-review.json) /
[Provenance](numeric/provenance.json) / [Protected state](numeric/protected-state.json) /
[Exact inventories](numeric/inventory.json) / [Roster](numeric/roster.json)
