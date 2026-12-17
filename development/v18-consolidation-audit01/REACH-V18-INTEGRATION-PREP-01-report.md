# REACH-V18-INTEGRATION-PREP-01

Journey migration, recipe compatibility, scientific packaging preparation  
**Date:** 16 December 2026  
**Repository checkpoints:** Screensaver `366c2e1`, Universe `3eec246`  
**Authorization:** Stage 1 integration preparation only. Stop before production integration.

## 1. Journey migration test results

**Harness:** `DeveloperTools/test-reach-v18-migration-prep.mjs`  
**Record:** [REACH-V18-INTEGRATION-PREP-01-migration-results.json](REACH-V18-INTEGRATION-PREP-01-migration-results.json)  
**Verdict:** `pass_with_documented_gaps` (11 pass, 4 expected fail-closed, 0 unexpected failures)

| Area | Result |
|------|--------|
| V17 control route | 250 stops; jump tokens 0–249 unchanged; turnaround token 176 = Hercules A |
| Expanded candidate order | 257 stops; `iapetus > atlas3i > halley` |
| Batch recipes | All seven `recipeId@1` executable as `candidate`; unknown revision fails closed |
| Observation restore | Boötes, Sloan, 67P, Hercules A checkpoints restore on control route |
| Departure / cruise | Mars → Phobos leg captures and reloads |
| Outbound / inbound | Mid-voyage checkpoint reload on Jupiter leg |
| **Route expansion** | **At-rest and in-flight saves on 250-stop journeys do not reload on 257-stop route** (fail-closed) |
| Version gate | `cycleItineraryVersion` mismatch rejects (intended) |
| Historical registry | Revision map stable across test run |

**Regression:** `Universe/scripts/test-reach-journey.mjs` — all legacy migration suites **PASS**.  
**Batch 3:** `DeveloperTools/v18-batch03/validate.mjs` — **20/20 PASS**.

## 2. Historical recipe compatibility verdict

| Check | Verdict |
|-------|---------|
| Gate A dispatch (`recipeRevision`, fail-closed unknown) | **Compatible** |
| Pinned restoration on control route | **Compatible** |
| `test-reach-recipes.mjs` spatial golden (3b946ea) | **Mismatch** — golden predates current checkpoint pins (e.g. `comet-67p@3` on restore paths). Refresh golden at integration commit; does not invalidate dispatch mechanism. |
| `test-reach-stage04a-r.mjs` | **Failure** at line 303 (phase `departure` vs expected `dwell`) — pre-integration fixture drift; 04A-R pinning logic in source not re-run to completion this session. |
| V18 batch `atlas3i@1` | Executable in batch-flag build; **not** in ordinary production registry |

## 3. Required narrowly scoped corrections (before production merge)

1. **`Universe/src/reach/JourneyState.ts`:** Metric-route **route expansion** migration when `ReachAudit02Order` grows at fixed `local:v17-1` itinerary version 10: remap `routeIndex`, adjust odometer leg bounds for new `2 * (n-1)` cycle, honour `transitionFromVersion` for in-flight legs whose `phase.nextId` predates insertions (e.g. Iapetus → Halley across atlas3i insertion).
2. **Integration commit:** Regenerate `development/remediation04-stage03/numeric/recipe-golden-*.json` after roster merge.
3. **`DeveloperTools/test-reach-stage04a-r.mjs`:** Reconcile dwell/departure expectation at line 303 with current director pacing (fixture-only).

No correction to production itinerary, catalogue, or owner journey in PREP-01.

## 4. Production recipe-default policy

See [REACH-V18-INTEGRATION-PREP-01-production-recipe-default-policy.md](REACH-V18-INTEGRATION-PREP-01-production-recipe-default-policy.md).

## 5. Boötes pack preparation

| Check | Result |
|-------|--------|
| Authoritative manifest | `development/v18-stage05b-2a/manifest.json` archived by reference |
| Input / file hashes | Recorded in [integration-evidence-archive.json](../v18-stage05b-2b/integration-evidence-archive.json) |
| SDSS-derived rows | **0** (DESI-only) |
| `verify.py` | **Pass** (16 December 2026) |
| Attribution / licence | DESI DR1 + CC BY 4.0; OBL-022 verbatim ack at packaging |
| Footprint | OBL-016 documented limitation |
| Measured / inferred / illustrative | Documented in archive JSON |
| Production wiring | **Not performed** |

## 6. Sloan redistribution inquiry

Draft for owner review: [REACH-V18-INTEGRATION-PREP-01-sloan-arc-inquiry-draft.md](REACH-V18-INTEGRATION-PREP-01-sloan-arc-inquiry-draft.md). **Not sent.**

## 7. Coma DESI-only proposal

[REACH-V18-INTEGRATION-PREP-01-coma-desi-only-proposal.md](REACH-V18-INTEGRATION-PREP-01-coma-desi-only-proposal.md). Blended 05B-3B fixture remains **private**; not redistribution-cleared.

## 8. Obligation and acceptance updates

- **OBL-026:** Closed at Aster technical acceptance for Batch 3 Treatment A (isolated candidate), per owner authorization this task.
- **OBL-005:** Migration tests executed; **route-expansion parser gap** remains primary engineering follow-up before merge.
- **Batch 3:** Formal technical acceptance recorded (distinct from owner visual 15 December 2026 and from production integration).

Updated machine-readable dispositions: [REACH-V18-PREINTEGRATION-01-obligation-dispositions.json](REACH-V18-PREINTEGRATION-01-obligation-dispositions.json).

## 9. Recommended next integration stage

**REACH-V18-INTEGRATION-STAGE-02** (requires owner authorization after Aster review of this report):

1. Implement JourneyState route-expansion migration (§3.1) with fixtures from PREP-01.
2. Owner decisions: Sloan defer vs ARC; Coma DESI-only vs defer.
3. Merge accepted batches into itinerary successor + timing catalogue (not V17 production tree until blessed).
4. Wire Boötes pack with OBL-020/OBL-022 packaging notices.
5. Native-host and fullscreen certification batch (retained from OBL-001 / OBL-007).

**Stop** before installation, owner journey changes, or Git push.

## 10. Changed files (this task)

| Path | Action |
|------|--------|
| `DeveloperTools/test-reach-v18-migration-prep.mjs` | added |
| `development/v18-consolidation-audit01/REACH-V18-INTEGRATION-PREP-01-migration-results.json` | added |
| `development/v18-consolidation-audit01/REACH-V18-INTEGRATION-PREP-01-report.md` | added |
| `development/v18-consolidation-audit01/REACH-V18-INTEGRATION-PREP-01-production-recipe-default-policy.md` | added |
| `development/v18-consolidation-audit01/REACH-V18-INTEGRATION-PREP-01-sloan-arc-inquiry-draft.md` | added |
| `development/v18-consolidation-audit01/REACH-V18-INTEGRATION-PREP-01-coma-desi-only-proposal.md` | added |
| `development/v18-stage05b-2b/integration-evidence-archive.json` | added |
| `development/v18-consolidation-audit01/REACH-V18-PREINTEGRATION-01-obligation-dispositions.json` | updated |
| `development/v18-consolidation-audit01/obligation-register-01R.json` | updated |
| `development/REACH-DEVELOPMENT-ROADMAP.md` | updated |

Unrelated working tree (e.g. `AGENTS.md`, housekeeping trees, Barnard's Star / Saturn isolated work) preserved untouched. **No Git commits.**