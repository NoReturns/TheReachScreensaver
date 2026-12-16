# REACH-V18-SATURN-RINGS-S2-VERIFICATION-01

Independent technical review and treatment selection closeout record.

**Date:** 2026-12-16  
**Scope:** Read-only verification; no source, shader, or evidence changes.  
**Owner artistic decision (reported):** Treatment **C** preferred for continued cinematic development; visual defects deferred; no corrective rendering authorized.  
**Reviewer:** Independent agent pass (this document).  
**Status:** Superseded for acceptance by [CLOSEOUT-01](CLOSEOUT-01.md) (2026-12-16). Findings retained; **not production certification.**

Evidence labels used below:

| Label | Meaning |
|---|---|
| **Verified** | Confirmed in source and/or re-checked artifact JSON in this pass |
| **Reported** | Taken from S2 records or tooling output, not re-executed end-to-end in this pass |
| **Inferred** | Plausible from code structure; not measured here |

---

## 1. Executive verdict

Treatment **C** is **suitable to continue as the isolated-development direction** on build `artifacts/v18-saturn-rings/host-s2`, without further corrective rendering work at this gate, subject to the deferred findings and uncertified native multi-display performance called out below.

**Do not** grant production integration, native-host certification, or consolidation that removes Treatments A and B until separately authorized.

---

## 2. Owner decision (recorded)

- Visual review of Treatments A, B, and C completed by owner.
- **Treatment C** selected as preferred cinematic candidate.
- Reported defects (moiré, trajectories, L1 edge, close-range brightness, heap drift) are **deferred**; this verification does not authorize fixes.

Treatments A and B remain historical comparison candidates and shared-renderer parameter sets.

---

## 3. Verified findings (Treatment C emphasis)

### 3.1 Performance and resources (headless Edge, RTX 4080 SUPER)

**Verified** against `artifacts/v18-saturn-rings/reports/measure-s2-host-s2.json` (2026-12-16):

| Metric | Treatment C | Notes |
|---|---|---|
| GPU median @ 1920×1080, t=125 (within glide) | **6.05 ms** | Whole-frame WebGL timer query |
| GPU median @ 5760×1080, t=125 | **16.35 ms** | Single view; see §4 |
| Live pacing @ 1080p (t≈85–155) | p50 **5.6 ms**, p99 **11.2 ms**, max **16.6 ms**, **0** frames >50 ms | Uncapped headless loop |
| Cold ready (1080p) | **4.58–4.64 s** (2 runs) | Matches loading policy |
| Instance budget @ steady (t≈155) | **358,912** L2 + **11,520** L3 + **248,880** L1 swarms | From pacing `allocation` block |

**Verified** `memprobe-host-s2.json` @ traverse@125, 1920×1080, whole process tree vs `s1sheet`:

| Case | Private (MB) | GPU dedicated (MB) |
|---|---|---|
| S1 sheet alone | 651 | 217 |
| **C** | **687** | **216** |
| Incremental (C − sheet) | **+36** | **−1** (noise) |

**Reported:** No paging pressure; 48 GB class available RAM on ordinary desktop during probes.

**Not certified:** Native WebView2 host at owner physical resolutions; 5760×1080 real-time pacing (JSON `perf5760x1080.pacing` records **0 frames** for all treatments).

### 3.2 Deterministic identity and orbital phase

**Verified** in `glsl.ts` `particleAt()`:

- Identity seeds from `(ix, iy, iz, bin, slot)` with Keplerian shear compensated in grid indexing (`iy` uses `uCamL.y + 1.5 * Om * xc * tt`).
- Phase/motion uses `tt = uDyn.y - uDyn.w` with `Om = uDyn.x` (accelerated corridor rate × `treatment.dynamics` = 60×).
- Epicycle, vertical oscillation, wake pull, tumble, and clearance displacement are pure functions of identity draws and `tt`; no reseed on camera motion.

**Verified** determinism artifacts: 6/12 pose pairs bit-identical; remainder ≤1 LSB on ≤53 / 921,600 px (same order as S1 self-comparison **Reported**).

### 3.3 Camera-relative precision

**Verified** in `saturn-traverse.ts` and `RingTraversal.update()`:

- Corridor anchor and camera path computed in JavaScript double precision in the co-orbital frame.
- Near-field shaders use `uCamL`, `uBasis`, and camera-relative quad corners; fixture `NEAR_KM = 2×10⁻⁷` (0.2 mm).

**Inferred:** Float32 `uCamL` upload is adequate for metre-scale features in the local frame; not re-measured at sub-millimetre tolerances.

### 3.4 L0–L3 handovers

**Verified** in source:

- L0: thin/slab blend via `uThick` (smoothstep 20H–200H above layer).
- L1: four cells, partition-of-unity ramps (`CORRIDOR_CELLS`).
- L2/L3: complementary per particle (`dist` vs `uBinC[mesh]`); shared `particleAt()`.
- Haze debits `resolvedShare()` in `hazeMarch()` when particles draw.

**Reported** measurements: slab/thin luminance ratios 0.992–1.005 on descent; frame-to-frame change envelope smooth (no stall spikes attributed to handovers).

### 3.5 Optical-depth reconciliation

**Verified** in JSON `levels` table (linear mode): Treatment C transmission ratios mostly 0.935–1.000 at scaled test heights; radiance ratios ≈0.987–1.004 except shallow/down cases.

**Discrepancy (§5):** Global “within 10%” wording vs Treatment **A** down-view transmission ratio **0.896** (10.4% from unity) — applies to A, not C, but affects the shared tolerance statement.

### 3.6 Panorama continuity

**Verified** for C @ t=110 in `seam` array: `shiftPx` **[0, 0]**; mean LSB 0.018; seam luminance jumps track single-view scene jumps (particles straddling columns).

**Reported:** LOD reference fixed to 1080p/50° (`THETA_REF`), independent of window width.

### 3.7 Particle depth ordering and opacity

**Verified** in `particleFragment`:

- Premultiplied `cover` alpha; depth written only if `cover > 0.5` (soft edge does not occlude).
- Log depth from hit point along view axis.
- L3 meshes: opaque `depthWrite: true`, render order after L2.
- Draw order: globe → L0 → L1 → L2 → L3 (**Reported** IMPLEMENTATION).

**Inferred:** No order-independent transparency among particles; depth sort relies on log depth buffer (standard Three.js path).

### 3.8 Resource ownership and lifecycle

**Verified** `RingTraversal.dispose()` disposes field, swarms, particles, fragments, lane texture, probe RT.

**Verified** JSON `lifecycle`: geometries **8**, textures **19**, programs **21** stable after rebuilds; heap 4.69 → 4.92 MB over 24 rebuilds ≈ **9.6–12 KB/rebuild** after warm-up.

**Verified** warm path: fixed instance buffers at construction; per-frame lane texture CPU write only.

### 3.9 Camera clearance

**Verified** JSON for C: target **6 m**; min **7.24 m** @ t≈132.1; **0** samples below target (476–491 samples, **0.25 s** spacing).

**Verified** probe uses L2 instancing pool and `particleAt()` bound sphere (`1.3 × max axis`), MIN blend to one pixel.

**Limitations (Verified in code, not fully stressed):**

1. **Sampling interval 0.25 s** — at C glide **14 m/s**, camera moves **3.5 m** between samples; brief narrower gaps not observed are not excluded.
2. **L3 surface displacement** can extend beyond `P.bound` used by probe; clearance certification is conservative for meshes, not tight for displaced vertices.
3. Clearance displacement (`uClearDir.w`) is an illustrative tube; real material would not move aside.

### 3.10 S1 and Batch 1–3 regression

**Verified:** `npx tsc --noEmit` clean in Universe (this pass).

**Verified:** Production `vite build` to scratch folder — no hits for `RingTraversal`, `saturn-traverse`, `hazeMarch`, `particleAt`, `CORRIDOR`, `SaturnRings`, `L1_CALIBRATION` in emitted JS (ordinary `index.html` entry).

**Verified:** S1 baseline snapshot SHA-256 for `SaturnRings.ts` matches `baseline-s1-source/SHA256SUMS.txt` entry `ebbb29a8…`; current tree hash `c85b15a1…` differs only by export keywords on `CHUNK`, `LIGHT`, `swarmFragment`, `WAKE_CANT`, and `readonly uniforms` exposure (**Verified** diff vs snapshot).

**Reported:** `s1regress-host-s1check.json` — S1 output matches accepted `host` within 1-LSB headless noise; Batch 1–3 `-ValidateOnly` recipes unchanged; S2 `traverse-a/b/c` resolve to `host-s2`.

### 3.11 Production build exclusion

**Verified** this pass (see §3.10). S2 fixture entry is `saturn-traverse.html` only via isolated build script; production bundle unchanged.

### 3.12 Source snapshot and evidence integrity

**Verified present:**

- `artifacts/v18-saturn-rings/host-s2/dist/` (candidate bundle including `saturn-traverse-*.js`)
- `reports/measure-s2-host-s2.json`, `memprobe-host-s2.json`, `s1regress-host-s1check.json`
- Review boards/clips under `artifacts/v18-saturn-rings/review/` and `captures/` (**Reported** file inventory from README; not re-hashed in this pass)

**Note:** `SHA256SUMS.txt` includes its own file hash (documented non-match).

---

## 4. Performance documentation correction (required)

**Incorrect (PERFORMANCE.md § GPU, bullet 1):**  
“The 5760×1080 single view has the pixel count of the three-monitor panorama.”

**Correct:**

- **5760 × 1080 = 6,220,800** pixels (benchmark resolution; valid as measured).
- Owner native displays: **3840×2160 + 2560×1440 + 1920×1080 = 14,054,400** combined pixels.
- The benchmark is **not** equivalent to combined physical pixel count (ratio ≈ **2.26×**).
- The host draws **three views** for panorama; a single 5760×1080 timer query approximates **combined fill cost only**, not per-view CPU/submit overhead, not WebView2, and not owner pixel dimensions.

**Native multi-display performance remains uncertified.** Do not use linear pixel scaling (e.g. ×2.26) as proof of 30 FPS on owner displays.

---

## 5. Discrepancies and documentation reconciliation

| Item | Recorded claim | Verification |
|---|---|---|
| Panorama pixel equivalence | Combined owner pixel count | **Incorrect** — see §4 |
| “Transmission within 10% everywhere” | VALIDATION §2 / README | **Mostly true**; **A** `down 0.3 km` **transmissionRatio 0.896** ⇒ **10.4%** deviation (**Verified** JSON) |
| README GPU ≤7.0 ms @1080p | All treatments | **Verified** C peak 6.05 ms @125 |
| README GPU ≤18.7 ms @5760 | Worst across A/B/C | **Verified** A max 18.70 ms; **C max 16.35 ms** @125 |
| S1 “no Universe file modified” | S1 IMPLEMENTATION | **Superseded for S2** by documented `SaturnRings.ts` export-only delta |

---

## 6. Deferred findings (owner-observed; code review only)

No code changes authorized. Plausible mechanisms from **Verified** source paths:

### SAT-01 — Moiré and repeated interference during close traversal

**Plausible causes:**

- Regular sheared cell grid (`cell` from power-law bins) + fixed **16 slots** per cell → spatial beating against pixel-scale LOD thresholds (`RESOLVE_PX`, `MESH_PX`, `THETA_REF`).
- Wake field periodicity (`wakePeriod`, dual-generation crossfade at **0.5P**) and **640 m** wake for C → coarse repeating structure aliased when footprints shrink.
- `clumpDensity` / `grainNoise` octaves stepping with footprint (`smoothstep` on scale).
- L2 disc coverage normalization (`cover` kernel) interacting with subpixel motion at **14 m/s** glide.

### SAT-02 — Elliptical/circular particle trajectories (worse on large C fragments)

**Plausible causes:**

- Hill epicycle with amplitude **`e = 0.25 × uH`** (up to **40 m** for C) and **`2e sin(pe + Om×tt)`** / **`e cos(...)`** terms — literal elliptical epicycles, accelerated **60×**.
- Wake **`pull`** from `wakeDensity` phase gradient added to horizontal position.
- Clearance tube remap mixes **fixed azimuth `side`** with radial **`perp`** (`smoothstep` on ρ) — near-path particles can trace curved detours.
- Large C fragments (to **~29 m**) make the same km-scale motion more conspicuous on screen.

### SAT-03 — Visible L1 corridor perimeter / overhead brightness mismatch

**Aligns with reported open issue 1:** S1 L1 calibrated obliquely; face-down/overhead can show **10–27%** excess vs sheet surrogate at cell outer edges (**Verified** JSON `cells` ratios up to ~1.24). Fixture path mostly oblique; production overhead views not cleared.

### SAT-04 — Close-range resolved/unresolved brightness and transmission deviation

**Aligns with reported open issue 2:** C shallow/down cases in JSON show transmission ratios **~0.935–0.973** and radiance **~0.987–1.004**; smallest-bin fade zone and low transmission in shallow views. Not proven visible as a step in motion (**Reported**).

### SAT-05 — ~12 KB heap growth per rebuild

**Verified** lifecycle JSON: **~12 KB/rebuild** order-of-magnitude after initial GC settle. **Inferred:** retained closures/strings in page `build()` / shader cache; not classified as GPU leak (geometry/texture counts flat).

---

## 7. Unresolved risks (not closed at this gate)

1. **Native host** — WebView2 memory, pacing, and triple-view cost on **14.05 Mpx** desktop uncertified.
2. **5760×1080 pacing** — not recorded; GPU timers only.
3. **Clearance** — 0.25 s sampling; probe bound vs L3 displacement; illustrative tube.
4. **L1 calibration** — face-on / corridor edge brightness (S1-scope fix).
5. **Optical-depth tolerance edge case** — Treatment A down 0.3 km transmission; C shallow views.
6. **Deferred visual defects** SAT-01–02 — may affect owner acceptance of C in Planner/live play.
7. **Integration** — production itinerary, choreography, annulus scope, Chariklo isolation unchanged.
8. **Evidence** — clips/review JPEGs not re-captured or re-hashed in this pass.

---

## 8. Acceptance recommendation

| Question | Recommendation |
|---|---|
| Continue isolated development on **Treatment C** without corrective rendering now? | **Yes** |
| Production certification or installation? | **No** |
| Remove Treatments A/B? | **No** — preserve until owner authorizes consolidation |
| Update PERFORMANCE.md panorama pixel wording? | **Yes** — when documentation edits are authorized (§4 text) |
| Native fullscreen / ordinary-workload acceptance? | **Deferred** — requires separate owner authorization per AGENTS.md |

---

## 9. Recommended closeout scope (this gate)

**In scope for S2-VERIFICATION-01 closeout:**

- Record owner Treatment C selection and deferred defect list (SAT-01–05).
- Accept headless technical evidence as sufficient for **isolated** continuation.
- Correct panorama pixel documentation (§4).
- Hold production integration, shader fixes, and optimization for future authorized stages.

**Out of scope (explicitly not authorized here):**

- Rendering, shader, motion, or performance optimization work.
- Production bundle wiring, installation, journey changes, commits, or remote operations.

---

## 10. Stop statement

Read-only verification complete. One scratch production build was emitted to `artifacts/v18-saturn-rings/scratch-prod-verify/` for exclusion grep only; it is not a release artifact. No other owner state modified.

**Stopped for Aster and owner review.**