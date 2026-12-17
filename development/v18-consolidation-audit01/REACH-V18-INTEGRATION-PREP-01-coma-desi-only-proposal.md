# Minimal DESI-only Coma conversion proposal

**Task:** REACH-V18-INTEGRATION-PREP-01  
**Authorization:** Scope definition only. **No conversion performed.**

## Objective

Produce a **redistribution-eligible** Coma population layer using **DESI DR1 only**, excluding the accepted-but-private blended fixture (`development/v18-stage05b-3a` mixed sources) from any public pack.

## Smallest conversion scope

| Include | Exclude |
|---------|---------|
| DESI DR1 cluster-centric spectroscopic targets in the Coma field (same RA/Dec/z window as 05B-3A extract, DESI quality cuts mirroring Boötes 05B-2A) | SDSS DR8/astroML rows in current blended pack |
| Measured RA, Dec, z, fluxes, shape metadata retained in `science.npy` lineage | Literature-derived membership tables, SGA/NED/SIMBAD bulk imports (05B-1 RIGHTS) |
| Named giant anchors NGC 4874 / NGC 4889 as **literature positions only** for search/validation—not imported membership lists | Private “improved sprite” radii/Sersic **display** choices from 05B-3B unless re-documented as illustrative |
| One conservative offline `.pack.bin` (same 56-byte record layout as Boötes) | Hybrid analytic–sprite renderer path from 05B-3B acceptance |
| Verbatim DESI acknowledgement block (OBL-022) | Any row claiming SDSS redistribution clearance |

**Estimated row count:** order of the existing DESI slice in 05B-3A extract (re-validate after DESI-only cut); expect **fewer** galaxies than the blended 05B-3B scene but sufficient for core density.

## Literature-derived components to exclude

- Colless et al. / legacy cluster membership compilations unless separately cleared.
- SGA-2020 geometry used in 05B-3B for giant sizing (use measured DESI flux/size only + explicit illustrative fallback for cD profiles).
- MDPI / SDSS DR18 cross-matches cited in 05B-1 until traced to release terms.

## Visual fidelity check (when authorized)

1. Reuse **05B-3B camera path** (`path.js`) against DESI-only pack in isolated fixture (`development/v18-stage05b-3a` style harness).
2. Compare at 60 s, 164 s, 280 s panoramas to blended acceptance board **qualitatively**—expect sparser outskirts; **pass** if core density and giant prominence remain acceptable to owner.
3. Quantitative: pixel diff metrics like 05B-3B hybrid test (document threshold; not a byte-identical match).
4. Headless `verify.py` row hash match to parent DESI table (same pattern as `v18-stage05b-2a/verify.py`).

## Integration dependency

- Owner scope: **DESI-only Coma** vs **defer Coma destination** (OBL-003, OBL-018).
- OBL-022 acknowledgement freeze at packaging.
- Does not clear Sloan (OBL-002).