# 11. Ordered integration and release plan

**Prerequisite:** Owner selects Scope A or B ([finale-scope-options.md](finale-scope-options.md)) and resolves OBL-002/OBL-003 ([release-blockers.md](release-blockers.md)).

Implementing agent suggestions are roles, not assignments.

---

## Stage 0 — Scope lock and blocker disposition

| Field | Content |
|---|---|
| **Objective** | Freeze destination roster, upgrade list, finale in/out, redistribution path |
| **Prerequisites** | This audit deliverables |
| **Scope** | Documentation + owner decisions only |
| **Repo changes** | None |
| **Validation** | Signed scope record in development |
| **Gate** | Owner written scope + Aster acknowledgment |
| **Agent** | Owner + Aster |

---

## Stage 1 — Pre-integration infrastructure gates

| Field | Content |
|---|---|
| **Objective** | Close OBL-004, OBL-005, OBL-020, OBL-022 planning |
| **Prerequisites** | Stage 0 |
| **Scope** | Recipe revision policy decision; journey migration test plan; pack validation pipeline; DESI notice draft |
| **Repo changes** | Universe + Screensaver test fixtures; timing handoff updates |
| **Validation** | Isolated migration tests; timing boundary suite; no production journey use |
| **Gate** | Aster review of migration + recipe policy |
| **Agent** | Cursor / implementation agent |

---

## Stage 2 — Route, tokens, timing catalogue

| Field | Content |
|---|---|
| **Objective** | Integrate accepted stops into `ReachAudit02Order` successor, tokens, legs, timing JSON |
| **Prerequisites** | Stage 1; Scope A roster |
| **Scope** | Universe route tables, ReachV18 flags → production defaults, Screensaver jump tools |
| **Validation** | `build-reach-timing-catalogue.mjs`; destination jump tests; Kepler-16 neighbour recheck (OBL-023) |
| **Gate** | Logical replay + headless timing boundaries pass |
| **Agent** | Cursor |

---

## Stage 3 — Batch destinations production wiring

| Field | Content |
|---|---|
| **Objective** | Promote Batches 1–3 recipes from `candidate`; enable flags in production entry |
| **Prerequisites** | Stage 2 |
| **Scope** | ReachV18Batch* integration, ephemeris merge, cards |
| **Validation** | Focused batch regression (27+30+20 checks); `test-destination-jumps` |
| **Gate** | Aster technical sign-off on integrated headless suite |
| **Agent** | Cursor |

---

## Stage 4 — Cosmic upgrades and Coma (redistribution cleared only)

| Field | Content |
|---|---|
| **Objective** | Integrate Boötes, Sloan (if cleared), Coma (if cleared) |
| **Prerequisites** | Stage 2; DESI/rights gates |
| **Scope** | Population packs offline; fixture → production renderer paths |
| **Validation** | Pack validation script; preparation stall monitoring (OBL-006); panorama seam checks |
| **Gate** | Scientific redistribution sign-off + stall within owner tolerance |
| **Agent** | Cursor + owner if deferring Coma/Sloan |

**Alternative:** Defer Coma and/or Sloan upgrade; integrate Boötes-only DESI path first.

---

## Stage 5 — Saturn S1 + Treatment C

| Field | Content |
|---|---|
| **Objective** | Production BodyRenderer routing; guided choreography |
| **Prerequisites** | Stage 3 (Saturn stop stable in route) |
| **Scope** | `render/saturn` production import; remove dev-only exclusion |
| **Validation** | S1 regression; SAT-07 native sessions (owner-authorized); SAT-06 spot checks |
| **Gate** | Owner native visual acceptance on three displays |
| **Agent** | Cursor; owner for SAT-07 |

---

## Stage 6 — Packaging and installation candidate

| Field | Content |
|---|---|
| **Objective** | Host publish pin + web bundle `reach-v18-*-rc*` + ATTRIBUTION |
| **Prerequisites** | Stages 3–5 per scope |
| **Scope** | Screensaver packaging scripts; INSTALL manifest |
| **Validation** | Payload SHA manifest; RC install to isolated profile (not owner production without authorization) |
| **Gate** | Manifest match + rollback rehearsal |
| **Agent** | Cursor |

---

## Stage 7 — Native acceptance (ordinary workload)

| Field | Content |
|---|---|
| **Objective** | Owner-environment memory/performance acceptance per AGENTS.md |
| **Prerequisites** | Stage 6 candidate on owner-authorized test install |
| **Scope** | Pre/post process tree on 3840×2160 + 2560×1440 + 1920×1080; cruise sampling; no clean-desktop substitution |
| **Validation** | Matched samples; paging pressure judgment |
| **Gate** | Owner acceptance |
| **Agent** | Owner + Cursor instrumentation |

---

## Stage 8 — Public distributable RC (optional)

| Field | Content |
|---|---|
| **Objective** | Release candidate tag, notices, offline packs |
| **Prerequisites** | Stage 7; all release blockers cleared |
| **Scope** | Version bump; redistribute cleared data only |
| **Gate** | Owner release authorization |
| **Agent** | Owner pushes remote; agent prepares locally |

---

## Consolidated validation principle

Prefer **one native session batch** covering Saturn + worst-case Coma + batch cold-start over repeated fullscreen takeovers. Headless suites run on **every** stage merge; native runs **once per milestone** with owner authorization.

## Scope B addenda (finale)

Require **new authorized development** between Stage 7 and 8: CMB/horizon module, cosmology convention, Planck asset pipeline, persistence semantics — not part of Scope A plan.