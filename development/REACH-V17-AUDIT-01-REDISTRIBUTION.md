# Stage 4G ephemeris licensing and redistribution

Scope checked December 9, 2026. Aster accepted local development. The
combined derived coefficient pack remains local-only. The source lock pins
15 inputs by URL, byte length and SHA-256. Scientific fitting error and
permission to redistribute are independent.

| Material | Provenance and terms | Local and redistribution disposition |
| --- | --- | --- |
| Reach TypeScript evaluator, navigation/persistence changes, Python clipping/fitting scripts and build tooling | Original Reach implementation under the Universe repository MIT license. No CSPICE or SPICE Toolkit code is linked into playback. | Code, standalone scripts and source metadata can be shared under the repository notice after owner authorization. |
| NAIF originals | DE440s, MAR099s, JUP365, SAT441, URA111l, NEP097 and PLU060. NAIF allows redistribution of unchanged files it distributes, subject to its rules. Retain embedded producer metadata and cite the specific revisions and solution teams. | Original SPKs are locally fetched inputs for this checkpoint. Distribution of original SPKs would require a separately approved packaging choice. [NAIF rules](https://naif.jpl.nasa.gov/naif/rules.html) |
| Clipped or repackaged coefficients | Binary64 position coefficients selected by body and epoch from SPK types 2/3, with a loss of the parent container and other components. NAIF discusses changed producer attribution, validation, metadata and renaming for modified kernels. It gives explicit redistribution permission for unchanged NAIF files. Application of the modified-kernel provisions to this custom coefficient container remains unresolved. | **Public-release blocker.** Keep the 83,733,696-byte binary, generated index and packaged copies local and untracked. If cleared, identify Reach as modifier and cite original solution teams independently. [NAIF rules](https://naif.jpl.nasa.gov/naif/rules.html) |
| Horizons small-body SPKs and fitted data | Vesta, Ceres, Halley, 67P, Haumea, Makemake, Arrokoth and Eris. SSD describes site data as public domain and asks that modifications be disclosed. Stage 4G fits degree-12 position-only records from type 21 source ephemerides. | A verified standalone SSD-derived publication has a documented data-use path. The combined pack inherits the unresolved NAIF decision. Cite NASA/JPL SSD, retrieval date, target/solution, query, fit transformation and source checksum. [SSD data-use FAQ](https://ssd.jpl.nasa.gov/faq.html) |
| Stage 4F short-track publication | Already checkpointed under the Stage 4F source notice. Geometric Horizons states include natural targets and mission vectors. ISS and Hubble use Horizons products identified as TLE-based, with every spacecraft source named in the trajectory register. | Retain the existing derived SSD data for date-limited playback in the isolated build. Credit SSD and the originator of each available mission or TLE-based solution. Reassess separately sourced raw elements before adding them. [Stage 4F spacecraft register](../artifacts/v17-remediation-stage4f/spacecraft-trajectory-register.csv) |
| Parker Solar Probe reconstruction and nominal SPKs | NASA SPDF archives the dated 0.786 AU card range source, reconstructed SPK `spp_recon_20260703_20260930_v001.bsp`, and nominal v042/v043 trajectories used in cross-checks. SPDF's general policy gives CC0 unless stated otherwise and flags third-party exceptions. Cite PSP and SPDF, the exact SPK tag and range epoch. | File-level ownership and exceptions for redistribution of trajectory bytes need confirmation before adoption of a raw or transformed product. Preserve local comparison evidence. The dated scalar and citation are used for the card. [SPDF policy](https://spdf.gsfc.nasa.gov/data_use_policy.html) / [PSP reconstruction archive](https://spdf.gsfc.nasa.gov/pub/data/psp/ephemeris/spice/reconstructed_ephemeris/) |
| Juno mission validation SPK | Independent October mission planning product. Credit Juno and NAIF/PDS and inspect product label and embedded comments. The archival collection has its own citation. | Keep the validation SPK local. No adoption of mission bytes based on the comparative test. The existing isolated published prediction is Horizons-derived. [Juno SPICE collection](https://doi.org/10.17189/1520117) |
| Source metadata and integrity | URL, retrieval and coverage, source revision, named author/producer, units/frame/centre, fitted or clipped procedure, hash, comparison thresholds and archival citation. Preserve the original attribution for unchanged sources. Preserve the distinction between originating solution and last modifier for derivatives. | Source-lock metadata and measured validation summaries can accompany implementation. Raw responses, kernels, generated data, owner profiles and local diagnostic fixtures stay outside Git. |
| Development-only Python and SPK libraries | Python standard library under PSF terms. NumPy uses BSD 3-Clause with wheel-specific bundled notices. jplephem 2.23 and SpiceyPy 8.0.1 use MIT. SpiceyPy calls CSPICE, which has separate NAIF rules if redistributed or bundled. | Install dependencies locally. Do not distribute these wheels/toolkits as part of Reach. Carry the exact wheel notices if a future tooling bundle needs them. [NumPy license](https://numpy.org/doc/stable/license.html) / [jplephem project](https://pypi.org/project/jplephem/2.23/) / [SpiceyPy project](https://pypi.org/project/spiceypy/8.0.1/) / [Python license](https://docs.python.org/3/license.html) |
| Playback and packaging | Browser Fetch, Web Crypto and JavaScript binary access on the isolated WebView2 origin. Existing Vite/Rolldown build and distribution dependencies stay under their existing notices. | No new runtime package license from the developer-only generator. Standard host/web assembly retains the existing third-party notices. [Build guide](../BUILD_FROM_SOURCE.md) |

## Clean build and supply-chain checks

- Ordinary build with npm lockfile and `REACH_PACKAGE=1` works with no
  ephemeris inputs. The standard bundle retains the V17 journey. The tested
  clean-input package contained no long-pack directory, coefficient binary or
  SPK. The local build reproduced the expected coefficient hash.
- Stage 4G requires explicit pilot and long-ephemeris flags plus an input
  directory. The build rejects the release combination and refuses the
  default `dist` as output for the local pack. It rejects kernel artifacts
  in the Vite public directory. The assembly instructions require a
  release-output inspection and a fresh folder.
- Exact regeneration requires matching archived responses or SPKs from the
  source lock. Fresh queries may resolve newer orbits and are never made by
  playback. The optional helper uses JPL's declared API version and
  required identifying User-Agent, caches responses, makes one request at a
  time and stops on error. [SSD API fair-use policy](https://ssd-api.jpl.nasa.gov/)
- The checkpoint scan computed Git object IDs for the archived raw inputs,
  comparison files, generated coefficient binary and index, then checked both
  indices and reachable histories. The inherited Stage 4F SSD publication
  remains in its existing history and is documented above.

## Viable release paths for review

1. Obtain confirmation for the exact transformed NAIF product and its
   attribution. Reassess the tested output against the permission and offline
   footprint. No source replacement is needed for this route.
2. Prepare a separately reviewed Horizons-only fitted data set using
   the same offline evaluator. It needs high-cadence major-planet centre
   and moon sources, source/version pins, uncertainty coverage checks,
   comparison receipts and a size measurement. The current eight-body
   register alone cannot replace the NAIF segment set.
3. Package unchanged published kernels if approved, retain notices and
   choose an evaluator or design after measuring the storage and runtime
   impact. The checked NAIF input set is about 2.37 GB. Local generation by
   the owner remains available with a predictable ordinary build requiring
   no restricted data.

Keep the accepted development implementation while these options are reviewed.
