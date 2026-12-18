# REACH-V18-BATCH11-STAGE-04

> **R1 (2026-12-17):** the owner rejected treatments A, B and C. A single Sol-to-CMB journey
> replaces them for review: see [journey/REPORT.md](journey/REPORT.md). Everything below is kept as
> the record of the first round and is unchanged.

17 December 2026. CMB and particle horizon, isolated visual development. **Awaiting owner and Aster visual review. No treatment is selected.**

## What to watch

[Comparison sheet](evidence/comparison.jpg) and [three-display strips](evidence/panorama.jpg). Each clip is 46 s, 1280x720, 30 fps, and plays the same path out and back.

| | Clip | CMB reveal | Particle horizon |
|-|-|-|-|
| A | [Afterglow](evidence/treatment-A.mp4) | The view stays still. The sky emerges behind the galaxies, broad patches first, then degree-scale detail. Amber. | Broad, slow pulses of brightness move inward: light still arriving. Fine detail softens. |
| B | [Light-cone section](evidence/treatment-B.mp4) | Same reveal in teal and amber. | The sky parts and the galaxies settle into a flat section of the observable universe, observer at centre. The CMB becomes a thin annulus. Faint inward light paths start at the limit. |
| C | [Whole sky](evidence/treatment-C.mp4) | The view widens until nearly the whole sky surrounds the viewer. Blue and rose. | Inward pulses as in A, weaker, with the sky on all sides. |

Timing: 0-2 s accepted Stage 03 field; 2-8 s refined deep field; 8-14.7 s reveal; 15.7-22 s horizon; 23 s turn; then the reverse.

Points for judgment:

- **A** is the quietest. Its horizon is the least explicit and may read as a change of light without a card.
- **B** shows scale most directly. Its annulus can still read as an edge, and the sky separates from the frame corners at about 18 s with galaxies briefly visible outside it. On three displays both outer screens are black at the turn.
- **C** fills three displays best. Edge magnification stretches features strongly there.
- In all three, the first second of the reveal looks like soft cloud.

## Scope

All work is in this directory. Screensaver 2bbf10a, Universe a892e27 (clean, unchanged). Headless Edge on loopback with temporary profiles. The 259-stop roster and Hercules A as last anchor are asserted at load. No stop, token, route, navigation distance, director, checkpoint, installation, native fullscreen session or remote write. `REACH_REFERENCE_COSMOLOGY` is untouched. The fixture imports Stage 02's `scale.js`; Stage 02 and Stage 03 were not edited and remain untracked, so this checkpoint alone does not rebuild from a fresh clone.

## Implementation

- `timeline.js`: a pure function from frame address to state, plus one table holding every difference between treatments.
- `finale.js`: one extension of the Stage 03 sprite shader and one composite pass, shared by all treatments. Sprites and sky use the same forward and inverse projection, so they stay registered as the view widens.
- `fixture.js`: production `GalaxyIndex`, `FarUniverse`, `GalaxySprites`, anchors and fades, with Stage 03's weights.
- `bake.py`: builds the two small sky cube maps from the source FITS file.

The navigation eye stops at Stage 03's turn (AT2022cmc, 3,749 Mpc). After that only a lookback selection, the projection and the sky change. The camera never travels to or beyond the CMB.

## Deep-field refinement

Stage 03 averages about 12 Gpc of depth into one view, which hides structure. The refinement weights members by local density rank and favours a band of distances that moves outward. Positions, seeds and counts are unchanged. It starts at Stage 03 frame 260.

Measured at Stage 03's 960x540 size against Stage 03 itself. Contrast is the relative spread of luminance between 30 px blocks.

| Clip frame | Contrast, Stage 03 | Contrast, refined | Luminance ratio |
|-|-|-|-|
| 0, 20, 40, 60 | pixel-identical | pixel-identical | 1.00 |
| 120 | 0.358 | 0.526 | 0.79 |
| 160 | 0.354 | 0.557 | 1.31 |
| 190 | 0.354 | 0.582 | 1.62 |
| 239 | 0.354 | 0.560 | 1.54 |

Contrast rises by roughly half. The field briefly dims, then peaks 62% brighter before the reveal. Nothing earlier in the voyage changes. An initial version emptied the outer displays; a floor on the distant tier corrected most of it. Around frame 120 the left display is still at 36% of its Stage 03 luminance, recovering by frame 200.

## Results

| Check | A | B | C |
|-|-|-|-|
| Mirrored frame pairs identical | 690/690 | 690/690 | 690/690 |
| Linear luminance, low to high | 0.0047-0.0653 | 0.0047-0.0769 | 0.0047-0.0752 |
| Largest luminance step per frame | 4.2% | 4.1% | 4.4% |
| Largest decoded frame change over local median | 1.67x | 1.40x | 1.33x |
| GPU time per frame, 1280x720, sampled | 0.15-0.25 ms | 0.15-0.26 ms | 0.15-0.30 ms |

- No cut, swap or black frame was found. The CMB is about nine times brighter on average than the field before it; the rise takes over six seconds.
- **Restoration:** eight addresses opened in arbitrary order in a fresh process matched the clips' pixels.
- **Precision:** worst Float32 projection error at finale depth is 0.0015 px.
- **Sky upload:** GPU samples match the baked map within 0.05 uK in eight directions.
- **Panorama:** at four addresses per treatment, three 1280x720 windows matched one 3840x720 render within 1/255, including at the seams. This tests rendering geometry in one context. It does not test three contexts, readiness, the owner's mixed display sizes or native WebView2.
- **Added data:** 3.26 MB sky textures and 2.12 MB density ranks per display context. Sprite attributes total 40.3 MB including the ranks. One RGBA16F target is 7.4 MB at 1280x720. Setup took 0.95 s, of which 0.22 s is the density ranking.
- **Memory (treatment B, ordinary desktop):** fixture process tree 654-690 MiB private commit, 374-404 MiB private working set. Shared working set is listed separately in `verification.json` and double-counts shared pages. System available RAM fell from 44,349 to a sampled low of 43,532 MiB and returned to 44,422. Commit rose from 19.8 to 20.9 of 70.4 GiB. Dedicated GPU memory rose about 100 MiB. No page output was sampled. These are snapshots, not transient peaks, and no matched Stage 03 control was rerun.

Luminance, block contrast and step limits describe continuity. They do not establish that the result looks right.

## Science

**Convention.** Flat Planck-like model: H0 67.4, matter 0.315, radiation 0.000092, z* 1089.92. Integrated independently here: last scattering 13.86 Gpc, particle horizon 14.14 Gpc, present comoving radii. These are teaching values and must not be mixed with the H0=70 navigation distances on one card.

**Observed.** The temperature pattern. Angular structure is preserved from the WMAP nine-year ILC map at its one-degree resolution: correlation with the source 0.9998, and matching autocorrelation from 0.5 to 60 degrees. The known Cold Spot averages -109 uK over a 5 degree radius.

**Processing.** A 2.0 uK monopole and 8.1 uK residual dipole were removed. An 8 degree smoothed copy drives the first part of the reveal. Display contrast compresses beyond roughly 200 uK. Colour is artistic: warm is hotter and cool is colder in B and C, bright is hotter in A. None of it is visible colour.

**Foregrounds.** WMAP's own component weighting is used with no extra mask or inpainting. Residual emission remains near the Galactic plane (rms 82 uK within 5 degrees, 67 uK above 30 degrees). The main view points to l 225, b -74, far from it. C's wide view shows a faint line of residual sources. NASA describes the map as reliable above about 10 degrees, with uncertain bias correction at smaller scales, so fine detail is for presentation and not analysis.

**Illustrative.**

- Galaxies are the existing procedural tiers, not a survey. They have no physical relation to nearby hot or cold spots.
- The inward pulses and light paths are artwork, not a measured or simulated signal.
- B's annulus is widened for visibility. True last scattering is far thinner. The map strip inside it is not a radial measurement. Galaxies are drawn inside 13.8 Gpc because the production tier extends there; few could exist that early in the light they would send us.
- B is a chart of comoving positions with the observer at the centre, not a view from outside. Darkness beyond it means nothing is claimed there.
- The particle horizon is a causal limit for this observer now. Every observer has their own.

**Suggested card lines** (existing fields, not implemented). CMB: "Observed sky, WMAP. Colour shows temperature differences of about one part in 100,000." Horizon: "Model, 46.1 billion light-years today. The farthest reach of any signal so far, not an edge of space."

## Dataset and attribution

| | |
|-|-|
| File | `wmap_ilc_9yr_v5.fits`, 25,174,080 bytes, owner-approved download 17 December 2026 |
| Source | https://lambda.gsfc.nasa.gov/data/map/dr5/dfp/ilc/wmap_ilc_9yr_v5.fits |
| SHA-256 | `4501090f824f9140e916339f9e8e490333f6ffe4257a6ee6a02526c8640099a9` (computed here; NASA lists none) |
| Format | HEALPix Nside 512, nested, Galactic, mK thermodynamic |
| Derived files | Hashes and statistics in [assets/cmb.json](assets/cmb.json) |

**Licensing status: open before any public redistribution.**

- NASA's [SPD-41a](https://science.nasa.gov/spd-41/) says publicly available SMD-funded data shall be reusable and "should be released with a Creative Commons Zero license" where no other restriction applies. It says existing missions "should adopt" the policy as resources allow. That supports reuse but does not place CC0 on this 2012 file.
- The [LAMBDA product page](https://lambda.gsfc.nasa.gov/product/wmap/dr5/ilc_map_info.html) and [LAMBDA contact page](https://lambda.gsfc.nasa.gov/contact) state no licence. **Action:** obtain written confirmation for this product from LAMBDA or the SMD contact, HQ-SMD-SPD41@mail.nasa.gov.
- Until then the source, baked maps, stills and clips stay git-ignored, because an owner push would publish them.

Requested LAMBDA acknowledgement, to ship with any use:

> We acknowledge the use of the Legacy Archive for Microwave Background Data Analysis (LAMBDA), part of the High Energy Astrophysics Science Archive Center (HEASARC). HEASARC/LAMBDA is a service of the Astrophysics Science Division at the NASA Goddard Space Flight Center.

Also cite Bennett et al. 2013 ([arXiv:1212.5225](https://arxiv.org/abs/1212.5225)), state that the map was resampled, smoothed and recoloured, and imply no NASA endorsement.

**Planck was not used.** It is sharper, but ESA's [archive terms](https://cosmos.esa.int/web/esdc/terms-and-conditions) are CC BY-NC 3.0 IGO and require authorisation for commercial use.

## Owner requirement for the next validation stage

Recorded, **not implemented here**. One continuous zoom from Sol through the solar neighbourhood, Milky Way, Local Group, galaxy clusters, cosmic web, deep universe, CMB and particle horizon, followed by the reverse zoom. It is an isolated validation demonstration, not a new itinerary or production feature.

## Outstanding

- Owner and Aster choice of treatment, or direction to combine or revise.
- Licence confirmation above.
- Outer-display dimming near frame 120, and B's black outer displays.
- Three synchronised contexts, mixed display sizes, native WebView2 and full ordinary-workload acceptance are untested.
- Director phase, cards and the pause at Hercules A are not designed here.

## Reproduction

PowerShell, Node 24, Edge, Python with NumPy, Astropy and OpenCV, ffmpeg at the Downloads location or in `FFMPEG`, sibling Universe dependencies, and Stages 02 and 03 present.

~~~powershell
python -I bake.py
foreach ($t in 'A','B','C') { node run.mjs motion $t }
node run.mjs checks
./baseline.ps1 B-before; node run.mjs memory B; ./baseline.ps1 B-after
python verify.py
~~~

## Artifact inventory

**Committed:** `REPORT.md`, `.gitignore`, `bake.py`, `timeline.js`, `finale.js`, `fixture.js`, `run.mjs`, `baseline.ps1`, `verify.py`, `assets/cmb.json`, `evidence/checks.json`, `evidence/verification.json`.

**Kept locally, git-ignored:**

| Path | Size | Why |
|-|-|-|
| `raw/wmap_ilc_9yr_v5.fits` | 25.2 MB | Scientific input |
| `assets/cmb-512.f16`, `assets/cmb-coarse-96.f16` | 3.3 MB | Renderer input, rebuilt by `bake.py` |
| `evidence/treatment-A.mp4` | 38.9 MB | Review clip, SHA-256 `2f8fd1b0beef2f757bf71893dcf25df02fa52d3dd9860188345f85a166a5841a` |
| `evidence/treatment-B.mp4` | 57.0 MB | Review clip, SHA-256 `d126d5d4fbe6de5e79052e311f693382b41552bcb89e3cf708ddfc3b6f2db857` |
| `evidence/treatment-C.mp4` | 51.0 MB | Review clip, SHA-256 `d6da7c449d34ec46c1c3e23daeb30d092645ee75f30993133d97d1c6697988c4` |
| `evidence/comparison.jpg`, `evidence/panorama.jpg` | 3.0 MB | Review stills |
| `evidence/motion-A.json`, `motion-B.json`, `motion-C.json` | 2.9 MB | Per-frame traces read by `verify.py` |
| `evidence/disposed-A.json`, `disposed-B.json`, `disposed-C.json` | under 1 KB | Disposal receipts read by `verify.py` |

**Cleanup candidates after review (nothing deleted):** `private/`, 192 MB. It holds development stills, contact sheets, 48 panorama PNGs, tuning logs, edit scripts and the policy text. Two sets are inputs to `verify.py` and should stay until acceptance: `private/pano-*.png` and `private/B-*.json`. After a choice, the two unselected clips also become candidates. Deletion needs owner authorization and exact paths.
