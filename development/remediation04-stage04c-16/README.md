# Remaining Stage 3 subjects | Stage 04C-16 review

[Three boards and original WebPs](../../artifacts/v17-remediation04-stage04c-16/visual-review.zip)
are available locally. Use the archive if a viewer flattens the animation.
The first four panels show revision 1. The rest show candidate revision 2.
The bottom strip shows a wide viewport. Clips begin 0.1 s into observation
and sample every 10 visit seconds. Playback is time-compressed.

| TO | Token | From outbound | From inbound | Board | Original WebP |
| --- | --- | --- | --- | --- | --- |
| Halley | 28 | Iapetus | Uranus | [Board](visual-review/halley-board.jpg) | [Motion](visual-review/halley-motion.webp) |
| Eta Carinae | 76 | Fleming 1 | Carina Nebula (NGC 3372) | [Board](visual-review/eta-board.jpg) | [Motion](visual-review/eta-motion.webp) |
| NGC 602 | 121 | SMC X-1 | Large Magellanic Cloud | [Board](visual-review/ngc602-board.jpg) | [Motion](visual-review/ngc602-motion.webp) |

## Isolated windowed review

From `C:\Storage\Screensaver` in PowerShell, launch the Destination Planner.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04c-16\recipe-host-review
```

Choose TO and the corresponding FROM from the table.
Select DEV RECIPE `@2` on `candidate-04c-16` and OBSERVATION (s)
`360`. Use Preview recipe. Compare with `@1`, use `3600` for an
extended visit or `24` for immediate departure. The override includes
the 24-second demonstration. Each preview uses an isolated journey and
profile. Check both directions, especially the reversed Halley approach.

Alternatively run one windowed browser preview at a time.

```powershell
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview halley --batch 04c-16 --revision 2 --observation 360 --at demo-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview eta --batch 04c-16 --revision 2 --observation 360 --at demo-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview ngc602 --batch 04c-16 --revision 2 --observation 360 --at demo-view
```

[Report](../REACH-V17-REMEDIATION-04-STAGE-04C-16.md) /
[Validation](numeric/validation.json) / [Browser records](numeric/browser-review.json) /
[Provenance](numeric/provenance.json) / [New baseline](numeric/baseline.json) / [Protected state](numeric/protected-state.json) /
[Exact inventories](numeric/inventory.json) / [Roster](numeric/roster.json)
