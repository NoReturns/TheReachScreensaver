# Remediation 04 Stage 04B-1 - review package

This is the ZIP-ready review package for [the Stage 04B-1 report](../REACH-V17-REMEDIATION-04-STAGE-04B-1.md).

Aster accepted the isolated-development technical closeout. The stage is checkpointed locally. Owner visual
acceptance and production endpoint approval remain pending. For owner review, see [Destination Planner](#destination-planner).

How the material was produced:
- Every image and clip was captured headlessly from the isolated Stage 04B-1 development build (`r04s04b-1`).
- Captures ran in disposable Edge profiles under `artifacts/`. They used the D-H isolated timing route, the `screensaver-power` profile, and a per-run observation-budget override. Revision 2 runs also used synthetic in-process review approval of the `candidate-04b-1` channel.
- No native fullscreen session ran. No installed package, Windows setting or owner profile was used.
- Everything here is evidence for review. It is not owner acceptance.

| Folder | Contents |
| --- | --- |
| `visual-review/` | One board per encounter (JPEG), an inbound HH 211 board, and short motion clips (animated WebP, 4 fps real time, played back at 4 frames per second). |
| `numeric/` | `stage04b-1-report.json` (the focused test's measurements), `director-golden-r-comparison.json` (278 walks against `3b946ea`) and `perf-m12.json` (matched revision 1 and revision 2 frame timing for WASP-121 b, HH 211 and SS 433). |
| `regression/` | One log per command of the bounded regression campaign. The last line of each log is the exit code. |
| `protected-state.json` | The read-only protected-state summary at the review gate. |

## Visual review

Every board has the same layout. Each row covers one run: demonstration middle, demonstration end, the join (0.5 s into the dwell), then early, middle and late dwell (10, 50 and 90 % of the actual dwell), the end of the dwell, and departure at 0, 2 and 6 s. Captions give the phase, its elapsed and total seconds, and the continued subject clock (`subject +Ns`, revision 2 only).

The rows of each board:
1. Revision 1 (accepted) at the 360 s budget. Its dwell is a still frame.
2. Revision 2 (candidate) at the 360 s budget.
3. Revision 2 at the short 60 s budget. Its actual dwell is 4 to 16 s.
4. Revision 2 at the long 1800 s budget. Its actual dwell is about 29 minutes.

The budget is the whole stop's allocation. The actual dwell is the budget less the demonstration (44 to 56 s); each row label states it.

| File | Watch for |
| --- | --- |
| `luhman16-board.jpg` | The globes keep turning (row 2 onwards). In the 1800 s row the cloud texture is preserved: the zonal shear eases to rest after 40 s, so the clouds do not wind into stripes. |
| `gworionis-board.jpg` | The slow 50° turn about the disc pole. The reframe keeps the disc clear of the card. |
| `wasp121-board.jpg` | The planet and its helium streams keep circling, one orbit every 216 s. |
| `hh211-board.jpg`, `hh211-inbound.jpg` | The jet knots keep flowing (illustrative). The bow-shock lobes come to rest and are still in place at 29 minutes. The 10° reframe moves the outflow clear of the card. |
| `epsaur-board.jpg` | The disc comes to rest beside the star after 16 s while the camera turns 36° about the vertical. |
| `ss433-board.jpg` | Deliberate near-stillness. The precession is invisible at remnant scale, so a slow 60° camera turn carries the observation. |
| `motion-<encounter>-join.webp` | The demonstration-to-dwell join in real time: the motion continues at the same speed and the card stays up. |
| `motion-gworionis-dwell-to-departure.webp`, `motion-ss433-dwell-to-departure.webp` | The camera turn eases to rest before departure. |

## Owner preview commands (Windows PowerShell)

How the preview works:
- Each command opens a visible Microsoft Edge window. It is not fullscreen.
- It uses a disposable profile under `artifacts\` and the isolated Stage 04B-1 build.
- It seeks to the named point, then plays in real time.
- Close the window to finish; the profile is deleted.
- Nothing touches the installed screensaver or its profile. Run the commands from any folder.

Options:
- `--revision 1` shows the accepted recipe and `--revision 2` the candidate.
- `--observation <seconds>` sets the stop's budget; the default is 360.
- `--direction inbound` approaches from the other neighbour.
- `--at <point>` picks the starting point. Named points:
  - `start` (the beginning of the visit);
  - `demo-middle`, `demo-final`, `join-after`;
  - `early`, `middle`, `late`;
  - `dwell-final`, `departure-0s`, `departure-2s`, `departure-6s`.

Encounter names are `luhman16`, `gworionis`, `wasp121`, `hh211`, `epsaur` and `ss433`. One command per encounter is given below: the candidate from the start of the visit at a ten-minute budget. For the accepted recipe, change `--revision 2` to `--revision 1`. For a short or long observation, change `--observation` to `60` or `1800`; with `1800`, use `--at late` to go straight to the late dwell.

Luhman 16:

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04b-1\review.mjs preview luhman16 --revision 2 --observation 600 --at start
```

GW Orionis:

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04b-1\review.mjs preview gworionis --revision 2 --observation 600 --at start
```

WASP-121 b:

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04b-1\review.mjs preview wasp121 --revision 2 --observation 600 --at start
```

HH 211:

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04b-1\review.mjs preview hh211 --revision 2 --observation 600 --at start
```

Epsilon Aurigae (the route starts one stop earlier because its distance is not calibrated for a jump token; the seek handles it):

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04b-1\review.mjs preview epsaur --revision 2 --observation 600 --at start
```

SS 433 and W50:

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04b-1\review.mjs preview ss433 --revision 2 --observation 600 --at start
```

Two comparisons worth making:

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04b-1\review.mjs preview luhman16 --revision 2 --observation 1800 --at late
```

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04b-1\review.mjs preview hh211 --revision 1 --observation 600 --at join-after
```

### Destination Planner

The December 11 closeout added windowed candidate playback to the PowerShell Destination Planner.
From Screensaver, run `.\DeveloperTools\Launch-DestinationJump.ps1`. Select **TO**, **DEV RECIPE** and
**APPROACH FROM**, set the total **OBSERVATION (s)**, and click **Preview recipe**. The window opens at
the demonstration and identifies the active recipe and channel in its title. Each run uses a fresh
isolated review journey. See [closeout instructions](../REACH-V17-REMEDIATION-04-STAGE-04B-1.md#corrections-and-planner-use)
for the host and bundle build commands. The retained captures and browser commands above refer to the
original review build.
