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
