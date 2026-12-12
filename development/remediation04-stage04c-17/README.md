# Legacy Stage 1 encounters | Stage 04C-17 review

[Four boards and original WebPs](../../artifacts/v17-remediation04-stage04c-17/visual-review.zip)
are available locally. Use the archive if a viewer flattens the animation.
The first four panels show revision 1. The rest show candidate revision 2.
The bottom strip shows a wide viewport. Clips begin 0.1 s into observation
and sample every 10 visit seconds. Playback is time-compressed.

| TO | Token | From outbound | From inbound | Board | Original WebP |
| --- | --- | --- | --- | --- | --- |
| Sagittarius Dwarf and Tidal Stream | 120 | Africa Nebula | Fermi Bubbles | [Board](visual-review/stream-board.jpg) | [Motion](visual-review/stream-motion.webp) |
| Markarian's Chain | 128 | M87* | IC 3418 | [Board](visual-review/chain-board.jpg) | [Motion](visual-review/chain-motion.webp) |
| Cigar Galaxy (M82) | 103 | SN 1993J | FRB 20200120E | [Board](visual-review/m82-board.jpg) | [Motion](visual-review/m82-motion.webp) |
| NGC 4650A Polar-ring Galaxy | 125 | NGC 3314 | AT2017gfo / GW170817 | [Board](visual-review/polar-board.jpg) | [Motion](visual-review/polar-motion.webp) |

## Isolated windowed review

From `C:\Storage\Screensaver` in PowerShell, launch the Destination Planner.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04c-17\recipe-host-review
```

Choose TO and the corresponding FROM from the table.
Select DEV RECIPE `@2` on `candidate-04c-17` and OBSERVATION (s)
`360`. Use Preview recipe. Compare with `@1`, use `3600` for an
extended visit or `24` for immediate departure. The override includes
the 24-second demonstration. Each preview uses an isolated journey and
profile. Check both directions, including the Chain and wind settling moves.

Alternatively run one windowed browser preview at a time.

```powershell
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview stream --batch 04c-17 --revision 2 --observation 360 --at demo-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview chain --batch 04c-17 --revision 2 --observation 360 --at demo-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview m82 --batch 04c-17 --revision 2 --observation 360 --at demo-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview polar --batch 04c-17 --revision 2 --observation 360 --at demo-view
```

[Report](../REACH-V17-REMEDIATION-04-STAGE-04C-17.md) /
[Validation](numeric/validation.json) / [Browser records](numeric/browser-review.json) /
[Provenance](numeric/provenance.json) / [Prior scan](../remediation04-stage04c-16/numeric/protected-state.json) / [Protected state](numeric/protected-state.json) /
[Exact inventories](numeric/inventory.json) / [Roster](numeric/roster.json)
