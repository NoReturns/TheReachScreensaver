# Remediation 04 Stage 03 evidence

This folder holds the compact evidence for
[REACH-V17-REMEDIATION-04-STAGE-03](../REACH-V17-REMEDIATION-04-STAGE-03.md). Bulk frames,
disposable builds and logs are in `artifacts/v17-remediation04-stage03/`, which is
gitignored.

| Path | Content |
| --- | --- |
| `numeric/recipe-golden-3b946ea.json` | Gate A historical output from the accepted Universe `3b946ea` tree. It holds the pose hashes of all 137 spatial recipes, the Alpha Centauri and Sagittarius A* executable classes, and the real-director walks for the three pilots. |
| `numeric/recipes-report.json` | `test-reach-recipes.mjs` report: the registry, golden comparison, restores, coexistence, dwell measurements, review isolation, follower sync and timing invariants. |
| `numeric/captures.json` | Per-capture phase state, observation turn, link counts, readiness and errors, condensed from the review records. |
| `boards/<pilot>-<direction>-sequence.jpg` | Revision 2 authored sequence. Its numeric output is identical to revision 1. |
| `boards/<pilot>-<direction>-observation.jpg` | Revision 1 static hold (top) against the revision 2 living observation (bottom). |
| `regression/` | Logs from `DeveloperTools/remediation04-stage03/regression.sh`. |
| `protected-state.json` | Read-only protected-state summary. |
| `closeout/recipes-report.json` | Closeout rerun of `test-reach-recipes.mjs`, including section D2 (independent spatial camera revisions). |
| `closeout/rotation-rate.json` | Effective 67P observation rotation rate after whole-turn rounding, for short, ordinary and long dwells. |
| `closeout/fingerprints.json` | sha256 of the committed Universe sources and the Stage 03 candidate bundle, and the capture archive inventory. |
| `closeout/regression/` | Closeout regression logs. |
| `closeout/protected-state.json` | Closeout read-only protected-state summary. |

Labels used in the report:
- **Observed**: a measurement or a test.
- **Automated comparison**: a hash or numeric equality.
- **Code finding**: established from the source.
- **Artistic judgment**: a reading of the frames. It is not owner acceptance.
- **Pending owner acceptance**: everything visual.

## Tools (`DeveloperTools/`)

- `test-reach-recipes.mjs` runs the Gate A and Gate B regression (deterministic; no browser).
- `remediation04-stage03/recipe-golden.mjs` writes historical output from any Universe tree.
- `remediation04-stage03/review.mjs` has three modes, all in a disposable Edge profile on the
  isolated `reach-astronomy.example` origin:
  - `capture`: headless stills;
  - `reveal`: headless real-time readiness;
  - `preview`: a visible window for review.
- `remediation04-stage03/boards.py` builds the boards from the captures.
- `remediation04-stage03/regression.sh` runs the focused regression (Git Bash).
- `remediation04-stage03/protected-state.py` runs the read-only owner-state check.
- `remediation04-stage03/rotation-rate.mjs` evaluates the 67P observation rotation rate
  (closeout).
- `remediation04-stage03/fingerprints.py` writes the closeout source and evidence
  fingerprints.

Evidence notes (closeout):
- The `reveal` runs were stopped once readiness was recorded. They are not complete
  approach-to-arrival traversals.
- Historical visual comparisons use revision 1 in the candidate build.
- Browser restore comparisons allow about 0.2 s of elapsed time.
- The follower test is a Node `BroadcastChannel` contract test, not a physical
  panorama renderer test.
- `test-reach-lens-pilot` fixtures remain outstanding.
- `review.mjs` is headless in `capture` and `reveal` modes. Only the explicit
  `preview` mode opens a visible window.

None of them touches the installed screensaver, owner WebView2 data, the owner journey or
the Windows screensaver selection. The preview is an ordinary browser window, not native
fullscreen, and you close it yourself.

## Preview commands (Windows PowerShell)

Build the candidate development bundle once, from the uncommitted Universe tree:

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage02\build-app-bundle.mjs C:\Storage\Universe C:\Storage\Screensaver\artifacts\v17-remediation04-stage03\app-candidate\dist stage03-candidate
```

Open a pilot at a named point. The page waits for startup readiness, then seeks with the
voyage held, then plays in real time from that point. Close the window to finish.

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage03\review.mjs preview 67p --direction outbound --revision 2 --at join-after
```

Options:
- `--revision 1` is the accepted historical recipe (static hold after the sequence).
  `--revision 2` is the Stage 03 candidate (living observation).
- `--direction outbound` or `--direction inbound`.
- `--observation <seconds>` sets the fixed visit budget (default 360, so the dwell is
  360 minus the demonstration).

Points for `--at`:

| Pilot | Sequence points | Observation and departure points |
| --- | --- | --- |
| `67p` | `demo-start`, `shot-1`, `shot-2`, `shot-3`, `shot-4`, `demo-final` | `join-after`, `early`, `middle`, `late`, `dwell-final`, `departure-2s`, `departure-6s` |
| `alpha` | `demo-start`, `approach-a`, `observe-a`, `retract-a`, `cross-to-b`, `approach-b`, `observe-b`, `retract-b`, `final-overview`, `demo-final` | as above |
| `sgra` | `demo-start`, `face-on`, `oblique`, `edge-on`, `strong-lensing`, `return-edge-on`, `return-oblique`, `return-face-on`, `demo-final` | as above |

Examples:

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage03\review.mjs preview alpha --direction inbound --revision 2 --at final-overview
```

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage03\review.mjs preview sgra --direction outbound --revision 1 --at middle
```

Headless stills (the same points; add `--restore` for reload restores at `shot-2`,
`cross-to-b`, `strong-lensing` and `middle`):

```powershell
node C:\Storage\Screensaver\DeveloperTools\remediation04-stage03\review.mjs capture sgra --direction outbound --revision 2 --restore
```

```powershell
python C:\Storage\Screensaver\DeveloperTools\remediation04-stage03\boards.py
```

Deterministic regressions:

```powershell
node C:\Storage\Screensaver\DeveloperTools\test-reach-recipes.mjs
```

```powershell
& "C:\Program Files\Git\bin\bash.exe" C:\Storage\Screensaver\DeveloperTools\remediation04-stage03\regression.sh node
```

The review page uses these development URL parameters:
- `reachRecipeChannel=candidate`;
- `reachEndpointReview=<recipe@revision>`;
- the separate review route `development:v17-timing-review`, with its own checkpoint key.

The parameters are honored only in the D-H development bundle with a timing profile in
screensaver mode. Otherwise the page refuses to start. The production approved-endpoint
registry stays empty.
