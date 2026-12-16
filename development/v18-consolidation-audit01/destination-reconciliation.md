# 3. Exact destination reconciliation

Machine-readable counts: [destination-reconciliation.json](destination-reconciliation.json).  
Planning register (not auto-promoted): [../v18-destination-consolidation/REGISTER.md](../v18-destination-consolidation/REGISTER.md).

## Production today (installed control)

| Item | Value | Evidence |
|---|---|---|
| Stop count | **250** | `Universe/src/reach/ReachAudit02Order.json` (array length) |
| Installed bundle era | V17.1 Local RC3 | [REACH-DEVELOPMENT-ROADMAP.md](../REACH-DEVELOPMENT-ROADMAP.md) §Current local production |
| Turnaround | Hercules A | Route order terminal entry |
| V18 isolated content in install | **None** | Flags off; Saturn/V18 modules not in ordinary production entry |

## Accepted new destinations (isolated, not installed)

| Destination | Batch / stage | Production? | Integration Δ stops |
|---|---|---:|---:|
| TRAPPIST-1 | Batch 1 | No | +1 |
| WD 1856+534 b | Batch 1 | No | +1 |
| Kepler-16 b | Batch 1 | No | +1 |
| Hyperion | Batch 2 | No | +1 |
| Didymos / Dimorphos | Batch 2 | No | +1 |
| Chariklo | Batch 2 | No | +1 |
| 3I/ATLAS | Batch 3 | No | +1 |
| Coma Cluster — Inside the Crowd | 05B-3B | No | +1 |

**Subtotal if all integrated:** 250 + 8 = **258 stops**.

Batch-only subtotal (excluding Coma): **257** — matches Batch 3 validation roster note.

## Accepted upgrades (same stop count)

| Existing stop | Replacement work | Adds stops? |
|---|---|---:|
| Sloan Great Wall | 04C-B Through the Wall | 0 |
| Boötes Void | 05B-2B Leaving the Crowd | 0 |
| Saturn | S1 rings + optional S2 Treatment C traversal | 0 |

## Owner-supported but unimplemented

| Destination | Planning status | Implementation |
|---|---|---|
| **Tabby's Star** | Owner-supported in consolidation plan | **None** — register lists only |

## Previously committed / planning-level (not accepted isolated)

| Item | Status |
|---|---|
| 27 **recommended** register entries (minus the seven now in Batches 1–3) | Proposals only |
| 24 **conditional** candidates | Require per-candidate tests; not in minimum roster |
| Local Sheet, Galactic Filament | **Deferred** 05B-4 — must not fill with invented structure |
| Finale: CMB, particle horizon | Planning commitments in README accounting (**+2** in planning table) — **no code** |
| Journey Home | Feasibility only ([REACH-V17-AUDIT-05](../REACH-V17-AUDIT-05-THE-JOURNEY-HOME-FEASIBILITY.md)) |

## Duplicate / overlap notes

- **3I/ATLAS vs 2I/Borisov:** conditional pair; only 3I accepted.
- **Hyperion (moon) vs Hyperion proto-supercluster:** register defers supercluster.
- **Orion proplyd:** recommended destination OR upgrade to Orion Nebula — owner decision in plan.
- **Daphnis vs Saturn upgrade:** Daphnis conditional; Saturn ring work is separate upgrade path.
- **Boötes vs Local Void boundary:** reserve; not parallel accepted work.

## Proposed V18 destination roster (for owner decision)

**Do not treat this as authorized.** It is the audit’s minimum coherent integration set derived only from **closed isolated acceptance**:

### Scope A — minimum coherent V18 (**258** stops)

250 production + Batch 1 (3) + Batch 2 (3) + Batch 3 (1) + Coma (1), with Sloan/Boötes/Saturn as **upgrades** to existing IDs.

### Scope B — complete intended V18 (planning direction)

Scope A plus owner-selected additions, potentially including:

- Tabby's Star (+1 if built and accepted)
- Finale landmarks (+2 in planning accounting — non-point Earth-centred shells)
- Subset of conditional/recommended register (each +1 with route optimization)
- Journey Home as choreography layer (not a simple increment)

Planning README scenarios: **255** “commitments only” (includes unbuilt Tabby + finale), **282** with all recommended, **306** ceiling — **~300 milestone is explicitly flexible** and must not force filler destinations.

## Route, token, checkpoint, distance implications

| Topic | Finding |
|---|---|
| **Jump tokens** | Isolated validation places Batch 2 at tokens 253–255, atlas3i at **256**. Full integration reindexes tokens and directed legs (498 legs today for 250 stops). |
| **Checkpoint / persistence** | Batch closeouts note recipe `candidate` status and saved-journey B01-02 patterns. Timing infrastructure persists durations across config change in fixtures — production migration untested. |
| **Insertion geometry** | Batch 3: `iapetus > atlas3i > halley`; Batch 1/2 use `v18StopsAfter` placement table in Universe. |
| **Kepler-16** | Batch 1 closeout: **repeat arrival vs neighbours** when final route known. |
| **Scientific distance** | Committed batch+Coma set negligibly lengthens voyage (+0.03% per DISTANCE-PLAN); deep conditional trio (SSA22, SPT2349-56, JADES-GS-z14-0) dominates +34% if ever added. |
| **Finale cosmology** | Catalogue uses H0≈70 without radiation; finale study uses H0=67.4 with radiation — **must not mix** without owner-approved convention. |
| **CMB / horizon** | Not point targets; Earth-centred shells — route “detour” semantics inappropriate per DISTANCE-PLAN §8. |

## Derivation audit trail

| Total | How obtained |
|---:|---|
| 250 | Measured `ReachAudit02Order.json` |
| 257 | 250 + 7 batch destinations (closed batches) |
| 258 | 257 + Coma (accepted new destination commitment) |
| 255 | Planning “commitments” table — includes 2 unbuilt owner/finale slots; **overlaps** TRAPPIST with Batch 1 |
| 282 / 306 | Planning hypothetical maxima — **not recommended integration targets** without explicit owner promotion |