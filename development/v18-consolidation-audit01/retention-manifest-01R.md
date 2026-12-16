# Actionable retention manifest (01R)

Machine-readable entries: [retention-manifest-01R.json](retention-manifest-01R.json).  
**No deletion authorized by this document.**

## Inventory baseline (Screensaver)

| Area | Files | Logical GiB | Role |
|---|---:|---:|---|
| `development/` | 210,519 | 114.565 | Mixed source, runs, V18 stages |
| `artifacts/` | 736,470 | 200.670 | Host builds, integration history |
| **Combined** | **946,989** | **~315.2** | Matches 01 audit order of magnitude |

Universe `development/` only: **948 files, 0.266 GiB** (tracked review packages). No `artifacts/` tree.

## Classification legend

| Class | Meaning |
|---|---|
| **KEEP** | Essential source, scientific inputs, accepted evidence |
| **REMOVE CANDIDATE** | Verified disposable or reproducible; safe only after dependency grep |
| **REVIEW** | Uncertain dependency, unique evidence, or expensive regeneration |
| **PROTECTED** | Owner/install/rollback/canonical build — excluded from routine cleanup |

**Git-ignored ≠ safe to delete** — many ignored trees are reproducible scratch; some are pinned scientific inputs (`runs/v18-science`).

## Largest REMOVE CANDIDATE priorities

| Path | GiB | Files | Reclaim notes |
|---|---:|---:|---|
| `development/runs/run-*` (202 dirs) | 63.917 | 143,643 | WebView2 profiles + scratch hosts; grep closeouts for cited GUIDs first |
| `development/r*-runs` (aggregate) | 25.354 | 37,108 | Historical headless scratch; gitignore pattern `r[0-9]*-runs` |
| `development/r15-runs` + `r16-runs` + `r34-runs` | 9.039 | 15,682 | **First-batch subset** — uniform classification |
| `development/b1-fixture-build-r2` + `r3b` | 0.328 | 1,038 | Superseded by `artifacts/v18-batch01/host` |

## Largest REVIEW (do not bulk-delete)

| Path | GiB | Why REVIEW |
|---|---:|---|
| `development/runs/v18-science` | 11.139 | DESI pin for 05B-4a reproduction |
| `development/runs/v18-stage04c-b` | 3.888 | `verify.py` / render harness paths |
| `development/runs/v18-stage04b-final` | 1.443 | 04C-B dependency chain |
| `artifacts/v10`–`v13-integration` | ~14.2 | Historical rollback; balanced/aggressive only |

## PROTECTED highlights

- `artifacts/v17.1-local-rc3`, `artifacts/v18-batch0*/host`, `artifacts/v18-saturn-rings/host` + `host-s2` + `baseline-s1-source`
- Owner journeys, installed payloads, production WebView2 profiles (outside repo scan)
- Private SDSS tables until OBL-002 resolved

## Estimated cleanup savings by category

| Category | Conservative | Balanced | Aggressive |
|---|---:|---:|---:|
| Historical `r*-runs` | 9 | 25 | 25 |
| `runs/run-*` scratch | 0 | 55 | 64 |
| Superseded fixture builds | 0.3 | 0.3 | 0.3 |
| Pre-V13 integration artifacts | 0 | 0 | 14 |
| V18 runs science/stage (REVIEW) | 0 | 0 | 0–2 (trim only) |
| **Total estimate (GiB)** | **~12** | **~85** | **~98** |

Physical disk savings may differ slightly from logical sums (sparse files uncommon here).

## Recommended first cleanup batch

1. **Grep dependency pass** — `development/**/*.md` for `runs/run-` GUIDs; exclude referenced folders.
2. **Delete candidates (uniform class):** `r15-runs`, `r16-runs`, `r34-runs` (~9.0 GiB).
3. **Delete candidates:** `b1-fixture-build-r2`, `b1-fixture-build-r3b` if `artifacts/v18-batch01/host` intact (~0.33 GiB).
4. **Do not touch:** `runs/v18-science`, `runs/v18-stage04c-b`, any `artifacts/v18-*` host tree.

**Estimated first batch reclaim:** ~9.4 GiB logical.

## Stop condition

Await **Aster technical review** and **explicit owner approval** of paths and scenario (conservative / balanced / aggressive) before any file deletion or move.