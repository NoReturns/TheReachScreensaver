# REACH-HOUSEKEEPING-01 execution manifest

**Task:** REACH-HOUSEKEEPING-01  
**Audit basis:** REACH-V18-CONSOLIDATION-AUDIT-01R (`README-01R.md`, `retention-manifest-01R.json`)  
**Prepared:** 2026-12-16 (America/New_York)  
**Authorization:** Preparation and read-only verification only. **No deletion, move, compression, or re-encoding authorized by this file.**

**Strategy preference (report-review):** Balanced, subject to path-level eligibility and separate owner execution approval.

---

## 1. Corrected `summaryByClassification` (reconciled to `entries[]`)

Measurement baseline date: **2026-12-16** (`measuredAt` in `retention-manifest-01R.json` and `repository-footprint.json` already use 2026; no 2025 measurement field found in 01R tree).

| Classification | Declared `entryCount` | Actual `entries` rows | Corrected `entryCount` | Declared `logicalGib` | Corrected `logicalGib` (sum of row `logicalGib` only) |
|---|---:|---:|---:|---:|---:|
| REMOVE_CANDIDATE | 6 | 5 | **5** | 172.524 | **89.763** |
| REVIEW | 8 | 9 | **9** | 18.892 | **32.881** |
| KEEP | 12 | 11 | **11** | 45.2 | **16.478** (known rows) + **8 rows without `logicalGib`** |
| PROTECTED | 10 | 7 | **7** | 36.1 | **6.788** (known rows) + **5 rows without `logicalGib`** |

### Source of REMOVE_CANDIDATE 172.524 vs 89.763 GiB

**Verified cause: overlapping tree double-count.**

- Sum of the five `REMOVE_CANDIDATE` entry `logicalGib` values: **89.763 GiB** (enumerated rows only).
- `repository-footprint.json` reports all of `development/runs/` at **83.253 GiB**, which **includes** the `run-*` aggregate (**63.917 GiB**) **plus** REVIEW-class trees under `runs/` (for example `v18-science`, stage captures; ~19.3 GiB non-`run-*` under `runs/`).
- **172.524 ≈ 63.917 + 83.253 + 25.354** (and minor fixture rounding), i.e. **`run-*` plus full `runs/` plus `r*-runs` aggregate**. That sums disposable scratch with protected/review content inside `runs/` and double-counts `run-*`.

**Do not use 172.524 GiB as a removal ceiling.** Use enumerated rows, scenario tables below, and per-path verification.

### Source of `entryCount` mismatches

| Class | Likely declared intent vs file |
|---|---|
| REMOVE_CANDIDATE 6 vs 5 | Declared count likely treated **first-batch subset** (`r15` + `r16` + `r34`) as a sixth row separate from aggregate `r*-runs`; JSON has **aggregate only**, not per-folder rows. |
| REVIEW 8 vs 9 | **v13-integration** is present in `entries` but easy to miss in manual counts. |
| KEEP 12 vs 11 | Declared count likely included a whole **`v18-stage05b-1`** pack; JSON keeps **`RIGHTS.md` only**. |
| PROTECTED 10 vs 7 | Declared count likely included **policy placeholders** (`host-s2`, `baseline-s1-source`, owner off-repo payloads) not duplicated as separate `entries` rows. |

### Enumeration vs aggregates (storage accounting)

| Layer | What it is | Verified 2026-12-16 |
|---|---|---:|
| Enumerated `REMOVE_CANDIDATE` rows | Five manifest rows | **89.763 GiB** |
| All `development/rNN-runs/` directories | 19 folders, matches manifest aggregate | **25.354 GiB**, 37,108 files |
| `development/runs/run-*` only | 202 directories | **63.917 GiB**, 143,643 files |
| Full `development/runs/` | Includes REVIEW science/stage trees | **83.253 GiB** (footprint JSON) |
| First-batch three `r*-runs` folders | `r15-runs`, `r16-runs`, `r34-runs` | **10.039 GiB**, 12,182 files (not 9.039 GiB) |
| Unclassified / not in manifest rows | Remainder of `development/` + `artifacts/` | See footprint; not invented here |

---

## 2. Reconciled cleanup scenario estimates

Scenario **labels** in `retention-manifest-01R.md` vs **verified arithmetic** (logical GiB):

| Scenario component | Manifest table (GiB) | Verified basis | Reconciled estimate (GiB) |
|---|---:|---|---:|
| Conservative: `r15`+`r16`+`r34` | 9 | Remeasured | **10.039** |
| Conservative: cited-`run-*` subset | (in ~12 total) | Not measured this pass; depends on grep allowlist | **0 to 63.917** (explicit GUID pass required) |
| Conservative total | ~12 | 10.039 + small fixture slice if approved | **~10.4** if only three `r*-runs`; **~12** only if a small `run-*` subset is included |
| Balanced: all `r*-runs` | 25 | Matches directory sweep | **25.354** |
| Balanced: majority `run-*` | 55 | Manifest row is 63.917; "55" is planning slack / partial pass | **55 to 63.917** |
| Balanced: fixture builds | 0.3 | `b1-fixture-build-*` + `r9-fixture-dist` rows | **~0.492** |
| Balanced **table sum** | — | 25 + 55 + 0.3 | **~80.3** |
| Balanced **stated total** | 85 | Table sum + ~4.7 GiB implicit partial `run-*` / rounding | **80.3 (enumerated categories) or up to ~89.8 (full REMOVE_CANDIDATE rows)** |
| Aggressive: v10–v13 integration | 14 | Sum of four REVIEW rows | **14.211** |
| Aggressive table sum | — | 25 + 64 + 0.3 + 14 | **~103.3** |
| Aggressive stated total | 98 | Inconsistent with table; use **~103** if all table lines are taken literally, or restate after owner picks integration rollback policy | **14.211 + balanced core** |

**Balanced ~80.3 vs ~85 GiB:** The **~80.3 GiB** figure is the sum of the **listed category lines** in `retention-manifest-01R.md` (25 + 55 + 0.3). The **~85 GiB** headline is **not** equal to that sum; it sits between **80.3** and the **full enumerated REMOVE_CANDIDATE total (89.763 GiB)**. Treat **85 GiB** as a **rounded planning target**, not a remeasured inventory total.

---

## 3. Verified first-batch removal allowlist (owner execution)

**Wildcard or pattern deletion is NOT authorized.** Only **exact literal directory paths** below.

### Approved for deletion (owner execution only after explicit sign-off)

| # | Resolved absolute path | Logical GiB | Files | Reparse points |
|---:|---|---:|---:|---|
| 1 | `C:\Storage\Screensaver\development\b1-fixture-build-r2` | 0.164 | 519 | 0 |
| 2 | `C:\Storage\Screensaver\development\b1-fixture-build-r3b` | 0.164 | 519 | 0 |

**Combined approved logical size:** **0.328 GiB**, **1,038 files**.

**Canonical accepted Batch 1 build (surviving authority):**

- Path: `C:\Storage\Screensaver\artifacts\v18-batch01\host`
- Contents verified: `TheReachScreensaver.exe` (126,270,592 bytes), `dist/` (542 files, ~0.252 GiB), `timing-defaults.json`
- SHA-256 (`TheReachScreensaver.exe`): `D724EFE7293E12ABA977B86A0178136068C9A6DC6E1BD638277364814489EEAF`
- Identity: **`CLOSEOUT-01R-FINAL.md`** acceptance; **`VALIDATION.md`** requires headless validation on this host; rebuild documented as `node DeveloperTools/v18-batch01/build.mjs host` (`v18-batch01/README.md`)
- Fixture dirs `b1-fixture-build-r2` / `r3b` are **static web staging trees** (no `.exe`); they are **not** byte-equivalent to the native host and are **superseded for acceptance purposes** by `artifacts/v18-batch01/host`

### Excluded from first batch (do not delete yet)

| Path | Measured GiB | Files | Reason excluded |
|---|---:|---:|---|
| `C:\Storage\Screensaver\development\r15-runs` | 3.494 | 5,324 | **Git-tracked** `development/R15_SECTOR_MEMORY_ATTRIBUTION.md` links `summary.json`, montages, motion runs, and per-run metrics under this tree. Evidence is not fully duplicated in Git or `artifacts/`. Regeneration requires multi-monitor GPU capture matrix (`r15_*.ps1` / `r15_*.py`), not a single documented closeout command. |
| `C:\Storage\Screensaver\development\r16-runs` | 3.494 | 5,324 | Same pattern for **R16** report. **Active tooling:** Git-tracked `development/r18_visual_review.py` reads `r16-runs/summary.json` and control run paths under this directory; deletion breaks reproducible R18 visual review without archival relocation. |
| `C:\Storage\Screensaver\development\r34-runs` | 3.051 | 1,034 | **Git-tracked** `development/STAGE_B1_R34_FRAME_RATE_COMPARISON.md` binds acceptance claims to `r34-analysis.json`, GPU load PNGs, matched `.webm` clips, and per-run folders here. `development/r34_run.ps1` still targets this parent path for new runs. |

**Proposed-but-not-approved combined size (three excluded dirs):** **10.039 GiB**, **12,182 files**.

**Note on ~9.367 GiB expectation:** That figure matches **manifest arithmetic error** `9.039 + 0.328` from `retention-manifest-01R.md` / `recommendedFirstBatch`, not remeasured sizes. **Current logical sum of all five proposed paths: 10.367 GiB.**

---

## 4. Preflight checklist (all five proposed paths)

| Check | r15 | r16 | r34 | b1-r2 | b1-r3b |
|---|---|---|---|---|---|
| Exists / resolved absolute path | Pass | Pass | Pass | Pass | Pass |
| Logical size / file count | Pass | Pass | Pass | Pass | Pass |
| Git-tracked files inside tree | 0 | 0 | 0 | 0 | 0 |
| Reparse points (junctions/symlinks) | 0 | 0 | 0 | 0 | 0 |
| Active processes under Screensaver path | 0 (snapshot) | same | same | same | same |
| Unique scientific / acceptance evidence only here | **Yes (sector MSAA)** | **Yes (+ R18 script deps)** | **Yes (frame-rate / multi-monitor)** | No | No |
| Surviving authoritative equivalent | Partial (scripts in Git; not full evidence) | Partial | Partial | **Yes (`artifacts/v18-batch01/host` + build.mjs)** | **Yes** |
| Eligible for batch 1 | **No** | **No** | **No** | **Yes** | **Yes** |

References in JSON-only or Markdown-only were cross-checked against **tracked scripts**, **stage reports**, and **closeout authority** (Batch 1 host), not Markdown alone.

---

## 5. Proposed post-cleanup validation (after owner-approved delete)

1. Confirm paths gone: literal-directory check for the two approved `b1-fixture-build-*` paths only.
2. Re-verify canonical host unchanged: file count and SHA-256 of `artifacts/v18-batch01/host/TheReachScreensaver.exe` (expect unchanged).
3. `node DeveloperTools/v18-batch01/build.mjs host -ValidateOnly` or documented equivalent if available; otherwise `Launch-DestinationJump.ps1 -V18Batch1 <dest> -ValidateOnly` for one destination (read-only plan).
4. Optional smoke: one `-ValidateOnly` planner pass per `VALIDATION.md` (62,500 pairs) — **do not** require stopping production processes.
5. Record remeasured `development/` footprint delta in a housekeeping closeout note (no AGENTS.md edit until policy adoption authorized).

---

## 6. Permanent retention policy recommendation (both Reach repositories)

Adopt for **Screensaver** and **Universe** (policy text; **do not** modify `AGENTS.md` until authorized):

1. **Authoritative source** — Git-tracked recipes, render code, DeveloperTools build/run scripts, closeouts, RIGHTS/legal registers.
2. **Canonical accepted build** — One `artifacts/<stage>/host` (or documented successor) per acceptance checkpoint with checksum recorded in closeout or validation JSON.
3. **Scientific provenance** — Pin manifests, hash-listed inputs, and redistribution obligations before any delete of science caches (`runs/v18-science`, private survey extracts).
4. **Essential acceptance imagery** — Hash-listed stills/video cited in CLOSEOUT/REPORT; representative motion clip where animation matters.
5. **Machine-readable measurements** — JSON lifecycle, timing, GPU counters retained in Git or one pinned run folder per stage.
6. **Technical reports** — Git markdown closeouts must either cite artifact paths that remain, or mark cited run trees **disposable only after** archival or regeneration is recorded.
7. **Disposable after verification** — Raw frame ladders, WebView2 profiles under `runs/run-*`, superseded static fixture trees, and historical `r*-runs` **only after** dependency grep **and** scripted reproducibility **and** owner forensics waiver where reports still link into the tree.
8. **Protected never routine** — Installed payloads, rollback archives, owner journeys, production WebView2 profiles, accepted V18 hosts, Saturn S1/S2 evidence, unique acceptance records, v17 RC installation receipts.
9. **Closeout gate** — Each substantial implementation closeout adds an **artifact-retention check**: canonical host SHA, canonical media hashes, cited run paths marked KEEP or DISPOSABLE, superseded paths named.

Aligns with `evidence-retention-policy-01R.md`; extends with **explicit script/manifest dependency** rule learned from `r18_visual_review.py` / R15–R16 / R34 reports.

---

## 7. Owner execution approval block (copy for sign-off)

```
I authorize permanent deletion of ONLY these literal directories:
  C:\Storage\Screensaver\development\b1-fixture-build-r2
  C:\Storage\Screensaver\development\b1-fixture-build-r3b

I do NOT authorize deletion in this batch of:
  C:\Storage\Screensaver\development\r15-runs
  C:\Storage\Screensaver\development\r16-runs
  C:\Storage\Screensaver\development\r34-runs

Scenario preference for later batches: Balanced (subject to per-path verification)
Measurement date: 2026-12-16
```

---

## 8. Stop condition met

No deletion performed. Exact first-batch manifest prepared for owner execution approval.