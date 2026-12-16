# 12. Recommended immediate next task

**Task ID:** `REACH-V18-SCOPE-LOCK-01`  
**Type:** Owner decision + documentation (no implementation)

## Action

Hold a **scope-lock review** with Aster to:

1. **Select release scope:** [finale-scope-options.md](finale-scope-options.md) Option A (minimum **258** stops) vs Option B extensions.  
2. **Resolve redistribution blockers:**  
   - Sloan: pursue DESI reselection + new still review **or** defer Sloan upgrade and keep V17 Sloan stop for first V18 RC.  
   - Coma: qualify cleared bright-galaxy sources **or** defer Coma from first integration slice.  
3. **Authorize native validation batching:** schedule owner-authorized SAT-07 / Stage 7 display sessions (single consolidated batch).  
4. **Confirm Saturn posture:** integrate Treatment C with documented SAT-01–05 limitations per [saturn-integration-recommendation.md](saturn-integration-recommendation.md).

## Output artifact

Record decisions in `development/v18-consolidation-audit01/scope-lock-record.md` (to be created when owner responds) — **not part of this audit commit** unless owner requests.

## Why this is next

Implementation stages ([integration-release-plan.md](integration-release-plan.md)) are blocked on **OBL-002**, **OBL-003**, and **OBL-018** without scope lock. Further isolated destination development would not shorten time-to-RC.

## First implementation task after scope lock

**Stage 1** — journey migration + recipe compatibility gate ([integration-release-plan.md](integration-release-plan.md) Stage 1), implemented by Cursor with isolated fixtures only.