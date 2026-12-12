# V14 gravitational lenses | Stage 04C-13 review

[Both boards and original WebPs](../../artifacts/v17-remediation04-stage04c-13/visual-review.zip)
are available locally. Use the archive if a viewer flattens the animation.
Each board reads left to right from historical revision 1 to candidate revision 2.
The bottom strip shows a wide viewport. Clips begin 0.1 s into observation
and sample every 10 visit seconds. Playback is time-compressed.

| Destination | Token | Zero dwell budget | Comparison | Observation |
| --- | --- | --- | --- | --- |
| Einstein Cross | 169 | 40 s | [Board](visual-review/einsteincross-board.jpg) | [Images](visual-review/einsteincross-motion.webp) |
| Sunburst Arc | 172 | 48 s | [Board](visual-review/sunburst-board.jpg) | [Arcs](visual-review/sunburst-motion.webp) |

## Isolated windowed review

From `C:\Storage\Screensaver` in PowerShell, launch the Destination Planner.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04c-13\recipe-host-review
```

Choose TO 169 from Cartwheel Galaxy (outbound) or JO206 (inbound).
For TO 172 use 3C 279 (outbound) or Bullet Cluster (inbound).
Select DEV RECIPE `@2` on `candidate-04c-13` and OBSERVATION (s)
`360`. Use Preview recipe. Compare with `@1`, or use `3600` for
extended observation. The listed demonstration budgets give immediate
departure. Each preview uses an isolated journey and profile.

Alternatively run one windowed browser preview at a time.

```powershell
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview einsteincross --batch 04c-13 --revision 2 --observation 360 --at demo-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview sunburst --batch 04c-13 --revision 2 --observation 3600 --at join-after
```

[Report](../REACH-V17-REMEDIATION-04-STAGE-04C-13.md) /
[Validation](numeric/validation.json) / [Browser records](numeric/browser-review.json) /
[Provenance](numeric/provenance.json) / [Protected state](numeric/protected-state.json) /
[Exact inventories](numeric/inventory.json) / [Roster](numeric/roster.json)
