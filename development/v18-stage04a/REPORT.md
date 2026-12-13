# REACH V18 Stage 04A | Sloan Great Wall region

13 December 2026. Accepted isolated scientific pilot.

## Decision

The survey ridge, subsidiary concentrations and intervening gaps survive the existing panorama pipeline. Proceed to Stage 04B with Claude for **isolated artistic work on a prepared scene only**, subject to owner approval. Keep the frame of reference, source positions and missing coverage explicit. The survey boundary is conspicuous. On approach, physically small angular sizes leave a long point-dominated interval. These are useful artistic constraints.

Require a separate bounded readiness fix before live integration. First-use member compilation and construction of the one detailed cloud still breach 33.3 ms. Test early warming of actual member variants and preparing the selected cloud before reveal, including a live fallback test with a late follower. There is no case here for a new spatial index or general streaming system. No public release clearance.

Stage 03 checkpoint a1cce8b53a19867a975fe25fc6d191ae979a7ad1 records roadmap acceptance, the verified 144 unique configurations and all ten fixture files. Verified the three Stage 03 board hashes. Prior baseline de4acb66c49e3e88e519ec8c204af36864bc82ad. Universe 2ce7d86678619ae245ac5cf554a254aa6d0232ab. This pilot leaves the accepted sources intact.

## Candidate review

Only the Sloan region was implemented. Existing subjects were checked against ReachDeepCatalogue.ts, ReachV14Stage2.ts and ReachV14Stage3.ts.

| Subject and evidence | Decision |
| --- | --- |
| [Quipu, CLASSIX](https://www.aanda.org/articles/aa/pdf/2025/03/aa53582-24.pdf) | Distinctive curved superstructure from X-ray selected cluster tracers. Good skeleton. Galaxy-level work needs a separate survey, selection model and crossmatch. Cluster locations alone cannot supply the requested individual population. |
| [Sloan Great Wall window](https://www.raa-journal.org/issues/all/2006/v6n1/202203/P020220325540192593266.pdf#page=3) | A published angular and redshift box, a clear overdense ridge, multiple concentrations and directly downloadable spectra-derived rows with identifiers and photometry. A small offline extract supports both topology and approach. Selected for local research subject to the restrictions below. |
| Bootes Void | Meaningful negative-space test only with quantified survey completeness and a defined tracer population. [SDSS void catalogues](https://iopscience.iop.org/article/10.3847/1538-4365/acabcf/pdf) give useful volume-limited methods. No verified match of a particular catalogue void to the existing narrative boundary here. |
| [Abell 3376](https://academic.oup.com/mnras/article/468/4/4566/3098179) | Spectroscopy and lensing support a rich merger study. Limited leverage on regional selection and wall-scale negative space. The radio relics would need separate evidence. |

For group assignments, [Tempel et al. DR10](https://www.aanda.org/articles/aa/pdf/2014/06/aa23585-14.pdf) provides model-dependent grouping and distances. The [Bisous filament catalogue](https://cdsarc.cds.unistra.fr/viz-bin/cat/J/MNRAS/438/3465) provides inferred spines. [SDSS superstructure analysis](https://academic.oup.com/mnras/article/415/1/964/990139) illustrates dependence on the identification method. None of those products was joined or redistributed. Release-specific identifiers, masks, grouping conventions and reuse terms need verification before adoption. No spines, group labels or void boundaries were inferred from empty cells.

## Source and rights

Credit to SDSS-III and its participating institutions and funders for DR8, and astroML for the [spectroscopic galaxy extract and SQL](https://www.astroml.org/_modules/astroML/datasets/sdss_specgals.html). The exact [first](https://raw.githubusercontent.com/astroML/astroML-data/main/datasets/SDSSspecgalsDR8_1.fit.gz) and [second](https://raw.githubusercontent.com/astroML/astroML-data/main/datasets/SDSSspecgalsDR8_2.fit.gz) tables total 661,598 rows. [Manifest](manifest.json) pins SHA-256 values and resulting archive and pack. Input bytes are mandatory for this fixed FITS reader.

[DR8 terms](https://www.sdss3.org/dr8/) require explicit ARC approval for commercial use and the official acknowledgement for publication. See [SDSS citation guidance](https://www.sdss.org/collaboration/citing-sdss/). Local research and review only. No approval requested or assumed. Keep source tables, row-level subsets, binary packs and imagery out of Git and distribution. Check redistribution of derivatives and astroML packaging separately before any release. Source links and hashes enable local retrieval.

## Scientific contract

The self-describing NumPy window.npy plus manifest and this schema describe one homogeneous class of survey galaxy tracers. Row order is ascending objID. Treat IDs as signed 64-bit integers or decimal strings. Three repeat photometric matches were removed by minimum zErr then specObjID. Distinct detections can still have deblending or association errors.

| Field | Meaning and status |
| --- | --- |
| obj, spec | DR8 photometric objID and linked specObjID. The object key is namespaced by data release. |
| ra, dec | [J2000 equatorial](https://www.sdss3.org/dr8/algorithms/astrometry.php) degrees, float64. No per-row astrometric error in this extract. |
| z, err | Survey spectroscopic redshift and quoted zErr, float32. Keep the pipeline convention with [heliocentric wavelength reference](https://www.sdss3.org/dr8/spectro/spectra.php). No CMB or peculiar-velocity correction applied. |
| mag, ext, r50, r90 | Survey r-band Petrosian apparent magnitude, foreground extinction correction in magnitudes and angular light radii in arcseconds, float32. No measured intrinsic luminosity, morphological class or inclination assigned. |
| distance, sigma | Derived radial comoving Mpc, float64. Flat matter plus cosmological constant with H0 70 km/s/Mpc, Omega matter 0.3. Integrate 299792.458/H(z) from 0 to z using 16-point Gauss-Legendre. Sigma is the local derivative times zErr only, median 0.067 Mpc. It excludes velocity, cosmology and systematic errors. |
| core, cell | Unsigned byte inner-window flag and three signed int32 grid coordinates. Geometric selection only. Group, cluster and physical wall membership are unknown. |

The outer box spans RA 150 to 210 degrees, Dec -5 to +8 degrees and z 0.055 to 0.100. Of 21,107 matches, 21,104 unique objects remain. 12,021 fall in the published inner window with Dec -3 to +6 and z 0.065 to 0.090 at the same RA limits. Counts are specific to this extract. No claim that all are bound or associated. The astroML SQL includes magnitude, color, fit-quality, redshift-error and crossmatch cuts. [Fibre conflicts](https://www.sdss3.org/dr8/spectro/spectro_basics.php), survey edges, flux limits and missing spectroscopy bias the view. No completeness weighting, volume-limited correction, artificial infill or compression of redshift-space fingers. Gaps cannot establish physical voids. This reconstruction leaves production light-travel labels and navigation anchors unchanged.

With a = RA minus 180 degrees and d = Dec, coordinates in Mpc are (r cos d sin a, 330 - r cos d cos a, r sin d). This is a rigid frame change. Subtract the selected position before converting to float32 parsecs. Target 1237651737906315484 at 184.290942, +3.635450 degrees and z 0.07882372 has derived radius from the observer 331.502 Mpc. Chosen for a well-populated cell (8,0,7) and an accessible approach.

**Illustrative layer.** Positions remain survey-derived. Other radii use r times angular R90 clipped to 4 to 35 comoving kpc. Display weight is 0.48 times 10 raised to -0.24 times (mag - ext - 17), clipped to 0.16 to 2.0. This is a compressed photometric proxy. The selected spiral uses the accepted 18 kpc, weight 1.8 and seed 1801 for comparison. Disc orientation, class, arms, colors, aggregate tint and all 150,000 cloud samples are procedural. A hash of all eight ID bytes seeds other appearances. A truncated ID alone had collisions in an initial check. Only full IDs determine identity.

## Offline preparation and residency

prepare.py validates hashes and offsets, filters, deduplicates, integrates distances, bins into half-open 3 Mpc Cartesian cells and computes light-weighted centroids and RMS radii. The larger step fits this survey volume. The grid method is unchanged. Cell identity within this frame and schema packs each floor coordinate biased by 512 into ten bits in XYZ order. The resident slab keeps whole cells within 70 Mpc of target X by cell centre. All other cells stay aggregated. The renderer never loads their member rows.

The little-endian region.bin header has four uint32 values for magic 0x53475731, member count, inner-slab cell count and outer cell count. Three sequential arrays follow in the order slab cells, outer cells, resident members with target first. Each 32-byte record holds int64 key, float32 XYZ, radius and light, then uint32 multiplicity. No ambiguity between cell and source namespaces. Rebuild took about 0.36 s locally and reproduced both hashes.

6,217 cells hold 9,841 residents. The remaining 7,308 cells represent 11,263 sources. Each source belongs to exactly one cell. Float64 light totals agree within 1e-8 over 11,518.064 display units. Packed slab residual is 0.0000023. Outer cells always contribute, slab weight falls as member weight rises and only the first member of the first batch yields to the cloud. This conserves allocation of the proxy, without guaranteeing pixel flux across different profiles. verify.py independently reprojects all omitted rows for every forward sample with guards and margins. Maximum potential visible radius was 0.4762 px or less, below the 1.5 px point blend threshold. This test covers the diagnostic path only.

run.mjs assembles the prior fixture slices in memory. pilot.js shares the decoded region across virtual contexts and builds separate GPU resources. It uses the existing 1536 x 384 panorama, three sequential 512 x 384 views with horizontal guards, 45 degree vertical field, camera-relative coordinates and common exposure 2.35. A lateral excursion and off-axis tracking produce parallax. The aggregate ramp uses shared target radius 0.083 to 0.23 px for this larger volume. Cloud transition remains 36 to 88 px. No per-display LOD or runtime streaming.

## Focused measurements

[Verification record](verification.json) gives individual resource timings, memory marks, visual probes and distributions in p50, p95, p99, maximum order. Values below are ms. Prepared runs sample every third pose (201 callbacks). The accepted synthetic generator and original pose scale are the control, with matching batch method, context count, projection and exposure. Different scene distributions preclude a speedup claim. Stress runs sample all 601 poses each.

| Configuration | Setup | Actual callback gaps | CPU draw p95 | GPU per context p95 | Gaps over 33.3 |
| --- | --- | --- | --- | --- | --- |
| Prepared wide | 204.8 | 5.6 / 5.7 / 8.6 / 19.2 | 0.2 | 2.95 | 0 |
| Prepared slices | 574.1 | 5.6 / 5.7 / 5.7 / 7.5 | 0.3 | 0.09 | 0 |
| Synthetic slices | 588.4 | 5.6 / 5.7 / 6.0 / 7.0 | 0.3 | 1.11 | 0 |
| Delayed slices, first | 337.5 coarse | 5.6 / 5.7 / 7.4 / 56.8 | 0.2 | 1.74 | 4 |
| Delayed slices, repeat | 127.9 coarse | 5.6 / 5.7 / 7.6 / 41.1 | 0.2 | 1.85 | 3 |

Setup excludes fetch and decode. CPU sums draw submission only. Work includes preparation waits. Animation timestamps and actual callback gaps are separate in the record. GPU queries pool per-context elapsed times, sensitive to scheduling. An initial stress attempt failed to drain a pending timer. A post-loop blocking readback before draining fixed collection for the repeat pair. No native presentation, installed playback or physical three-monitor certification.

| Pose | Submitted per view, cells + members + cloud | Visible cells | Visible member footprints | Of which resolved |
| --- | --- | --- | --- | --- |
| Overview 0 | 13525 + 0 + 0 | 13525 | 0 | 0 |
| Handoff 112 | 13525 + 9841 + 0 | 4428 | 5070 | 0 |
| Approach 140 | 7308 + 9841 + 0 | 102 | 2412 | 0 |
| Supplemental regional patch | 7308 + 9841 + 0 | 13 | 1046 | 2 |
| Cloud blend 256 | 7308 + 9841 + 150000 | 3 | 661 | 1 |
| Detail 300 | 7308 + 9841 + 150000 | 33 | 829 | 0 |

Multiply submissions by three for total slice work. Visibility counts are estimated intersecting projected squares across the combined output before shader discard, taper and occlusion. Detail still submits the suppressed target vertex. One selected cloud is present at the final two poses, with 150,000 projected sample footprints each. The supplemental patch is an independent pose near the same concentration.

### I/O and preparation

The 747,728-byte pack was tested on the existing E drive ST8000DM004 HDD separately from the browser. io.py used twelve aligned 64 KiB reads per pass through an exclusive unbuffered temporary file padded to 786,432 bytes. First read 2.95 ms, repeats 2.72, 2.70 and 2.69. All matched. The file had just been written and drive caching is possible. No cold-seek claim. An initial wrong delete flag left a temporary copy, removed after exact padded SHA-256 comparison. Corrected delete-on-close was verified with no test copies remaining. No storage configuration changes.

Actual loopback fetch from the NVMe workspace took 2.3 to 2.5 ms, digest 0.7 to 0.8 and single shared decode 13.9 to 15.7. Decode is still synchronous. The HDD trial measures the byte path separately. No end-to-end cold HDD playback claim.

Five batches per context (four of 2,048, then 1,649) use the actual shader, compileAsync and a forced first render with pixel readback before readiness. The stress sequence staggers contexts one job per scheduled callback. The primary starts first. The final follower releases members after tick 128 and cloud after 266 through the common 22-tick ramp. At 256 the entire target sprite remained available. Matching weights, poses and submitted counts were asserted in every timed frame.

First-use means new contexts in a fresh browser profile. The repeat uses fresh contexts in the same process. No cache clearing. In the first delayed pass primary member build/compile/first draw took 0.7/44.2/2.2. Later batches using that program took 0.6 to 1.1 build, at most 0.1 compile and 1.0 to 1.8 first draw. On repeat, initial member compile took 11.0 to 11.7 across views. Cloud generation alone took 22.1 to 26.3 across both trials, plus 10.8 to 22.9 compile and 5.1 to 7.2 first draw. All six cloud jobs exceeded the reference interval including overhead. Staggering avoided simultaneous work but did not remove individual stalls. The Stage 03 one-second wait did not recur and remains unexplained.

### Resources

Per context measured attributes total 1,136,100 bytes for aggregates, 708,552 for members and 4,200,000 for the cloud. Similar GPU payload plus 5,898,240 wide or 2,752,512 per slice for half-float targets is an estimate excluding driver and backbuffer overhead. Geometry, program and texture counters reached zero before context loss. Physical reclamation timing is unknown.

The ordinary desktop baseline had 283 processes, 37,683 MiB available and 29.99 GB committed of 75.57 GB. After the focused timing runs 38,948 MiB were available and commit was 28.44 GB. Private snapshots include CPU, compression and GPU counters. Sampled Edge tree private peaks were 517 MB wide, 645 MB tiled, 672 MB control and 742 MB during the two stress passes. Marked JS heaps peaked at 38, 50, 67 and 74 MB respectively. No sampled page output. Short process samples (2 wide, 3 tiled and 11 stress) can miss peaks and include browser overhead. No summing shared working sets. No native host or coefficient buffer.

## Review and reproducibility

- [Distribution and provenance](media/source.png) shows angular coverage and redshift. The ring identifies the target.
- [Overview, oblique view and approach](media/overview.png) shows the ridge and survey edges.
- [Regional sprites and selected detail](media/resolved.png) shows the illustrative morphology.
- [Handoffs at the two joins](media/handoffs.png) compare the full wide render and stitched slices.
- [Continuous diagnostic motion](media/window.mp4) follows the prepared path out and back. 601 frames at 30 fps, encoded separately from timings.

All 28 matched probes including four readiness overrides stayed within one RGB level, also in the seam strips. Ten reverse and three rebuilt slice hashes matched. Every one of 300 mirrored JPEG pairs was byte-identical. The decoded movie had 601 frames with at least 3,334 pixels above green 40 in each. Maximum adjacent mean green change was 0.30 of 255. These checks catch blank frames and gross changes. They do not prove every faint object continuous or establish owner visual acceptance.

The roadmap recorded acceptance in 3fa75e3. The Stage 04A files were still untracked at that point. The separate local checkpoint includes .gitignore, REPORT.md, prepare.py, io.py, run.mjs, pilot.js, encode.ps1, verify.py and verification.json under development/v18-stage04a. The generated manifest.json contains the scientific anchor and stays local. Local tables and packs are ignored under local, five review assets under media and private diagnostics under development/runs. Edge used disposable temporary profiles. Nine unrelated Planner captures are unchanged. No installed changes, production edits, remote operations or million-member test.

To reproduce in a separate local copy with the pinned sibling dependency layout, use Node 24, Edge, PowerShell 7, Python with NumPy and OpenCV and an H.264-capable FFmpeg. Create local and media and place the two linked tables in local as 1.gz and 2.gz. Run python prepare.py twice and compare manifest hashes. On the same verified E HDD only, python io.py makes the transient test. Use the Stage 03 baseline script with unique labels around the focused runs. Run node run.mjs once for each mode wide, tiles, control, stress, visual and motion. Use ./encode.ps1 -Encoder with the FFmpeg executable path. Run python verify.py to rebuild the boards and record from the latest runs. Retain the existing evidence separately. Timing results and encoded hashes can vary by environment.
