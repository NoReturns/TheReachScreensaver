# Remediation 04 Stage 01 evidence

Curated evidence for [REACH-V17-REMEDIATION-04-STAGE-01](../REACH-V17-REMEDIATION-04-STAGE-01.md).
All runs were headless in disposable Edge profiles under `artifacts/v17-remediation04-stage01/`.
That folder is gitignored and holds every captured frame and both bundles. No owner
profile, journey or installed build was used.

See **Builds** below for exactly which source each build used.

| Folder | Contents |
| --- | --- |
| `boards/` | Sequence boards and charts. `m03-*`: shader clocks at 1x. `m04-*`: Crab, in the harness and the full app, plus the presentation-gain study. `m11-*`: BlackHolePass wrap. `m13-*`: duplicate catalogue points in the full app. `t01-*`: Magellanic Stream cruise and restore in the full app. |
| `numeric/` | `clock-precision.json` (numerical clock tests), `capture-summary.json` (per-run frame-difference statistics for every harness sequence), raw M11 and Crab gain-study reports |
| `performance/` | Frame-time reports (render plus GPU sync) on the RTX 4080 SUPER through ANGLE D3D11, at 960x540 and 2560x1440 |
| `app/` | Full-app scenario logs: phase, elapsed time and screenshot times for both builds |
| `regression/` | Universe and Screensaver regression logs and the `screensaver-power` route budget |
| `protected-state.json` | Closeout protected-state summary (counts only; the full owner-data fingerprint stays in gitignored `artifacts/`) |
| `stage01-receipt.json` | Results, closeout verification and the SHA-256 of every other tracked evidence file |

## Builds

| Build | Source | Identity |
| --- | --- | --- |
| Harness baseline | `git archive 2f0a713 src` | Universe `2f0a7136c02a6e7464210ff6ec209aa4e3ae2f1c` |
| App baseline (D-H pilot, `BUILD_ID` r04s01-baseline) | `index.html`, `vite.config.ts`, `package.json` and `tsconfig.json` from `2f0a713`, plus the archived `src` (compared identical to `2f0a713` apart from line endings) | Universe `2f0a713` |
| Harness and app candidate (`BUILD_ID` r04s01-candidate) | Universe working tree, committed as `9819c91e2d6d90ec42dfb97932d8fc9f163dc8ae` | A rebuild after the closeout's comment-only correction gave 542 of 542 byte-identical bundle files |

## Reproduce (Windows PowerShell 5.1, from the Screensaver repository root)

Set up paths and export the baseline source (one archive, extracted for the harness and for the app root):

```powershell
$a = 'artifacts\v17-remediation04-stage01'
$t = 'DeveloperTools\remediation04-stage01'
$b = "$a\baseline-app"
New-Item -ItemType Directory -Force "$a\baseline-universe", $b | Out-Null
git -C ..\Universe archive --format=tar -o "$PWD\$a\baseline.tar" 2f0a713 src index.html vite.config.ts package.json tsconfig.json
tar -xf "$a\baseline.tar" -C "$a\baseline-universe"
tar -xf "$a\baseline.tar" -C $b
```

Build the clock harnesses:

```powershell
node "$t\build-harness.mjs" ..\Universe\src "$a\harness-candidate"
node "$t\build-harness.mjs" "$a\baseline-universe\src" "$a\harness-baseline"
```

Run the harness sequences, then the GPU performance plan at both sizes:

```powershell
node "$t\capture.mjs" m03-1x m03-rate m03-epochs belt crab crab-gain blackhole
$env:STAGE01_ANGLE = 'd3d11'; node "$t\capture.mjs" perf
$env:STAGE01_PERF_SIZE = '2560x1440'; node "$t\capture.mjs" perf
Remove-Item Env:STAGE01_ANGLE, Env:STAGE01_PERF_SIZE
```

Run the numerical clock tests:

```powershell
node "$t\clock-precision.mjs" "$a\numeric\clock-precision.json"
```

Link the baseline app root to the Universe checkout's `public` and `node_modules` (temporary junctions):

```powershell
New-Item -ItemType Junction -Path "$b\public" -Target (Resolve-Path ..\Universe\public) | Out-Null
New-Item -ItemType Junction -Path "$b\node_modules" -Target (Resolve-Path ..\Universe\node_modules) | Out-Null
```

Build both app bundles, then remove the junction links (`Delete()` removes the link, not its target):

```powershell
node "$t\build-app-bundle.mjs" $b "$a\app-baseline\dist" r04s01-baseline
node "$t\build-app-bundle.mjs" ..\Universe "$a\app-candidate\dist" r04s01-candidate
(Get-Item "$b\public").Delete(); (Get-Item "$b\node_modules").Delete()
```

Drive the full-app scenarios:

```powershell
node "$t\app-evidence.mjs" stream-cruise red-rectangle-seek r-aquarii-seek ngc404-seek crab-arrival
```

Build the boards and summaries:

```powershell
python "$t\boards.py" "$a\captures" "$a\boards"
python "$t\app-boards.py" "$a\app-captures" "$a\boards"
python "$t\summarize.py" "$a\captures" "$a\numeric\capture-summary.json"
```

Run the read-only protected-state check against the Audit 03 closeout fingerprint:

```powershell
python "$t\protected-state.py" "$a\protected\owner-closeout.json" development\remediation04-stage01\protected-state.json
```

## Notes

- **Crab harness frames**: these render through the production pass chain (half-float target, bloom, OutputPass). A direct 8-bit canvas would round each of the 32 additive copies to zero.
- **Gain study**: `m04-crab-gain-study` was captured with the plain average (gain 1) built in. Its labels are multiples of that average; the candidate ships gain 8.
- **Full-app shots**: each waits two animation frames so it shows a frame rendered after any seek. The `*-seek` scenarios land on the exact arrival boundary in both builds.
- **Native coverage**: there is no native fullscreen or three-monitor evidence. That needs explicit owner authorization.
