# REACH-V18-STELLAR-PHOTOSPHERE-S2 — VERIFICATION-01

Independent technical verification for isolated-development acceptance closeout.

**Date:** 2026-12-16  
**Task:** REACH-V18-STELLAR-PHOTOSPHERE-S2-CLOSEOUT-01  
**Reviewer:** Codex (assigned closeout)  
**Implementation bases:** Universe `88ba8bb`, Screensaver `2443e1d` (each plus uncommitted S2 work at build time)  
**Canonical build:** `artifacts/v18-stellar-photosphere/host-s2`  
**Checksum manifest:** `artifacts/v18-stellar-photosphere/reports/host-s2-manifest.json`  
**Measurements:** `artifacts/v18-stellar-photosphere/reports/measure-s2-host-s2.json`  
**Status:** No material blocker found for S2 isolated closeout. **Not** production integration or native-host certification.

Evidence labels:

| Label | Meaning |
|---|---|
| **Verified** | Confirmed in source and/or artifacts in this pass |
| **Reported** | From S2 implementation records or `measure-s2-host-s2.json`; not re-executed end-to-end here |
| **Inferred** | Logical from code structure; not directly measured in this pass |

---

## 1. Verdict

**S2 may close** with owner conclusion of V18 stellar artistic development (Sirius A contrast deferred explicitly) and Aster report-level technical acceptance for **isolated development**, subject to this verification.

Outstanding integration obligations remain STAR-04, STAR-05, STAR-06 and the `openForIntegration` notes on STAR-01–03. New cosmetic deferrals STAR-07–STAR-10 are recorded; **no** implementation at this gate.

The full 45-minute original harness was **not** re-run. The authoritative timing record remains the original S1 measurement report; the optimized harness on branch `claude/blissful-williams-f717b0` is **provisional** and deferred past V18.

---

## 2. Accepted release direction (recorded)

| Star | Recipe revision | Observation | Notes |
|---|---|---|---|
| Barnard's Star | **2** | 7.218 radii (nearby-star convention) | Published Teff, radius, rotation in r2 only; r1 = S1 baseline preserved |
| Sol | **2** | **7.2 solar radii** (7.218 R☉) | Token 6, destination `sun`; no new stop |
| Epsilon Eridani | **1** | 7.218 radii | Catalogue geometry retained |
| Sirius A | **1** | 7.218 radii | Artistic refinement **deferred** (STAR-09) |

---

## 3. Implementation review

### 3.1 S1 regression and historical recipes (**Reported**, spot-checked **Verified**)

**Reported** `measure-s2-host-s2.json` `regression`: Barnard revision 1 in `host-s2` vs accepted S1 `host`, eight poses, **0 LSB** for control and candidate.

**Verified** `stellar-photosphere-s2.ts`: revision 1 for Barnard uses `BARNARD_PHOTOSPHERE` with `measured: false` and production corona; revision 2 uses `BARNARD_PHOTOSPHERE_S2` with host overrides. `BARNARD_PHOTOSPHERE` in `PhotosphereProfile.ts` remains the S1 preset (unchanged id and presentation table).

### 3.2 Barnard physical parameters and revision isolation (STAR-01) (**Verified**)

**Verified** fixture lines 393–401: measured values applied only when `recipe.measured && mode === 'candidate'` via a **separate** `Universe` instance with `hostOverrides` (catalogue read at 388–391 stays untouched). Rotation applied on generated body.

**Reported** stand-off km +76% at unchanged 7.218 R; documented in `S2-stellar-parameters.json` and register STAR-01 `s2` block.

### 3.3 Deterministic presentation clocks (STAR-05) (**Verified**)

**Verified** `StellarPhotosphere.update(seconds)` and `PhotosphereClock.ts` (unchanged S1 contract): uniforms are functions of encounter presentation seconds only.

**Verified** S2 fixture does not use `Date.now()` for candidate motion; control still uses `reachStarVisualDrift` on the fixture clock for matched comparison.

**Reported** determinism gate: 25/25 identical poses across five configurations (`measure-s2-host-s2.json`).

### 3.4 Corona seam and colour (STAR-02, STAR-03) (**Verified** + **Reported**)

**Verified** production `corona.frag` still uses `atan(c.y, c.x)` (branch cut unchanged for non-S2 stars).

**Verified** `CORONA_FRAG` in `glsl.ts`: body-frame direction via `uToBody`; no angular coordinate; limb tint from photosphere blackbody.

**Reported** branch-cut row step: production ~10–12× row median; candidate &lt; 1× (`S2-VALIDATION.md`, `measure-s2-host-s2.json` corona block).

### 3.5 Shader preparation (STAR-04) (**Verified** + **Reported**)

**Verified** `StellarPhotosphere.probe()` builds a disposable scene; comment states probe owns nothing.

**Verified** S2 fixture: `prepareScenePrograms()` then `prepareEncounterProgram(c.probe())` before `attach()` and reveal render.

**Reported** reveal frame ~2.0–2.7 ms, **0 programs added** after attach for all configurations; 15 programs at observation (14 for Sirius, no fringe).

### 3.6 Resource ownership and disposal (**Verified** + **Reported**)

**Verified** `dispose()`: restores production surface visibility, removes meshes, disposes materials only; shared geometry from `BodyView` / fixture-owned `SphereGeometry`.

**Reported** lifecycle: stable program counts over 24 cycles; drop returns to 12 programs; intermittent cross-session 1–9 LSB on Epsilon Eridani documented as baseline variability in validation records (exact-match on same-session repeat).

### 3.7 Outbound / inbound and panorama (**Reported**)

**Reported** outbound/inbound hemispheres pass; panorama 0 px seam shift; Epsilon Eridani limb slice mean 0.34 LSB vs control 0.0006 LSB at same pose (bloom-level; recorded, not a blocker).

### 3.8 Production-build exclusion (**Verified**)

**Verified** this pass: ordinary `vite build` → `artifacts/v18-stellar-photosphere/scratch-prod-build-s2`; **no** matches for `StellarPhotosphere`, `stellar-photosphere`, `BARNARD_PHOTOSPHERE`, or `photosphere-s2` in `index.html` or main `index-*.js` chunk.

**Verified** `main.ts` does not import `src/render/stellar/*`. Dev entry points: `stellar-photosphere.html`, `stellar-photosphere-s2.html` only.

### 3.9 Saturn and Batch 1–3 isolation (**Verified** + **Reported**)

**Verified** Universe `git status` during closeout: no modifications under Saturn or Batch implementation paths; only stellar modules, S2 fixture, and `AGENTS.md`.

**Verified** `Launch-DestinationJump.ps1`: V18 batch blocks throw on `RecipeRevision -ne 1`; S2 uses separate `host-s2` artifact root.

**Reported** S2 validation: `-SaturnRings` and `-V18Batch3` launches unchanged.

### 3.10 Planner host path (**Verified**)

**Verified** `-ValidateOnly` for `-Star sol -RecipeRevision 2` resolves `host-s2/TheReachScreensaver.exe` with `stellar-photosphere-s2-sol-candidate@2` review key.

---

## 4. STAR-01–06 reconciliation (closeout dispositions)

| ID | S2 isolated outcome | Still open for production |
|---|---|---|
| STAR-01 | Barnard r2 applies published Teff, R, Prot; r1 preserved | Catalogue override, recipe revision / checkpoint migration, odometer regression |
| STAR-02 | Candidate corona for four stars; no `atan` seam | Port to shared `corona.frag` or per-star candidate corona at integration |
| STAR-03 | Photospheric limb tint on candidate corona | Same as STAR-02 |
| STAR-04 | Cruise-time `prepareEncounterProgram(probe())` demonstrated | Wire four stops at system entry + departure/cruise preparation |
| STAR-05 | Encounter-seconds clock contract complete in fixtures | Bind `update()` to Director `encounterSeconds`; drop wall-clock drift for these stars |
| STAR-06 | **Open** | Native WebView2, 14,054,400 px panorama, ordinary-workload memory acceptance |

---

## 5. Deferred findings STAR-07–STAR-10 (not implemented)

| ID | Topic |
|---|---|
| STAR-07 | Solar fine-detail speckling at normal observation distance (Sol r2 pose) |
| STAR-08 | Epsilon Eridani large-scale luminance modulation (~6.4% CV over 240 s region morph) |
| STAR-09 | Sirius A overly white appearance and insufficient visible surface contrast |
| STAR-10 | Missing physical Sirius B; generated planet `s29786-p0` discrepancy — separate catalogue investigation |

---

## 6. Validation tooling experiment (provisional)

| Harness | Duration (reported) |
|---|---|
| Original full harness | ~45 minutes (authoritative S1 report) |
| Earlier optimized full harness | ~27.5 minutes |
| Quick tier | ~77.6 seconds |
| Final optimized full-run equivalence | **Not established** |

Branch `claude/blissful-williams-f717b0` (local, Universe working copy) holds the experiment. **Do not merge, cherry-pick, or weaken thresholds** until after V18.

---

## 7. Limitations (acceptance boundaries)

- Owner visual acceptance for the four-star batch is **concluded with explicit Sirius deferral**; headless PNG/MP4 under `artifacts/v18-stellar-photosphere/` remain the regression contract only.
- STAR-06 native-host certification **not** established.
- Production routing, encounter clock binding, Barnard migration policy, and Sol `starPresentation` for r2 are **integration tasks**, not closed here.
- t = 1,800 s determinism samples are **reconstruction** poses, not 30-minute native endurance.

---

## 8. Stop statement

No material technical blocker for **isolated S2 closeout**. Awaiting Aster review of this record and local checkpoint hashes in [S2-CLOSEOUT-01](S2-CLOSEOUT-01.md).