# REACH-V18 Batch 11 — Stage 01: Cosmic continuity and finale architecture audit

**Task:** REACH-V18-BATCH11-STAGE-01  
**Date:** 17 December 2026  
**Authorization:** Owner — architecture only; **no implementation**, no route edit, no installation, no native fullscreen.

**Scope:** Establish how the Reach can reuse existing large-scale rendering, carry **continuous reversible scale transitions** through the voyage medium (not new destination stops), represent **observer-centred** CMB and particle-horizon landmarks, bound **scientific versus cinematic** presentation, and connect the **return leg** to the existing galaxy population. Evaluate whether the finale **replaces or extends** the Hercules A turnaround.

**Provenance:** This audit reads production and integration-candidate source, accepted V18 Stages 01–05B and AUDIT-01, Audit 05 Journey Home feasibility, consolidation distance plan, and obligation register 01R. No new measurements were taken in this session.

---

## 1. Executive summary

**The middle layers are the voyage medium.** Today the screensaver already draws a **stacked cosmic background** on almost every frame: the local `GalaxyIndex` sprites (`localFade`), two `FarTier` shells (`FAR_TIERS`), and per-encounter overlays (survey fields, developer volumes, clouds). Destinations attach **authored recipes** on top of that stack. Batch 11 should treat **regional survey-scale structure and deep-universe context** as **the same kind of medium** — active during cruise and encounter **without** adding itinerary tokens for “being inside the cosmic web.”

**Reuse is feasible at the renderer; identity across scales is not.** AUDIT-01 and Stages 01–03 established that **sprites, coarse cells, clouds, panorama publication, and readiness gating** can hand off with reversible weights in isolation. Production still uses **independent seeds and no parent/child IDs** between `GalaxyIndex`, `FarTier`, and named encounters. A finale architecture must **either** accept honest cross-fades between evidence classes **or** invest in a **shared identity graph** (AUDIT-01 §8) — the latter is new data design, not a shader tweak.

**CMB and particle horizon are not geography.** Audit 05 and the distance plan agree: they are **Earth-centred observables / causal scales**, not RA/Dec stops. Architecture should implement them as **angular sky products plus card copy**, optionally driven by a **presentation clock** during an authorized outbound or inbound segment — **not** as navigation anchors at 13.8 Gpc in `REACH_RECALIBRATED_METRIC` space (which already caps anchors at **15 Gpc** with separate presentation bounds; see `ReachNavigation.ts`).

**Hercules A should remain the route turnaround unless the owner explicitly authorizes a new itinerary contract.** The shipped D-H order ends at `l-v14-herculesa` (token **176**, after Hoag’s Object). A cosmology **presentation** can **extend outbound experience after the last anchor** or **deepen cruise visuals** without renumbering tokens. Replacing Hercules with finale **stops** would fight the “no detour coordinate” rule for shells and would break **exact reverse inbound** unless mirrored carefully (OBL-024). The default recommendation is **extend presentation, preserve turnaround graph**.

**Production integration is a prerequisite gate, not part of Stage 01.** OBL-001 (candidate vs installed RC3), Sloan clearance (OBL-002), and pre-release validation (OBL-006–011, Saturn lines if shipped) remain open. Batch 11 Stage 02+ should stay on **isolated fixtures** until an owner authorizes merging the 259-stop candidate.

---

## 2. Design axiom: medium versus destination

| Layer | Role | Itinerary token? | Navigation anchor? |
|--------|------|------------------|---------------------|
| **Destination** | Authored dwell, demonstration, card, mileage leg endpoints | Yes | Yes (per Reach design principle) |
| **Voyage medium** | Continuous scenery during cruise and encounter framing | **No** | Uses Earth/Sun-centred or leg-relative presentation only |
| **Finale landmarks (CMB, particle horizon)** | Observer-frame observables / teaching scales | **No** (per distance plan §8) | **No** — Earth observer; optional comoving radius labels |

**Implication:** Boötes, Coma, Sloan wall **pilots** are destinations today because they were developed as **encounters** with choreography. Batch 11 should **not** multiply destinations for “travel through filaments.” Instead:

1. **Port survey/regional packs into a cruise-active medium** (see §4).
2. Keep **named encounters** where science and card narrative require a **held observation**.
3. Place **CMB / particle horizon** in the **finale presentation channel** (§5), not in `ReachAudit02Order.json` as faux points.

The owner’s clarification aligns with AUDIT-01 §8 (“no new destination” for the first regional POC) but **contradicts the register row that counts CMB/particle horizon as +2 roster** unless those rows are reclassified as **non-stop finale phases**. Stage 01 recommends **reclassifying finale entries in planning docs** to “finale presentation modules” to avoid migration and token churn.

---

## 3. Inventory: existing large-scale pipeline (reuse map)

### 3.1 Production stack (always on in Reach mode)

| Component | Location | Function | Finale relevance |
|-----------|----------|----------|------------------|
| **Local galaxy field** | `galaxy/galaxies.ts` → `GalaxySprites` | ~1.1k generated + catalogue members, 2.5–250 Mpc | **Return leg re-entry** — must fade back in smoothly when inbound scale decreases |
| **Local fade** | `FarUniverse.ts` `localFade` | Suppresses local index beyond **300–700 Mpc** Sun distance | Defines when **medium** must carry structure |
| **Far tiers** | `FarUniverse.ts` `FAR_TIERS` | **260k** web shell **5–2600 Mpc**; **160k** noise shell **1.5–13.8 Gpc** | **Deepest procedural medium today**; outer cutoff = `UNIVERSE_RADIUS_PC` (**13.8 Gpc**), not CMB map |
| **Tier crossfade** | `main.ts` ~2446–2456 | `dSunPc`-driven fades; optional treatment gains | **Template** for any new medium layer: multiplicative `setFade` + shared camera |
| **Panorama sync** | `ReachPanorama.ts`, `main.ts` follower logic | Shared pose / sequence | **Mandatory** for any medium promoted to three views |
| **Log depth / camera** | `Engine.ts`, `Universe` origin switches | Local km vs scene pc | **Precision strategy** for Gpc travel (AUDIT-01 §6): cell origins + camera-relative floats |

### 3.2 Accepted V18 isolated pipeline (not production-default)

| Stage | Asset | What it proved |
|-------|--------|----------------|
| **01** | `development/v18-stage01/fixture.js` | 10k members, **grid cells**, aggregate ↔ sprite ↔ cloud **reversible weights**, cold restore |
| **02** | Panorama gate | Shared readiness across three contexts; preparation stall **separate from** steady FPS |
| **03** | Scale sweeps | Density/saturation limits before octrees |
| **04A–C** | Sloan wall concepts | **04B “Through the Wall”** — depth inside structure; layer stack for survey sprites |
| **05B-2/3** | Boötes / Coma | DESI packs, choreography, `SurveyMemberSprites` (**Stage 01 batch + 04B layer + style**) |
| **Integration 03B–C** | `ReachSurveyEncounterView` | Survey medium **bound to encounter lifecycle** today — pattern to **generalize** to cruise |

### 3.3 Scientific versus decorative encounters (precedent)

- **Survey encounters** (`ReachSurveyEncounterView.ts`): load `SurveyPack`, fade by choreography radius, opacity tied to developer encounter — **medium inside a stop**.
- **Proxy structures** (Sloan/Boötes legacy `ReachV14Stage3`): illustrative geometry, separate from DESI packs.
- **Slug / J0313** gas volumes: local reconstruction, not cosmological transfer.

**Reuse recommendation:** Batch 11 should define one **`CosmicMediumController`** (name provisional) that owns:

- Which **packs** are resident (DESI tile, synthetic cell, far-tier supplement).
- **Weights** vs `localFade` / `farSprites` (complementary, not additive double counts).
- **Presentation clock** slice (for accelerated cycles) **orthogonal** to `voyageSeconds` / checkpoint (design principle + Audit 05 §Coordinate precision).

Destinations continue to call into the controller for **hold poses**; cruise calls it for **leg-scale** defaults.

---

## 4. Continuous, reversible scale transitions

### 4.1 What works today

- **Sun-distance LOD:** `localFade(dSun)` vs `FarTier.fade(dSun)` gives a **one-dimensional** zoom axis (camera pc from Sun). It is **continuous** and **deterministic** on restore **if** `dSun` derives from navigation state already in checkpoints.
- **Stage 01/02:** **Complementary weights** between aggregate / resolved / cloud for **one shared population** when cell ownership is enforced.
- **Inbound/outbound:** `ReachVoyageDirector` flips `direction` at last stop; **same stops, reversed order** — temporal continuity, **not** monotonic distance in scene space.

### 4.2 What is missing for “reversible hierarchy”

AUDIT-01 §4–6 lists gaps:

| Gap | Architectural response |
|-----|-------------------------|
| No shared IDs across tiers | **Option A (honest):** cross-fade between **labeled** evidence classes; **Option B (costly):** parent/child graph + aggregate flux conservation |
| Independent far seeds | Far knots cannot “become” local galaxies on descent | Do not imply morphological identity without Option B |
| Float precision at Gpc | Positions in `Float32Array` absolute pc | **Adopt cell-origin contract** from AUDIT-01 §6 for any medium beyond ~Gpc effective radius |
| Survey only at encounters | Pack loaded on encounter enter | **Load on cruise** per §2; encounter = choreography + card hold |
| Preparation spikes | 88–126 ms first-pass stalls (OBL-006) | Medium must use **departure/cruise preparation** policy; bounded readiness wait |

### 4.3 Proposed transition ladder (medium-only)

Ordered **presentation bands** (not stops), each with enter/exit smoothsteps on a **single scale parameter** `s` derived from navigation (e.g. chord length from Earth, comoving offset along outbound leg, or authored cruise curve — **owner choice in Stage 02**):

```text
Band 0  Solar neighbourhood     existing system renderer
Band 1  Local index + landmarks   GalaxySprites (localFade → 1)
Band 2  Regional survey tiles     DESI / synthetic cells (Stage 01 grid)
Band 3  Cluster/web aggregates    Far tier 1 (web mode)
Band 4  Homogeneous deep field    Far tier 2 (noise mode) — already to 13.8 Gpc proxy
Band 5  Angular cosmology         CMB map / horizon annotation (§5)
```

**Reversibility contract:** At each band boundary, store in checkpoint **only**: `s`, medium **recipe revision**, **random seeds**, and **readiness generation** — not per-particle state. Regenerate from seeds on restore (Stage 01/02 precedent).

**Panorama:** Any band that splits members across cells must use the **same** `s` and readiness step on primary and followers (Stage 02 lesson).

---

## 5. Observer-centred CMB and particle horizon

### 5.1 Scientific definitions (fixed copy for cards)

From Audit 05 and distance plan §8 (do not mix with **H0 = 70** catalogue table without relabeling):

| Landmark | What it is | What Reach may show | What Reach must not show |
|----------|------------|---------------------|---------------------------|
| **CMB** | Statistically isotropic **sky signal**; temperature **anisotropy** map | Full-sky or tiled **angular** texture; signed ΔT colour scale; monopole/dipole/foreground **disclosed** | “Surface” at RA/Dec; flying **outside** last scattering; hot spot = nearby galaxy |
| **Last scattering** | **Visibility** distribution along past light cone (z ~ 1090) | Finite **width** note; optional schematic radial kernel | Solid shell as obstacle; second sun |
| **Particle horizon** | **Causal** limit in chosen FLRW model (~14.14 Gpc comoving in Planck-like table) | Scale bar, conformal diagram, light-cone graphic | Star field “wall”; catalogue points beyond CMB |

### 5.2 Architectural placement

**Recommended module: `CosmologySkyLayer`**

- **Inputs:** HEALPix or cubemap tiles (licensed Planck/NASA LAMBDA products per Audit 05), masks, optional lensing/polarization **comparison** channel (owner decision).
- **Frame:** **Earth-centred**; rotation tied to **Earth/Sun ephemeris** or inertial CMB frame — must be **documented** on card.
- **Rendering:** Reuse **sky shell** math from galaxy sprites (direction + depth shell), not `anchorFor()` at 4×10²³ km.
- **Coupling to medium:** As `s` enters Band 5, **reduce** procedural far-tier opacity so the sky map dominates — avoids **double luminance** (far noise + CMB).

**Particle horizon:** Prefer **HUD/card scale entry** and optional **wireframe light-cone** in Band 5. No additional WebGL population required for minimum coherent release.

### 5.3 Cosmology convention blocker (owner)

Distance plan and Audit 05: **finale study (H0 = 67.4 + radiation)** vs **live catalogue (H0 = 70, radiation omitted in `ReachCosmology.ts`)**. Architecture **must not** silently convert between them on one card. Pick **one teaching table** for finale UI; keep navigation mileage on existing metric unless a separate migration is authorized.

---

## 6. Scientific versus cinematic limitations

| Topic | Scientific mode | Cinematic mode (allowed with label) |
|-------|-----------------|-------------------------------------|
| **Scale parameter `s`** | Tied to comoving chord / documented light-travel | Accelerated crawl; must use **presentation clock** |
| **Survey gaps** | Missing data ≠ void (Boötes lesson) | May darken artistically if labeled illustrative |
| **Galaxy size** | True angular size or labeled enlargement | 04B 10× discs — card states enlargement |
| **Aggregate density boost** | Environment luminosity from measured stats | 04B neighbour boost — “interpretive” |
| **Time** | Datasets at **observed epoch** | No evolutionary aging of anchors (AGENTS principle) |
| **CMB colour** | ΔT map legend | Artistic tone mapping OK if not claimed as raw mK |

**Card:** One existing field for motion/timescale/science class (`observed` / `reconstructed` / `modeled` / `illustrative`) — no new HUD subsystem (design principle).

**Journey Home cinematic (OBL-024-JH):** ~20 min continuous descent remains **future_game_only**; screensaver need only **reversible data addressing** and **shared transforms** (Audit 05) unless owner extends scope.

---

## 7. Memory and preparation

### 7.1 Baseline production (per AUDIT-01 §5)

- **Three WebGL contexts** ⇒ multiply **GPU** residence for per-view copies unless proven shared.
- **Far tiers alone:** ~420k points × tiers × 72 B GPU attributes × 3 views ≈ **tens of MB** incremental (order-of-magnitude; measure on ordinary workload per AGENTS).
- **Survey pack:** Boötes ~944k rows / Coma ~61k field members in integration bundle — **encounter-scoped** today; cruise-wide residency needs **tiling + LRU** (Audit 05 rendering ladder).

### 7.2 Architectural preparation rules (align with loading policy)

1. **Prepare during departure/cruise**, not at arrival reveal (owner loading policy).
2. **Bounded upload per frame**; retain **coarse far tier** until tiles ready (Stage 02 fallback).
3. **Single readiness authority** across panorama slices before promoting medium detail.
4. **Offline packaging:** preprocessed tiles in ship manifest; no runtime download.
5. **HDD sequential reads:** pack by route progression where possible (AUDIT-01 §8).

### 7.3 Stage 01 measurement gaps (for Stage 02)

- Native **ordinary-workload** memory on owner 3840+2560+1920 layout (OBL-009).
- Whether **coefficient buffer** (~83.7 MB) duplicates per display at finale scales.
- CPU cost of **million-member** selection if Option B identity is pursued (AUDIT-01 stops at 100k for regional test).

---

## 8. Return journey: natural re-entry to galaxy population

### 8.1 Route behaviour (unchanged)

- `ReachVoyageDirector`: at `stop === length - 1` outbound → **`inbound`**; Earth inbound arrival increments `roundTripCount` and cycles outbound again.
- **Exact reverse visit order** preserves recipe pins per leg (OBL-004/005).

### 8.2 Visual re-entry architecture

Inbound is **not** monotonic “zoom from CMB to Earth” unless authored as **symmetric presentation curve**:

| Approach | Behaviour |
|----------|-----------|
| **Symmetric `s`** | Outbound and inbound use `s(t)` mirrored around turnaround — **finale plays twice** (may be desired) |
| **Inbound skip finale** | Band 5 only outbound; inbound jumps `s` from Hercules leg to regional band — **faster return** |
| **Stop-hold only** | Finale only while dwell at turnaround region — **weak continuity** |

**Recommendation:** Treat **Band 5 as outbound-only** for v1; inbound **re-enters at Band 3–4** with smooth join to `localFade` as Sun-distance presentation increases toward each **named** galaxy stop. Card notes that **return revisits destinations in reverse**, not a second full cosmology film.

**Technical handoff:** As `s` decreases:

1. Raise `localFade` and survey tile weights for approaching legs.
2. **Suppress** `CosmologySkyLayer` before landmark encounters regain dominance.
3. Preserve **angular alignment** to Milky Way / Sun ephemeris at Solar System entry (Audit 05 scale family table; AUDIT-01 Journey Home steps 3–4).

### 8.3 Checkpoint impact

- **Do not** store medium particle state in `JourneyState` unless bounded (seeds + `s` + revision).
- **Clarify** whether finale affects **completedKm** / odometer (Audit 05 unknown) — presentation-only is safest default.

---

## 9. Hercules A turnaround: replace, extend, or bifurcate?

### 9.1 Current contract

- D-H order: … → `l-hoag` → **`l-v14-herculesa`** (last outbound stop).
- Turnaround = **last index**, not a special case in code beyond direction flip.
- Obligations: Hercules **visual and technical** duties remain until owner supersedes (Audit 02).

### 9.2 Options (architecture only)

| Option | Itinerary | Pros | Cons |
|--------|-----------|------|------|
| **A — Extend presentation** | Unchanged 259/250+ stops | No migration; inbound mirror simple | Deepest view is **after** Hercules dwell — may feel anticlimactic if Hoag→Hercules is long |
| **B — Finale phase after Hercules dwell** | Unchanged tokens; add **timed finale segment** before `direction = inbound` | Clear narrative capstone | Requires **new phase** in director (timing authority review) |
| **C — Replace turnaround** | Remove/replace Hercules with finale stops | Single climax | **Violates** shell-as-stop semantics; breaks owner expectation and exact-reverse pins |
| **D — Bifurcated routes** | Curated vs extended tour | Flexibility | Two maintenance surfaces; journey migration complexity |

**Stage 01 recommendation:** **A + B hybrid** — keep **Hercules A** as the **last navigation anchor** and mileage turnaround; run **Bands 4→5** as an **authorized outbound finale segment** (presentation clock, bounded duration) that completes **before** inbound direction is set. No new tokens for CMB/particle horizon.

**If owner wants Hoag’s Object as last “galaxy”:** Optional **route optimization** stage can move Hercules earlier **without** making shells into stops — that is a **separate** owner/Aster route change.

---

## 10. Dependencies and gates (before Batch 11 implementation)

| Gate | Why it matters for finale |
|------|---------------------------|
| **OBL-001** Production integration | Finale medium must ship in **production bundle defines**, not only `__REACH_V18_INTEGRATION_CANDIDATE__` |
| **OBL-002 / OBL-003** Sloan / Coma rights | Survey tiles in cruise may redistribute DESI-derived packs — attribution packaging OBL-022 |
| **OBL-011** 15 Gpc integrity | Finale labels must not imply anchors beyond serialized bounds |
| **OBL-018** Owner scope | Finale convention, Tabby/roster caps, conditional detours |
| **Production integration 03D open items** | Saturn inbound (OBL-024), native cert — unrelated to CMB but competes for pre-release bandwidth |

---

## 11. Proposed follow-on stages (not authorized here)

| Stage | Purpose | Authorization ask |
|-------|---------|-------------------|
| **02 — Scale parameter & `s` contract** | Define how `s` maps from navigation + presentation clock; isolated headless + single-view POC | Owner picks mapping (chord vs authored curve) |
| **03 — Medium on cruise** | DESI/synthetic tile on **cruise only**, no new stops; panorama + readiness | Build on integration survey packs |
| **04 — Cosmology sky layer** | Licensed map + Band 5 fade; card copy | Foreground/mask policy |
| **05 — Outbound finale segment** | Hercules dwell + finale phase + inbound re-entry join | Timing / duration |
| **06 — Production integration** | Merge only after OBL-001 path | Separate authorization |

Each stage: isolated profile, no owner journey writes, headless default, native only with explicit session auth.

---

## 12. Owner decisions required before Stage 02

1. **Finale framing:** light-cone atlas vs travel metaphor vs both (Audit 05 Q1).
2. **Cosmology numbers on cards:** Planck-like teaching set vs catalogue H0=70 — single convention.
3. **CMB products:** temperature only vs polarization/lensing comparison (Q3).
4. **Turnaround pattern:** Confirm **Hercules remains last anchor** + outbound finale segment (§9 recommendation) vs replace route.
5. **Inbound symmetry:** Replay full Band 5 on return or skip to regional medium (§8).
6. **Identity ambition:** Option A honest cross-fades vs Option B shared parent/child graph (§4.2).
7. **Roster accounting:** Reclassify CMB/particle horizon from “+2 destinations” to **finale modules** in planning docs.

---

## 13. Stop statement

**Stage 01 complete as architecture audit.** No source edits, fixtures, builds, native sessions, installations, journey access, or Git operations were performed in this task beyond adding this document.

**Next authorized work:** Batch 11 **Stage 02** per §11, after owner answers §12.