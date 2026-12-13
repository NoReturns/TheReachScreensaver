# REACH-V18 Stage 05B-2A | Boötes Void technical pilot

13 December 2026. Isolated, uncommitted owner and Aster review. The accepted [05B-1 qualification](../v18-stage05b-1/REPORT.md) is checkpoint ef53c8b above 77cb1d1 and 400df47.

**Recommendation.** Proceed to Claude-led artistic studies of the measured corridor after owner and Aster approval. The central deficit survives independent cuts. South and southwest views offer the best observed context. No complete rim is defensible. The overview still reads partly as a survey wedge and the approach concentrates detail in the centre screen. Use the section below to distinguish foreground overlap from physical structure. Do not use the dark outside margins or the northeast gap as evidence of emptiness. A wider or redirected encounter needs a fresh support check. No production or artistic acceptance follows.

## Review images

| Local evidence | What to inspect |
|---|---|
| [Coverage and selection](media/coverage.png) | Green retained cells, brown rejected support, grey unsampled. White rings mark repeated tile centres. The section contains only the central +/-10 Mpc north coordinate. Its empty margins include the survey limits. |
| [External overview](media/overview.png) | Looking down from positive north, east downward, distance increasing leftward. Foreground and far concentrations bracket a thinner middle. |
| [Approach](media/approach.png) | From the observer side, several layers project together. Sparse sides are partly the field boundary. |
| [Interior](media/interior.png) | From the historical reference centre looking southwest across the more distant field. Individual foreground tracers remain. |
| [Oblique](media/oblique.png) | Off-axis depth and cross-cutting concentrations. The outer extent is a sample cut. |

All four scouting frames are lossless 5760 by 1080 stitched panoramas. Reviewed at reduced scale alongside the 1920 by 1080 diagnostic. No motion sequence. [Still hashes and independent checks](verification.json).

**Suggested card wording**

> Boötes Void. Galaxy surveys reveal a vast region with fewer galaxies than its surroundings. Some galaxies lie inside. This reconstruction uses measured directions and redshifts across part of the void. Galaxy appearances are illustrative.

## Science retained

[Kirshner et al. 1987](https://articles.adsabs.harvard.edu/pdf/1987ApJ...314..493K) give 62 Mpc on pages 493 and 505 and 63 Mpc for the largest empty sphere on page 501 at H0 = 50. Linear rescaling to 70 gives 44.29 and 45.00 Mpc. At cz 12,400 / 15,500 / 18,600 km/s, the flat 70/.3/.7 comoving distances are 175.48 / 218.83 / 261.96 Mpc, offsets -43.35 and +43.13 Mpc. The reference direction is RA 222.945833, Dec 45.795556 degrees. The existing 215 million pc navigation anchor in Universe src/reach/ReachV14Stage3.ts stays separate. No fitted modern radius, spherical mask, evacuation, subtraction of peculiar velocities or production record edit.

[Manifest](manifest.json) records the selection and hashes. The parent box is RA [200,246), Dec [29,63) degrees. The angular rule was chosen from the main survey mask independently of redshift counts. Require at least 75% nominal area from random 0 (2,500 per square degree), 100 eligible targets and 45% assigned per one-degree RA/Dec cell. Keep the four-neighbour component containing the centre. These are pilot support thresholds, not a completeness guarantee. 735 cells cover an estimated 503.58 effective square degrees. Small holes and fibre collisions remain.

| Sector | Within 6 degrees | 6 to 11.7 degrees | 11.7 to 15 degrees |
|---|---:|---:|---:|
| Northeast | 57% | 6% | 0% |
| Southeast | 75% | 70% | 64% |
| Southwest | 95% | 92% | 52% |
| Northwest | 71% | 55% | 48% |

Fractions are retained random area divided by the entire spherical sector, not fibre success. Outside the selected component coverage is unknown or intentionally excluded. The reliable inference is a lower central tracer density, not a specific empty shape.

## Supplement decision and rights

- Reused the pinned [Iron v1.5 main BGS_BRIGHT full data and random 0](https://data.desi.lbl.gov/public/dr1/survey/catalogs/dr1/LSS/iron/LSScats/v1.5/) plus [tiles-iron.csv](https://data.desi.lbl.gov/public/dr1/spectro/redux/iron/tiles-iron.csv). No downloads of scientific tables for this stage. The 33 verified inputs (11,960,333,322 bytes) are preserved at `C:\Storage\Screensaver\development\runs\v18-science`. [Main and tile hashes](../v18-stage05b-1/inputs.sha256) and [other preserved spectra](../v18-stage05b-1/redrock.sha256). The latter do not feed this field.
- The 63 SV3 bright tile entries include repeat visits. Of 124 northeast test cell centres at 6-11.7 degrees, 115 are excluded. Just two of these fall within even a generous 2 degrees of any in-box SV3 bright tile centre. This proximity test is not a coverage mask. Validation could improve local pockets. It cannot justify filling this sector. No SV3 spectra were merged. Before any such use obtain a separate programme mask, match selection and crossmatch identities.
- [DESIVAST](https://arxiv.org/html/2411.00148v1) uses the same main BGS tracer family with corrected M_r <= -20. Its inferred voids could cross-check topology but supply no independent missing spectroscopy. No product-specific rights assumed. [2MRS](https://academic.oup.com/mnras/article/468/2/1953/3063212) is much brighter and near-infrared selected. Its composite redshift rights and selection equivalence remain unverified. SDSS and astroML stay under the existing restriction. No complementary catalogue qualified here for a homogeneous redistribution-ready fill.
- Credit DESI Collaboration et al. (2026), [Data Release 1 of the Dark Energy Spectroscopic Instrument](https://ui.adsabs.harvard.edu/abs/2026AJ....171..285D/abstract), [Hahn et al.](https://arxiv.org/abs/2208.08512), [Ross et al.](https://arxiv.org/abs/2405.16593) and [sample definitions](https://arxiv.org/abs/2411.12020). [DESI acknowledgement and terms](https://data.desi.lbl.gov/doc/acknowledgments/#acknowledgments), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [rights register](../v18-stage05b-1/RIGHTS.md). Changes include cuts, coordinate conversion, illustrative photometry, rendering and diagnostic plots. Local review only. Carry the full official acknowledgement and licence notices offline before distribution and check upstream imaging fields separately.

## Population and independent tests

[extract.py](extract.py) checks both full tables and tile hashes. [prepare.py](prepare.py) preserves 64-bit Iron TARGETID, original RA, Dec, Z_not4clus, ZERR, fluxes, shape, transmission, tile and quality fields in local/science.npy. Source identity is scoped to this release and table. The angular and spectral filters are separate. Require assigned, GOODHARDLOC, GOODPRI, zero ZWARN and COADD_FIBERSTATUS, GALAXY, DELTACHI2 > 40, TSNR2_BGS > 1000, finite positive error and .03 <= z < .08.

517,406 unique parent targets yield 29,206 good regional spectra and 24,511 in the corridor. Apply corrected apparent r and luminosity distance for an approximate M_r <= -18.5 cut. Quarantine both sides of eight ambiguous pairs within 2 arcsec and |delta z| < .001. The remaining 16,860 IDs each contribute once per view. No other programme is concatenated. Distinct IDs cannot rule out all deblending errors. No K correction, selection weights or claim of volume completeness.

| Same rays within 6 degrees, cz in km/s | 11000-14000 | 14000-17000 | 17000-20000 |
|---|---:|---:|---:|
| Before luminosity cut | 330 | 174 | 478 |
| Pilot | 152 | 85 | 310 |
| Per 1,000 sampled comoving Mpc cubed | 4.47 | 1.64 | 4.25 |
| Brighter than -19.5 | 87 | 41 | 176 |
| Pilot with 85% area and 60% assignment | 124 | 51 | 244 |

Volume uses retained random solid angle times the difference of cubed comoving distances divided by three. Angular support is held fixed between bins. The central density is about 38% of the mean of its neighbours. This is a tracer test subject to residual target and fibre selection. 58 selected sources are within 22.14 Mpc and 712 within 44.29 Mpc of the reference centre. 10,162 are more than 45 Mpc beyond it along the central axis. These thresholds are diagnostics only. Redshift space retains velocity distortion and the uncertainty of individual distances.

Full extraction and preparation repeated with identical hashes. [verify.py](verify.py) matches all retained rows byte-for-byte to the parent subset, checks IDs, counts, support and independently recomputes positions using Astropy SkyOffsetFrame and FlatLambdaCDM. Maximum discrepancy 2.91e-11 Mpc or less. Float32 pack rounding at most 6.38 pc. Reference position file remains float64. No measurement was shifted to improve the void.

## Prepared fixture and costs

[run.mjs](run.mjs) reads the 04B harness and scenic renderer in memory with 04C-B empty-layer guards. [fixture.js](fixture.js) supplies four fixed poses. One conservative offline population for every view. No further view culling, transitions, aggregates or frame-time queries. The 944,160-byte pack uses individual 56-byte records. Positions are east, observer, north in the reference frame with camera subtraction in the existing shader pipeline. The full ID is used for identity and its hash for appearance only.

One 04B compressed light and colour transfer across the field, corrected DESI g-r, clipped size proxy 2.5 times SHAPE_R, colour-based proxy classes and seeded orientations. Density gain is off for this technical comparison so the measured trough is not boosted. Appearance and disc sizes are illustrative. Depth comes from observed redshifts.

[Validation](validation.json) ran in a fresh loopback headless Edge profile on RTX 4080 SUPER. Three sequential guarded slices each draw 16,860 individual points and a composite in two calls. Three attribute sets of 1,551,120 bytes each. Three 2304 by 1080 RGBA16F colour targets use 56.95 MiB nominal in total, excluding other allocations. Prepare 291.8 ms including 67.2 ms fetch/decode. JS heap 4.29 to 21.11 MB. All four wide versus stitched comparisons and 32-pixel seam neighbourhoods differed by at most one 8-bit step. Repeated pixel hashes matched. Reported geometry, texture and program counts returned to zero on disposal.

After eight warm-ups, 40 synchronized triple draws took median 9.7 ms, p95 19.7 ms, maximum 34.6 ms. These include one-pixel readbacks and exclude still encoding. The initial framing pass measured 1.1 / 1.3 / 1.4 ms under different load. Substantial variation prevents a throughput guarantee. No motion benchmark or native three-display claim.

Ordinary desktop before/after inventories are private under development/runs/v18-stage03-private/05b2a-1797196016638-*. Installed RAM 64 GiB, available 42,897 / 43,703 MiB. Commit 26.90 / 26.91 GB against 75.57 GB. CPU 100 / 99.3%, page inputs 13,060 / 12,358 per second. Windows flagged an invalid counter sample, so no GPU utilization conclusion. The isolated browser tree including GPU and renderers sampled about 512 / 276 MiB private commit / private working set before prepare, 694 / 326 around the cost phase and up to 1,280 / 603 during wide comparison and image transfer. Shared sets overlap and were not added. Those are sampled process totals, not incremental GPU residency or production acceptance.

## Reproduction and status

From this directory with Python 3.14, NumPy 2.5.5, SciPy 1.18.1, Astropy 8.0.3, Matplotlib, Node 24, installed Edge and the sibling Universe dependencies. Temporary scientific libraries in this session are at `$env:TEMP\reach05lib`. Run serially. A new run regenerates only pilot evidence and private baseline files.

```powershell
$env:PYTHONPATH = "$env:TEMP\reach05lib"
python extract.py
python prepare.py
python diagnostics.py
$key = "05b2a-$([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds())"
& ../v18-stage03/baseline.ps1 "$key-before"
node run.mjs
& ../v18-stage03/baseline.ps1 "$key-after"
python verify.py
```

New pilot files are this report, .gitignore, extract.py, prepare.py, diagnostics.py, verify.py, fixture.js, run.mjs, manifest.json, validation.json and verification.json. local/ and media/ are ignored. The only committed work this stage is the prior acceptance checkpoint, including the roadmap. Unrelated v17.1-planner-sort remains untracked. No production, installation, journey, timing, route or accepted fixture edits. No native launch, broad matrix, correspondence or remote write. Stop for owner and Aster review before committing 05B-2A.
