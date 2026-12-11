# Stage 04C-6 review package

The nine boards compare the checkpoint's historical demonstrations and holds with
the candidate's demonstration, observation entry, movement and departure. Each
board includes a candidate frame near the end of a one-hour inbound visit.
The motion clips each use 24 samples with ten seconds of visit time between frames.
The hold between seeks lets the HUD refresh before each frame. Use the Planner to
see the motion in real time.

| Encounter | Media | Planner token | Zero extra dwell |
| --- | --- | ---: | ---: |
| SNR 0540 | [Board](visual-review/snr0540-board.jpg) | 146 | 30 s |
| HH 1177 | [Board](visual-review/hh1177-board.jpg) | 147 | 36 s |
| Fornax 5 | [Board](visual-review/fornax5-board.jpg) / [Motion](visual-review/fornax5-motion.webp) | 150 | 36 s |
| NGC 185 | [Board](visual-review/ngc185-board.jpg) | 151 | 32 s |
| S26 | [Board](visual-review/s26-board.jpg) | 155 | 36 s |
| NGC 247 | [Board](visual-review/ngc247-board.jpg) | 154 | 30 s |
| NGC 4522 | [Board](visual-review/ngc4522-board.jpg) / [Motion](visual-review/ngc4522-motion.webp) | 161 | 36 s |
| M49 | [Board](visual-review/m49-board.jpg) / [Motion](visual-review/m49-motion.webp) | 162 | 38 s |
| Mrk 71 | [Board](visual-review/mrk71-board.jpg) | 158 | 36 s |

## Destination Planner

Run from `C:\Storage\Screensaver`.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04c-6\recipe-host-final
```

Choose a destination under **TO**, select **@2 (candidate-04c-6)** under **DEV
RECIPE**, choose a neighbor under **APPROACH FROM**, and enter `360` under
**OBSERVATION (s)**. Use **Preview recipe** to open the windowed visit with a fresh
isolated profile and journey. Select **@1** for a historical comparison, enter
`3600` for an extended visit, or enter the demonstration duration in the table to
preview zero extra dwell.

[Technical report](../REACH-V17-REMEDIATION-04-STAGE-04C-6.md) /
[Review ZIP](../../artifacts/v17-remediation04-stage04c-6/visual-review.zip)
