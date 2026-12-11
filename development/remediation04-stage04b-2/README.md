# Remediation 04 Stage 04B-2 - review package

This is the ZIP-ready review package for [the Stage 04B-2 report](../REACH-V17-REMEDIATION-04-STAGE-04B-2.md).

Stage 04B-2 is technically closed for isolated development. Nothing is staged or committed. Production endpoint approval
and owner visual acceptance are pending. To review the candidates yourself, see [Destination Planner](#destination-planner).

How the material was produced:
- Every image and clip was captured headlessly from the frozen Stage 04B-2 development build (`stage04b-2-final`).
  Its Universe source digest is `be695fba…f553` (report section 2).
- Captures ran in disposable Edge profiles under `artifacts/`. They used the D-H isolated timing route, the
  `screensaver-power` profile and a per-run observation-budget override. Revision 2 runs also used synthetic
  in-process review approval of the `candidate-04b-2` channel.
- No native fullscreen session ran. No installed package, Windows setting or owner profile was used.
- Everything here is evidence for review. It is not owner acceptance.

| Folder | Contents |
| --- | --- |
| `visual-review/` | One board per encounter (JPEG), a maximum-budget board, an inbound board for HR 8799 and WR 140, and nine short motion clips (animated WebP, captured in real time at 4 fps). |
| `numeric/` | `stage04b-2-report.json` (the focused test's measurements), `director-golden-r-comparison.json` (278 walks against `3b946ea`) and `perf-m12.json` (matched revision 1 and revision 2 frame timing for the Radcliffe Wave, the Africa Nebula and 3C 75). |
| `regression/` | One log per command of the bounded regression campaign, plus the 04B-1 rollback fixture. The last line of each log is the exit code. |
| `protected-state.json` | The read-only protected-state summary at the review gate. |

## Visual review

Every board has the same layout. Each row is one run: demonstration middle, demonstration end, the join (0.5 s
into the dwell), early, middle and late dwell (10, 50 and 90 % of the actual dwell), the end of the dwell, and
departure at 0, 2 and 6 s.

Rows on each encounter board:
1. Revision 1 (accepted) at the 360 s budget. Its dwell is a still frame.
2. Revision 2 (candidate) at the 360 s budget.
3. Revision 2 at the short 60 s budget. Its actual dwell is 2 to 12 s.
4. Revision 2 at the long 1800 s budget, about 29 minutes of dwell.

`maximum-budget.jpg` gives each encounter's revision 2 run at the 3600 s maximum, about 59 minutes of dwell.
Use it to check for accumulation or drift late in a long dwell.

| File | Watch for |
| --- | --- |
| `hr8799-board.jpg` | The four planets keep orbiting on the same ellipses, with the camera still. All four stay visible and clear of the card. |
| `wr140-board.jpg` | The dust shells keep forming and moving outward with no reset. The 12° reframe moves the shells clear of the card. |
| `radcliffe-board.jpg` | The wave holds its 40-million-year model state while the camera turns slowly, up to 36°, about Galactic north. |
| `threec75-board.jpg` | Gas keeps flowing out along both jet pairs. Jet lengths, bends and the meeting point stay fixed. |
| `africa-board.jpg` | The remnant holds its 2025 observed state while the camera turns, up to 30°. |
| `maximum-budget.jpg` | No growth, emptying or texture degradation at 59 minutes. |
| `inbound.jpg` | HR 8799 and WR 140 approached from the other neighbour (their final camera pose depends on direction). |
| `motion-hr8799-join.webp`, `motion-wr140-join.webp`, `motion-threec75-join.webp` | Early dwell starting 0.5 s after the join. The boards show frames from each side of the boundary. |
| `motion-wr140-late-cycle-late.webp` | Shells still forming and moving outward at 27 minutes. |
| `motion-threec75-early-flow-blend.webp`, `motion-threec75-late-flow-late.webp` | The two blended flow phases: continuous outflow without stepping, early and at 53 minutes. |
| `motion-hr8799-late-orbits-late.webp` | The orbits at 53 minutes, on the same paths as at the join. |
| `motion-radcliffe-dwell-to-departure.webp`, `motion-africa-dwell-to-departure.webp` | The camera turn eases into departure. |

## Destination Planner

From Screensaver, run:

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1
```

1. Select **TO**: HR 8799, WR 140, Radcliffe Wave, 3C 75 or Africa Nebula.
2. Choose **DEV RECIPE**. `l-v17-<encounter>@2 (candidate-04b-2)` is the candidate; `@1` is the accepted recipe.
3. Pick **APPROACH FROM** (either neighbour).
4. Set **OBSERVATION (s)**, for example 60, 360, 1800 or 3600. The budget includes the 48 to 58 s demonstration.
5. Click **Preview recipe**. A window opens at the demonstration. Its title shows the active recipe and channel.
   Close the window to finish.

Each run uses a fresh isolated review journey under `artifacts\destination-jump\review-sessions`. Nothing touches
the installed screensaver or its profile.

The review bundle under `artifacts\destination-jump\recipe-host` was rebuilt from the closeout source.
Rebuild the web bundle after a source change. Build the host first if its local output is missing:

```powershell
dotnet build .\TheReachScreensaver.csproj -o .\artifacts\destination-jump\recipe-host
```

```powershell
node .\DeveloperTools\build-reach-timing-bundle.mjs .\artifacts\destination-jump\recipe-host
```

### Browser preview commands (alternative)

Each command opens a visible Edge window, not fullscreen, with a disposable profile and the frozen review build.
It seeks to the named point, then plays in real time. The default is the archived pre-correction bundle.
To see the corrected card, set `$env:STAGE04B2_DIST = 'artifacts/destination-jump/recipe-host/dist'` from Screensaver first. Options: `--revision 1|2`, `--observation <seconds>`,
`--direction inbound`, and `--at` one of `start`, `demo-middle`, `demo-final`, `join-after`, `early`, `middle`,
`late`, `dwell-final`, `departure-0s`, `departure-2s` or `departure-6s`.

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04b-2\review.mjs preview hr8799 --revision 2 --observation 600 --at start
```

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04b-2\review.mjs preview wr140 --revision 2 --observation 600 --at start
```

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04b-2\review.mjs preview radcliffe --revision 2 --observation 600 --at start
```

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04b-2\review.mjs preview threec75 --revision 2 --observation 600 --at start
```

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04b-2\review.mjs preview africa --revision 2 --observation 600 --at start
```

Long-dwell check (late in a 59-minute dwell):

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage04b-2\review.mjs preview threec75 --revision 2 --observation 3600 --at late
```

## Independent closeout

- The original review evidence is preserved. All 542 frozen-bundle manifest entries matched. The captures
  predate the WR 140 card correction. The rebuilt Planner shows "Repeating orbital and dust-shell cycle"
  for revision 2 and preserves the original revision 1 wording.
- HR 8799 retains the held overview and modeled orbit. Radcliffe holds its labeled 40 Myr model cutoff.
  Africa holds its reconstructed 2025 endpoint with the existing year row. 3C 75 retains illustrative
  blended flow. Owner visual review includes planet scale, shell framing, endpoint compositions and
  fine texture morphing.
- The Radcliffe and Africa join clips were overwritten. The retained clips are departure clips. The boards
  and numerical checks cover both joins and held endpoints. The lost clips were not regenerated. New
  capture and WebP identities include encounter, revision, direction, budget and phase. Duplicate paths
  fail before writing. Use a fresh `--tag` for a retake.
- A nine-second Radcliffe probe did not reproduce the reported arrival spikes. Their cause remains unresolved
  and no material regression was demonstrated. Stage 06 retains the correlated arrival check if spikes recur,
  native startup and physical panorama, production rollback and memory acceptance, and the lens fixtures.
- Both WR 140 DOM checks, capture and WebP collision checks, Planner discovery and 32 candidate plans,
  typecheck and isolated builds passed. The final read-only check matched 11,987 protected files and
  105/105 installed manifest entries, with zero unreadable files or marker hits. See
  [the closeout](../REACH-V17-REMEDIATION-04-STAGE-04B-2.md#13-independent-closeout) for exact fingerprints
  and evidence paths.
