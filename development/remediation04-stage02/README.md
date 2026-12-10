# Remediation 04 Stage 02: curated evidence

Report: [`../REACH-V17-REMEDIATION-04-STAGE-02.md`](../REACH-V17-REMEDIATION-04-STAGE-02.md).

This folder holds compact, reviewable evidence. Bulk data (builds, raw traces, CPU
profiles, frame captures) stays in the gitignored
`artifacts/v17-remediation04-stage02/`.

All measurements are headless Edge with ANGLE D3D11 in disposable profiles on the
isolated `reach-astronomy.example` origin. No native fullscreen run took place, and
no owner data was used.

## Contents

| Path | What it holds |
| --- | --- |
| `stage02-receipt.json` | Universe and Screensaver heads and branches; SHA-256 and Git blob id of every Universe file changed since the Stage 01 close (`9819c91`); SHA-256 of every file in this folder; build `index.html` hashes |
| `protected-state.json` | Read-only owner-state comparison against the Stage 01 close-out baseline (section 15) |
| `regression/` | Section 14 logs (`r04s02-*.txt`, `universe-*.txt`) and `route-budget.json` |
| `performance/app-runs-summary.json` | Per-run summary of every app scenario: first frame, steady statistics, slow calls, windowed GPU/draw data, readiness milestones |
| `performance/lens-summary-dev7.json` | Six lensing encounters × outbound/inbound/arrival × two builds (section 6.3) |
| `panorama/panorama-summary.json` | Simulated three-display runs: per-page intervals, readiness, slow calls, process memory; ephemeris buffer census (sections 8 and 9) |
| `numeric/red-rectangle-uniform-traces.json` | StarPoints suppression uniform traces for candidate, `prem13` and `nosupp` in both directions (section 12) |
| `numeric/pulsar-*`, `numeric/ambient-*` | Pulsar draw/CPU/GPU reports and matched-image pixel comparison; ambient blend-window reports (sections 10 and 11) |
| `numeric/lifecycle-results.json` | Closeout: 24 deterministic lifecycle checks on the real Engine and encounter view (report section 14.1) |
| `boards/` | Red Rectangle approach boards, waist zoom and hold spot; pulsar matched board (baseline, candidate, difference ×16) |

## Builds

All bundles are built by `DeveloperTools/remediation04-stage02/build-app-bundle.mjs`
with the D-H pilot and long ephemeris enabled, into
`artifacts/v17-remediation04-stage02/app-<name>/dist`:

| Name | Source |
| --- | --- |
| `baseline` | Universe `9819c91` (Stage 01 close) |
| `candidate` | Universe `9819c91` plus the uncommitted Stage 02 changes (receipt hashes) |
| `prem13` | Universe `2f0a713` (before the Stage 01 M13 gate); section 12 only |
| `nosupp` | Candidate with only the M13 gate expression disabled; test-only, built under `artifacts/`, never in a repository; section 12 only |

## Reproduce (from the Screensaver root, Git Bash)

```
node DeveloperTools/remediation04-stage02/build-app-bundle.mjs ../Universe artifacts/v17-remediation04-stage02/app-candidate/dist r04s02-candidate
cd DeveloperTools/remediation04-stage02
node app-perf.mjs cygx1-from-v404 --trials 5 --warm --tag rep5
node app-perf.mjs a0620-arrival --trials 3 --tag final
node app-perf.mjs lens-einsteincross-outbound --tag dev7
node panorama-perf.mjs a0620-approach-40s --builds baseline,candidate --followers 2 --tag dev9
node buffer-census.mjs candidate 2
python trials.py ../../artifacts/v17-remediation04-stage02/perf/a0620-arrival-final
bash regression.sh
cd ../..
python DeveloperTools/remediation04-stage02/protected-state.py artifacts/v17-remediation04-stage02/protected/owner-stage02.json development/remediation04-stage02/protected-state.json artifacts/v17-remediation04-stage01/protected/owner-closeout.json
node DeveloperTools/remediation04-stage02/lifecycle-test.mjs ../Universe/src development/remediation04-stage02/numeric/lifecycle-results.json
cd DeveloperTools/remediation04-stage02
node app-perf.mjs fault-hold --builds candidate --tag closeout
node app-perf.mjs fault-noparallel --tag closeout
node app-perf.mjs fault-context --tag closeout
node app-perf.mjs fault-layer-hold --builds candidate --tag closeout
node panorama-perf.mjs africa-arrival --builds candidate --followers 2 --tag closeout
cd ../..
python DeveloperTools/remediation04-stage02/curate.py
```

Closeout fault runs inject `fault.js` (held program completion, hidden parallel
compilation, WebGL context loss); `app-runs-summary.json` includes their `fault-*`
records.

Scenario names are defined in `scenarios.mjs`. `app-perf.mjs` defaults to both
`baseline` and `candidate`, alternating build order per trial.
