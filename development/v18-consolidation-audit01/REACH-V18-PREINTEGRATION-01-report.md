# REACH-V18-PREINTEGRATION-01

**Date:** 2026-12-16  
**Authorization:** Technical verification, provenance research, documentation only.  
**Baselines verified:** Screensaver `366c2e1`, Universe `3eec246` (local HEAD matches).  
**Not performed:** Integration, installation, rendering changes, catalogue downloads, deletions, commits, pushes, native fullscreen.

---

## 1. Scientific redistribution verdicts

Evidence chain: [v18-stage05b-1/RIGHTS.md](../v18-stage05b-1/RIGHTS.md), stage REPORT files, [pack-validation.json](../v18-stage05b-4c/pack-validation.json), [scientific-redistribution-resolution-01R.md](scientific-redistribution-resolution-01R.md). No inference from public download alone or from local/private fixture use.

### Sloan Great Wall (accepted upgrade population: 04A / 04C-B)

| Layer | Provenance | Disposition |
|---|---|---|
| Row-level SDSS DR8 spectroscopic extract (astroML FITS, 661,598 rows) | Pinned in 04A `manifest.json`; transformed to NumPy window and display packs | **Not suitable for public redistribution** |
| Derived scene packs, panoramas, video | Built from SDSS rows; gitignored | **Not suitable for public redistribution** until OBL-002 resolved |

**Verdict:** **Unresolved; retain privately.** DR8 requires explicit ARC approval for commercial use ([04A REPORT](../v18-stage04a/REPORT.md), [04C-B REPORT](../v18-stage04c-b/REPORT.md)). RIGHTS.md states astroML and DR8 are private research; draft ARC inquiry unsent. Current SDSS public-domain image policy does not retroactively clear historical DR8 commercial terms without written response.

**Smallest resolution paths (owner picks one):**

1. **Defer Sloan upgrade** in Scope A: keep legacy V17 Sloan stop; ship V18 without 04C-B distributable packs (integration plan alternative).
2. **ARC written clearance** for DR8-derived offline subset + notices (RIGHTS.md draft).
3. **DESI reselection** for a replacement population (05B-1 rejected naive full replacement; needs new artistic/scientific stage, not automatic clearance of 04C-B assets).
4. **Illustrative-only** population without SDSS row redistribution (card must state non-survey; separate validation).

**Note:** 05B-4 Local Sheet / filament qualification (McCall 2014, Tudorache 2025 + DESI context) is a **different** population line from the Sloan Great Wall SDSS upgrade. McCall/Tudorache tables are parsed locally for stills; Tudorache HI maps and MIGHTEE terms remain **unresolved for product** per [05B-4A RIGHTS](../v18-stage05b-4a/RIGHTS.md). That does not clear OBL-002.

### Coma Cluster (05B-3 accepted fixture population)

| Layer | Provenance | Disposition |
|---|---|---|
| DESI Iron SV3 bright spectra / imaging fields (inner 1.5 deg) | CC BY 4.0 per DESI acknowledgments; extract.py hash-verified against 05B-1 pins | **Cleared subject to specified attribution and packaging** |
| Literature tables (Veale MASSIVE V, Harris AJ 137) | Used for diagnostic membership facts in 05B-3a; republication not demonstrated | **Requires replacement or per-table clearance** for distributable pack |
| Blended scene (DESI + literature-derived membership/display) | Accepted hash in 05B-3b; production-local only | **Unresolved for public redistribution of mixed pack** |

**Verdict:** **Cleared subject to specified attribution** only for a **DESI-only** distributable subset. **Unresolved; retain privately** for the **accepted blended** population until literature tables are excluded, separately licensed, or replaced with cleared measurements (05B-3a REPORT hold).

**Smallest resolution paths:**

1. **DESI-only Coma pack** in distributable: strip non-DESI membership tables; full DESI acknowledgement block offline; pack-validation + manifest (OBL-020, OBL-022).
2. **Per-table clearance** for Veale/Harris numeric uses actually embedded in shipped pack.
3. **Defer Coma destination** in Scope A (integrate batches + Boötes first).
4. **Private fixture only** until mixed rights resolved (no public RC pack).

### Boötes Void (05B-2A / 05B-2B accepted population)

| Layer | Provenance | Disposition |
|---|---|---|
| DESI DR1 Iron v1.5 BGS_BRIGHT + randoms | Parent hashes in `runs/v18-science` / `inputs.sha256`; 16,860 retained galaxies | **Cleared subject to specified attribution and packaging** |
| Transformation | Filtering, void component selection, redshift-space positions, illustrative display attributes | **Cleared** as derivative under CC BY 4.0 with change notice |
| SDSS / astroML | Explicitly not used for this pack (05B-2A) | No SDSS concatenation in Boötes pack |

**Verdict:** **Cleared subject to specified attribution and packaging requirements** (not "unrestricted" without notices). Footprint incompleteness is **acceptable_documented_limitation** (OBL-016), not a rights block.

**Smallest resolution paths if anything blocks ship:**

1. Archive `manifest.json` + validation receipts in development evidence (not only `runs/`).
2. Capture verbatim DESI acknowledgement block at packaging time (OBL-022).
3. Confirm no SDSS rows joined (already satisfied in chain).

---

## 2. Required attribution and packaging conditions

| Population | Required when shipping offline derived data |
|---|---|
| **Boötes** | CC BY 4.0: DESI Collaboration credit; link to source version; change notice; **full official acknowledgement block verbatim** ([DESI acknowledgments](https://data.desi.lbl.gov/doc/acknowledgments/)); cite DESI DR1 + Hahn/Ross/sample papers per RIGHTS.md; manifest SHA-256 + retrieval date; label measured / inferred / illustrative fields; mark redshift-space and survey incompleteness on card |
| **Coma (DESI-only path)** | Same DESI block for DESI-sourced rows; Legacy Surveys acknowledgments if any imaging-derived columns ship; **no** Veale/Harris reproduced tables in distributable unless cleared |
| **Coma (current blended)** | Hold mixed product until above split or clearances |
| **Sloan Great Wall (04C-B)** | SDSS DR8 official credits + ARC permission if ever shipped; astroML packaging terms if subset includes their extract path; until then **no distributable pack** |
| **All packs** | 05B-4c **PACK-VALIDATION.md** checks before render from new packs; 05B-4B/4C Local Sheet populations **pass** validation JSON; 05B-4A SDSS-derived packs **fail** brightness/membership checks |

---

## 3. Unresolved rights issues and minimal resolutions

| ID | Issue | Minimal resolution |
|---|---|---|
| OBL-002 | SDSS DR8 / astroML commercial redistribution | Owner: defer Sloan upgrade **or** send ARC inquiry **or** approve DESI replacement stage |
| OBL-003 | Coma mixed-source pack | Ship DESI-only distributable **or** defer Coma **or** obtain table republication rights |
| OBL-022 | DESI attribution packaging | Single packaging task: freeze acknowledgement text + manifest at RC build |
| OBL-020 | Pack validation gate | Run `validate_pack.py` on chosen ship packs; archive JSON in git-tracked development evidence |
| MIGHTEE / McCall / Tudorache (05B-4) | Filament/Sheet qualification populations | Defer encounters (already closed as defer) **or** trace MeerKAT/MIGHTEE commercial terms before any ship |

---

## 4. Independent Batch 3 verification (3I/ATLAS, Treatment A grains)

**Build identity:** `artifacts/v18-batch03/host` present; canonical acceptance per [CLOSEOUT](../v18-batch03/README.md) / BATCH03-02. Owner visual acceptance **reported** (Dec 15, 2026). Prior Aster technical closeout **not** recorded (OBL-026).

### Directly verified this task (2026-12-16)

| Topic | Method | Result |
|---|---|---|
| Focused technical checks | `node DeveloperTools/v18-batch03/validate.mjs` | **20 / 20 PASS** (nucleus mesh, ephemeris, dust model, clock determinism, camera bounds, treatment B excision, roster/route/isolation) |
| GPU disposal lifecycle | `node DeveloperTools/v18-batch03/disposal.mjs host` | Preparation ~300 s before arrival; during visit 18 buffers (~16.9 MB), 2 textures, 1 FB; **0** errors; **all GPU objects released 150 s into next cruise** (1 cached program remains) |
| Treatment B removal | `validate.mjs` scans `ReachV18Batch3*.ts`, `Coma.ts`, `look.ts` | No `volume`, 3D textures, or BATCH3_TREATMENT volume symbols; **260,000 swarms** with **10–28 px** fade; `ATLAS_DUST_GAIN = 24` |
| Planner isolation | `Launch-DestinationJump.ps1 -V18Batch1 trappist1 -ValidateOnly` (housekeeping regression) | Unrelated; Batch 3 planner per VALIDATION.md (reported at closeout) |

### Reported (closeout evidence, not re-run this task)

| Topic | Source | Result |
|---|---|---|
| Pixel parity accepted A vs final host | `review.sh`, boards | <= 0.15% pixels > 8/255 |
| Batch 1 / 2 regression | `validate.mjs` on batch01/batch02 | 27/27, 30/30 |
| Ordinary build isolation | checkpoints.mjs | 250 stops; journeys unchanged |
| Behave: clock, restart, three displays | `behave.mjs` | No backward steps; restart within ~0.22 s |
| Performance / overdraw | PERFORMANCE.md | ~12.3–12.5 ms median inner coma 1080p |
| Installed V17 payload | read-only hash | 111 files match manifest |

### Inferred (consistent with source + reports)

| Topic | Basis |
|---|---|
| Cruise-time preparation | `SmallBody.ts` / `BodyRenderer.ts` + disposal trace at 300 s |
| Ordinary production exclusion | Flag-guarded Batch 3 build; validate checks catalogue 51 bodies without `atlas3i` in ordinary build |
| Panorama continuity | VALIDATION.md / behave three-display sameness (not re-captured) |
| Native host / token 256 / 20+ min sessions | Explicitly **not verified** |

### Recommendation for Aster technical acceptance

**Recommend granting Aster technical acceptance of Batch 3 Treatment A (grains)** for **integration planning purposes**, contingent on documented scope:

- Acceptance is **headless and code-evidence based**; native three-display and long-session certification remain **pre_release_validation** (OBL-009, VALIDATION.md "Not verified").
- Owner visual acceptance is on record; this review closes the **separate Aster technical gap** cited in OBL-026 **for the isolated candidate**, not for production integration.
- Do **not** treat acceptance as authorizing production route merge (still OBL-001 / integration stages).

---

## 5. Updated pre-integration obligation dispositions

See [REACH-V18-PREINTEGRATION-01-obligation-dispositions.json](REACH-V18-PREINTEGRATION-01-obligation-dispositions.json) for machine-readable deltas. Summary:

| Obligation | Prior | After PREINTEGRATION-01 |
|---|---|---|
| OBL-002 Sloan | release_blocker | **unchanged** — unresolved private retention |
| OBL-003 Coma | release_blocker | **unchanged** — DESI-only path identified; blended pack still blocked |
| OBL-016 Boötes footprint | acceptable_limitation | **unchanged** |
| OBL-020 pack validation | pre_integration_correction | **actionable** — Boötes + DESI-only Coma candidates once scope chosen |
| OBL-022 DESI packaging | pre_integration_correction | **actionable** for Boötes ship path |
| OBL-026 Batch 3 Aster | pre_release_validation | **recommend close** after Aster records sign-off on this report |
| OBL-001 integration | release_blocker | **unchanged** |

**Eligible for integration (science packs), subject to owner scope:** Boötes DESI pack; Batch 1–3 destinations (technical); Saturn only with separate SAT gates.

**Remaining blockers:** Sloan SDSS redistribution; Coma mixed pack; production integration (OBL-001); journey migration (OBL-005); owner scope (OBL-018, OBL-012).

**Owner decisions needed:** Sloan path (defer vs ARC vs replacement); Coma path (DESI-only vs defer); finale/roster scope; whether to record formal Aster Batch 3 sign-off from section 4.

---

## 6. Recommended immediate implementation task

**REACH-V18-INTEGRATION-PREP-01 (proposed):** Stage 1 pre-integration gates only — **OBL-005** journey migration tests for expanded roster with pinned `atlas3i@1` and existing batch recipes; production revision-default policy doc; archive Boötes `manifest.json` + verification JSON under git-tracked `development/v18-stage05b-2b/` evidence; **do not** merge hosts or touch production itinerary. Parallel owner decision: Sloan defer vs Coma DESI-only vs defer Coma.

---

## 7. Changed-file inventory (this task)

| File | Change |
|---|---|
| `development/v18-consolidation-audit01/REACH-V18-PREINTEGRATION-01-report.md` | added |
| `development/v18-consolidation-audit01/REACH-V18-PREINTEGRATION-01-obligation-dispositions.json` | added |

No modifications to source, scenes, AGENTS.md, or artifacts in this task. Prior HOUSEKEEPING-02 local changes (AGENTS.md, audit artifacts) remain uncommitted per user policy.

---

**Stop:** Aster technical review and owner decisions on Sloan/Coma scope and Batch 3 sign-off.