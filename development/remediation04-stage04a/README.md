# Remediation 04 Stage 04A - evidence package

ZIP-ready review package for [the Stage 04A report](../REACH-V17-REMEDIATION-04-STAGE-04A.md). Every image and clip here was captured
headlessly from isolated development builds. They used disposable Edge profiles under `artifacts/` and the D-H isolated timing
route with synthetic review approval. No native fullscreen session ran. No installed package, Windows setting or owner profile
was used.

| Folder | Contents |
| --- | --- |
| `visual-review/` | Boards (JPEG), full-resolution key stills (1280x720 JPEG) and short motion clips (animated WebP, 4 fps real time, played at 4x). |
| `inventory/` | `AUTHORED-INVENTORY.md` (139 rows, generated) and `authored-inventory.json`. |
| `numeric/` | Stage 04A test report, recipe golden report, director golden comparison, 67P cold-restore readiness, route budgets, capture index. |
| `regression/` | One log per focused regression command; the last line is the exit code. |
| `protected-state.json` | Read-only owner-state comparison against the Stage 03 closeout fingerprint. |

## Visual review

| File | What it shows |
| --- | --- |
| `hud-67p-before-after.jpg` | 67P `@2`: cruise, demonstration, observation, observation ending, departure. Stage 03 (top), Stage 04A (bottom). |
| `hud-alpha-before-after.jpg` | Alpha: Stage 03 `@2` (top) and Stage 04A `@3` (bottom). The demonstration keeps its shot labels. |
| `hud-sgra-before-after.jpg` | Sagittarius A* `@2`, before and after. |
| `hud-ordinary-before-after.jpg` | Ordinary stop (Sirius A, `star:c29786`): unchanged. |
| `alpha-r3-outbound-tour.jpg`, `alpha-r3-inbound-tour.jpg` | `alpha-binary@3`: demonstration end, join, approach, Alpha A hold, mid-observation restores, cross, Alpha B, overview, departure. |
| `alpha-r2-outbound-reference.jpg` | Retained Stage 03 `alpha-binary@2` with the same budget, for comparison. |
| `sgra-r2-outbound-confirmation.jpg`, `sgra-r2-inbound-confirmation.jpg` | `sagittarius-a@2` retained unchanged. |
| `readiness-67p-cold-restore.jpg` | Page reload inside the 67P dwell. Captions list the milestones reached by each frame: Stage 03 vocabulary (top), Stage 04A (bottom). |
| `alpha-r3-*.jpg`, `alpha-r2-middle-reference.jpg`, `67p-r2-observation-hud.jpg`, `sgra-r2-middle.jpg` | Full-resolution stills. |
| `motion-alpha-r3-join.webp`, `motion-alpha-r3-alpha-a.webp`, `motion-alpha-r3-cross.webp` | Join into the tour, the Alpha A hold (rig rotation), the cross to Alpha B. |
| `motion-sgra-r2-middle.webp`, `motion-67p-r2-middle.webp` | Retained pilots in real time. |

## Owner preview commands (Windows PowerShell)

These open a visible Microsoft Edge window. It uses a disposable profile under `artifacts\` and the isolated Stage 04A build,
seeks to the named point, then plays in real time. Close the window to finish; the profile is deleted. Nothing touches the
installed screensaver or its profile. Run them from any folder.

Alpha Centauri `@3`, at the Alpha A hold:

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04a\review.mjs preview alpha --revision 3 --at alpha-a
```

Alpha Centauri `@3`, from the join after the demonstration (watch the move toward Alpha A):

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04a\review.mjs preview alpha --revision 3 --at join-after
```

Alpha Centauri `@3`, the cross to Alpha B, inbound:

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04a\review.mjs preview alpha --revision 3 --at cross-25 --direction inbound
```

Alpha Centauri `@2` (retained Stage 03 candidate), for comparison:

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04a\review.mjs preview alpha --revision 2 --at middle
```

67P `@2` with the new HUD, near the end of the observation:

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04a\review.mjs preview 67p --revision 2 --at observation-ending
```

Sagittarius A* `@2`:

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04a\review.mjs preview sgra --revision 2 --at middle
```

Points: `join-after`, `to-a`, `alpha-a-early`, `alpha-a`, `alpha-a-late`, `cross-25`, `cross-50`, `cross-75`, `alpha-b`,
`to-overview`, `overview`, `dwell-final`, `demonstration`, `observation`, `observation-ending`, `middle`, `departure-2s`.
Options: `--direction outbound|inbound`, `--observation <seconds>` (default budget 554 s), `--size 1280x720`,
`--build stage03` (the Stage 03 bundle, for the HUD "before").

## Regenerating

From `C:\Storage\Screensaver\DeveloperTools\remediation04-stage04a` in Git Bash: `bash evidence.sh` (captures),
`python boards.py` (this folder's boards), `node inventory.mjs`, `bash regression.sh`, and
`python protected-state.py <full json> <summary json> <baseline json>` (read-only).
