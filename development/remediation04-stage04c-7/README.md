# Stage 04C-7 review package

Aster technically accepted both V14 survey views. Native review remains pending. Each board compares the historical
checkpoint's demonstration and hold with the candidate demonstration, observation
entry, bounded arc, departure and an inbound frame near a one-hour endpoint.
Clips contain 24 held samples at ten-second visit intervals; each seek waits for
the normal HUD refresh. Playback compresses time.

| Encounter | Historical/candidate board | Motion | Planner token | Zero extra dwell |
| --- | --- | --- | ---: | ---: |
| Bootes Void | [Comparison](visual-review/bootes-board.jpg) | [Clip](visual-review/bootes-motion.webp) | 174 | 46 s |
| Sloan Great Wall | [Comparison](visual-review/sloan-board.jpg) | [Clip](visual-review/sloan-motion.webp) | 175 | 46 s |

Run the PowerShell Destination Planner from `C:\Storage\Screensaver`:

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -RecipeHostRoot .\artifacts\v17-remediation04-stage04c-7\recipe-host-final
```

Choose the destination under **TO**, **@2 (candidate-04c-7)** under **DEV RECIPE**,
a neighbor under **APPROACH FROM**, and `360` under **OBSERVATION (s)**.
**Preview recipe** opens a windowed visit with a fresh isolated profile and journey.
Select **@1** for historical comparison, `3600` for an extended visit, or `46` for
zero extra dwell. No fullscreen session is authorized by these instructions.

Exact alternative windowed browser preview commands, with revision and total
observation budget selected explicitly:

```powershell
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview bootes --batch 04c-7 --revision 2 --observation 360 --at join-after
node .\DeveloperTools\remediation04-stage04b-2\review.mjs preview sloan --batch 04c-7 --revision 2 --observation 3600 --at join-after
```

Use `--revision 1` for historical behavior. Close each window before starting the
next. Neither path changes the installed screensaver or uses the owner's journey.

[Technical report](../REACH-V17-REMEDIATION-04-STAGE-04C-7.md) /
[Review ZIP](../../artifacts/v17-remediation04-stage04c-7/visual-review.zip) /
[Validation](numeric/validation.json) / [Protected state](numeric/protected-state.json) /
[Exact unstaged inventory](numeric/inventory.json) / [Updated roster](numeric/roster.json)
