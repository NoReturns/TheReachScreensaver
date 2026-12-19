# REACH-LICENSING-WMAP-02 — Independent Licensing Audit

**Assessment date:** 18 December 2026 (US Eastern).  
**Scope:** Research only; no repository, packaging, or release changes were made.

---

## 1. Asset provenance (`cmb-512.f16`)

| Item | Evidence |
|------|----------|
| **Runtime asset** | `cmb-512.f16` — 3,145,728 bytes; SHA-256 `100D659A4F1336FA2AA143E99AADEF96F4180B2967EEC03C5774082E7696DA31` |
| **Committed provenance** | `development/v18-batch11-stage04/assets/cmb.json` (in repo) |
| **Original filename** | `wmap_ilc_9yr_v5.fits` |
| **Download URL (canonical)** | https://lambda.gsfc.nasa.gov/data/map/dr5/dfp/ilc/wmap_ilc_9yr_v5.fits |
| **AWS Open Data mirror** | https://nasa-lambda.s3.amazonaws.com/wmap/dr5/dfp/ilc/wmap_ilc_9yr_v5.fits (same object; path rule in [LAMBDA AWS access](https://lambda.gsfc.nasa.gov/product/aws/)) |
| **Dataset / institution** | WMAP Data Release 5 (DR5), nine-year **Internal Linear Combination (ILC)** temperature map; Wilkinson Microwave Anisotropy Probe (NASA); served by LAMBDA (GSFC) / HEASARC |
| **Product page** | https://lambda.gsfc.nasa.gov/product/wmap/dr5/ilc_map_get.html and https://lambda.gsfc.nasa.gov/product/wmap/dr5/ilc_map_info.html |
| **Source size** | 25,174,080 bytes |
| **Source SHA-256** | `4501090f824f9140e916339f9e8e490333f6ffe4257a6ee6a02526c8640099a9` (in `cmb.json`; **recomputed from live LAMBDA URL on 18 Dec 2026 — match**) |
| **Source format** | HEALPix nested, Nside 512, Galactic coordinates, thermodynamic temperature (mK in FITS) |
| **Retrieved (project)** | 2026-12-17 per `cmb.json` |

**Transformations** (`development/v18-batch11-stage04/bake.py`; statistics in `cmb.json`):

1. Read `TEMPERATURE` from FITS; scale mK → µK.  
2. Remove fitted monopole and residual dipole (Galactic frame).  
3. Resample HEALPix → six cube faces, 512×512 per face, 4×4 averaging per texel.  
4. Store as little-endian IEEE half (`float16`), scaled by 100 µK per unit.  
5. **Not in the file:** false-colour ramp, mipmap generation, and presentation timing — those are in `sky.js` at runtime.

**Third-party material in `cmb-512.f16`:** None identified. The bake uses Astropy/NumPy offline only. The runtime texture is derived solely from the WMAP ILC map values.

---

## 2. Primary sources reviewed (accessed 18 Dec 2026)

| Source | URL | Role |
|--------|-----|------|
| AWS Open Data Registry — LAMBDA | https://registry.opendata.aws/nasa-lambda/ | Dataset-level “License” statement |
| LAMBDA cloud access | https://lambda.gsfc.nasa.gov/product/aws/ | WMAP on `s3://nasa-lambda/`; “freely available for your use” |
| WMAP DR5 ILC downloads | https://lambda.gsfc.nasa.gov/product/wmap/dr5/ilc_map_get.html | Confirms `wmap_ilc_9yr_v5.fits` |
| LAMBDA / About | https://lambda.gsfc.nasa.gov/contact/ | Acknowledgement request (publications); no fee |
| HEASARC data policy | https://heasarc.gsfc.nasa.gov/docs/heasarc/data_policy.html | Archive-wide use terms |
| NASA Science Data licenses | https://science.data.nasa.gov/about/license | NASA-led mission data → CC0 default if no restrictive label |
| NASA Images and Media | https://www.nasa.gov/nasa-brand-center/images-and-media/ | Endorsement / factual use / texture-style 3D data |
| HEASARC/LAMBDA cloud page | https://heasarc.gsfc.nasa.gov/docs/archive/cloud.html | Points to data policy + AWS registry |
| NASA SPD-41a (policy) | https://science.nasa.gov/spd-41/ | SMD data “without fee or restriction of use”; CC0 where applicable |
| FITS header (live file) | Same as download URL | **No** LICENSE/COPYRIGHT/RESTRICTIVE keywords in headers (full-file scan, 18 Dec 2026) |

**Contradictory / tension in project materials (not treated as law):**

- `development/v18-batch11-stage04/REPORT.md` and `finale/ACCEPTANCE.md` recommend **written** LAMBDA/SMD confirmation because the ILC product page does not state a named license.  
- That caution is **not** mirrored by HEASARC, the Science Data Portal, or the AWS LAMBDA registry, which publish broad reuse rights (below).

---

## 3. Central question: Does “no restrictions” apply to this ILC product?

**Yes — for the authoritative terms that govern LAMBDA/HEASARC WMAP archive products, including `wmap_ilc_9yr_v5.fits`.**

### Applicability to the exact dataset

- The ILC FITS is a standard WMAP DR5 LAMBDA product (`ilc_map_get.html`).  
- LAMBDA documents that WMAP DR5 on AWS uses `s3://nasa-lambda/wmap/...` with `map` → `wmap` in the path; the ILC object resolves at  
  `s3://nasa-lambda/wmap/dr5/dfp/ilc/wmap_ilc_9yr_v5.fits` (verified reachable 18 Dec 2026).  
- The [AWS Open Data Registry entry](https://registry.opendata.aws/nasa-lambda/) is **managed by LAMBDA** and covers LAMBDA’s CMB mission archives, including WMAP (registry lists WMAP among AWS-hosted LAMBDA resources).

### Direct quotations

**AWS Open Data Registry — License** ([registry.opendata.aws/nasa-lambda/](https://registry.opendata.aws/nasa-lambda/), accessed 18 Dec 2026):

> **License**  
> There are no restrictions on the use of this data.

**HEASARC data policy** ([data_policy.html](https://heasarc.gsfc.nasa.gov/docs/heasarc/data_policy.html), last updated 21-Apr-2025, accessed 18 Dec 2026):

> HEASARC materials are all available freely for your use.

(WMAP is not under the listed ESA/JAXA **non-commercial** exception for XMM.)

**NASA Science Data Portal** ([science.data.nasa.gov/about/license](https://science.data.nasa.gov/about/license), accessed 18 Dec 2026):

> Unless the data file is marked with a restrictive notice or license, data that is provided from a NASA-led mission including observations, engineering, calibration, and auxiliary data are licensed as Creative Commons Zero. **There are no restrictions on the usage of these data.**

**LAMBDA AWS page** ([lambda.gsfc.nasa.gov/product/aws/](https://lambda.gsfc.nasa.gov/product/aws/), accessed 18 Dec 2026):

> NOTE: These data are freely available for your use.

**NASA SPD-41a** (excerpt, [science.nasa.gov/spd-41/](https://science.nasa.gov/spd-41/), accessed 18 Dec 2026):

> Publicly available, SMD-funded data shall be made available **without fee or restriction of use.**

**NASA Images and Media** ([nasa-brand-center/images-and-media](https://www.nasa.gov/nasa-brand-center/images-and-media/), accessed 18 Dec 2026) — relevant to *how* you ship it, not a ban on reuse:

> NASA content … files used in the rendition of 3-dimensional models, such as texture maps … generally are not subject to copyright in the United States. You may use this material for **educational or informational purposes** …  
> NASA content used in a factual manner that **does not imply endorsement** may be used without needing explicit permission. **NASA should be acknowledged** as the source of the material.

**LAMBDA contact / acknowledgement** ([lambda.gsfc.nasa.gov/contact/](https://lambda.gsfc.nasa.gov/contact/), accessed 18 Dec 2026):

> There is **no cost** involved in the use of LAMBDA; however, if your research benefits from its use then we request that you include the following acknowledgement…

That is a **citation request**, not a precondition on download or redistribution.

### Distinction matrix (intended public distribution of derived `cmb-512.f16` in a free informational screensaver)

| Topic | Assessment |
|--------|------------|
| **Free access** | Yes — HTTP/S3, no sign-in, no fee (LAMBDA, AWS Open Data). |
| **Modification** | Permitted — CC0 default / “no restrictions” / HEASARC “freely for your use”; your resampled cube is a derivative work of permitted data. |
| **Redistribution of derived data** | Permitted under the same terms; no separate “permission to redistribute derivatives” clause is required in the sources reviewed. |
| **Redistribution inside downloadable software** | Not singled out as prohibited; NASA science-data and Earthdata-style guidance treats mission data as reusable and redistributable with citation; bundling a derived binary texture is consistent with “no restrictions” / CC0. |
| **Commercial vs non-commercial** | HEASARC does **not** impose NC on WMAP (unlike XMM). CC0 and “no restrictions” allow commercial use of the **data**; NASA **media** rules still forbid implying NASA endorsement in promotional/commercial presentation. A **free, informational** screensaver fits the educational/informational lane if attribution and no-endorsement are observed. |
| **Attribution** | Strongly expected (LAMBDA/HEASARC/WMAP Science Team; Bennett et al. 2013 for the nine-year map); not a legal “written permission” gate. |
| **Third-party rights** | No separate rights-holder identified for this DR5 ILC FITS; FITS metadata contains no restrictive notice. WMAP team credit is acknowledgment, not a private license. |
| **NASA endorsement** | Separate from copyright: must not imply NASA sponsorship; do not use NASA logos to suggest endorsement ([media guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/)). |
| **Individual written permission** | **Not required** by the published archive/registry/policy statements above. Prior project “written confirmation” was a **conservative** internal gate, not a documented NASA requirement for this file. |

### Unresolved ambiguities (honest limits)

1. **No CC0 deed or license file is embedded** in the ILC product page or FITS headers; rights are inferred from NASA Science Data Portal + HEASARC + AWS registry text.  
2. **“Freely for your use”** is informal compared to CC0 legalese; the stronger phrase is **“There are no restrictions on the use of this data”** on the LAMBDA AWS registry entry managed by LAMBDA.  
3. This audit is **not legal advice**; borderline cases (paid app stores, co-branding, NASA logos) lean on **media/endorsement** rules, not on a prohibition against the texture itself.  
4. Voluntary email to LAMBDA can reduce **organizational** risk but is **not** shown to be a **legal prerequisite** for redistribution.

---

## 4. Verdict

### **A. Redistribution permitted under documented terms**

| | |
|--|--|
| **Confidence** | **Medium–high (~80%)** — multiple consistent NASA/HEASARC/LAMBDA/AWS statements, no restrictive label on the file, live hash match to project provenance; reduced from “very high” because the ILC HTML pages do not display a formal SPDX/CC0 label and this is not a counsel opinion. |
| **Written permission from NASA** | **Not necessary** for public distribution of the **derived** `cmb-512.f16` if you comply with attribution and NASA non-endorsement / media guidance. |
| **vs prior project classification** | Earlier “clearance outstanding” / written-confirmation steps reflected absence of a **named** license on the product page, **not** a positive finding that redistribution is forbidden. |

### Proposed attribution (for `packaging/ATTRIBUTION.md` or in-app credits when you choose to ship)

> **Cosmic microwave background sky texture (derived)**  
> Source map: WMAP nine-year Internal Linear Combination (ILC) temperature map, `wmap_ilc_9yr_v5.fits`, WMAP Data Release 5, from the Legacy Archive for Microwave Background Data Analysis (LAMBDA), NASA/GSFC.  
> Retrieved from https://lambda.gsfc.nasa.gov/data/map/dr5/dfp/ilc/wmap_ilc_9yr_v5.fits  
>  
> We acknowledge the use of the Legacy Archive for Microwave Background Data Analysis (LAMBDA), part of the High Energy Astrophysics Science Archive Research Center (HEASARC), Astrophysics Science Division, NASA Goddard Space Flight Center.  
>  
> Map science: Bennett, C. L., et al., “Nine-Year Wilkinson Microwave Anisotropy Probe (WMAP) Observations: Final Maps and Results,” *ApJS* 208, 20 (2013); https://arxiv.org/abs/1212.5225  
>  
> This screensaver uses a derived product (`cmb-512.f16`): the ILC map was resampled from HEALPix to a cube map, monopole and residual dipole removed, and values scaled for rendering; colours are applied in software for illustration.  
>  
> NASA and the WMAP Science Team do not endorse this screensaver.

**Optional credit line for talks-style consistency:** “Image credit: NASA / WMAP Science Team / LAMBDA.”

---

## 5. Stop condition

No licensing registers, source, packaging gates, installed files, commits, or pushes were modified.