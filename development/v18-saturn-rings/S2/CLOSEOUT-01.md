# REACH-V18-SATURN-RINGS-S2-CLOSEOUT-01

Acceptance reconciliation and local checkpoint record.

**Date:** 2026-12-16  
**Authorization:** Documentation reconciliation and local Git checkpoints only. No rendering, optimization, or production integration.

---

## 1. Acceptance record

| Item | Status |
|---|---|
| **S1** | Accepted **distant and intermediate** rendering foundation (`artifacts/v18-saturn-rings/host`, baseline source snapshot). |
| **S2** | **Technically accepted** as successful isolated **ring-plane traversal** (L0–L3 in corridor fixture). |
| **Artistic direction** | **Treatment C** (immersive cinematic) — owner selected after visual review of A, B, and C. |
| **Treatments A and B** | Preserved as **historical comparison** candidates; same renderer, different parameters. |
| **Owner artistic acceptance** | Includes **explicitly deferred** visual defects (SAT-01–05). |
| **Aster technical acceptance** | Covers independently verified isolated-development evidence ([VERIFICATION-01](VERIFICATION-01.md)). |
| **Production / native-host** | **Not certified** — outstanding (SAT-07). |

**Selected build identity (isolated):** `artifacts/v18-saturn-rings/host-s2` (`BUILD_ID` `reach-v18-saturn-rings-s2`, page `saturn-traverse`).  
**Accepted S1 build:** `artifacts/v18-saturn-rings/host` (unchanged; S1 regression baseline).

---

## 2. Treatment C instance budgets (verified headless)

From `reports/measure-s2-host-s2.json` pacing at in-layer steady playback (1920×1080, t≈155 s). These are **GPU instance allocations**, not a count of simultaneously visible objects.

| Level | Allocated instances (C) | Role |
|---|---|---|
| **L1** corridor swarms | **248,880** | Four corridor cells × S1-density lane/slot grid (drawn as instanced quads; fade by screen pixels). |
| **L2** particles | **358,912** | Fixed instance buffer; each slot evaluated in `particleAt()`; many instances culled (behind camera, vacant slot, beyond resolve distance, `binWeight` fade). |
| **L3** fragments | **11,520** | Subset of the same identities within mesh draw distance; complementary to L2 per particle per frame. |

Shared S1 sector swarms in the fixture page: **59,974** instances (sector L1 outside the corridor record above).  
**Visible** particle/fragment count varies every frame with camera pose, occupancy, and LOD; no single steady-state visible census was taken.

Comparable allocations at the same pose: A **279,120** L2 / **9,040** L3; B **347,376** L2 / **10,096** L3.

---

## 3. Deferred refinement register

Do **not** implement corrections at this gate. Mechanisms and measurement limits from [VERIFICATION-01](VERIFICATION-01.md) are retained.

| ID | Topic | Notes |
|---|---|---|
| **SAT-01** | Moiré and repeated interference during close traversal | Grid, wakes, LOD/coverage beats. |
| **SAT-02** | Unnatural elliptical/circular trajectories (conspicuous on large C fragments) | Epicycle amplitude, 60× dynamics, wake pull, clearance tube. |
| **SAT-03** | Visible L1 corridor perimeter / overhead brightness mismatch | S1-calibrated swarms vs sheet at face-on; open issue 1. |
| **SAT-04** | Resolved/unresolved optical-depth and brightness mismatch | Close straight-down and shallow views; open issue 2. |
| **SAT-05** | ~12 KB JS heap growth per corridor rebuild | Flat GPU counts; possible interned JS retainment. |
| **SAT-06** | **Continuous camera-clearance validation** | Current evidence: 0.25 s samples, L2 probe with bounding sphere, not displaced L3 vertices; does not prove clearance between samples. |
| **SAT-07** | **Native-host** frame pacing, memory, GPU on **three physical displays** (14,054,400 native pixels total) under ordinary workload | Headless Edge only; WebView2 not certified. |

---

## 4. Evidence preservation (outside Git)

**Preserved on disk (do not regenerate without cause):**

- S1: `artifacts/v18-saturn-rings/host`, `baseline-s1-source/`, S1 captures/reports.
- S2: `artifacts/v18-saturn-rings/host-s2`, `reports/measure-s2-host-s2.json`, `memprobe-host-s2.json`, `s1regress-*.json`, review boards, clips, stills under `captures/` and `review/`.
- Records: this folder (`development/v18-saturn-rings/S2/`), S1 `development/v18-saturn-rings/`, [AUDIT-01](../../REACH-V18-SATURN-RINGS-AUDIT-01.md).

**Excluded from Git (by policy):** generated builds, large media, session WebView2 profiles, scratch diagnostics (e.g. `scratch-prod-verify/`), raw capture trees.

**Integrity note:** `baseline-s1-source/SHA256SUMS.txt` lists its own path; that line **cannot** match a recomputed hash of the manifest file itself. Other listed files were verified against the manifest in VERIFICATION-01; **complete manifest self-consistency is not claimed.**

---

## 5. Acceptance limitations (retained)

- No production `BodyRenderer` integration, itinerary, or installation.
- No native fullscreen or ordinary-workload memory certification.
- 5760×1080 GPU timers ≠ live pacing at that width; ≠ owner 3840+2560+1920 native pixel workload.
- Sampled clearance ≠ continuous clearance; probe ≠ full L3 mesh extent.
- Transmission reconciliation: Treatment **A** down 0.3 km transmission ratio **0.896** (**10.4%** from unity) — not “within 10% everywhere.”

---

## 6. Stop statement

Documentation reconciled; local checkpoints follow in repository closeout report. **No Git push.** Stopped for owner and Aster review.