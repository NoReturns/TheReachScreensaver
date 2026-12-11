# Stage 04B-3 review package

Six dated transient candidates are ready for isolated review. The comparison boards use 360-second visits
and include a late frame at the 3600-second maximum. The captions describe deterministic seeks, and the
on-screen countdown can briefly retain the previous seek's text. Owner review remains open.
The historical and candidate visits each use a synthetic approval on the isolated review route to make
their dwell directly comparable. The production endpoint registry remains empty.

| Board | What to inspect |
| --- | --- |
| [V838 Monocerotis](visual-review/v838-board.jpg) | One light pulse crosses stationary dust. The dim terminal echo holds as the view turns. |
| [SN 1987A](visual-review/sn1987a-board.jpg) | Brightening at the equatorial ring, then a turn that reveals the ring and its fainter neighbours. |
| [SN 1993J](visual-review/sn1993j-board.jpg) | Four radio epochs at a common scale. The held 2001 shell and earlier outlines clear the candidate card. |
| [NGC 6946](visual-review/ngc6946-board.jpg) | Four ordered events fade before sustained viewing of the host spiral. |
| [Supernova Refsdal](visual-review/refsdal-board.jpg) | Four early images at one site, followed by SX in the other host image. The final view holds the declining image. |
| [AT 2019qiz](visual-review/at2019qiz-board.jpg) | The unresolved flare rises, cools and fades. The host remains visible throughout. |

[Scientific and technical report](../REACH-V17-REMEDIATION-04-STAGE-04B-3.md) /
[Browser and readiness evidence](numeric/browser-review.json) /
[Source and bundle fingerprints](numeric/provenance.json)

## Destination Planner

From `C:\Storage\Screensaver`, run:

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1
```

Select one of the six destinations in **TO**, then select its **DEV RECIPE** ending in
`@2 (candidate-04b-3)`. Choose either **APPROACH FROM** neighbor, enter `360` in **OBSERVATION (s)**,
and click **Preview recipe**. Select `@1` for the historical comparison. The budget includes the
24-52 s demonstration. Each preview opens a window with its own isolated review journey under
`artifacts\destination-jump\review-sessions`. The Planner web bundle has already been rebuilt.

For capture retakes, the existing headless tool accepts `--batch 04b-3`, `--set chronology` or
`--set endpoint`, and a fresh `--tag`. Its directory identity includes encounter, revision,
direction, budget and phase. Archived raw records and full bundle manifests are under
`artifacts\v17-remediation04-stage04b-3`.
