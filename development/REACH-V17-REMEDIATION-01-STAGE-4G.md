# Reach V17 Remediation 01, Stage 4G checkpoint

On December 9, 2026, Aster accepted Stage 4G for continued local development
based on the completion report and sampled screenshots. That review did
not independently execute the raw receipts, certify all screenshot pairs,
or constitute owner visual, performance or production acceptance. All
outstanding information-card entries remain open.

| Repository | Accepted Stage 4F base | Local Stage 4G checkpoint |
| --- | --- | --- |
| Universe | `ca94bd17fd4044b503187d24b61b504ca953a411` | `09351dae2420c8833362363d6f6d95dcfd76e2c7` |
| Screensaver | `e0c0ccb33bb05a95a9d3df2c4b234d9b56eadbad` | This commit |

Promotion verified the 13 candidate file hashes and the accepted patch
SHA-256 `92ebf4e2b465e7343e9bf457a14e2cddd0ef603c238df26419b665904fa576ec`.
Universe carries the accepted implementation and an additional build-only
guard for the restricted coefficient pack. Source-lock metadata and the
local generation and acquisition scripts are in
`Universe/scripts/reach-ephemeris`. Raw inputs, generated coefficients and
local build output remain outside both indices. The accepted pack SHA-256
is `8e5f9dbc6cc90dce77348161cc5f6c79d0ef4d08164b74e486c76124af5f5c2a`.
The host commit records acceptance and the assembly boundary.

The fresh numeric and restoration run passed 39 natural providers, 380
Earth-relative comparisons, 210 parent-relative comparisons and the
498-leg shadow calculation. Installed and rollback manifests were
rehash-verified read-only, and the protected-state receipt reproduced.
The full V17 replay matched the accepted receipt byte for byte.

[Accepted isolated report](../artifacts/v17-remediation-stage4g/REACH-V17-REMEDIATION-01-STAGE-4G.md) /
[Technical consolidation](REACH-V17-AUDIT-01-FINAL-CONSOLIDATION.md) /
[Owner visual register](REACH-V17-AUDIT-01-CARDS.md)
