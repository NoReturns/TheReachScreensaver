# Package attribution

Open `CREDITS.txt` for the consolidated project, catalogue, imagery, and
software credits. It is also available through Settings > Open Credits.
Keep the host `LICENSE` and `PRIVACY.md` with `licenses/Universe-LICENSE.txt`, `licenses/Universe-NOTICE.md`,
`licenses/Three-LICENSE.txt`, `licenses/OpenTK-LICENSE.txt`,
`licenses/WebView2-LICENSE.txt`, `licenses/WebView2-NOTICE.txt`, and
`licenses/DotNet-ThirdPartyNotices.txt` with the package.

The bundled Reach map records and source links are in
`dist/textures/reach-assets.manifest.json`. Optional enhanced images are not
part of the base package. Their records are maintained in the host source
repository at `VisualAssets/reach-assets.manifest.json` and
`VisualAssets/REACH_IMAGERY_V1.md`. Do not describe optional images with
unresolved redistribution terms as cleared for public redistribution. The
public loader excludes both Ceres and both Mercury records from its download offer.

Packages must retain the full NGC 346 and NGC 604 credits, CC BY 4.0
links and modification notices in CREDITS.txt and licenses/Universe-NOTICE.md.
The NGC 604 local photograph was matched to ESA/Hubble opo9627c; use Hui Yang
(University of Illinois) and NASA/ESA, not the conflicting Commons NGC 3132
credit. See development/REACH-V9-LIVE-INTEGRATION-RESULTS.md for verification.

Every other photograph in `dist/nebulae/` is credited one by one in CREDITS.txt.
Most are CC BY 4.0 from ESO or ESA/Hubble, so those lines must stay complete,
with their links and the note about cropping and resizing.

The bundled Mercury map (PIA15063) may be used for non-commercial educational
and public information purposes, with credit and without implied endorsement
([MESSENGER usage statement](https://messenger.jhuapl.edu/Explore/Usage-Statement.html)).
A paid or commercial edition needs another map or written permission.

Bootes Void and Coma Cluster galaxy positions come from the Dark Energy
Spectroscopic Instrument (DESI) Data Release 1,
[CC BY 4.0](https://data.desi.lbl.gov/doc/acknowledgments/). Keep the two
manifests in `dist/reach-survey/`. Didymos and Dimorphos are fitted to the DART
shape models of the NASA Planetary Data System.

Check a staged package with `DeveloperTools/release/audit-package-rights.py`.

The production package includes NGC 1850, M64, the Cartwheel Galaxy, Stephan's Quintet
and the Cosmic Horseshoe. Keep their full credits, CC BY 4.0 links and derivative
notes in licenses/Universe-NOTICE.md and retain the image records in
dist/reach-encounters/provenance.json.

The sixteen V11 spatial encounter treatments use original deterministic
geometry. Their observational references are listed in the V11 review reports.

The twenty V13 encounters and the SMC X-1 surface use original procedural
geometry. Observational material informs the authored treatments. Research
references are documented in the V13 stage results.

- Stage 1 includes the [NGC 247 underdensity study](https://doi.org/10.1093/mnras/stu1327),
  [E0102 expansion data](https://arxiv.org/abs/2101.05288), the
  [SNR 0540 multiwavelength study](https://doi.org/10.1088/0004-637x/780/1/50),
  and Hubble observations of [NGC 185](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-caldwell-catalog/caldwell-18/)
  and [Fornax 5](https://esahubble.org/images/heic1425f/).
- Stage 2 includes the [HH 1177 disc observations](https://www.eso.org/public/archives/releases/sciencepapers/eso2318a.pdf),
  [SN 1885A absorption study](https://arxiv.org/abs/1412.3815),
  [SMC X-1 warped-disc analysis](https://academic.oup.com/mnras/article/546/4/stag168/8439543),
  [SN 1993J radio epochs](https://arxiv.org/abs/1007.2552), and
  [Mrk 71 gas observations](https://arxiv.org/abs/1902.03952).
- Stage 3 includes the [S26 discovery](https://www.nature.com/articles/nature09168),
  [NGC 300 ULX-1 pulsation measurements](https://authors.library.caltech.edu/records/m4d41-pfx84),
  [NGC 4631 halo maps](https://arxiv.org/abs/1910.07590),
  [M49 shell photometry](https://arxiv.org/abs/1004.1473), and
  [NGC 4522 Hubble observations](https://esahubble.org/news/heic0911/).
- Stage 4 includes the [FRB 20200120E localization](https://www.nature.com/articles/s41586-021-04354-w),
  [Circinus maser maps](https://arxiv.org/abs/astro-ph/0302533),
  [Boomerang ALMA observations](https://arxiv.org/abs/1703.06929),
  [Fermi Bubbles discovery](https://arxiv.org/abs/1005.5480), and
  [NGC 4550 spectroscopy](https://ntrs.nasa.gov/citations/19930032141).

The offline Basis Universal and Draco decoders bundled by three.js retain
Apache-2.0. Include licenses/Basis-LICENSE.txt and licenses/Draco-LICENSE.txt
from the packaging sources as well as the notices listed above.

## V14 Stage 1 review encounters

The four new scenes use original code and artwork. The review bundle uses no
new astronomy imagery or survey member tables.

- Bullet Cluster formation and projection use the [Chandra observing record](https://www.chandra.harvard.edu/photo/2006/1e0657/index.html), [Clowe et al. lensing analysis](https://arxiv.org/abs/astro-ph/0608407) and [NASA, ESA, CSA and STScI Webb observing record](https://science.nasa.gov/missions/webb/nasa-webb-pierces-bullet-cluster-refines-its-mass/).
- Quipu uses the chain and branch topology reported by Boehringer and collaborators in the [CLASSIX analysis](https://arxiv.org/html/2501.19236v1). The local tracer field is an original schematic.
- Hanny's Voorwerp uses the [NASA, ESA, W. Keel and Galaxy Zoo Hubble observing record](https://esahubble.org/images/heic1102a/) and the [ionization study](https://doi.org/10.1088/0004-6256/144/2/66).
- VFTS 352 uses surface and orbital parameters from [Almeida et al. and the VLT/FLAMES Tarantula Survey](https://arxiv.org/html/1509.08940v1).

## V14 Stage 2 review encounters

- Supernova Refsdal uses the Hubble observations and the published image positions, photometry and delay measurements from Kelly and collaborators. The pulse shape and host artwork are original. [Hubble field](https://science.nasa.gov/asset/hubble/supernova-refsdal-and-galaxy-cluster-macs-j114952223/) / [Measurement tables](https://arxiv.org/html/2305.06377)
- Einstein Cross uses CASTLES astrometry reproduced by Evans and Witt and the NASA/ESA Faint Object Camera observation. [Astrometry](https://adsabs.harvard.edu/pdf/2003MNRAS.345.1351E) / [ESA/Hubble release](https://esahubble.org/images/opo9020a/)
- Sunburst Arc follows the observed image grouping and repeated source clump described by Rivera-Thorsen, Sharon and collaborators. The individual ribbons, knots and cluster field are original. [Hubble field and credit](https://esahubble.org/images/heic1920a/) / [Lens analysis](https://arxiv.org/abs/2209.03417)
- Abell 3376 uses the MeerKAT relic extent and structure reported by Chibueze and collaborators. [MeerKAT analysis](https://doi.org/10.1093/pasj/psac009)
- The Abell 1367 orphan cloud uses the relative H-alpha and X-ray extents reported by Ge and collaborators, referencing the XMM-Newton, Subaru and MUSE observations. [Study](https://arxiv.org/abs/2104.03993) / [ESA reference](https://www.esa.int/ESA_Multimedia/Images/2021/06/Orphan_cloud_discovered_in_galaxy_cluster)

## V14 Stage 3 review encounters

- Bootes Void uses the approximate survey center and contrast from Kirshner and collaborators. The galaxy tracer population is an original schematic. [Redshift survey](https://articles.adsabs.harvard.edu/pdf/1987ApJ...314..493K)
- Sloan Great Wall uses the scale and finite equatorial survey slice described by Gott, Juric and collaborators. Credit the Sloan Digital Sky Survey and paper team. The procedural galaxy field contains illustrative tracers. [Published map and survey](https://www.astro.princeton.edu/universe/)
- Hercules A uses the lobe and ring morphology observed by Hubble and the VLA. Credit the NASA, ESA, STScI and NRAO observing teams identified in the source record. [Multiwavelength field](https://science.nasa.gov/asset/hubble/a-multi-wavelength-view-of-radio-galaxy-hercules-a/)
- 3C 273 uses the Hubble/STIS host recovery and the published optical jet structure. Credit NASA, ESA, STScI and the STIS and jet observing teams. [Coronagraph study](https://arxiv.org/abs/2402.09505) / [Resolved optical jet](https://www.nature.com/articles/365133a0)
- J0313-1806 uses the position and redshift measured by Wang and collaborators and the H-beta shell reported by Wolf and the JWST/NIRSpec observing team. [Discovery](https://arxiv.org/abs/2101.03179) / [Shell study](https://arxiv.org/abs/2512.15881)
- NGC 1275 uses the optical filament extent and structure reported by Fabian and collaborators. Credit the NASA/ESA Hubble observing teams. [Filament study](https://www.nature.com/articles/nature07169) / [Hubble field](https://esahubble.org/images/heic0817a/)

## V14 Stage 4 review encounters

Each encounter uses original procedural geometry and display colors. References and credits are in this document.

- NGC 6240 uses the Chandra hard X-ray identification and approximate spacing of the active nuclei, with the NASA/CXC and Komossa teams and the JWST/NIRSpec follow-up team credited. Dust columns, shocked-gas shapes and false colors are illustrative. [Chandra discovery](https://chandra.harvard.edu/press/02_releases/press_111902.html) / [JWST/NIRSpec study](https://doi.org/10.1051/0004-6361/202452207)
- AT2022tsd uses three representative timings and relative intensities from Ho and collaborators, including ZTF, Magellan/IMACS and NTT/ULTRACAM observations. Different bandpasses and limited sampling inform a schematic optical playback. [Observation table](https://arxiv.org/html/2311.10195) / [Transient Name Server](https://www.wis-tns.org/astronotes/astronote/2022-199)
- AT2017gfo uses the time evolution measured by the optical and infrared observing teams assembled by Villar and collaborators, and the NASA/ESA Hubble observations of NGC 4993. Credit LIGO and Virgo for the GW170817 association. [Photometry compilation](https://arxiv.org/abs/1710.11576) / [Hubble observing record](https://esahubble.org/news/heic1717/)
- UGC 3697 uses Matthews and Uson's optical and neutral-hydrogen observations. Credit NRAO/AUI/NSF and the observers. The reference composite carries J. M. Uson's copyright. [Optical and H I study](https://arxiv.org/abs/astro-ph/0412391) / [Radio observing reference](https://www.astropix.org/image/nrao/NRAO_Gallery020)
- NGC 5291 uses the ESO VLT/FORS and MUSE observations and the study of young clusters in its tidal dwarf galaxies. The debris and star-forming condensations use illustrative geometry. [ESO field](https://www.eso.org/public/news/eso1547/) / [Cluster study](https://doi.org/10.1051/0004-6361/201834403)
- NGC 1052-DF2 uses the Hubble ACS morphology and distance measurement. Credit NASA, ESA, STScI, Zili Shen, Pieter van Dokkum, Shany Danieli and Alyssa Pagan. The rendered globular placements and depth are illustrative. [Hubble field and credits](https://science.nasa.gov/asset/hubble/ngc1052-df2/)

## V15 production encounters

V15 uses original deterministic procedural artwork. The encounter cards retain
the accepted wavelength, false-colour, and schematic descriptions. The
following observational references informed the authored presentations.

- ORC-1 uses the [MeerKAT follow-up](https://arxiv.org/abs/2203.10669) and [ASKAP discovery paper](https://doi.org/10.1017/pasa.2020.52).
- NGC 3314. [ESA/Hubble image and coordinates](https://esahubble.org/images/heic1208a/), [NASA distances](https://apod.nasa.gov/apod/ap110715.html).
- Cloud-9. [Anand et al.](https://arxiv.org/abs/2508.20157), [NASA Hubble summary](https://science.nasa.gov/missions/hubble/nasas-hubble-examines-cloud-9-first-of-new-type-of-object/).
- Umbrella Galaxy. [Foster et al.](https://arxiv.org/abs/1406.5511), [Subaru observing summary](https://subarutelescope.org/en/results/2014/07/01/2384.html).
- NGC 55. [ESO VLT observations](https://www.eso.org/sci/publications/messenger/archive/no.114-dec03/messenger-no114-39-42.pdf), [Araucaria Cepheid distance](https://araucaria.camk.edu.pl/index.php/distances-target/).
- AM 0644-741. [MUSE double-ring study](https://academic.oup.com/mnras/article/529/4/4369/7612979), [Chandra coordinates](https://www.chandra.harvard.edu/photo/2018/ring/index.html).
- Arp 194. [Zasov et al. tidal bridge study](https://arxiv.org/abs/1607.08761), [NASA Hubble multi-band view](https://science.nasa.gov/asset/hubble/interacting-galaxies-group-arp-194/).
- JO206. [GASP H I and H-alpha study](https://arxiv.org/abs/1906.03686), [ESA Hubble view](https://esahubble.org/images/potw2323a/).
- IC 3418. [Kenney et al. fireball study](https://arxiv.org/abs/1311.5501), [VIVA atlas](https://www.astro.yale.edu/viva/papers/viva_atlas.pdf).
- NGC 4485 / 4490. [ESA/Webb bridge observations](https://esawebb.org/images/potm2511a/).
- Mice Galaxies. [NASA Hubble view](https://science.nasa.gov/asset/hubble/the-mice-ngc-4676-colliding-galaxies-with-tails-of-stars-and-gas/), [Barnes interaction models](https://home.ifa.hawaii.edu/users/barnes/research/interaction_models/mice/).
- AT2022cmc. [Andreoni et al. discovery and astrometry](https://www.nature.com/articles/s41586-022-05465-8).
- NGC 3079. [Chandra superbubbles](https://chandra.cfa.harvard.edu/photo/2019/ngc3079/index.html).
- Pictor A. [Chandra jet and hotspot](https://www.chandra.si.edu/photo/2000/pictor/), [Hardcastle et al. Chandra study](https://doi.org/10.1093/mnras/stv2553).
- Holmberg II X-1. [Cseh et al. resolved radio components](https://academic.oup.com/mnrasl/article/439/1/L1/1028330).
- AT2018cow. [Perley et al. optical campaign](https://doi.org/10.1093/mnras/sty3420), [late-time observations and host distance](https://academic.oup.com/mnrasl/article/512/1/L66/6544700).
- Infinity Galaxy (Cosmic Owl). [van Dokkum et al.](https://doi.org/10.3847/2041-8213/addcfe), [Li et al.](https://arxiv.org/abs/2506.10058).
- LEDA 074886. [Graham et al.](https://doi.org/10.1088/0004-637X/750/2/121), [Subaru observation](https://www.nao.ac.jp/en/results/2012/03/19/2314.html).
- RBH-1. [JWST kinematics](https://arxiv.org/abs/2512.04166), [competing interpretation](https://arxiv.org/abs/2602.10682), [JWST pointing](https://www.stsci.edu/jwst-program-info/download/jwst/pdf/3149/).
- N6946-BH1. [Optical disappearance](https://academic.oup.com/mnras/article/468/4/4968/3098190), [JWST infrared counterpart](https://www.ipac.caltech.edu/publication/2024ApJ...964..171B), [follow-up pointing](https://www.stsci.edu/jwst-program-info/download/jwst/pdf/12571/).
- NGC 4214. [MacKenty et al.](https://arxiv.org/abs/astro-ph/0007150), [H-alpha kinematics](https://academic.oup.com/mnras/article/524/4/4907/7221352).
- NGC 1569. [Hubble observations](https://science.nasa.gov/asset/hubble/starburst-galaxy-ngc-1569/), [Aloisi et al.](https://assets.science.nasa.gov/content/dam/science/missions/hubble/releases/2008/11/STScI-01EVSRMEPCKD4605ZRKC8TCRBK.pdf).

## V16 production encounters

V16 uses original procedural light, structure, continuum textures and camera
paths. The [V16 destination audit](../development/REACH-V16-DESTINATION-AUDIT.md)
records the observational references, source measurements and distance
conventions for the added encounters. The exterior Milky Way uses the
[maser spiral-arm map](https://doi.org/10.3847/1538-4357/ab4a11) and
[Gaia dust constraints](https://doi.org/10.1051/0004-6361/202142846). Its Earth
locator marks the approximate Solar System position.

The original Sombrero continuum uses
[Hubble optical morphology](https://science.nasa.gov/asset/hubble/the-majestic-sombrero-galaxy-m104/)
as its reference. The Einstein Zigzag foreground and AT 2019qiz host are
original projected continuum reconstructions informed by
[lens spectroscopy](https://doi.org/10.1051/0004-6361/202452970) and
[transient photometry](https://doi.org/10.1093/mnras/staa2824), respectively.

## V17 production encounters

V17 adds 20 encounters built from original procedural geometry, shaders, light
and camera paths. No published image, texture, shape model or code is bundled.
Published figures were used for measurement only. The Arrokoth and Comet 67P
meshes are original fits to published sizes and pole tables. The Radcliffe Wave
places its clouds at the published CC0 positions. The
[V17 destination audit](../development/REACH-V17-DESTINATION-AUDIT.md) records
the evidence and distance conventions.

- Barnard 68. [arXiv:1208.4512](https://arxiv.org/abs/1208.4512), [arXiv:0809.1457](https://arxiv.org/abs/0809.1457).
- LL Pegasi. [arXiv:1704.00449](https://arxiv.org/abs/1704.00449).
- WR 140. [arXiv:2210.06452](https://arxiv.org/abs/2210.06452), [arXiv:2101.10563](https://arxiv.org/abs/2101.10563).
- Pa 30. [arXiv:2410.10940](https://arxiv.org/abs/2410.10940), [arXiv:2301.04809](https://arxiv.org/abs/2301.04809).
- Radio Arc. [arXiv:1909.08268](https://arxiv.org/abs/1909.08268), [arXiv:2201.10552](https://arxiv.org/abs/2201.10552).
- Luhman 16. [arXiv:1401.8145](https://arxiv.org/abs/1401.8145), [arXiv:2408.09606](https://arxiv.org/abs/2408.09606).
- HR 8799. [arXiv:2009.07006](https://arxiv.org/abs/2009.07006), [arXiv:2104.02088](https://arxiv.org/abs/2104.02088).
- WASP-121 b. [arXiv:2510.09809](https://arxiv.org/abs/2510.09809).
- PDS 70. [arXiv:2108.07123](https://arxiv.org/abs/2108.07123), [arXiv:1902.07639](https://arxiv.org/abs/1902.07639).
- GW Orionis. [arXiv:2004.01204](https://arxiv.org/abs/2004.01204), [arXiv:2004.03135](https://arxiv.org/abs/2004.03135).
- Arrokoth. [Porter et al. 2026](https://arxiv.org/abs/2605.30069), [Spencer et al. 2020](https://arxiv.org/abs/2004.00727).
- Comet 67P. [arXiv:1505.07021](https://arxiv.org/abs/1505.07021), [arXiv:1609.09774](https://arxiv.org/abs/1609.09774).
- HH 211. [arXiv:0708.1365](https://arxiv.org/abs/0708.1365), [arXiv:1511.07973](https://arxiv.org/abs/1511.07973).
- Epsilon Aurigae. [Kloppenborg et al. 2015](https://arxiv.org/abs/1508.01909).
- Radcliffe Wave. [arXiv:2001.08748](https://arxiv.org/abs/2001.08748), [arXiv:2402.12596](https://arxiv.org/abs/2402.12596); CC0 cloud positions [doi:10.7910/DVN/07L7YZ](https://doi.org/10.7910/DVN/07L7YZ), [doi:10.7910/DVN/K16GQX](https://doi.org/10.7910/DVN/K16GQX).
- 3C 75. [astro-ph/0603272](https://arxiv.org/abs/astro-ph/0603272), [arXiv:1612.02341](https://arxiv.org/abs/1612.02341).
- SDSS J1531+3414. [arXiv:1407.2251](https://arxiv.org/abs/1407.2251), [arXiv:2312.06762](https://arxiv.org/abs/2312.06762).
- Africa Nebula and Circinus X-1. [arXiv:2507.22998](https://arxiv.org/abs/2507.22998), [arXiv:2509.08951](https://arxiv.org/abs/2509.08951).
- Slug Nebula. [arXiv:1401.4469](https://arxiv.org/abs/1401.4469), [arXiv:1811.11783](https://arxiv.org/abs/1811.11783).
- Orbits of Arrokoth and 67P. JPL Horizons osculating elements, epoch 2026-12-04.

## Solar System positions

`dist/reach-kernel/` is produced by The Reach from NASA/JPL data: position coefficients
clipped from DE440s, MAR099s, JUP365, SAT441, URA111L, NEP097 and PLU060 (NAIF), and small bodies
refitted from JPL Horizons. Keep `PROVENANCE.txt` with the pack. It names the producer, the changes and
the source hashes, as the [NAIF rules](https://naif.jpl.nasa.gov/naif/rules.html) ask of a modified kernel.

## Cosmic microwave background — WMAP-derived texture

Packages that include the cosmic-scale finale sky texture `cmb-512.f16` must retain the
following acknowledgement in `CREDITS.txt` and any consolidated third-party notice file
shipped with the host. Licensing determination: classification **A**, obligation
**LIC-WMAP** closed 18 December 2026; record
[`development/v18-licensing/REACH-LICENSING-WMAP-03-CLOSEOUT.md`](../development/v18-licensing/REACH-LICENSING-WMAP-03-CLOSEOUT.md).

**Cosmic microwave background sky texture (derived)**

Source map: WMAP nine-year Internal Linear Combination (ILC) temperature map,
`wmap_ilc_9yr_v5.fits`, WMAP Data Release 5, from the Legacy Archive for Microwave
Background Data Analysis (LAMBDA), NASA Goddard Space Flight Center / High Energy
Astrophysics Science Archive Research Center (HEASARC).

Retrieved from
https://lambda.gsfc.nasa.gov/data/map/dr5/dfp/ilc/wmap_ilc_9yr_v5.fits

We acknowledge the use of LAMBDA, part of HEASARC, Astrophysics Science Division,
NASA Goddard Space Flight Center.

Map science: Bennett, C. L., et al., “Nine-Year Wilkinson Microwave Anisotropy Probe
(WMAP) Observations: Final Maps and Results,” *ApJS* 208, 20 (2013);
https://arxiv.org/abs/1212.5225

The Reach independently processed the original temperature measurements: thermodynamic
values converted from the FITS file, fitted monopole and residual dipole removed in the
Galactic frame, HEALPix nested sky resampled to a six-face cube map at 512×512 texels per
face with 4×4 averaging, stored as half-precision floats scaled at 100 microkelvin per
unit. Illustrative colours and timing are applied in software at runtime.

Data usage terms (authoritative): https://registry.opendata.aws/nasa-lambda/

**NASA and the WMAP Science Team do not endorse The Reach.** This is an independent
project; no NASA sponsorship or endorsement is implied.
