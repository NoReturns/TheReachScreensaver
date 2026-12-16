# 1. Executive release-readiness assessment

## Bottom line

V18 has a **large, well-documented body of accepted isolated work**, but **no coherent installable V18 release candidate exists today**. Installed production remains **V17.1 Local RC3** with **250** destinations. Every V18 destination batch, cosmic-structure upgrade, Saturn ring reconstruction, large-scale rendering stage, and timing-configuration infrastructure is **checkpointed in Git** (or local artifacts) **without production wiring**, **without owner native-display certification**, and **with unresolved scientific redistribution** for key Sloan and Coma data paths.

The **shortest technically responsible path** to a public release candidate is therefore **not** “finish more science,” but a **narrow integration and validation campaign** on an **owner-approved roster subset**, preceded by **explicit scope decisions** and **pre-integration corrections** called out in this audit.

## Readiness by layer

| Layer | Status | Notes |
|---|---|---|
| **Isolated scene quality** | Strong for authorized batches and cosmic pilots | Batches 1–3 closed with owner visual acceptance (Batch 3 technical review by Aster not separately recorded). Sloan/Boötes/Coma/Saturn S1+S2 have Aster acceptance at fixture level. |
| **Production integration** | Not started for V18 expansion | Ordinary production build excludes Saturn traverse modules (verified in S2 records). V18 flags default off; recipes remain `candidate`. |
| **Installed / distributable package** | V17.1 RC3 only | No V18 host publish or bundle pin exists in roadmap closeout. |
| **Journey / checkpoint contracts** | Partially prepared | Timing infrastructure accepted isolated; historical executable recipe retention **not** implemented. Route expansion implies token renumbering and migration testing. |
| **Native host (3× displays, ordinary workload)** | Largely uncertified for V18 | SAT-07 and repeated stage records flag 14,054,400 px and WebView2 gap. |
| **Scientific redistribution** | Mixed | DESI favourable for Boötes/Coma preparation paths; **SDSS DR8 / astroML Sloan context not cleared**; mixed Coma table rights held; Planck/CMB packaging not started. |
| **Finale (CMB, horizon, Journey Home)** | Research only | Feasibility study exists; no implementation authorization on roadmap. |

## Shortest responsible path (conceptual)

1. **Owner scope decision:** minimum coherent V18 vs complete V18 including finale commitments ([finale-scope-options.md](finale-scope-options.md)).
2. **Destination lock:** adopt integration roster from [destination-reconciliation.md](destination-reconciliation.md) — do **not** auto-promote conditional planning candidates.
3. **Pre-integration gates:** redistribution clearance for any shipped survey-derived population; recipe-revision compatibility decision; preparation-stall investigation plan for integrated builds.
4. **Staged integration** ([integration-release-plan.md](integration-release-plan.md)): infrastructure → roster/route → upgrades → batches → Saturn → cosmic populations → packaging.
5. **Consolidated native acceptance** on owner displays (3840×2160, 2560×1440, 1920×1080) under ordinary desktop workload — **not** substituting headless runs.
6. **Release candidate build** (host publish + web bundle + attribution manifests) after blockers cleared ([release-blockers.md](release-blockers.md)).

## What can defer without blocking a *minimum* V18 RC

- Full **300-destination** planning ceiling and most **conditional** register entries (24).
- **Tabby's Star** (owner-supported but unbuilt).
- **Local Sheet / Galactic Filament** (explicitly deferred 05B-4).
- **Generalized Saturn full-annulus particulate system** beyond bounded **Treatment C** corridor (see Saturn recommendation).
- **Journey Home** and **finale** landmarks (unless owner selects Scope B).
- **Post-release** SAT-01–06 refinements if owner accepts documented limitations at integration.
- **Stellar renderer overhaul** (future authorization).

## What requires owner decisions before integration proceeds

- Final **destination count** and ordering (especially deep conditional detours: SSA22, SPT2349-56, JADES-GS-z14-0).
- **Finale cosmology convention** (H0=67.4 radiation-inclusive vs catalogue H0=70) if finale is in scope.
- **Sloan data path:** retain private SDSS fixture vs DESI-based reselection (05B-1 rejected full Sloan replacement).
- **Saturn:** ship Treatment C with deferred SAT register vs delay Saturn upgrade.
- **Native fullscreen validation sessions** (explicit authorization per AGENTS.md policy).
- **Public redistribution** posture for DESI-derived packs and any mixed-source Coma assets.

## Risk summary

| Risk | Severity |
|---|---|
| Route/checkpoint migration breaking saved journeys | High if integration skips isolated migration fixtures |
| First-use GPU/JS compilation stalls in production WebView2 | High — open from Stage 03 / Coma / Bootes records |
| Licensing breach if SDSS or mixed Coma layers ship | High — legal/product |
| Native memory pressure on 3×4K under ordinary workload | Medium–High — unmeasured for V18 candidates |
| Scope creep from ~300 milestone or conditional register | Medium — process |

**Conclusion:** V18 is **development-complete for a defined isolated inventory**, **not release-ready**. Proceed to Aster review and owner scope selection; next work should be **integration stage 0** (scope lock + blocker resolution plan), not new destination implementation.