# 5. Release-blocker register

Subset of [obligation-register.json](obligation-register.json) with `classification: release_blocker`.

| ID | Blocker | Resolution path | Owner / agent |
|---|---|---|---|
| **OBL-001** | No V18 production integration or installable RC | Execute [integration-release-plan.md](integration-release-plan.md) stages through packaging | Implementation agent after scope lock |
| **OBL-002** | Sloan SDSS/astroML **not cleared** for commercial redistribution | Owner decision: (a) ship Sloan upgrade without SDSS-derived packs — **infeasible** for 04C-B science; (b) DESI-based reselection + new artistic review; (c) defer Sloan upgrade in Scope A | Owner + legal/data review |
| **OBL-003** | Coma **mixed-source** rights hold on literature tables | Qualify bright-galaxy facts via cleared sources only; or defer Coma from Scope A | Owner + Aster scientific review |

## Effective interpretation

Until **OBL-001** is addressed, the product is **V17.1**, not V18.

**OBL-002** and **OBL-003** mean a **minimum 258-stop Scope A** still needs either:

1. **Cleared redistribution packages** for Sloan and Coma survey layers, or  
2. **Owner-approved scope reduction** (e.g. integrate batches + upgrades that do not ship uncleared packs — excluding Coma and possibly deferring Sloan upgrade while keeping legacy Sloan stop).

## Near-blockers (not classified release_blocker but gate RC quality)

These can ship only with explicit owner acceptance of documented limitations and completed native validation:

- OBL-006 preparation stalls  
- OBL-009 native-host ordinary-workload performance  
- OBL-015 SAT-07 if Saturn ships  
- OBL-004 recipe history if any recipe revision changes during integration  

See full register for classifications and rationale.