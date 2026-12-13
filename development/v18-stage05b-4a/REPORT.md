# REACH-V18 Stage 05B-4A | Local Sheet and Rotating Filament — Concept Qualification

13 December 2026. Scientific qualification and concept inputs only. **Owner / Aster review gate.** No commits, no pushes, no production destinations, no motion work.

## 1. Baseline

| Check | Result |
|---|---|
| Stage 05A discovery audit | Read: [v18-stage05a/REPORT.md](../v18-stage05a/REPORT.md) |
| Stage 05B-1 rights / DESI register | Read: [v18-stage05b-1/RIGHTS.md](../v18-stage05b-1/RIGHTS.md) |
| AGENTS.md (both repos) | Preserved; no route, timing, renderer, or installation changes |
| Coma artistic checkpoint | **Verified.** `v18-stage05b-3a/local/scene.json` SHA-256 matches accepted [05B-3B verification](../v18-stage05b-3b/verification.json) (`64e54438…`). Artistic acceptance **2026-12-13** per [05B-3B REPORT](../v18-stage05b-3b/REPORT.md) and [roadmap](../REACH-DEVELOPMENT-ROADMAP.md). |
| Prior V18 stages | Unmodified |

## 2. Data access this session

| Dataset | Intended use | Outcome |
|---|---|---|
| Karachentsev 2013 (869 galaxies) | Full Local Sheet 3D context | **Not retrieved.** VizieR, HEASARC and EDD unavailable or timed out 2026-12-13. |
| McCall 2014 Table 1 | Homogeneous luminous sample, Sheet/Council geometry | **Parsed** from arXiv HTML capture → `local/mccall.json` (60 galaxies). |
| DESI DR1 Iron BGS_BRIGHT | Filament optical context | **315** quality-selected galaxies in 05A box (vs 882 aggregate in 05A; stricter `SPECTYPE` / fibre flags). Parent hash pinned as in 05B-1. |
| Tudorache et al. 2025 Table 1 | Fourteen HI filament members | **Transcribed** (literature values; no MIGHTEE cubes). |

Cosmology for qualification packs: \(H_0=70\), \(\Omega_m=0.3\), \(\Omega_\Lambda=0.7\) (matches `ReachCosmology.ts`).

---

## 3. Candidate A — Local Sheet / Council of Giants

### Scientific sources and rights

See [RIGHTS.md](RIGHTS.md). Summary: **McCall 2014** tables usable for qualification with citation; **Karachentsev / NEarGalCat / EDD** redistribution **unresolved or unavailable**; production named galaxies continue to use existing Reach models and separate Cosmicflows records (not mixed into packs).

### Qualified inventory

| Class | Count | Notes |
|---|---:|---|
| McCall luminous sample | 60 | \(M_{K_s}\) homogeneity; distance scale tied to M106 masers in source |
| Giants (\(M_{K_s}\le -22.5\)) | 38 | |
| Sheet giants (\(\|z\|\le 1\) Mpc from mid-plane) | 18 | Pack population for sprites |
| Council annulus giants (2.5–4.5 Mpc from Council centre) | 12 | See inventory file |
| Production destination matches (names / NGC) | 15 | e.g. `galaxy:g1` Andromeda, `g19`/`g20` M81/M82, `g14` NGC 253, `g17` NGC 5128, `g2` M33, … |

**Council centre (McCall):** \((0.362, 0.718, 0)\) Mpc in Sheet frame; **0.81 ± 0.13 Mpc** from Sun. **Nominal Council radius:** 3.75 Mpc (fit 3.746 ± 0.098 Mpc, random errors). **Sheet σ\_z:** literature **230 kpc** for giants; **~300 kpc** for sheet-filtered giants in this parse.

**Local Group relationship:** LG centroid offset **1.06 Mpc** along Sheet from Council centre; giants confined to narrow annulus beyond M31; two giant ellipticals (Centaurus A, Maffei 1) on opposite sides of Council in azimuth (literature). LG velocity relative to Council consistent with near radial equilibrium (McCall).

### Observed vs reconstructed

| Property | Status |
|---|---|
| Individual distances, Sheet \((x,y,z)\), \(M_{K_s}\) | **Observed / literature homogeneous** (McCall Table 1) |
| Council radius, annulus peak | **Inferred fit**; author warns annulus may be **accidental** |
| “Ring” in proposed scene | **Illustrative camera geometry** only; must not imply bound ring |
| Ring → edge-on line transition | **Defensible** as tilt through known thin sheet (\(\sigma_z \sim 0.2\)–0.3 Mpc); not extra structure |
| Local Void boundary | **Not modeled** in packs (deferred; separate Journey Home context) |
| Dwarf population | **Not qualified** (Fingerhut sample out of scope) |

### 3D diagnostics

![Local Sheet diagnostics](media/local_sheet_diagnostics.png)

- Left: giants in Sheet plane with **3.75 Mpc** circle (Council nominal).
- Centre: \(z\) distribution for sheet-filtered giants.
- Right: oblique vs edge-on span comparison for Council annulus members.

### Reusable Reach representations

Existing production encounters and `galaxies.ts` / `ReachCosmicflowsGalaxies.ts` models for named giants; analytic sprite path per accepted Coma / 04B architecture. Pack: `local/local_sheet.pack.bin` (18 members, ~1 KB attributes).

### Estimated rendering requirements

| Item | Estimate |
|---|---|
| Resident population | **< 50** resolved or sprite galaxies in view |
| New renderer work | **None** for qualification; same sprite + optional detailed handoff as Coma pilot |
| CPU / GPU load | **Trivial** vs Coma (1,094 members) |
| Panorama | **Favourable** — edge-on sheet as continuous line |

### Limitations (artistic)

- Very sparse compared with Sloan/Coma; may read as empty without careful scale and familiar anchors.
- Dust-hidden plane members missing; IC 342 / Maffei system only partially represented in production.
- Full **869-galaxy** context not loaded; qualification rests on McCall giants + literature extent (~10 Mpc sheet).
- Distances differ slightly between McCall and production Cosmicflows entries; stills should not imply sub-kpc alignment between authored models and McCall coordinates without an explicit merge stage.

### Recommendation

**Proceed to still-only artistic review** with mandatory copy: Council is a **statistical annulus**, not a physical ring; sheet thickness from measured \(z\). **Reject** literal “perfect ring” or “shepherding ellipticals” claims beyond McCall’s cautious wording. If stills feel too empty, **defer** encounter development (do not inflate counts).

---

## 4. Candidate B — Rotating filament (z ≈ 0.032)

### Scientific sources and rights

See [RIGHTS.md](RIGHTS.md). **DESI context favourable** (CC BY 4.0, 05B-1 register). **MIGHTEE HI maps not imported**; commercial terms for cubes **unresolved**. **Disperse spine and orbital flow** remain **literature-only / inferred**.

### Qualified inventory

| Class | Count | Notes |
|---|---:|---|
| HI-selected chain (Tudorache Table 1) | 14 | COSMOS field; \(z\approx 0.031\)–0.032; published PA, \(i\) |
| DESI optical context | 315 | Box RA 145°–155°, Dec −2°–7°, \(0.028<z<0.036\) |
| Production galaxy reuse | 0 | No filaments members are existing destinations |

**Literature geometry:** thin HI chain **~1.7 Mpc**; embedded in wider **~15 Mpc** optical filament (Disperse on SDSS+DESI); comoving distance **~136 Mpc** (\(z=0.032\), \(H_0=70\)).

### Observed vs reconstructed

| Property | Status |
|---|---|
| HI positions, \(z\), PA, inclination | **Observed** (MIGHTEE analysis paper) |
| Stellar masses in paper | **Observed** cross-match SDSS+DESI |
| Spin–filament alignment statistics | **Observed** summary; per-galaxy spin sign ambiguous (paper §2.3) |
| Wider 15 Mpc spine | **Reconstructed** (Disperse on galaxy density) |
| Orbital motion about spine | **Inferred**; **must not** be implemented in Reach navigation or still motion |
| Pack depth | **Redshift-thin slice**; not true comoving 3D recovery |

### 3D diagnostics

![Filament diagnostics](media/filament_diagnostics.png)

- Left: HI chain in tangent plane (projected).
- Right: DESI redshift distribution vs HI mean \(z\).

### Reusable Reach representations

Fourteen HI members as **analytic spirals** (tilts from literature); context from `local/filament_context.pack.bin` (~17 KB). Same attribute layout as Boötes / 04B packs. **No** rotation animation, **no** HI raster, **no** new renderer.

### Estimated rendering requirements

| Item | Estimate |
|---|---|
| Resolved discs in view | **≤ 14** (+ context sprites) |
| Overlap with Coma work | Shared multi-disc analytic treatment tested at Coma |
| Risk | Low population count; alignment easy to overstate visually |

### Limitations (artistic)

- Single paper, small \(N\); rotation and alignment need **independent confirmation** before any on-card “rotating filament” wording.
- Line-of-sight confusion between \(z\) and distance blurs “orbit” claims.
- DESI context count **lower** than 05A aggregate query; footprint gaps possible (not masked).
- Showing coherent spin alignment in stills risks implying per-galaxy certainty the paper does not give.

### Recommendation

**Proceed to still-only artistic review** for **static** chain + titled discs. **Defer** production inclusion and any **motion** or **rotation** on the card until confirmation. **Reject** implementing Disperse spine as visible solid structure without “inferred” labeling.

---

## 5. Shared preparation artifacts

| File | Purpose |
|---|---|
| [prepare.py](prepare.py) | Regenerates inventories, packs, diagnostics |
| [parse_mccall.py](parse_mccall.py) | McCall Table 1 parser |
| [manifest.json](manifest.json) | Run summary and Coma hash check |
| `local/local_sheet_inventory.json` | Full qualified inventory A |
| `local/filament_inventory.json` | Full qualified inventory B |
| `local/*.pack.bin` | Isolated display packs (gitignored) |
| [ARTISTIC-HANDOFF.md](ARTISTIC-HANDOFF.md) | Concise brief for Claude still review |

**Reproduce:**

```powershell
cd C:\Storage\Screensaver\development\v18-stage05b-4a
python parse_mccall.py
python prepare.py
```

Requires pinned DESI parent at `development/runs/v18-science/BGS_BRIGHT_full.dat.fits` (see 05B-1).

## 6. Validation performed

- Coma accepted scene hash unchanged.
- McCall parse: 60 rows; Council annulus 12 giants; σ\_z consistent with thin sheet order of magnitude.
- DESI filament box: non-zero quality sample after `SPECTYPE` string fix.
- Packs: finite coordinates, 56-byte records, sorted IDs where applicable.

**Not verified:** Karachentsev completeness; DESI footprint masks; MIGHTEE product terms; owner visual acceptance; live planner stills.

## 7. Gate summary

| Candidate | Qualification | Still concepts | Encounter / production |
|---|---|---|---|
| Local Sheet / Council | **Complete** within McCall + production-ID scope | **Recommended** | **Not authorized** |
| Rotating filament | **Complete** for static chain + DESI context | **Recommended** (static only) | **Defer** rotation claims |

**Stop here** for owner / Aster review. No git commits in this stage.