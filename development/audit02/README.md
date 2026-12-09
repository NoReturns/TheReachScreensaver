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
