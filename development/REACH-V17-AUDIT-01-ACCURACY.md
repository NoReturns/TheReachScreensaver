# Scientific accuracy and uncertainty register

The [frozen route](../artifacts/v17-audit01-consolidation/audit02-frozen-route.json)
holds the adopted record, source revision and coverage for every destination.
Natural-body comparison errors are sampled model differences. They do not
estimate absolute position error or propagate orbit covariance. The
geometric Earth and parent receipts carry each check epoch, target, numerical
residual and Horizons source string.

## Numerical evidence by implementation stage

| Stage | Supported scientific use and result | Uncertainty boundary |
| --- | --- | --- |
| [1](REACH-V17-REMEDIATION-01-STAGE-1.md) | Typed empirical and flat-model cosmological distances. Independent quadrature checked 55 values with maximum 1.11e-15 relative error against a 2e-12 tolerance, and all 49 unit pairs passed. | H0 70 km/s/Mpc and matter density 0.30 are fixed conventions. Redshift, peculiar velocities and model choice dominate. High-z stress cases establish numerical behavior for the selected matter-and-Lambda model. |
| [2](REACH-V17-REMEDIATION-01-STAGE-2.md) | Separate origin/offset and split distance fields. Exact 1 km increment beside 1e23 km, 100,000 synthetic voyages and 24 write/restore/continue cases. | Limits of source precision, 15 Gpc origin, 1 Mpc local envelope and separate camera geometry remain. The low saved part has about 7.6 mm worst-scale spacing in its block. |
| [3 and 3B](REACH-V17-REMEDIATION-01-STAGE-3.md) | Fixed observed five-anchor pilot. Independent affected chords reproduce within 4.94e-12 relative. Forty-eight paired director poses match. Dynamic Cygnus render offsets preserved. | The seed route mixes calibrations. Stage 3B's repeated graphics gap investigation sets a performance boundary, separate from numeric compatibility. |
| [4A](REACH-V17-REMEDIATION-01-STAGE-4A.md) | Six validated lens decisions including the earlier Horseshoe. Independent integrals, transform checks and 113 paired checkpoints. | Adopted foreground depth and source light-travel measure are distinct. Removing other deflectors leaves the selected waypoint. |
| [4B and 4B-R](REACH-V17-REMEDIATION-01-STAGE-4B-R.md) | Ninety-four additions and 716 canonical paired restorations, plus independent transform/chord reconstruction and named component decisions. | Empirical, redshift and host-proxy uncertainties differ. Published redshift and structural extent do not fix component depth. |
| [4C](REACH-V17-REMEDIATION-01-STAGE-4C.md) | Source-specific J2000/ICRS stellar, binary and compact-object directions with comparison distances, retained 118 prior records, and paired camera/checkpoint tests. | Parallax, indirect distances, proper motion and catalogue epoch are metadata for fixed observed anchors. Adopted methods and alternate intervals are documented. |
| [4D](REACH-V17-REMEDIATION-01-STAGE-4D.md) | Galaxy-member anchors use independent sky direction and a separately named depth. Numerical reconstruction and artist-orientation invariance passed. | A host distance estimates member depth. It supplies no observed radial displacement within the galaxy. |
| [4E](REACH-V17-REMEDIATION-01-STAGE-4E.md) | Twenty-three representative waypoints, 173 earlier anchors preserved. Independent numerical shadow run and exact shared Crab chords. | Distinguish sightline, projected footprint, associated depth and nearest boundary. An unconstrained centre stays provisional or compatible. |
| [4F](REACH-V17-REMEDIATION-01-STAGE-4F.md) | Forty-eight checked short providers from geometrical Horizons publication version 1 in the v8 route, with 111 paired restores. Catalogue anchors remain fixed. Hermite interpolation has per-target sampled position/range/direction budgets. | Natural windows were generally December 2026. Fast and maneuvered bodies have tighter periods of support and predictions can diverge inside them. Published/interpolation residuals do not bound mission navigation. [Per-target residuals](../artifacts/v17-remediation-stage4f/fixtures/numerical-residuals.json) |
| [4G](REACH-V17-REMEDIATION-01-STAGE-4G.md) | Thirty-nine natural targets across 2020-01-01 to 2050-01-01 TDB inclusive. Fresh checks reproduced all 380 Earth and 210 parent comparisons, 498 frozen chords and the clock/restoration suite. | No natural extrapolation. Separate finite spacecraft coverage, clock conversion horizon and compatibility behavior below. |

## Natural providers and longer-term coverage

The reference model is geometric ICRF/J2000 with KM-S/TDB and explicit
centre chains. The runtime rotates to Reach's Y-up ecliptic axes. The full
interval is inclusive for each natural target. Sampled independent reference
identities are recorded per target. The rows below give maxima rounded for
readability. Exact numbers and per-target source revisions remain in the
[Earth receipt](../artifacts/v17-audit01-consolidation/numerical/numerical-accuracy.json),
[parent receipt](../artifacts/v17-audit01-consolidation/numerical/parent-relative-accuracy.json)
and [input lock](../artifacts/v17-remediation-stage4g/source-lock.json).

| Selected input | Scientific targets and reference | Sampled Earth vector / scalar range | Sampled parent vector / range |
| --- | --- | --- | --- |
| DE440s | Sun, Mercury, Venus, Earth, Moon and planetary system barycentres. Horizons DE441 where sampled. Earth is its own origin for geocentric range and excluded from the error sample. | About 4.4 m / under 1 m | Under 10 m / under 10 m |
| MAR099s | Physical Mars, Phobos and Deimos. Horizons Mars-system solution in receipt. | Under 10 m / under 10 m | Under 10 m / under 10 m |
| JUP365 | Physical Jupiter and four Galilean moons. Horizons Jupiter solution in receipt. | Under 10 m / under 10 m | Under 10 m / under 10 m |
| SAT441 | Physical Saturn, Mimas, Enceladus, Tethys, Dione, Rhea, Titan, Iapetus. Horizons Saturn solution in receipt. | Under 10 m / under 10 m | Under 10 m / under 10 m |
| URA111l | Centre and five major Uranian moons against Horizons `ura184_merged`. | 4,139 km / 1,413 km | 677 km / 46.3 km |
| NEP097 | Centre and Triton against Horizons `nep098_merged`. | 1,071 km / 720 km | 328 km / 46.9 km |
| PLU060 | Physical Pluto and Charon. Horizons Pluto solution in receipt. | Under 10 m / under 10 m | Under 10 m / under 10 m |
| Eight Horizons type 21 products | Vesta, Ceres, Halley, 67P, Haumea, Makemake, Arrokoth and Eris, individually pinned. | Less than 0.1 km / 0.1 km in the sampled comparison. Worst separate fit holdout 0.034 m (Arrokoth). | Position fit is heliocentric. The holdout measures reproduction of the selected integration. |

For the clipped NAIF rows the selection preserves binary64 position
coefficients. Direct parent comparisons help isolate system-barycentre
differences from local orbit differences. For Uranus, the sampled vector
maxima include a 4,139 km Uranus-centre shift and a 677 km Titania
parent-relative shift. For Neptune, the 1,071 km Earth vector and 328 km
parent-relative maxima are both Triton differences. The position errors in
the Uranian and Neptunian comparisons are treated as source-version
differences, with base-planetary ephemeris and centre-chain contributions.
The present tests do not apportion each contribution. The Stage 4G harness
permits 5,000 km and 1,500 km Earth vector differences for these two groups,
1 km elsewhere, and up to 1 percent of the local vector for parent checks.
Those thresholds are implementation regression guards.

### Newer Uranus and Neptune solutions

The Horizons merged Uranus label refers to a composite. JPL lists URA182
for Ariel, Umbriel, Titania, Oberon and Miranda, and URA184 for the inner
rocks. The NAIF split URA184 comments show the major moons and physical
799 inherited through URA183 from URA182, and DE442 entries for the
external barycentre chain. The top-level URA184 part-1 and part-2
selection covers the inner groups and Uranus 799. Their merge logs do not
select those five major moons. Evaluate URA182 or the full SSD-described
solution with a documented publisher-supplied file and matching ID set.
URA116xl serves another satellite selection and does not establish a
replacement for the five major moons. [JPL satellite solutions](https://ssd.jpl.nasa.gov/sats/ephem/)
/ [File coverage](https://ssd.jpl.nasa.gov/sats/ephem/files.html)
/ [NAIF URA184 merge comments](https://naif.jpl.nasa.gov/pub/naif/generic_kernels/spk/satellites/ura184_part-2.cmt)

NAIF's published NEP098 part 1 selects both Triton 801 and Neptune 899
and contains DE442 chain entries. Its published merge coverage spans the
entire 2020-2050 design interval. NEP105 updates a separate irregular moon
solution, including Nereid. It is unsuitable as a substitute for Triton.
[NAIF NEP098 comments](https://naif.jpl.nasa.gov/pub/naif/generic_kernels/spk/satellites/nep098_part-1.cmt)
/ [JPL satellite solutions](https://ssd.jpl.nasa.gov/sats/ephem/)

Bounded HTTP range reads verified the complete DAF summary chains of the
full SSD URA182 and URA184 files and NAIF NEP098 part 1. Each required
target has one covering J2000 type 2 segment for 2020-2050. Uranian targets
use centre 7 and Neptunian targets use centre 8, already supported by the
current evaluator. These files are available and structurally compatible
with the existing selection logic. Before adoption, pin the full source
hashes, validate continuity and compare with a matched DE442 centre chain.
Repeat the independent Earth and parent checks and measure the resulting
build. This check read only header and summary records.
[DAF summary receipt](../artifacts/v17-audit01-consolidation/newer-kernel-summary.json) /
[NAIF SPK formats](https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/req/spk.html)

## Dated and fixed providers

| Provider | Coverage and revision | Accuracy and classification | Publication and expiration |
| --- | --- | --- | --- |
| ISS and Hubble | Stage 4F Horizons TLE-derived publication v1. Dec 1-11, 2026 inclusive TDB. | Stage 4F sampled interpolation about 0.234/0.224 km. Phase, drag, TLE age and reboost dominate. Provisional. | Use dated estimate, normally two significant digits or fewer, and change to unavailable plus dated archive value when supported. |
| JWST | Horizons `JWST_merged`, Dec 1, 2026 to Jan 1, 2027 TDB inclusive. | Reconstruction followed by no-burn prediction. Holdout about 0.34 m. Stationkeeping uncertainty is distinct. Provisional. | Date and identify stationkeeping prediction. Archive on expiration. |
| Juno | `Juno_merged`, same Dec 1-Jan 1 window. Independent October mission SPK used for comparison. | Holdout about 5.47 km. Direct Earth vs Jupiter composition differs 13.568-13.795 km at four tested epochs. Mission SPK vs Horizons differs by up to 22.625 km. Maneuvers and periapsis uncertainty need mission evidence. Provisional. | Date the range, two significant digits at large scale, archive on expiration. |
| New Horizons, Voyagers 1/2 | `NH_merged`, `Voyager_1_ST+refit2022_m`, `Voyager_2_ST+refit2022_m`, same Dec 1-Jan 1 window. | Stage 4F sampled interpolation for these slow trajectories is below 0.01 m. Forecast differences and incomplete tracking are larger and path-dependent. Provisional. | Identify reconstruction/forecast, show a dated estimate or archive. |
| Pioneer 10/11 | `pioneer_10_merged` and `pioneer_11_merged`, same Dec 1-Jan 1 provider window. | Nominal trajectories derived from historical tracking, with interpolation below 0.1 m in the sample. Current absolute uncertainty remains unquantified. Provisional. | Use historical wording and dates. Expired predictions can only appear as dated archives. |
| Parker Solar Probe | No approved current range. NASA SPDF reconstruction supplies the 2026-09-24 18:00 TDB range. | Four December Horizons samples coincide with the Sun and were rejected. Reconstruction differs by 40-64 km from overlap queries. Nominal revisions differ by about 17,000-173,000 km. Compatibility waypoint. | Keep the dated 0.786 AU reconstruction and unavailable present-day range. |
| Fixed extra-Solar | Stages 3-4G typed catalogue citing literature, component identity and epoch. Fixed observational reconstruction. | Accepted measured anchors are calibrated. Named host/extent proxies and method-dependent scales are provisional. LL Pegasi is the AFGL 3068 host proxy at 1.22 kpc (+0.07/-0.06), with unknown individual spiral depth. | Round to the stated interval or use a range. Scientific data are revised in a reviewed publication. Clock advancement does not move or expire these anchors. |
| Remaining compatibility anchors | Epsilon Aurigae, Boomerang Nebula, CK Vulpeculae and Fermi Bubbles retain the Stage 4E choices. | Competing distance models, unresolved component depth or ill-defined representative centres. No scientific uncertainty can be assigned to the retained model chord. | Label basis as compatibility. Do not show a model length as a measured distance. |

[Spacecraft source and interpolation register](../artifacts/v17-remediation-stage4f/spacecraft-trajectory-register.csv)
/ [Stage 4G mission comparisons](../artifacts/v17-remediation-stage4g/mission-cross-check.json)
/ [Compatibility endpoint decisions](../artifacts/v17-remediation-stage4g/endpoint-review.md)

## Science requirements by use

- **Scientific navigation.** Use typed representative anchors and one
  sample epoch for both endpoints. Preserve local offsets, labels and
  exact completed-mileage behavior. The measured outer-planet
  discrepancies are small for the large-scale navigation use and remain
  unresolved for precise local geometry. At expiry, the current card
  value is unavailable. A new chord evaluates both endpoints at the
  common Stage 4F reference using the short publication and explicit
  compatibility geometry where needed. It carries compatibility basis.
- **Earth-relative range.** Use geometric Earth-centre distance at the
  named date. Direct range comparisons and reported source uncertainty
  control display significance. Stage 4G uses at most three significant
  digits for evaluated Solar values and two for provisional values.
  Adjust per target during card review when the range estimate supports
  fewer digits. Date historical passages separately.
- **Parent-relative geometry.** Use the directly evaluated centre chain.
  Acceptable tolerance depends on the local scene and target extent.
  Hundreds of kilometres of source spread for Titania or Triton can
  matter for a local approach even though the Earth range is stable to
  the chosen AU display scale.
- **Future physical encounters.** Require an explicit error budget against
  body extent, smallest camera standoff, phase and event timing, plus
  full position/velocity, manoeuvre and uncertainty checks where relevant.
  This consolidation certifies no such change. Preserve authored
  encounter assets, clock and placement for the accepted use case.

The clock converts host UTC via TT to approximate TDB, uses the last
confirmed leap offset after the IERS horizon and marks the result estimated.
The bundled leap-second file expires June 28, 2027. Maintain the table at
a reviewed update. Expiration changes future sample selection. Saved active
legs restore from their captured endpoints and completed mileage persists.
A kernel-only refresh leaves the short reference publication in place.
Replacing the short publication itself requires a version increment and
review of the fallback reference and archive values.
[Clock and mileage](../artifacts/v17-remediation-stage4g/clock-and-mileage.md)
