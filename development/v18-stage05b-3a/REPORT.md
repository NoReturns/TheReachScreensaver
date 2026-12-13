# REACH V18 Stage 05B-3A | Coma Cluster (Abell 1656)

13 December 2026. Aster granted technical acceptance for this private pilot.
See the [roadmap](../REACH-DEVELOPMENT-ROADMAP.md) for scope and remaining limitations.

**Recommend Claude-led artistic scouting after review.** Keep the analytic population and compare a restrained blend on just NGC 4889 and NGC 4874 against the smooth control. Full replacement makes the giants grainy. Three more clouds affect only 27,384 of 6,220,800 pixels by more than five channel levels and cost another 37.8 MB of attributes over three contexts. No case for ten or fifteen. No production or public distribution clearance.

## Review order

[Contact sheet](media/index.png) and [membership and depth](media/diagnostics.png). Open at 100 percent for the actual detail. All stills are 5760 x 1080 with 1:1 crops. Exposure and physical scale are held constant. West is right. The broader, flatter left giant is 4889.

| View | Full | Native crop | Visible centres / resolved footprints |
| --- | --- | --- | --- |
| Outside, 6 Mpc | [overview](media/overview.png) | [core](media/overview-crop.png) | 1087 / 9 |
| Approach, 1.65 Mpc | [approach](media/approach.png) | [core](media/approach-crop.png) | 633 / 188 |
| Inside, 0.48 Mpc | [analytic](media/analytic.png) | [pair](media/analytic-crop.png) | 319 / 177 |
| 4889 only | [one](media/cloud1.png) | [pair](media/cloud1-crop.png) | 176 analytic resolved + 1 cloud |
| Both giants | [two](media/cloud2.png) | [pair](media/cloud2-crop.png) | 175 + 2 |
| Suggested starting point | [22% detail](media/hybrid.png) | [pair](media/hybrid-crop.png) | 177 sprites including two blends |
| Five | [five](media/cloud5.png) | [pair](media/cloud5-crop.png) | 172 + 5 |
| Offset interior | [near](media/near.png) | [neighbours](media/near-crop.png) | 297 / 167 |
| Left join at half blend | [seam](media/seam.png) | [join](media/seam-crop.png) | 318 / 177 including blends |

Compare [side sprite](media/cloud2-side.png) with [same galaxy in five](media/cloud5-side.png). Resolved means nominal projected radius at least 5 px, before overlap or clipping. The hybrid still keeps both full clouds resident. Its saving comes from limiting their number. The outside field is sparse near the sides and the inner giants read warm and smooth in the control. The full-cloud grain is illustrative stellar sampling, never resolved individual stars. No final path or motion acceptance.

## Baseline and source decisions

Screensaver 621ee34, Universe 2ce7d86. Roadmap and Stage 05B-2B record acceptance of Leaving the Crowd, retaining 16,860 galaxies, owner motion checks and an open first-pass stall. Stages 05A and 05B-1 identify missing bright spectra and incomplete outer coverage. Use only the inner 1.5 degrees about the pair midpoint (194.9663, 27.9682 deg). No surrounding bridge, gas, field filler, main survey merge, SDSS or external membership table. Previous fixtures remain unchanged.

[DESI Collaboration, DR1, AJ 171, 285](https://data.desi.lbl.gov/doc/releases/dr1/) supplies [Iron SV3 bright Redrock](https://data.desi.lbl.gov/public/dr1/spectro/redux/iron/healpix/sv3/bright/). extract.py checked all 30 Stage 05B-1 redrock.sha256 entries, used 27 bright files and verified row alignment. Preserve filename, decimal TARGETID, angles, z and error, fit contrast, quality flag, imaging fluxes, profile, model shape, mask and references privately. [DESI terms](https://data.desi.lbl.gov/doc/acknowledgments/) allow CC BY 4.0 use with credit, citation, change notice and complete acknowledgement. Incorporate the [05B-1 rights register](../v18-stage05b-1/RIGHTS.md) and official acknowledgements by reference for this internal review. Transformations include filtering, projection, inferred membership, depth, type and display light. Before release include the full current notice offline. Check [Legacy Surveys acknowledgements](https://www.legacysurvey.org/acknowledgment/) and upstream field permissions separately. Image terms do not clear a catalogue.

Individual facts checked against [Veale et al., MASSIVE V, Table 1](https://academic.oup.com/view-large/92091795) and [Harris et al., AJ 137, Table 1](https://doi.org/10.1088/0004-6256/137/2/3314). Harris carries AAS 2009 all rights reserved. Veale credits the authors. [MNRAS access policy](https://academic.oup.com/mnras/pages/mnras-open-access) alone does not demonstrate a retroactive table licence. Use these few measurements internally. No reproduced publication tables, figures or bulk catalogue licence assumed. Retain a release hold on mixed products. No data upload.

- **NGC 4889** at 195.0338, +27.9770 deg. Heliocentric cz 6495 km/s gives z 0.021665. Absolute V -23.67, K -26.64. Giant elliptical, effective radius 33 arcsec, projected b/a 0.64, PA 80.3 deg.
- **NGC 4874** at 194.8988, +27.9594 deg. Heliocentric cz 7224 km/s gives z 0.024097. Absolute V -23.43, K -26.18. Rounder cD, 32 arcsec, b/a 0.91, PA 40.6 deg. No invented redshift errors for either giant. Optical cz/c convention. K and V independently rank 4889 brighter. The pair spans about 202 projected kpc.
- Nearest good bright targets 26.96 and 49.87 arcsec away are excluded, as are all offset dark spectra. Quarantine within three effective radii of both giants and approximately the same around **NGC 4839**. Sacrifices real satellites to avoid counting fragments. No claim to have deblended their light.
- **4839** at 194.3515, +27.4977 deg has one bright centre match within 2 arcsec at 0.40 arcsec, z 0.0245293 +/- 0.0000103, observed r 12.08, Sersic n 4, model radius 33.29 arcsec. Retain that spectrum once. Its outlying group is a reason to distrust a spherical model locally. No group assignment or inferred infall direction. **NGC 4926** is consistent with the retained 195.47389, +27.62445 deg target ([identity check](https://simbad.cds.unistra.fr/simbad/sim-id?Ident=NGC4926)), z 0.026224, r 12.59, n 5.32. Harris identifies it as a giant elliptical. Keep its DESI identity. No forced additions for other bright objects, including high-velocity members a strict cut may miss.

## Population and uncertainty

25,655 aperture targets. 11,315 good spectra require TGT, GALAXY, zero status and ZWARN, positive error and DELTACHI2 above 40. Unique good IDs. Of 1,348 good at 0.015 <= z < 0.032, exclude 17 giant-halo, 163 ambiguous close-pair, 21 missing or unsuitable photometry/size and 55 velocity-edge cases. The pair veto tests both neighbours inside 2 arcsec or 1.5 times the larger model half-light radius, whichever is greater, over 0.01 < z < 0.036. No merging by velocity. Private audit.csv records per-ID decision, projected radius, velocity and cut. Across all good spectra, 19 low, 9850 high and 62 marginal velocity cases after other exclusions. These are exclusion categories, not definitive field identifications.

prepare.py iterates the median centre and robust MAD scale in the clean window. z_cl 0.0233763, scale 931 km/s. Use |c(z-z_cl)/(1+z_cl)| below 2.35 times that scale divided by sqrt(1+R/2 Mpc). This is a conservative declining selection envelope, not a measured escape profile. Before restoring 4839 the count is 1091, or 1056/1111 with a 10 percent narrower/wider cut. Selected 1092 spectra have dispersion 825.5 km/s. Add the two independently known giants for **1094 residents**. Treat the statistical set as probable members. Do not advertise 1094 confirmed bindings.

[Published comparison, section 2](https://www.mdpi.com/2075-4434/14/1/13) reports 1329 caustic members and 818 km/s within a somewhat larger 94.5 arcmin field using supplemental spectroscopy. Similar dispersion is a plausibility check only. Its >92% completeness does not transfer. Here 62, 489 and 1081 selected spectra are brighter than r 14, 17 and 19.5 respectively. No complete independent photometric denominator. Stage 05B-1 found spectra in all 132 inner grid cells but holes outside. Radial sampling estimated from unrelated good z > .05 spectra ranges from 0.79 to 1.12 of mean surface density. This proxy includes background clustering and misses magnitude and crowding biases. Giant supplementation cannot repair all missing bright objects.

## Reconstructed depth

Use 96 Mpc as approximate angular diameter scale for the inner field. Ten equal-width rings to 2.513 Mpc have 86, 162, 122, 130, 128, 126, 105, 99, 87 and 47 selected spectra. Fit a spherical density proportional to (core^2 + r^2)^(-p) by projecting through a finite sphere, integrating ring area, weighting by the sampling proxy and minimizing multinomial negative log likelihood. Best grid core 0.049 Mpc, p 0.95, edge 2.890 Mpc. Uniform sampling gives 0.061, 0.85 and 2.513. The central scale is below one bin and poorly constrained. No precision mass or subgroup inference.

At projected R sample the conditional density along the chord with inverse CDF and SHA-256 of identity and seed. Add the offset along the measured ray. Small-angle chord approximation, exact retained sky direction. No velocity ordering. Both giants stay at common distance, a neutral assumption. Positive scene Z points toward Earth. Common-distance control has under 33 kpc curvature in Cartesian Z. Repeated preparation reproduced scene SHA-256 64e5443855ec1d94b9f962c58a57c73e192638e4a7a5236b1b7ae7a878976591.

| Seed | Z 5/50/95 percentiles Mpc | Far / within 0.3 Mpc / near |
| --- | --- | --- |
| Common distance | 0.0002 / 0.006 / 0.026 | 0 / 1094 / 0 |
| 31 | -1.605 / 0.035 / 1.777 | 340 / 353 / 401 |
| 67 | -1.676 / -0.013 / 1.796 | 383 / 337 / 374 |
| 103 | -1.817 / -0.002 / 1.765 | 385 / 320 / 389 |

67 chosen for balanced layers. A 24 kpc transverse baseline at the interior pose gives projected shifts of 65 px for 4889 versus 169 px for the near left member by pinhole geometry. Alternate seeds compare scientific geometry only. Suggested future disclosure is "Observed sky positions. Cluster depth statistically reconstructed."

## Fixture and verification

run.mjs adapts the 04B runner and View in memory using the 05B-2A pattern. Loopback headless Edge, fresh temporary profile, no application boot. One shared pose, three sequential 1920 x 1080 views with 192 px horizontal guards on both sides and half-float compositing. All rows resident, no aggregate handoff. Each slice holds independent GPU objects. No shared runtime edits.

fixture.js decode converts [Legacy model shapes](https://www.legacysurvey.org/dr9/catalogs/) using PA = 180 - phi. Adopt three half-light radii as illustrative extent, median 5.08 kpc, giants about 46 and 45 kpc. Unit growth, minimum dot footprint for readability. This is a physical scale proxy, not a fit to integrated profiles. For giants estimate r flux relative to 4839 with constant K-r, using MASSIVE K differences. Other weights use observed r nanomaggies divided by 150 raised to 0.55. Common 04B exposure, compressed distance response and g-r tint. Giant colours assumed warm. Sersic index, colour and flattening select 727 smooth, 204 lenticular-like and 163 spiral-like profiles. These are illustrative classes. The two auxiliary classes are not measured Hubble types.

build and add reuse GalaxySprites, GalaxyModel and GalaxyCloud. Freeze the largest five visible smooth footprints at the core, always use the same row, seed, basis and size. One 150,000-point cloud per selected object per context. Taper the capped tail. Full-cloud tests force weight 1, bypassing normal distance fade for this experiment only. No automatic live selector. Shared weight w gives sprite 1-w. Pre-ready weight zero and forced fallback matched the analytic hash 1932686150. No upload/compile during measured prepared loops by design. The pilot uses explicit warmup and readback, with no live asynchronous failure recovery test.

The initial side crop exposed different perspective stretching between cloud and sprite. Fixture-only first-order projection of elliptical axes and area compensation corrected this. Linear half-float energy calibration at 12 radii measured under 0.054 percent deviation at quarter steps. Actual core checks at 0, 0.5 and 1 stayed within 0.86 percent. All five projected axis ratios agreed within 0.005 and angle within 2.2 degrees. The side example changed from 0.483 to 0.485. Exact model centres are shared. Light centroids shift by up to 2.4 px with perspective and sampling. Complementary weights, unique selection, nonzero isolated profiles and image differences support no missing or doubled contributors at the tested poses. Off-axis discs and other viewpoints remain unqualified.

Nine poses including a giant crossing the first join at quarter, half and three-quarter weight differed from a single wide reference by at most 1/255 per channel including both join bands. Repeat after pose change passed. Full reconstruction after disposal with saved gains reproduced five-cloud hash 1191541329. All seven disposed contexts reported zero tracked geometries, textures and programs before forced loss. No driver-level reclamation claim.

## Focused costs

RTX 4080 SUPER, ANGLE D3D11, ordinary desktop. [Raw samples](validation.json). Per slice counts include the full sprite batch, even when individual contributions are zero, plus two compositor triangles. Attribute bytes exclude render targets (19,906,560 bytes per slice), driver and canvas. Across views multiply submissions and attributes by three.

| Clouds | Points / calls per slice | Attribute bytes per slice | Interval p50/p95/max ms | Synchronized p50/p95/max ms |
| --- | --- | --- | --- | --- |
| 1 | 151094 / 3 | 4305024 | 5.6 / 18.5 / 21.9 | 1.6 / 18.47 / 21.7 |
| 2 | 301094 / 4 | 8505024 | 5.6 / 5.7 / 7.2 | 2.5 / 3.3 / 3.6 |
| 5 | 751094 / 7 | 21105024 | 6.0 / 9.2 / 9.9 | 6.0 / 9.07 / 9.9 |

62 prepared draws per case, 61 requestAnimationFrame intervals. Wall time includes one pixel readback per context. No screenshot encoding inside these loops. No roughly 100 ms prepared frame observed. First one-cloud interval was the slowest. Across exploratory runs timing varied, including a 24.1 ms two-cloud interval. Sequential warm-cache measurements do not show that two are faster than one. No native FPS claim.

Base decode 9.3 ms within 216.5 ms setup. Sequential additions below include three contexts. First combined draw follows calibration, which itself exercises the cloud. All preparation is outside playback.

| Addition | Construct | Compile | Fallback draw | Calibration and probes | First combined | Total ms | JS heap after MB |
| --- | --- | --- | --- | --- | --- | --- | --- |
| First | 51.5 | 88.9 | 11.2 | 73.1 | 37.1 | 261.8 | 31.5 |
| Second | 47.1 | 0.2 | 2.8 | 17.2 | 11.3 | 78.6 | 43.9 |
| Three more | 129.3 | 0.2 | 4.3 | 66.6 | 21.4 | 221.8 | 98.5 |

Preparation exceeds a 33.3 ms frame budget. The 88.9 ms compilation wait is separate from the unexplained Bootes frame event. No general remediation. Early harness manifest lookup and an out-of-bounds diagnostic read were corrected before the final complete run.

Edge tree peaks in MiB (private commit / private working set / summed shared working sets) were 511/277/593 at startup, 666/297/557 base, 884/382/681 one, 920/422/681 two, 1033/507/691 five, 1382/686/691 during wide comparison and captures. Shared counts overlap and must never be added to infer physical use. Samples include browser, GPU, renderers and utilities, plus screenshot overhead within case windows. Short windows can miss transients. System snapshots before/after with 322/326 processes had 64 GiB installed, 61.38 GiB usable, 41080/40975 MiB available, 27.24/27.80 GiB committed of 70.38, compression WS about 844 MiB. CPU 1.98/11.54 percent, adapter dedicated 2128/2117 MB and shared 93/93 MB, highest reported engine instance 4.25/4.24 percent. Sampled available stayed above 39,900 MiB, pages in peaked at 125/s, pages out zero. Background drift prevents exact attribution. No native WebView2, coefficient buffers, sustained memory acceptance or GPU telemetry certification.

## Inventory and reproduction

Only development/v18-stage05b-3a added. .gitignore isolates local, media and review ZIP. extract.py, prepare.py, run.mjs, fixture.js, measure.ps1, crops.ps1, verify.py, validation.json and REPORT.md. Private CSV, scene, browser tree and diagnostic scratch in local. System inventories under development/runs/v18-stage03-private/coma-* via existing baseline utility. No catalogue rows or process inventory in the review ZIP. Existing planner files untouched. No installation, journey access, destination, native launch, route, timing, upstream work, broad suite, commit or remote action.

Run in this folder using the cached 05B-1 inputs, existing sibling dependencies and Edge. In PowerShell set PYTHONPATH only for extraction when using the temporary libraries. Regeneration overwrites pilot evidence.

~~~powershell
$previous = $env:PYTHONPATH
try {
 $env:PYTHONPATH = "$env:TEMP\reach05lib"
 python extract.py
} finally {
 $env:PYTHONPATH = $previous
}
python prepare.py
pwsh -NoProfile -File measure.ps1
./crops.ps1
python verify.py
~~~

No planner revision exists for this developer-only fixture. Artistic review remains pending.
