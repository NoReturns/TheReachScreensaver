# Audit 02 route analysis reproduction

From the Screensaver checkout, verify D and build D-H from the accepted
Candidate D JSON. This command evaluates the single relocation and does
not run the candidate optimization search.

```powershell
python development/audit02/analyze-routes.py --dh-only
```

Inputs are the accepted `artifacts/v17-audit01-consolidation/audit02-frozen-route.json`
and `route-D.json` and `epoch-evidence.json` under
`artifacts/v17-audit02-route-analysis`. The script pins the frozen and D
file digests and cross-checks the epoch snapshots against the accepted
control. It writes `route-D-H.json`, `comparison-dh.json`,
`directed-legs-dh.csv`, and `dh-verification.json` to the Audit 02 artifact
folder. The [checkpointed receipt](dh-verification.json) records the hashes,
independent round-trip sums, zero-leg indices and changed transitions.

For historical reproduction of A through D, the same script without
`--dh-only` regenerates the original proposals and their charts and tables.
It rewrites their outputs in the Audit 02 artifact folder. The original
analysis used Python 3.14.

For local regeneration of `epoch-evidence.json`, use the sibling Universe
checkout at `09351dae2420c8833362363d6f6d95dcfd76e2c7` and its Node.js
dependencies. The local Audit 01 consolidation must contain the accepted
`final-rebuilt-kernel` directory with `index.json` and `positions.bin`.
The sampler reads those inputs and writes JSON to standard output.

```powershell
node development/audit02/sample-epochs.mjs > artifacts/v17-audit02-route-analysis/epoch-evidence.json
```

Keep the source ephemerides, combined coefficient pack, local audit inputs,
generated candidate files and owner-state fingerprints under the existing
local artifact handling. Only the analysis source and derived D-H
verification receipt are included in this checkpoint.

## Selected D-H candidate replay and windowed validation

Use the isolated Universe branch `codex/reach-v17-audit02-dh` with the
accepted local kernel and its existing Node.js dependencies. From
Screensaver, pass that checkout's full path as `<candidate>`.

For an uninstrumented candidate, set `VITE_REACH_ASTRONOMICAL_PILOT=1`,
`VITE_REACH_LONG_EPHEMERIS=1` and `VITE_REACH_AUDIT02_DH=1` in the build
shell. Set `REACH_KERNEL_INPUT` to the accepted local
`final-rebuilt-kernel` path. Build with Vite's `--outDir` pointing outside
the checkout's default `dist`. Keep `REACH_PACKAGE` unset. The normal
astronomical development host entry point remains
`--reach-dev-astronomy /w` with an absolute, isolated
`REACH_STAGED_JUMP_ROOT`. The instrumented build below is for the review
capture only.

```powershell
node development/audit02/replay-dh.mjs <candidate>
node development/audit02/replay-dh.mjs <candidate> --control
node development/audit02/build-visual.mjs <candidate> dh
node development/audit02/build-visual.mjs <candidate> 4g
node development/audit02/capture-dh.mjs
```

The visual build reuses the Stage 4G artifact's development hook and the
CDP helper under `artifacts/v17-integration/tools`. The capture runner
launches a copy of the Stage 4G fixture host in `/w`, with a separate
profile per variant. It records the ordinary workload before each launch.
It keeps the original renderer cadence and timing for the full-duration
Hercules A approach and labels accelerated samples separately. Run on the
ordinary owner desktop. Physical fullscreen and three-monitor validation
require separate session authorization.

The runner prints the local evidence directory. Pass that directory to
`make-gallery.py` and `summarize-windowed.py` for review. The raw desktop
process inventory, coefficient files, profiles and protected-state
fingerprints stay under ignored artifacts.
