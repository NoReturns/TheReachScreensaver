# V13 spectral views | Stage 04C-9 review

[All three boards and three original WebPs](../../artifacts/v17-remediation04-stage04c-9/visual-review.zip)
are available locally. Use the archive if a viewer flattens the animation.
Each board reads left to right from historical revision 1 to candidate revision 2.
The bottom strip shows a wide viewport. Clips begin 0.1 s into observation
and sample every 10 visit seconds. Playback is time-compressed.

| Destination | Token | Zero dwell budget | Comparison | Observation |
| --- | --- | --- | --- | --- |
| E0102 | 148 | 34 s | [Board](visual-review/e0102-board.jpg) | [Optical return](visual-review/e0102-motion.webp) |
| Fermi Bubbles | 145 | 39 s | [Board](visual-review/fermi-board.jpg) | [Gamma-ray lobes](visual-review/fermi-motion.webp) |
| NGC 4631 | 160 | 37 s | [Board](visual-review/ngc4631-board.jpg) | [Radio halo](visual-review/ngc4631-motion.webp) |

## Isolated windowed review

From `C:\Storage\Screensaver` in PowerShell, launch the Destination Planner.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04c-9\recipe-host-review
```

Choose the listed TO token, an adjacent APPROACH FROM, DEV RECIPE
`@2 (candidate-04c-9)` and OBSERVATION (s) `360`. Use Preview recipe.
For comparison select `@1`. Use `3600` for extended observation or the
listed demonstration budget for immediate departure. Each preview uses
an isolated journey and profile.

Alternatively run one windowed browser preview at a time. For E0102,
start during the X-ray pass to see the return to optical emphasis.

```powershell
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview e0102 --batch 04c-9 --revision 2 --observation 360 --at demo-reveal
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview fermi --batch 04c-9 --revision 2 --observation 360 --at join-after
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview ngc4631 --batch 04c-9 --revision 2 --observation 3600 --at join-after
```

[Report](../REACH-V17-REMEDIATION-04-STAGE-04C-9.md) /
[Validation](numeric/validation.json) / [Browser records](numeric/browser-review.json) /
[Provenance](numeric/provenance.json) / [Protected state](numeric/protected-state.json) /
[Exact inventories](numeric/inventory.json) / [Roster](numeric/roster.json)
