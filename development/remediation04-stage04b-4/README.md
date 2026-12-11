# Stage 04B-4 review package

The first three tiles on each board are historical revision 1. The remaining tiles show candidate
revision 2, including both visit boundaries and the inbound maximum-budget endpoint. All frame times
refer to the start of the visit. The countdown could retain its previous text for one frame after a seek.
Each clip shows 12 seconds of visit time in about 4 seconds, with deterministic 1/3-second phase steps.

| Encounter | What to look for | Review media |
| --- | --- | --- |
| Double Pulsar | Cool and warm radio sources on opposite sides of the barycenter. A dims and blends at conjunction, then reappears. | [Board](visual-review/double-pulsar-board.jpg) / [Clip](visual-review/double-pulsar-motion.webp) |
| VFTS 352 | The contact waist turns with both lobes. The forward lobe covers the far one at the grazing phase. | [Board](visual-review/vfts352-board.jpg) / [Clip](visual-review/vfts352-motion.webp) |
| SMC X-1 | The warped disc and compact source pass behind the opaque donor. The disc's outer emission can remain visible above the limb. | [Board](visual-review/smcx1-board.jpg) / [Clip](visual-review/smcx1-motion.webp) |
| M33 X-7 | The black hole's warm accretion disc disappears behind the donor and reappears on the opposite side. | [Board](visual-review/m33x7-board.jpg) / [Clip](visual-review/m33x7-motion.webp) |
| NGC 4550 | Warm and cool marker groups move in opposite directions within the same stellar disc after the view settles. | [Board](visual-review/ngc4550-board.jpg) / [Clip](visual-review/ngc4550-motion.webp) |

## Destination Planner

Run from `C:\Storage\Screensaver`:

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1
```

Choose one of the five targets in **TO**, select its `@2 (candidate-04b-4)` **DEV RECIPE**, pick either
**APPROACH FROM** neighbor, set **OBSERVATION (s)** to `360`, and click **Preview recipe**. Choose
`@1` for the historical comparison. The total includes the authored demonstration. The exact
demonstration budgets are 36, 42, 38, 24 and 40 seconds in the order shown above. Each preview has
an isolated journey under `artifacts\destination-jump\review-sessions`.

For headless retakes, use `DeveloperTools/remediation04-stage04b-2/review.mjs` with `--batch 04b-4`
and a fresh `--tag`. Set `STAGE04B4_DIST` to
`artifacts/v17-remediation04-stage04b-4/app-final/dist` for the final build. Use the `chronology` capture
set for the normal budget, or the `endpoint` set with `--observation 3600 --direction inbound` for the
maximum budget. Raw capture records and full bundle manifests are in the stage artifacts directory.

[Technical report](../REACH-V17-REMEDIATION-04-STAGE-04B-4.md) /
[Timing evidence](numeric/timing.json) /
[Browser evidence](numeric/browser-review.json) /
[Depth probes](numeric/depth-probes.json) /
[Source and bundle fingerprints](numeric/provenance.json)
