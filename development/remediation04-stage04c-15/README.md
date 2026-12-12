# Stage 3 galaxies | Stage 04C-15 review

[Six boards and original WebPs](../../artifacts/v17-remediation04-stage04c-15/visual-review.zip)
are available locally. Use the archive if a viewer flattens the animation.
The first four panels show revision 1. The rest show candidate revision 2.
The bottom strip shows a wide viewport. Clips begin 0.1 s into observation
and sample every 10 visit seconds. Playback is time-compressed.

| TO | Token | From outbound | From inbound | Board | Original WebP |
| --- | --- | --- | --- | --- | --- |
| Centaurus A | 105 | NGC 5253 Radio Supernebula | Centaurus A* | [Board](visual-review/centaurus-board.jpg) | [Motion](visual-review/centaurus-motion.webp) |
| Virgo A (M87) | 117 | NGC 4550 | M87* | [Board](visual-review/m87-board.jpg) | [Motion](visual-review/m87-motion.webp) |
| Fornax A (NGC 1316) | 124 | NGC 1052-DF2 | NGC 3314 | [Board](visual-review/fornax-board.jpg) | [Motion](visual-review/fornax-motion.webp) |
| Antennae Galaxies | 123 | NGC 4532 / DDO 137 | Umbrella Galaxy (NGC 4651) | [Board](visual-review/antennae-board.jpg) | [Motion](visual-review/antennae-motion.webp) |
| Tadpole Galaxy | 126 | 3C 321 | Arp 194 | [Board](visual-review/tadpole-board.jpg) | [Motion](visual-review/tadpole-motion.webp) |
| Hoag's Object | 127 | AT2022cmc | Hercules A | [Board](visual-review/hoag-board.jpg) | [Motion](visual-review/hoag-motion.webp) |

## Isolated windowed review

From `C:\Storage\Screensaver` in PowerShell, launch the Destination Planner.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04c-15\recipe-host-review
```

Choose TO and the corresponding FROM from the table.
Select DEV RECIPE `@2` on `candidate-04c-15` and OBSERVATION (s)
`360`. Use Preview recipe. Compare with `@1`, use `3600` for an
extended visit or `24` for immediate departure. The override includes
the 24-second demonstration. Each preview uses an isolated journey and
profile. Check the inbound Tadpole path and both directions at Hoag.

Alternatively run one windowed browser preview at a time.

```powershell
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview centaurus --batch 04c-15 --revision 2 --observation 360 --at demo-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview m87 --batch 04c-15 --revision 2 --observation 360 --at demo-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview fornax --batch 04c-15 --revision 2 --observation 360 --at demo-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview antennae --batch 04c-15 --revision 2 --observation 360 --at demo-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview tadpole --batch 04c-15 --revision 2 --observation 360 --at demo-view
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview hoag --batch 04c-15 --revision 2 --observation 360 --at demo-view
```

[Report](../REACH-V17-REMEDIATION-04-STAGE-04C-15.md) /
[Validation](numeric/validation.json) / [Browser records](numeric/browser-review.json) /
[Provenance](numeric/provenance.json) / [Protected state](numeric/protected-state.json) /
[Exact inventories](numeric/inventory.json) / [Roster](numeric/roster.json)
