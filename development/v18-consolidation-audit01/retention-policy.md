# 10. Proposed lean retention policy (no deletion authorized)

This policy preserves **reproducibility, provenance, and acceptance evidence** while identifying what may eventually be trimmed **only after owner authorization** in a separate housekeeping task.

## Always retain

| Class | Examples | Reason |
|---|---|---|
| **Accepted checkpoint builds** | `artifacts/v18-batch0*/host`, `artifacts/v18-saturn-rings/host`, `host-s2` | Bit-identical rollback to accepted gates |
| **Baseline source snapshots** | `artifacts/v18-saturn-rings/baseline-s1-source/` | S1 regression contract |
| **Closeout media (canonical set)** | Files linked from CLOSEOUT/REPORT review order | Owner/Aster acceptance evidence |
| **Git-tracked source + docs** | Universe `ReachV18*`, `render/saturn`, `development/v18-*` | Public reproducibility from commit |
| **Rights / attribution registers** | `v18-stage05b-1/RIGHTS.md`, NOTICE paths | Legal provenance |
| **Scientific input manifests** | SHA-256 pinned DESI extracts (local) | Redistribution audit trail |
| **Installation / rollback records** | `v17.1-local-rc*`, protected owner state | Not ordinary cleanup |

## Retain until integration stage completes, then re-evaluate

| Class | Examples | Reason |
|---|---|---|
| **Superseded treatment builds** | Deleted 3I volume tree (already removed from disk per closeout) | Confirm absent; do not restore |
| **05B-4A superseded packs** | Marked SUPERSEDED | Must not re-enter pipeline |
| **Duplicate capture runs** | `atlas3i-*-final2` style duplicates | Keep one canonical hash-listed set per VALIDATION |

## Candidate for future reduction (owner-authorized housekeeping only)

| Class | Examples | Risk if removed |
|---|---|---|
| **Historical `development/r*-runs`** | tens of GiB | Lose iteration forensics — low risk to V18 RC if gates re-run |
| **Pre-V17 integration artifact trees** | `v10-integration`, etc. | Historical only |
| **Disposable browser profiles** | `headless-timing-*` under AlignmentReview | Fully reproducible |
| **Intermediate review variants** | Non-canonical boards not cited in closeouts | May lose aesthetic decision trail |

## Never treat as cleanup

- Installed screensaver payloads, owner journeys, production WebView2 databases.
- Private SDSS Sloan extracts until redistribution resolved or destroyed under legal advice.
- Any artifact explicitly listed in a **verification.json** checksum manifest.

## Packaging for public release

Ship **derived, cleared packs only** plus source code — not raw `development/runs` or full `artifacts/` tree. Offline notices per [scientific-redistribution.md](scientific-redistribution.md).