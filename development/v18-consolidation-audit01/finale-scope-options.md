# 8. Finale scope options

Feasibility: [REACH-V17-AUDIT-05-THE-JOURNEY-HOME-FEASIBILITY.md](../REACH-V17-AUDIT-05-THE-JOURNEY-HOME-FEASIBILITY.md).  
Planning accounting: [v18-destination-consolidation/DISTANCE-PLAN.md](../v18-destination-consolidation/DISTANCE-PLAN.md) §8.

## Implementation status

| Element | Status | Dependencies |
|---|---|---|
| **Cosmic microwave background** | **Not implemented** | Planck/LAMBDA packaging rights; HEALPix pipeline; cosmology convention; non-geographic landmark semantics |
| **Observable particle horizon** | **Not implemented** | Distinct from last-scattering visibility; model H0=67.4 radiation-inclusive |
| **Journey Home (~20 min scale descent)** | **Research only** | Audit 01 coordinate envelope; timing/resource ownership; tiled survey ladder; **not authorized** on roadmap |
| **Tabby's Star** | **Not implemented** | Owner-supported in plan only |
| **Turnaround at Hercules A** | **Production today** | Finale join point undecided |

No Universe `src/` implementation of CMB shell or horizon landmark was found beyond feasibility references and timing `finaleOverrides` placeholders (`future-finale-route`).

---

## Option A — Minimum coherent V18 release

**Contents:** Scope A roster ([destination-reconciliation.md](destination-reconciliation.md)) — **258 stops**, Sloan/Boötes/Saturn upgrades as accepted, **no finale**, **no Tabby**.

| Aspect | Assessment |
|---|---|
| Additional work | Integration plan stages 1–7; redistribution resolution for Coma/Sloan |
| Dependencies | OBL-002/003 decisions; native validation |
| Risks | Lower than Scope B; defers cosmology/packaging cliff |
| Finale | Remains future milestone; Hercules A turnaround unchanged |

**Stop count:** **258** (with Coma). **257** if owner drops Coma pending rights.

---

## Option B — Intended complete V18 (planning direction)

**Adds:** CMB landmark + particle horizon (**+2** in planning accounting), optional **Tabby's Star**, owner-selected recommended/conditional destinations, route optimization after roster lock, potential **Journey Home** prototype.

| Aspect | Assessment |
|---|---|
| Additional work | New development authorization for finale module; Planck offline asset pipeline; cosmology unification with catalogue distances; checkpoint/mileage semantics (Audit 05 §5) |
| Dependencies | Owner decisions 1–7 in Audit 05; coordinate precision beyond 15 Gpc anchor; GPU/memory for all-sky textures × panorama contexts |
| Risks | **High** schedule and scientific-licensing risk; conflating H0=70 route table with H0=67.4 finale breaks integrity |
| Journey Home | **Game-first** or post-screensaver phase — not required for screensaver RC |

**Stop count:** Planning scenarios **255–306** depending on promotions — **must not auto-select**; owner composes explicit list.

---

## Essential vs optional (finale family)

| Item | Essential for Scope A RC? | Essential for Scope B? |
|---|---|---|
| CMB presentation | No | Owner-defined yes if “complete V18” includes finale |
| Particle horizon presentation | No | Same |
| Journey Home sequence | No | Optional even in Scope B for first public RC |
| Tabby's Star | No | Only if owner promotes from planning to implementation |

**Audit does not select** Scope A or B — returns evidence for owner scope decision.