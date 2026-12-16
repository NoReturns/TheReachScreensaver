# 7. Saturn integration recommendation (01R)

Supersedes [saturn-integration-recommendation.md](saturn-integration-recommendation.md) for priorities 5, 6, and 7 and deferred-register semantics.

## Treatment C integration verdict

Unchanged from 01: integrate **S1 + bounded Treatment C** as a single-encounter upgrade; do not generalize full-annulus particulate simulation without new authorization.

## Minimum necessary corrections and dependencies (reordered)

| Priority | Item | Type |
|---|---|---|
| 1 | BodyRenderer / production routing (S1 always; S2 on authored segment) | Integration |
| 2 | Itinerary choreography to Treatment C clock | Integration |
| 3 | **SAT-07** native WebView2 on **3840×2160 + 2560×1440 + 1920×1080**, ordinary workload | Validation — mandatory if Saturn upgrade ships |
| 4 | Production build policy (ordinary entry excludes dev fixtures) | Integration |
| 5 | **Inbound / return traversal** — Saturn ring encounter parity on screensaver return leg (`-Inbound` fixtures + native) | **Pre-release validation** (OBL-024) |
| 6 | **SAT-06 continuous clearance** — dense sampling along full path including **displaced L3**; not 0.25 s spot checks alone | **Pre-release validation** — mandatory if S2 ships |
| 7 | **SAT-05 heap qualification** — mechanism, bound, long-duration rebuild loop | **Pre-release validation** (OBL-025) |
| 8 | SAT-01–04 visual refinements | Documented limitation or post-release per owner acceptance |
| 9 | **Journey Home cinematic** sequence | **Defer** — future game only (OBL-024-JH) |

## Register reconciliation

| ID | 01 treatment | 01R treatment |
|---|---|---|
| SAT-01–04 | Deferred cosmetic | Unchanged — OBL-013 |
| SAT-05 | Bundled with deferred visuals | **Separated** — OBL-025 pre-release if S2 ships |
| SAT-06 | “Supplement” / sampled | **Continuous proof required** — OBL-014 |
| SAT-07 | Mandatory | Unchanged — OBL-015 |
| Reverse leg | Mislabeled “Journey Home defer” | **Screensaver inbound** — OBL-024 |

## Deferred findings

SAT-01–04 may remain deferred **only** with explicit owner limitation records. **SAT-05, SAT-06, SAT-07** cannot be silently closed at integration merge.