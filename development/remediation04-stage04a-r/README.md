# Remediation 04 Stage 04A-R - review package

This is the ZIP-ready review package for [the Stage 04A-R report](../REACH-V17-REMEDIATION-04-STAGE-04A-R.md).

How the material was produced:
- Every image and clip was captured headlessly from the isolated Stage 04A-R development build (`r04s04a-r`).
- Captures ran in disposable Edge profiles under `artifacts/`, using the D-H isolated timing route and synthetic in-process review approval of the `candidate-04a-r` channel.
- No native fullscreen session ran. No installed package, Windows setting or owner profile was used.
- Everything here is evidence for review. It is not owner acceptance.

| Folder | Contents |
| --- | --- |
| `visual-review/` | Boards (JPEG), full-resolution stills (1280x720 JPEG) and short motion clips (animated WebP, 4 fps real time, played at 4x). |
| `numeric/` | `stage04a-r-report.json` (the focused test's measurements, regenerated at the closeout), `director-golden-r-comparison.json` (278 walks against `3b946ea`) and `readiness-measurements.json` (every cold-start and embedded run). Closeout files: `closeout-rollback-fixture.json`, `closeout-readiness-semantics.json` and `closeout-readiness-coldstart.json`. |
| `regression/` | One log per focused regression command. The last line of each log is the exit code. `regression/closeout/` holds the final-source closeout runs (report section 14.4). |
| `protected-state-closeout.json`, `closeout-universe-source-fingerprint.txt` | The read-only protected-state summary after Gate B, and the final Universe source fingerprint (report sections 14.4 and 14.5). |

## Visual review

| File | What it shows |
| --- | --- |
| `alpha-r3-budgets.jpg` | `alpha-binary@3` at a short budget (178 s visit, 90 s observation), the five-minute budget (300 s) and the ten-minute budget (600 s). Each row runs from demonstration end, through the observation, to departure. |
| `alpha-r3-b300-middle.jpg`, `alpha-r3-b600-middle.jpg` | Full-resolution middle-of-observation stills. |
| `motion-alpha-r3-join-b300.webp` | The join from the demonstration into the tour (12 s real time). |
| `motion-alpha-r3-middle-b600.webp` | The middle of a ten-minute observation (12 s real time). |
| `67p-r3-tour.jpg` | `comet-67p@3`. Three rows: outbound (360 s budget, 308 s dwell), inbound (360 s budget), and a short 60 s budget (8 s dwell). Each row shows demonstration end, the join, the dwell, then departure at 0, 2, 6 and 9.5 s. Captions give the sampled observation turn. In departure the held angle is carried as `bodyTurn`, so that turn is not sampled there. |
| `67p-r3-middle.jpg`, `67p-r3-dwell-final.jpg`, `67p-r3-departure-2s.jpg` | Full-resolution stills. The last two show the same nucleus orientation across the dwell-to-departure boundary. |
| `motion-67p-r3-join.webp` | The demonstration-to-dwell join: the slow spin eases in from rest. |
| `motion-67p-r3-dwell-to-departure.webp` | The end of the dwell into departure: the spin eases to rest and the angle is held while the camera pulls away. |
| `hud-examples.jpg` | HUD on the Stage 04A-R build for 67P `@3` and Alpha `@3`. |
| `readiness-cold-start.jpg` | Cold reload of a saved scene, sampled at the same wall-clock times after navigation (about 1, 2.5, 4, 6, 9 and 12 s). Rows: 67P control; 67P with the candidate gate; 67P gate with the shape worker delayed 12 s (released by the 8 s bound); Sagittarius A* gate; ordinary star gate (no essential resource, so no wait). While the gate waits, the page shows its pre-frame state and the HUD clock does not advance. |

## Cold-start measurements (ms from navigation)

`readiness-measurements.json` holds the full timelines.

| Run | First frame | Nucleus or lens complete | Notes |
| --- | --- | --- | --- |
| 67P control, runs 1 and 2 | 1575, 1425 | 6236, 5600 | About 4 s of observation shown without the nucleus |
| 67P gate, runs 0 to 2 | 5840, 5203, 5046 | same frame | `reason: ready` |
| 67P gate, explicit primary display | 7050 | same frame | |
| 67P gate, worker delayed 12 s | 9038 | after 16 s | `reason: timeout`, released at the bound, no errors (rerun after the milestone fix) |
| 67P gate, worker missing | 4509 | 4687 | Synchronous fallback build inside the wait. Observation `visible` was never reached on this path (corrected at the closeout) |
| 67P gate, panorama follower | none | | Gate not applied on a follower; follower draws only when a primary drives it |
| Sagittarius A* control / gate | 1234 / 1362 | 1319 / 1457 | Lensing program already ready at about 1.1 s |
| Ordinary star control / gate | 1444 / 1229 | | No essentials, so the gate does not wait |
| Embedded preview control / gate | 2535 / refused | | The page refuses the candidate outside the isolated timing host |

Closeout reruns on the final source (build `r04s04a-r-closeout`, `numeric/closeout-readiness-coldstart.json`):

| Run | First frame | Nucleus complete | Notes |
| --- | --- | --- | --- |
| 67P gate | 5247 | same frame | `resource-ready`, `reason: ready` |
| 67P gate, worker missing | 7680 | same frame | `resource-ready`; observation `visible` at 7874 ms |
| 67P gate, worker delayed 12 s | 9013 | later | `requested` only, `reason: timeout` |

Across all runs:
- In-session frame interval p95 was 33.4 to 34.4 ms; the maximum was 38.9 ms or less.
- No frames over 50 ms, no slow link calls after the first frame, no page errors.

## Owner preview commands (Windows PowerShell)

How the preview works:
- Each command opens a visible Microsoft Edge window. It is not fullscreen.
- It uses a disposable profile under `artifacts\` and the isolated Stage 04A-R build.
- It seeks to the named point, then plays in real time.
- Close the window to finish; the profile is deleted.
- Nothing touches the installed screensaver or its profile. Run the commands from any folder.

Named points:
- `demo-final`, `join-after`, `early`, `middle`, `late`
- `dwell-final`, `departure-0s`, `departure-2s`, `departure-6s`, `departure-9s`

`--observation <seconds>` sets the visit budget; the default is 360. `--direction inbound` approaches from the other neighbour.

Alpha Centauri `@3`, the join into the tour at the five-minute budget:

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04a-r\review.mjs preview alpha --revision 3 --observation 300 --at join-after
```

Alpha Centauri `@3`, the middle of the ten-minute budget:

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04a-r\review.mjs preview alpha --revision 3 --observation 600 --at middle
```

Alpha Centauri `@3`, the short budget, from the demonstration end:

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04a-r\review.mjs preview alpha --revision 3 --observation 178 --at demo-final
```

Comet 67P `@3`, the join from demonstration into the slow spin:

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04a-r\review.mjs preview 67p --revision 3 --at join-after
```

Comet 67P `@3`, the end of the dwell into departure. Watch the spin come to rest and the angle hold:

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04a-r\review.mjs preview 67p --revision 3 --at late
```

Comet 67P `@3`, inbound:

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04a-r\review.mjs preview 67p --revision 3 --direction inbound --at late
```

Comet 67P `@2` (Stage 04A), for comparison:

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04a-r\review.mjs preview 67p --revision 2 --at late
```

Cold start of a saved 67P observation with the candidate readiness gate. The page reloads one second after the seek:

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04a-r\review.mjs preview 67p --revision 3 --at middle --readiness --reload
```

The same cold start without the gate (control):

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04a-r\review.mjs preview 67p --revision 3 --at middle --reload
```

To regenerate the headless evidence and boards from Git Bash, run `bash DeveloperTools/remediation04-stage04a-r/evidence.sh`, then `python DeveloperTools/remediation04-stage04a-r/boards.py`.
