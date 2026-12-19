# REACH-LICENSING-WMAP-03 — Licensing closeout

**Task:** REACH-LICENSING-WMAP-03  
**Closeout date:** 18 December 2026 (US Eastern), local checkpoint only  
**Authority:** Owner and Aster accept **classification A** following independent audits
(`Astra.md`, `Cursor.md`) and review of authoritative sources.  
**Scope:** `cmb-512.f16` and its exact WMAP nine-year ILC source only.  
**Not in scope:** Sloan (OBL-002), Coma (OBL-003), whole-package distribution clearance,
packaging gates, rebuild, install, publish, or push.

---

## 1. Determination

| Field | Value |
|-------|-------|
| **Obligation** | LIC-WMAP |
| **Verdict** | **A — Redistribution permitted under documented terms** |
| **Blocks free, informational public distribution** | **No** (LIC-WMAP closed) |
| **Individual written permission from NASA** | **Not considered necessary** under the published usage terms summarized below |
| **Owner acceptance** | Classification A, 18 December 2026 |

This determination applies only to the derived runtime texture `cmb-512.f16` and the
scientific input `wmap_ilc_9yr_v5.fits` (WMAP Data Release 5, nine-year Internal Linear
Combination temperature map). It does **not** extend to Sloan, Coma, SDSS-derived packs,
or other datasets with separate licensing obligations.

---

## 2. Asset provenance and checksums

### Source dataset

| Property | Value |
|----------|-------|
| **Original filename** | `wmap_ilc_9yr_v5.fits` |
| **Mission / product** | Wilkinson Microwave Anisotropy Probe (WMAP); nine-year ILC map; DR5 |
| **Delivery** | 11 November 2012 (per [LAMBDA ILC download page](https://lambda.gsfc.nasa.gov/product/wmap/dr5/ilc_map_get.html)) |
| **Origin** | NASA WMAP Science Team |
| **Archive** | Legacy Archive for Microwave Background Data Analysis (LAMBDA), HEASARC, NASA Goddard Space Flight Center |
| **Format** | FITS, HEALPix NESTED, NSIDE 512 |
| **Quantity** | Thermodynamic temperature (mK in FITS) |
| **Size** | 25,174,080 bytes |
| **SHA-256** | `4501090f824f9140e916339f9e8e490333f6ffe4257a6ee6a02526c8640099a9` |
| **Canonical URL** | https://lambda.gsfc.nasa.gov/data/map/dr5/dfp/ilc/wmap_ilc_9yr_v5.fits |
| **AWS Open Data mirror** | https://nasa-lambda.s3.amazonaws.com/wmap/dr5/dfp/ilc/wmap_ilc_9yr_v5.fits |
| **Project retrieval** | 2026-12-17 (`development/v18-batch11-stage04/assets/cmb.json`) |

Independent audits verified byte identity between the retained project FITS, fresh LAMBDA
HTTPS retrieval, and the AWS mirror object (see audit evidence files).

### Derived runtime texture

| Property | Value |
|----------|-------|
| **Runtime asset** | `cmb-512.f16` |
| **Size** | 3,145,728 bytes |
| **SHA-256** | `100D659A4F1336FA2AA143E99AADEF96F4180B2967EEC03C5774082E7696DA31` |
| **Committed provenance** | `development/v18-batch11-stage04/assets/cmb.json` |
| **Generator** | `development/v18-batch11-stage04/bake.py` |
| **Runtime consumer** | Universe `src/reach/cosmicScale/finale.js` (loads `cmb-512.f16`) |

### The Reach transformation methodology

From `bake.py` and `cmb.json` (offline bake; not executed at runtime):

1. Verify source FITS SHA-256 against the recorded value.
2. Read the `TEMPERATURE` column; convert millikelvin to microkelvin.
3. Decode NESTED HEALPix geometry (Gorski et al. nested scheme).
4. Fit and subtract the monopole and residual dipole in the Galactic frame.
5. Reproject the sky onto six cube faces at 512×512 texels per face.
6. Average 16 subsamples per output texel (4×4).
7. Store as little-endian IEEE half-precision floats at 100 µK per stored unit.

False-colour ramps, mipmaps, and presentation timing are applied in software at runtime;
they are not embedded in `cmb-512.f16`.

**Third-party material in the texture:** None identified in either audit. Astropy/NumPy are
build-time dependencies only.

---

## 3. Primary licensing evidence (authoritative URLs)

| Source | URL | Role |
|--------|-----|------|
| AWS Open Data Registry — LAMBDA | https://registry.opendata.aws/nasa-lambda/ | **License:** “There are no restrictions on the use of this data.” |
| LAMBDA AWS access | https://lambda.gsfc.nasa.gov/product/aws/ | WMAP on `nasa-lambda`; path mapping `map` → `wmap` |
| WMAP DR5 ILC download | https://lambda.gsfc.nasa.gov/product/wmap/dr5/ilc_map_get.html | Confirms `wmap_ilc_9yr_v5.fits` |
| WMAP DR5 ILC product info | https://lambda.gsfc.nasa.gov/product/wmap/dr5/ilc_map_info.html | NASA ILC processing description |
| LAMBDA acknowledgement | https://lambda.gsfc.nasa.gov/contact/ | Citation request for publications; no use fee |
| HEASARC data policy | https://heasarc.gsfc.nasa.gov/docs/heasarc/data_policy.html | Archive-wide availability |
| NASA Science Data licenses | https://science.data.nasa.gov/about/license | NASA-led mission data default (CC0 if no restrictive label) |
| NASA SPD-41a | https://science.nasa.gov/spd-41/ | SMD data without fee or restriction of use |
| NASA Images and Media | https://www.nasa.gov/nasa-brand-center/images-and-media/ | Factual use, texture maps, no implied endorsement |

**Audit access dates:** 18 December 2026 (Cursor); 19 December 2026 UTC (Astra).

---

## 4. Independent audit evidence (preserved verbatim)

| File | Task | Verdict | Confidence |
|------|------|---------|--------------|
| [`Astra.md`](../../Astra.md) | REACH-LICENSING-WMAP-02 | A | High |
| [`Cursor.md`](../../Cursor.md) | REACH-LICENSING-WMAP-02 | A | Medium–high (~80%); not legal counsel |

These files are retained unchanged as audit evidence for WMAP-03.

---

## 5. Limitations and non-reliance

- Rights are inferred from published NASA/HEASARC/LAMBDA/AWS registry text; the ILC HTML
  pages do not display a formal SPDX label on the product page, and FITS headers carry no
  LICENSE keyword (verified in Cursor audit).
- This closeout is **not legal advice**.
- Do **not** treat the WMAP ILC product as blanket US-government public domain solely
  because of mission affiliation; the determination rests on **published dataset terms**.
- NASA **media and branding** rules remain separate: attribution is expected; **NASA
  endorsement must not be implied**; NASA logos and protected identifiers have separate
  restrictions.
- **Commercial** presentation still subject to non-endorsement rules even where data reuse is
  unrestricted; The Reach’s stated use is **free and informational**.
- Whole-package public release may remain blocked by **other** obligations (for example
  OBL-002 Sloan, OBL-003 Coma, integration, and validation gates). LIC-WMAP closure does
  not clear those items.

---

## 6. Future NASA correspondence

Any future written correspondence from NASA, LAMBDA, HEASARC, or SMD on WMAP ILC
redistribution should be filed under `development/v18-licensing/supplementary/` and
**reassessed** if it contradicts this determination. Until then, published terms and the
audits above remain authoritative for LIC-WMAP.

---

## 7. Packaging attribution

Attribution appropriate for distributable packages is recorded in
[`packaging/ATTRIBUTION.md`](../../packaging/ATTRIBUTION.md) (section “Cosmic microwave
background — WMAP-derived texture”). Mirror the same block in `CREDITS.txt` / Universe
NOTICE when CMB finale assets are included in a ship candidate.

---

## 8. Obligation register

| ID | Status after WMAP-03 |
|----|----------------------|
| **LIC-WMAP** | **Closed** — classification A; not a blocker for distributing `cmb-512.f16` under documented terms |
| OBL-002 (Sloan) | **Open** — unchanged |
| OBL-003 (Coma) | **Open** — unchanged |

Machine-readable register: [`licensing-obligation-register.json`](licensing-obligation-register.json).

---

## 9. Deliberately unchanged tonight

Per owner instruction:

- Public packaging gates and scripts that exclude `dist/cmb-journey` until a separate stage.
- Rebuild, install, publish, accepted visuals.
- `Astra.md` and `Cursor.md` (verbatim audit evidence).
- Remote git push.

---

## 10. Stop condition

LIC-WMAP recorded, closed, and attributed in documentation. Local checkpoint complete.