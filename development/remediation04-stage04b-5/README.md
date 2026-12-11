# Stage 04B-5 review package

Each board compares the historical and candidate demonstrations. The outbound dwell-entry, dwell-end
and departure tiles use a 360-second total visit budget. A separate inbound tile shows the endpoint
just before departure at a 3,600-second total visit budget. Frame labels give seconds from the
start of the visit. A held seek can leave stale HUD countdown text in the frame. The captions and
captured director phases identify the actual seek points. Each short clip advances in exact one-second
visit steps, played at about 5.6 times demonstration speed. The clip playback is compressed so the
historical change can be reviewed quickly.

| Encounter | What to inspect | Review media |
| --- | --- | --- |
| AT2022tsd | The discovery fades, three selected optical pulses recur, and the quiet frame holds the host. | [Board](visual-review/at2022tsd-board.jpg) / [Motion clip](visual-review/at2022tsd-motion.webp) |
| AT2017gfo | The off-center blue point reddens and fades to a faint held endpoint against NGC 4993. | [Board](visual-review/gw170817-board.jpg) / [Motion clip](visual-review/gw170817-motion.webp) |
| N6946-BH1 | The white optical source gives way to the amber infrared reconstruction at the same arm location. | [Board](visual-review/n6946bh1-board.jpg) / [Motion clip](visual-review/n6946bh1-motion.webp) |
| ORC 1 | The continuous rim, faint inner arcs and central host stay visible as the view changes. | [Board](visual-review/orc1-board.jpg) |

## Destination Planner

From `C:\Storage\Screensaver`, open the Planner against the stage-specific development host.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04b-5\recipe-host
```

Choose the target in **TO** and select its `@2 (candidate-04b-5)` in **DEV RECIPE**. Choose either
**APPROACH FROM** neighbor, enter `360` in **OBSERVATION (s)** and click **Preview recipe**. The Planner
launches a windowed development visit with a new isolated journey. Select exact `@1` for the historical
comparison. The total budget includes the demonstration. Enter 54, 49, 49 or 44 s for zero dwell,
in the order listed above, or `3600` to examine the upper budget. Review sessions are created under
`artifacts\destination-jump\review-sessions`.

To reproduce a headless board input, run the existing capture tool with a fresh tag.

```powershell
node .\DeveloperTools\remediation04-stage04b-2\review.mjs capture orc1 --batch 04b-5 --set chronology --tag owner-check
```

[Technical report and astronomical references](../REACH-V17-REMEDIATION-04-STAGE-04B-5.md) /
[Validation](numeric/validation.json) /
[Browser evidence](numeric/browser-review.json) /
[Provenance](numeric/provenance.json)
