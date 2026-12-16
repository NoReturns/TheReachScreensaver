# 01R documentation corrections

Reconciles errors and stale carry-forward in the 01 audit against checkpoints `f2d970a` (Screensaver) and `3eec246` (Universe).

## Planning commitment totals vs integration derivations

| Count | Meaning | Correct derivation |
|---:|---|---|
| 250 | Installed production | `ReachAudit02Order.json` length |
| 253 | After planning first batch only | 250 + TRAPPIST-1 + WD 1856+534 b + Kepler-16 b |
| 257 | Closed Batches 1–3 without Coma | 250 + 7 batch destinations |
| 258 | **Minimum coherent accepted Scope A** | 257 + Coma new destination |
| 255 | Planning “commitments only” | **Not** equal to 258. Table in [v18-destination-consolidation/README.md](../v18-destination-consolidation/README.md) counts 250 production + 2 owner-supported (TRAPPIST-1 + Tabby) + 1 Coma + 2 finale landmarks = **255 planning slots**, explicitly excluding Batch 2/3 destinations except TRAPPIST overlap. |
| 282 / 306 | Planning hypotheticals | Must not become integration requirements without owner promotion |

**Correction:** Do not cite 255 as the accepted isolated integration total. Use **258** for closed acceptance. Treat 255 as a **planning** scenario mixing unbuilt Tabby, finale shells, and Coma without WD1856/Hyperion/3I/etc.

## Jump tokens vs unnecessary renumbering

**Stable policy (production):** [REACH-V17-INTEGRATION-PLAN.md](../REACH-V17-INTEGRATION-PLAN.md) — tokens **0–229** permanent; V17 expansion added **230–249** without renumbering existing tokens.

**V18 isolated validation:** Batch fixtures assign **253–256** for new stops without rewriting 0–252 production mapping in isolated builds.

**Integration obligation:** Extend tokens for new stops; **preserve existing production token IDs** for unchanged destinations. Full-route directed-leg tables grow; that is not the same as renumbering stable jump tokens.

**01 overstatement:** [destination-reconciliation.md](destination-reconciliation.md) “integration reindexes all downstream tokens” should read **“assigns new tokens for inserted stops; must not renumber established production tokens without explicit migration policy.”**

## OBL-004 vs Remediation 04 closeouts

01 listed “historical executable recipe retention not implemented.” **Incorrect as of Stage 03 Gate A, 04A, 04A-R.**

Implemented mechanisms (verify in Universe at checkpoint):

- `ReachRecipeRevisions.ts` — revision registry and channel selection
- `ReachVoyageDirector.ts` — restoration on `recipeId@revision`, fail-closed unknown revision, spatial per-revision cameras, `timing.recipe` pin on departure/cruise (04A-R)

**Remaining for V18:** migration testing, production revision defaults for new batch recipes, documentation sync — not rebuilding Gate A.

## OBL-024 reverse traversal

| Layer | Classification |
|---|---|
| Outbound + exact reverse inbound screensaver voyage | **Existing production behaviour**; Saturn S2 must validate inbound if shipped (OBL-024) |
| Saturn ring appearance parity on inbound leg | **Pre-release validation**, not optional game work |
| Journey Home ~20 min cinematic | **Future game / Scope B** (OBL-024-JH) |

01 conflated the last row with ordinary return traversal. [saturn-integration-recommendation.md](saturn-integration-recommendation.md) item 5 incorrectly deferred “Journey Home parity” — corrected in [saturn-integration-recommendation-01R.md](saturn-integration-recommendation-01R.md).

## SAT-06 camera clearance

01 classified SAT-06 as `pre_release_validation` in the register but the Saturn recommendation treated clearance as “targeted supplement.” **01R:** continuous clearance along the Treatment C path, including **displaced L3 geometry**, is **mandatory pre-release** if S2 ships. Sampled clearance is insufficient.

## SAT-05 heap growth

Must be **separate** from SAT-01–04 cosmetic deferrals (OBL-013). Qualify mechanism, bound, and long-duration implication before release (OBL-025).

## Owner display environment

| 01 phrasing risk | Correct acceptance environment |
|---|---|
| “three 4K displays” / “native 3×4K” | **3840×2160 + 2560×1440 + 1920×1080** (14,054,400 pixels) per AGENTS ordinary-workload policy and batch/Saturn records |
| 5760×1080 timing | **Stitched / GPU timer fixture width** for cosmic stages — **not** native three WebGL context performance certification |

## Stage ordering (integration-release-plan)

| Issue | Correction |
|---|---|
| Stage 1 “Close OBL-004” | Replace with **verify OBL-005 migration + recipe pin policy**; OBL-004 dispatch is **closed** |
| Stage 5 SAT-06 “spot checks” | **Continuous clearance campaign** tied to SAT-07 native batch |
| Stage 3 gate | Add **OBL-026** Batch 3 Aster technical sign-off alongside headless suite |

See [integration-release-plan-01R.md](integration-release-plan-01R.md).

## Batch 3 acceptance

- **Owner visual:** recorded (REACH-V18-BATCH03-02, treatment A grains).
- **Aster technical:** **not separately recorded** ([v18-batch03/README.md](../v18-batch03/README.md)) — tracked as OBL-026.
- **Native fullscreen token 256:** owner-controlled; not run — remains open under OBL-009 / batch validation notes.

## Historical planning vs current requirements

Do **not** promote REGISTER recommended/conditional counts, ~300 milestone flexibility, or finale planning rows into integration requirements without owner scope lock (Stage 0).