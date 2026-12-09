# Reach V17 Audit 02 acceptance and checkpoint

December 9, 2026. Aster accepted Audit 02 at the report and route-data
level. Aster independently verified the four original candidate JSON files
against the frozen Audit 01 scientific coordinates, including destination
identities, jump mappings, exact reverse sequences, directed-leg continuity
and recomputed distances. Curated Exploration is the preferred architecture.

The additional D-H review independently reproduced D's
2.8008631149637026e24 km and D-H's 2.838910461285725e24 km frozen round
trips. D-H is 2.526446% below V17 control and 1.358415% above D. Each has
250 identities, 498 directed legs, ten zero-distance directed legs and the
same token-map digest. D-H differs by moving Hoag's Object from outbound
stop 226 to stop 249. Three outbound edges and their mirrors change.
See the [analysis](REACH-V17-AUDIT-02-ROUTE-ANALYSIS.md),
[transition register](REACH-V17-AUDIT-02-TRANSITION-COMPATIBILITY.md) and
[verification receipt](audit02/dh-verification.json).

## Checkpoint scope

| Repository | Local checkpoint |
| --- | --- |
| Screensaver | Accepted Audit 01 closeout, ordinary-workload performance policy and test plan, Audit 02 analysis, transition register and reproduction tooling, D-H verification receipt and roadmap changes. |
| Universe | Ordinary-workload memory and performance acceptance policy in `AGENTS.md`. |

The owner explicitly authorized separate local commits. The Universe
checkpoint inventory is exactly `M AGENTS.md`. The Screensaver checkpoint
inventory is:

```text
M AGENTS.md
M development/REACH-DEVELOPMENT-ROADMAP.md
M development/REACH-V17-AUDIT-01-FINAL-CONSOLIDATION.md
M development/REACH-V17-AUDIT-01-PERFORMANCE.md
M development/REACH-V17-AUDIT-01-ROADMAP-PROPOSAL.md
A development/REACH-V17-AUDIT-02-CHECKPOINT.md
A development/REACH-V17-AUDIT-02-ROUTE-ANALYSIS.md
A development/REACH-V17-AUDIT-02-TRANSITION-COMPATIBILITY.md
A development/audit02/README.md
A development/audit02/analyze-routes.py
A development/audit02/dh-verification.json
A development/audit02/sample-epochs.mjs
```

The narrow D-H run reproduced its outputs byte for byte and preserved the
four original route JSON digests. The Stage 4G epoch sampler reproduced
the captured input. No playback sessions ran for this checkpoint. Audit 02's
earlier owner-state verification covers the original analysis
[protected-state receipt](../artifacts/v17-audit02-route-analysis/protected-state-verification.json).

Restricted ephemeris source data, the combined coefficient pack and raw
owner fingerprints remain local. The
[Audit 01 production gates](REACH-V17-AUDIT-01-FINAL-CONSOLIDATION.md#production-acceptance-gates)
remain open, including card review, numerical and source modernization,
redistribution, physical performance and acceptance, and production mileage
and journey migration. The installed V17 route and the Stage 4G development
checkpoint remain the controls for later comparisons.

## Owner decision and subsequent review

Explicit owner selection of D or D-H opens isolated integration. The
isolated build needs its own itinerary version and journey key. Use the
existing timing rules and record the actual timing totals. Replay the
selected route through all directions and supported checkpoint phases and
verify historical V17 against its accepted receipt. Execute the transition
register with sampled frames and contiguous sequences, and use the
ordinary-workload performance protocol for matched captures of the selected
candidate and control. Physical fullscreen and three-monitor sessions need
their own authorization.

Audit 02 data acceptance covers route structure and frozen geometry.
Runtime timing, checkpoint behavior, restoration, native modes,
transition images, and performance await isolated validation. Give Aster
and the owner the isolated integration evidence and proposed roadmap update
for review before canonical promotion.
