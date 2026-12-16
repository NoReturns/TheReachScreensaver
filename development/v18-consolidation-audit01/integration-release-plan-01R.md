# 11. Ordered integration and release plan (01R)

Corrects Stage 1 and Stage 5 gates in [integration-release-plan.md](integration-release-plan.md). Stage numbering otherwise unchanged.

## Stage 1 — Pre-integration infrastructure gates (corrected)

| Field | Content |
|---|---|
| **Objective** | **OBL-005** journey migration; **OBL-004 remaining items** (production revision defaults, doc sync); OBL-020; OBL-022 planning |
| **Explicit non-objective** | Reimplementing Remediation 04 Gate A recipe dispatch (already in source) |
| **Validation** | Isolated migration tests with pinned `recipeId@revision` legs; timing boundary suite |
| **Gate** | Aster review of migration evidence |

## Stage 3 — Batch destinations (corrected gate)

Add **OBL-026**: Aster technical sign-off for Batch 3 in addition to integrated headless suite. Batch 1–2 closeouts already cite Aster acceptance.

## Stage 5 — Saturn S1 + Treatment C (corrected validation)

| Validation | Requirement |
|---|---|
| SAT-07 | Native three-display batch (owner authorized) |
| SAT-06 | **Continuous** clearance evidence on outbound **and inbound** paths |
| SAT-05 | Heap growth qualification report before RC |
| SAT-01–04 | Documented limitations only if owner accepts |

## Reference

Full stage table: [integration-release-plan.md](integration-release-plan.md) with the substitutions above.