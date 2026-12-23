# REACH-V18 Batch 11 — Stage 02: Cosmic scale contract and continuity proof of concept

**Task:** REACH-V18-BATCH11-STAGE-02  
**Date:** 17 December 2026  
**Status:** Complete — **stop for owner and Aster review**  
**Authorization:** Owner design freeze (259 destinations, Hercules anchor, finale phases, Option A identity, Planck-like education labels only, outbound + reverse scale before inbound itinerary resume).

No production routes, installs, saved journeys, CMB artwork, survey tiling, identity graph, or Git push.

---

## Recommendation

**Proceed to Batch 11 Stage 03** (cruise-active medium on isolated channel) after review. Stage 02 establishes:

1. A **dual-clock scale contract** (`s_nav` navigation-derived, `s_pres` finale presentation) with **mirrored outbound/inbound timelines** and **deterministic weight hashes** across 721 frames.
2. An isolated **single-view WebGL proof** reusing **production fade curves** (`localFade`, `FarTier` windows) on **five complementary layers** (local, regional proxy, far web, far deep, cosmology **placeholder weight only**).
3. **Option A** behaviour: independent layer opacities, no shared galaxy IDs, no flux bookkeeping.

**Do not** promote this fixture to production. **Do not** treat the dark point-cloud aesthetics as artistic acceptance.

---

## Design decisions (frozen for this stage)

| Decision | Stage 02 embodiment |
|----------|---------------------|
| 259 destinations, Hercules last anchor | Documented only; no `ReachAudit02Order` edits |
| Finale = phases, not stops | `cosmology` weight channel; no itinerary tokens |
| Option A | Separate layer fades; regional + local overlap allowed |
| Planck-like education | `scale-contract.json` labels; **no** change to `ReachNavigation` / chord metric |
| CMB temperature only (later) | Band 5 is **shader placeholder**, not a sky map |
| Outbound + reverse before inbound | Frames `0–360` outbound scale-up; `361–720` **mirror** same `(s_nav, s_pres)` with `direction` label only |

---

## Scale contract (authoritative)

- **Machine-readable:** [scale-contract.json](scale-contract.json)  
- **Implementation:** [scale.js](scale.js) — mirrors `Universe/src/galaxy/FarUniverse.ts` fade windows.

### Clocks

- **`s_nav`:** Navigation voyage phase in `[0, 1]` (Earth departure → Hercules anchor). Maps to Sun-centred distance via log interpolation between **0.001 Mpc** and **480 Mpc** (Hercules-scale proxy).
- **`s_pres`:** Finale presentation clock in `[0, 1]`, active on frames **240–360** outbound (and mirrored on inbound). Deepens distance toward **13.8 Gpc** cap without changing navigation metric.

### Bands and production analogues

| Band | Weight channel | Production source |
|------|----------------|-------------------|
| 1 | `local` | `localFade` (300–700 Mpc) |
| 2 | `regional` | Survey / Stage 01 aggregate proxy (cruise medium target) |
| 3 | `farWeb` | `FAR_TIERS[0]` fade |
| 4 | `farDeep` | `FAR_TIERS[1]` fade |
| 5 | `cosmology` | Future `CosmologySkyLayer` (weight only here) |

**Addressing:** `scaleAddress()` + `hashLayerWeights()` — restoration needs **`s_nav`, `s_pres`, frame`** and recipe revision (not particle state).

---

## Isolation and reproduction

```powershell
cd C:\Storage\Screensaver\development\v18-batch11-stage02
node run.mjs evidence motion
python verify.py
```

- Headless Edge, private profile, loopback HTTP module server (same pattern as V18 Stage 01).
- **No** Universe app bootstrap, WebView2 host, journey I/O, or owner data.

**Evidence tree:** `evidence/` (gitignored) — `frames.json`, `path-*.png`, `verification.json`, `continuity-sampled.mp4` (sampled keyframes).

---

## Motion and continuity results

| Check | Result |
|-------|--------|
| Frames | 721 (30 fps equivalent timeline) |
| Weight-hash symmetry `frame i` vs `720 − i` | **361/361 pairs match** |
| `s_nav` / `s_pres` symmetry | Match at mirrored frames |
| Turnaround | Frame **360**: `s_nav ≈ 1`, band **4–5** dominant; frame **361**: inbound label, scale mirror begins |
| Max centre-green step fraction | **0.20** (bounded; dark exposure) |
| Path PNG mirror MAE | **0.0** (outbound vs reversed inbound samples) |
| Deterministic restore hash | Self-test in `fixture.start()` |
| Float32 precision | Absolute Gpc positions **require camera-relative offsets** (`precisionProbe`; documented in trace) |
| Dispose | Custom scene objects released; Three.js may retain ≤8 internal buffers (recorded, not a logical leak) |

**Review clips:** `evidence/continuity-sampled.mp4` (sparse keyframes every 30 frames). Full-frame traces are in `evidence/frames.json`.

---

## Technical findings

### What reused cleanly

- **Production LOD fades** map directly to a **scalar `dSunPc`** driver for multi-layer weights.
- **Dual clocks** compose: `s_nav` sets cruise depth; `s_pres` deepens toward finale band without touching navigation contracts.
- **Mirrored timeline** gives **reversible scale** with deterministic hashes — suitable for checkpoint addressing once a director phase is authorized.

### Genuinely missing intermediate layers (for production voyage medium)

| Gap | Notes |
|-----|--------|
| **Cruise-active survey tiling** | Boötes/Coma packs are **encounter-scoped** today (`ReachSurveyEncounterView`). Need bounded tiles + LRU for **legs between stops**, not new destinations. |
| **Cosmology sky layer** | Band 5 weight exists; **no** HEALPix / Planck temperature map in Stage 02. |
| **Stage 01 aggregate ↔ local index handoff** | Not wired to real `GalaxyIndex` / `GalaxySprites` in this POC — proxy point shells only. |
| **Panorama readiness** | Single-view only; Stage 02 does not re-prove three-context gates (Stage 02 V18 precedent still applies). |
| **Director phase** | No `ReachVoyageDirector` finale segment after Hercules dwell — clocks are **fixture-authored** only. |
| **Inbound itinerary coupling** | Scale mirror completes by frame 720; **named stop visitation order** unchanged (director still flips at last index). |

### Option A limitations (expected)

- At band crossings, **more than one layer** can carry visible opacity; **sum of weights is not normalized to 1** (documented in `probes.json` `complement` rows).
- **Far web fades out** before **far deep** peaks (production behaviour); brief intervals are **web-only or deep-only**, not bugs.

### Cosmology education

- Card-ready Gpc values live in `scale-contract.json` under `educationLabels` (Planck-like table). **Catalogue mileage** remains on existing H0=70 chord metric per owner decision.

---

## Files added (development only)

| File | Role |
|------|------|
| [scale-contract.json](scale-contract.json) | Band boundaries, clocks, education labels |
| [scale.js](scale.js) | Weight functions, `frameClocks`, hashing, precision probe |
| [fixture.js](fixture.js) | Single-view five-layer renderer + self-tests |
| [run.mjs](run.mjs) | Headless driver + Node contract checks |
| [verify.py](verify.py) | Independent trace/still verification |
| [encode.ps1](encode.ps1) | Optional FFmpeg helper |
| [.gitignore](.gitignore) | Ignores `evidence/`, `runs/` |

**Prior architecture:** [REACH-V18-BATCH11-STAGE-01-COSMIC-CONTINUITY-FINALE-ARCHITECTURE.md](../v18-batch11/REACH-V18-BATCH11-STAGE-01-COSMIC-CONTINUITY-FINALE-ARCHITECTURE.md)

---

## Stop statement

Stage 02 is **investigation complete**. No implementation in production bundles, no route or checkpoint schema changes, no native fullscreen, no installation.

**Next authorized step:** Batch 11 **Stage 03** — attach scale contract to **cruise-active** survey/regional medium on the integration candidate channel (still isolated).