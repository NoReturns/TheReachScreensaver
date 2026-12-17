# Draft inquiry — Sloan Great Wall / SDSS redistribution

**Status:** Draft for owner review. Do not send until authorized.  
**Task:** REACH-V18-INTEGRATION-PREP-01

## Product description (for ARC)

**The Reach** is a free, downloadable Windows screensaver that presents an observational reconstruction of the universe from Earth. It runs offline after installation. Destinations outside the Solar System use fixed astronomical navigation anchors and historically observed appearance; local encounter motion is scientifically grounded or clearly labeled on the destination card.

The screensaver would include a **Sloan Great Wall** encounter replacing the current privately held SDSS-derived field population. The visible scene would show a ridge of galaxies and surrounding context at observed positions and redshifts, with illustrative morphology and photometry derived from survey measurements—not a raw survey dump.

## Proposed offline derived population pack

| Item | Description |
|------|-------------|
| **Source** | SDSS-III DR8 galaxy spectroscopy/photometry as accessed via astroML `SDSSspecgalsDR8_1.fit.gz` and `SDSSspecgalsDR8_2.fit.gz` (private research extracts today). |
| **Derived pack** | Binary offline population: per-galaxy direction, redshift, display attributes (size, colour proxies, class flags). No FITS redistribution. No row-level DR8 file in the installer. |
| **Transformation** | Deterministic selection for the Sloan wall corridor, coordinate conversion, deduplication, display scaling—documented in stage provenance (04A / 05A / 05B-1). |
| **Attribution** | SDSS release credits, DR8 citation, astroML software attribution if required. |
| **Screensaver binary** | Rendered visuals only in the shipped product; population pack held as opaque binary assets under Reach packaging rules. |

## Questions for ARC Corporate Office (Business Manager)

Subject: **Commercial use of SDSS-III DR8 galaxy measurements in a free screensaver**

Hello,

We are preparing **The Reach**, a **free downloadable** Windows astronomy screensaver distributed offline. It includes a Sloan Great Wall destination that would use **derived** galaxy positions and redshifts from SDSS-III DR8 spectroscopic samples (historically obtained via the astroML SDSS DR8 spec-galaxy helper files).

The [current SDSS image-use policy](https://www.sdss.org/collaboration/image-use-policy/) describes public release data as public domain. The [SDSS-III DR8 page](https://www.sdss3.org/dr8/) states that **commercial use requires written ARC approval**.

We ask:

1. Does the current public-domain policy supersede the DR8 commercial-use restriction for **galaxy spectroscopy and photometry** used in this way?
2. May we distribute (a) rendered visualizations in the screensaver and (b) an **offline derived binary population** containing converted coordinates and display attributes—not the original FITS tables?
3. Are separate permissions required for row-level subsets, astroML-derived extracts, or credited screenshots in documentation?
4. If written approval is still required, may ARC grant it for these uses or direct us to the current application process?

We will retain full SDSS and DR8 attribution in the product and packaging notices.

Thank you,  
[Name]

## Owner decision framing

| Option | Integration impact |
|--------|-------------------|
| **Defer Sloan upgrade** | Retain private 04A/04C-B fixtures; no redistribution claim. |
| **ARC clearance** | Enables derived pack + encounter replacement per OBL-020 when chosen. |
| **DESI reselection (future stage)** | Separate scientific stage; not a substitute for DR8/astroML clearance of historical extracts. |
| **Illustrative-only population** | No measured-row redistribution; weakest scientific claim; avoids ARC dependency. |