# V17 observing bands | Stage 04C-14 review

[Both boards and original WebPs](../../artifacts/v17-remediation04-stage04c-14/visual-review.zip)
are available locally. Use the archive if a viewer flattens the animation.
The first four panels show revision 1. The rest show candidate revision 2.
The bottom strip shows a wide viewport. Clips begin 0.1 s into observation
and sample every 10 visit seconds. Playback is time-compressed.

| Destination | Token | Zero dwell budget | Comparison | Observation |
| --- | --- | --- | --- | --- |
| Barnard 68 | 235 | 46 s | [Board](visual-review/barnard68-board.jpg) | [Cloud](visual-review/barnard68-motion.webp) |
| Galactic Centre Radio Arc | 245 | 50 s | [Board](visual-review/radioarc-board.jpg) | [Filaments](visual-review/radioarc-motion.webp) |

## Isolated windowed review

From `C:\Storage\Screensaver` in PowerShell, launch the Destination Planner.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04c-14\recipe-host-review
```

Choose TO 235 from AR Scorpii (outbound) or Antares (inbound).
For TO 245 use Fermi Bubbles (outbound) or Sagittarius A* (inbound).
Select DEV RECIPE `@2` on `candidate-04c-14` and OBSERVATION (s)
`360`. Use Preview recipe. Compare with `@1`, or use `3600` for
extended observation. The listed demonstration budgets give immediate
departure. Each preview uses an isolated journey and profile.

Alternatively run one windowed browser preview at a time.

```powershell
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview barnard68 --batch 04c-14 --revision 2 --observation 360 --at demo-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview radioarc --batch 04c-14 --revision 2 --observation 3600 --at demo-view
```

[Report](../REACH-V17-REMEDIATION-04-STAGE-04C-14.md) /
[Validation](numeric/validation.json) / [Browser records](numeric/browser-review.json) /
[Provenance](numeric/provenance.json) / [Protected state](numeric/protected-state.json) /
[Exact inventories](numeric/inventory.json) / [Roster](numeric/roster.json)
