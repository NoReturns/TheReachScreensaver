# Reach V16 Stage 4 development and validation

**ASTER-REACH-V16-STAGE-04 | December 3, 2026 | Owner and Aster review**

Stage 4 adds six destinations to the corrected isolated V16 candidate. The launcher accepts `Zigzag`, `AT2019qiz`, `3C279`, `Virgo-Bridge`, `CK-Vul` and `Double-Pulsar`. Each uses an Earth / target / Moon round trip, an isolated WebView2 profile and a dedicated mutex. Press Escape to exit. [Stage 4 review launcher](../artifacts/v16-stage4/Jump-V16Stage4.ps1)

## Scientific comparison and visual integrity

### A09 Einstein Zigzag

J1721+8842 is a two-plane strong lens. A foreground galaxy at redshift 0.184 and a second deflector at 1.885 produce six images of one quasar at 2.382. The camera magnifies the observed sightline and preserves equatorial north. Lens, arcs and point-spread profiles share one sky plane, so the six images cannot acquire relative depth or parallax. The image centroids use the mean HST F475W/F814W astrometry from Table 2, with east to the left. [Dux et al., discovery and HST comparison](https://doi.org/10.1051/0004-6361/202452970) / [HST astrometry, Table 2](https://arxiv.org/html/2611.09856v1#S5.T2)

A projected mesh carries the smooth warm continuum of the foreground galaxy. Separate luminous samples reconstruct the nearer arc beside F and the fainter counter-image beside E, attributed to the distant deflector. The faint blue trace is illustrative lensed background emission. The six point-spread profiles share the same quasar identity and use illustrative flux and colour. The card identifies both deflectors and all six apparent images. There is one authored foreground lens, one pair of deflector arcs and six quasar centroids. [Multiple-plane interpretation](https://doi.org/10.1051/0004-6361/202449984)

### A16 AT 2019qiz

This optical/UV tidal disruption event occurred in the nucleus of 2MASX J04463790-1013349. A projected continuum mesh supplies the tilted host, with illustrative arm contrast and a static nucleus. One layered point-spread profile at that nucleus carries the variable transient. The final treatment replaces the first native candidate's grainy host with smoother, fainter continuum so the flare can dominate the hold. The central profile represents unresolved optical emission. Its cooler colour near maximum, subsequent return toward blue and roughly quadratic rise are informed by the measured early light curve and thermal evolution. The hold compresses the epochs and uses an approximate visible-light exposure curve. The camera and card leave the disruption and reprocessing geometry unresolved. [Nicholl et al., photometry and thermal evolution](https://doi.org/10.1093/mnras/staa2824) / [Hung et al., nuclear host and HST spectra](https://ntrs.nasa.gov/api/citations/20210013704/downloads/Cenko_Discovery%20of%20a%20fast%20iron_paper.pdf)

The exposure has a single smooth peak over a persistent host. This gives it a different visual cadence from AT2018cow's fast transient, AT2022cmc's jet presentation and AT2022tsd's recurrent flares. The mean displayed luma in 15 x 15 pixel apertures around the nucleus was 161.7 on the rise, 232.7 near maximum and 184.3 during the fade. The measurements are from 8-bit native screenshots and include presentation exposure and camera standoff. [Native aperture samples](../artifacts/v16-stage4/evidence/qiz-native-core-samples.json)

### A17 3C 279

The outer view places the blazar in its nuclear environment and follows the broader, one-sided radio morphology seen at 43 GHz. The continuous logarithmic dolly follows the established 3C 236 approach, keeping the same nucleus registered through the transition. A compact radio cue at that centroid bridges the two scale windows. The close view uses the six April 11, 2017 EHT model components in Kim et al. Table D.1, including their measured offsets, characteristic sizes and axis ratios. The axis through C0 is oblique to the direction from C0 to C1. Outer emission shape, exposure and the colour assigned to each component group are illustrative. The compact result is an apparent 230 GHz emission reconstruction with unknown line-of-sight depth. The point renderer represents optically thin radio emissivity, with neither a resolved surface nor a second nucleus. The card identifies both radio bands and the EHT epoch. [Kim et al., Fig. 3 and Table D.1](https://doi.org/10.1051/0004-6361/202037493)

### A20 Virgo H-alpha Bridge

The encounter places M86's smooth elliptical continuum to the right of the disturbed disc of NGC 4438, with the parent centroids separated by roughly 120 kpc in projection. Separate stellar-emission samples establish each galaxy. A branching set of H-alpha + [N II] tracks crosses the gap with broken ridges, loops and darker spaces. The shades and shallow depth offsets are display choices. The card states the line band, projected separation and depth uncertainty. The presentation suppresses the inherited M86 catalogue sprite and cloud within the target's visible encounter window. The long, separated strands distinguish the network from Taffy Galaxies, Arp 194 and the Virgo stripping tails. [Kenney et al., H-alpha Figs. 1 and 2](https://arxiv.org/abs/0810.0711) / [NGC 4438 continuum and ISM](https://doi.org/10.1051/0004-6361/201014547)

### A21 CK Vulpeculae

The historical eruption remnant has a tall optical hourglass with unequal cusps and a much smaller molecular structure around its central waist. The optically thin point layers use warm irregular walls and tips for the optical gas and separate cool, incomplete inner paths for the molecular reconstruction. The wedge widths, exposure, colour and much of the depth are illustrative. The card names the band distinction and leaves the progenitor and mechanism open. The centre is a distributed waist with one continuum cue. The final framing widens the close hold and lifts its aim to keep both optical tips in view. Local attenuation of the Milky Way cloud preserves contrast around the remnant. The asymmetry, distinct optical tips and two nested molecular paths give this scene a different outline from the Red Rectangle and Boomerang. [ESO optical imaging](https://www.eso.org/public/images/potw1841a/) / [Kamiński et al., optical and ALMA morphology](https://doi.org/10.1051/0004-6361/202039634) / [Expansion distance](https://doi.org/10.3847/2041-8213/abc885)

### A22 Double Pulsar

PSR J0737-3039A/B uses two unresolved radio centroids in a nominal 879,000 km relative orbit. It uses eccentricity 0.08778, inclination 88.69 degrees and inverse-mass barycentric distances. At this scale a nominal 24 km neutron-star diameter would be far below a pixel. The two point-spread profiles show separation away from conjunction. Only A dims during the conjunction with B in front. The actual radio eclipse lasts roughly 30-40 seconds per 2.45-hour orbit. The renderer stretches the dip within the 36-second hold and averages the individual spin pulses. The exact sky-plane node and display exposure are illustrative. Local Milky Way cloud attenuation keeps the two faint radio profiles distinct from field stars. The card identifies the false-colour radio visualization and magnetospheric absorption. The scene contains no resolved neutron-star surface or visible magnetic structure. [Kramer et al., timing solution](https://doi.org/10.1103/PhysRevX.11.041050) / [Breton et al., radio eclipse](https://doi.org/10.1088/0004-637X/747/2/89) / [MeerKAT eclipse observations](https://doi.org/10.1093/mnras/stae2386)

### Opacity and depth

The new layers represent projected light, unresolved emitters or optically thin emission. The point layers read scene depth and leave it unwritten. The Zigzag foreground and AT 2019qiz host use projected continuum layers that share the native panorama camera. The two pulsar radio profiles use the physical orbital separation. Background, foreground and off-limb body probes apply to resolved opaque surfaces. The corrected AR Scorpii, M33 X-7 and Haumea measurements are in the prior report. [Corrected baseline and depth probes](REACH-V16-VISUAL-INTEGRITY-02-RESULTS.md#native-three-display-verification)

## Candidate source and isolation

The isolated files define the destination cards and poses, the point distributions and light curves, and the existing encounter-image renderer's two new continuum uses. Only the isolated native host accepts the Stage 4 queue scope. The evidence runner uses a separate instrumented web bundle, and the owner launcher uses a normal preview bundle. [Stage 4 cards and camera poses](../artifacts/v16-stage4/Universe/src/reach/ReachV16Stage4.ts) / [Authored samples](../artifacts/v16-stage4/Universe/src/reach/ReachV16Stage4Samples.ts) / [Encounter renderer](../artifacts/v16-stage4/Universe/src/reach/ReachStage1View.ts) / [Projected continuum renderer](../artifacts/v16-stage4/Universe/src/reach/ReachEncounterImageView.ts) / [Native queue parser](../artifacts/v16-stage4/Screensaver/Program.cs)

## Deterministic playback and retention

The focused fixtures reconstructed 108 Stage 4 phase states from both directions, compared continued camera motion, and reproduced seeded sample buffers. The production route parser rejected the isolated preview saves. The preceding 17 previews matched the corrected baseline across 306 replay samples. Haumea reproduced six neighbour-leg poses. The scoped comparison also checked the retained AR Scorpii and M33 X-7 opaque photospheres, Haumea ring data and framing, the R Aquarii and Mirach suppression paths, Fleming 1 card, and the SMC X-1 and VFTS 352 positive-control paths. [Stage 4 replay](../artifacts/v16-stage4/evidence/deterministic-stage4.json) / [Retention receipt](../artifacts/v16-stage4/evidence/retention.json)

The V15 production fixture reproduced 207 destinations, 412 directed legs and the existing jump registry, with Hercules A as turnaround. It sampled 2,031 restorations, including 1,340 from spatial encounters. TypeScript and both offline web builds passed. The isolated Windows x64 publish passed with the existing WindowsBase and DPI warnings. Vite reported a bundle-size advisory. The native layout fixture passed its single-display and multi-display cases. [Production fixture](../artifacts/v16-stage4/evidence/production-context.log) / [Web review build](../artifacts/v16-stage4/evidence/web-review-build.log) / [Native publish](../artifacts/v16-stage4/evidence/native-build-final.log) / [Display fixture](../artifacts/v16-stage4/evidence/display-fixture.log)

## Native playback and performance

All six encounters ran in a native 8320 x 2160 panorama, with 3840 x 2160, 2560 x 1440 and 1920 x 1080 WebView2 views. The captures cover wide approach, late approach, close observation, departure and inbound return on every display. Additional captures show the 3C 279 radio scales, AT 2019qiz rise and fade, and the Double Pulsar conjunction. [Primary sequence board](../artifacts/v16-stage4/evidence/primary-review-board.jpg) / [Three-display close views](../artifacts/v16-stage4/evidence/native-close-panoramas.jpg) / [Scale and phase details](../artifacts/v16-stage4/evidence/scale-and-phase-review.jpg)

The first capture attempt was interrupted by native keyboard exit. Evidence runs use a local capture-only setting that allows ordinary keys through and retains Escape. The owner review launcher uses the normal preview input path.

The evidence contains 102 captures and 38,064 unpaused observation-frame intervals across the displays. All captures shared one panorama session per run, with a maximum inter-view sequence skew of 1 frame. Only the primary owned the countdown and card. Observation cadence was 29.99-30.00 FPS per display and p95 was 33.4 ms across all six encounters. The worst sampled observation interval was 66.6 ms. The footage records the isolated route on this display and GPU configuration.

Cold point-layer entry adjoined 33.3-33.5 ms intervals and warm reverse entry adjoined 33.3-33.5 ms intervals. The existing asynchronous shader preparation completed before each sampled point-layer entry. It took 241.7-357.0 ms cold and 10.6-22.1 ms warm. Render submission on the entry frame took 0.3-1.0 ms cold and 0.3-0.9 ms warm. The two continuum textures attached at 33.3-33.5 ms adjacent intervals. All three views recorded geometry and material disposal and detachment after both passes on every target. Both continuum textures also disposed after each pass. All private preview profiles reported zero Reach journey keys and zero external resource requests. [Capture and timing summary](../artifacts/v16-stage4/evidence/native-summary.json)

| Destination | Wide | Late | Close | Departure | Reverse | Native data |
| --- | --- | --- | --- | --- | --- | --- |
| Einstein Zigzag | [JPG](../artifacts/v16-stage4/evidence/zigzag-wide-primary.jpg) | [JPG](../artifacts/v16-stage4/evidence/zigzag-late-primary.jpg) | [JPG](../artifacts/v16-stage4/evidence/zigzag-close-primary.jpg) | [JPG](../artifacts/v16-stage4/evidence/zigzag-departure-primary.jpg) | [JPG](../artifacts/v16-stage4/evidence/zigzag-reverse-primary.jpg) | [Timing](../artifacts/v16-stage4/evidence/zigzag-native.json) / [Views](../artifacts/v16-stage4/evidence/zigzag-captures.json) |
| AT 2019qiz | [JPG](../artifacts/v16-stage4/evidence/at2019qiz-wide-primary.jpg) | [JPG](../artifacts/v16-stage4/evidence/at2019qiz-late-primary.jpg) | [JPG](../artifacts/v16-stage4/evidence/at2019qiz-close-primary.jpg) | [JPG](../artifacts/v16-stage4/evidence/at2019qiz-departure-primary.jpg) | [JPG](../artifacts/v16-stage4/evidence/at2019qiz-reverse-primary.jpg) | [Timing](../artifacts/v16-stage4/evidence/at2019qiz-native.json) / [Views](../artifacts/v16-stage4/evidence/at2019qiz-captures.json) |
| 3C 279 | [JPG](../artifacts/v16-stage4/evidence/3c279-wide-primary.jpg) | [JPG](../artifacts/v16-stage4/evidence/3c279-late-primary.jpg) | [JPG](../artifacts/v16-stage4/evidence/3c279-close-primary.jpg) | [JPG](../artifacts/v16-stage4/evidence/3c279-departure-primary.jpg) | [JPG](../artifacts/v16-stage4/evidence/3c279-reverse-primary.jpg) | [Timing](../artifacts/v16-stage4/evidence/3c279-native.json) / [Views](../artifacts/v16-stage4/evidence/3c279-captures.json) |
| Virgo H-alpha Bridge | [JPG](../artifacts/v16-stage4/evidence/virgo-bridge-wide-primary.jpg) | [JPG](../artifacts/v16-stage4/evidence/virgo-bridge-late-primary.jpg) | [JPG](../artifacts/v16-stage4/evidence/virgo-bridge-close-primary.jpg) | [JPG](../artifacts/v16-stage4/evidence/virgo-bridge-departure-primary.jpg) | [JPG](../artifacts/v16-stage4/evidence/virgo-bridge-reverse-primary.jpg) | [Timing](../artifacts/v16-stage4/evidence/virgo-bridge-native.json) / [Views](../artifacts/v16-stage4/evidence/virgo-bridge-captures.json) |
| CK Vulpeculae | [JPG](../artifacts/v16-stage4/evidence/ck-vul-wide-primary.jpg) | [JPG](../artifacts/v16-stage4/evidence/ck-vul-late-primary.jpg) | [JPG](../artifacts/v16-stage4/evidence/ck-vul-close-primary.jpg) | [JPG](../artifacts/v16-stage4/evidence/ck-vul-departure-primary.jpg) | [JPG](../artifacts/v16-stage4/evidence/ck-vul-reverse-primary.jpg) | [Timing](../artifacts/v16-stage4/evidence/ck-vul-native.json) / [Views](../artifacts/v16-stage4/evidence/ck-vul-captures.json) |
| Double Pulsar | [JPG](../artifacts/v16-stage4/evidence/double-pulsar-wide-primary.jpg) | [JPG](../artifacts/v16-stage4/evidence/double-pulsar-late-primary.jpg) | [JPG](../artifacts/v16-stage4/evidence/double-pulsar-close-primary.jpg) | [JPG](../artifacts/v16-stage4/evidence/double-pulsar-departure-primary.jpg) | [JPG](../artifacts/v16-stage4/evidence/double-pulsar-reverse-primary.jpg) | [Timing](../artifacts/v16-stage4/evidence/double-pulsar-native.json) / [Views](../artifacts/v16-stage4/evidence/double-pulsar-captures.json) |

| Destination | FPS | Interval p95 / p99 / worst (ms) | Render submit p95 (ms) | First / repeat entry (ms) | Encounter points / attributes |
| --- | ---: | ---: | ---: | ---: | ---: |
| Einstein Zigzag | 30.00 | 33.4 / 38.8 / 55.5-61.2 | 0.3 | 33.4-33.5 / 33.4 | 2,022 / 0.07 MiB |
| AT 2019qiz | 30.00 | 33.4 / 33.5-38.9 / 55.5 | 0.3 | 33.4 / 33.4 | 3 / 0.00 MiB |
| 3C 279 | 29.99-30.00 | 33.4 / 38.8-38.9 / 61.1-66.6 | 0.3-0.4 | 33.4 / 33.3-33.4 | 11,265 / 0.39 MiB |
| Virgo H-alpha Bridge | 30.00 | 33.4 / 33.5 / 50.0-55.6 | 0.3 | 33.3-33.4 / 33.4 | 13,079 / 0.45 MiB |
| CK Vulpeculae | 30.00 | 33.4 / 33.5 / 55.6-61.1 | 0.3 | 33.4 / 33.3-33.4 | 11,233 / 0.39 MiB |
| Double Pulsar | 30.00 | 33.4 / 33.5 / 49.9-55.6 | 0.3 | 33.3-33.4 / 33.4-33.5 | 6 / 0.00 MiB |

## Production installation and checkpoint isolation

The installed payload matched its manifest at preflight and closeout. The before and after receipts match byte-for-byte, including Windows screensaver selection, settings, reset-marker inventory and observed production LevelDB files. Preview profiles, native diagnostics and the two web bundles belong to the Stage 4 fixture. All capture hosts closed. [Preflight fingerprint](../artifacts/v16-stage4/evidence/owner-before.json) / [Closeout fingerprint](../artifacts/v16-stage4/evidence/owner-after.json)

## Candidate accounting

The isolated roster contains 23 new destinations. Acceptance would bring The Reach to 230 unique destinations and 458 directed legs, leaving 20 curated destinations to reach 250. Hercules A remains the permanent turnaround.

LMC X-1, LMC X-3, Whirlpool Galaxy, Sombrero Galaxy, Needle Galaxy and WOH G64 remain deferred to the V16 pre-integration maintenance pass. [Existing recommendations](REACH-V16-VISUAL-INTEGRITY-02-RESULTS.md#targeted-legacy-encounters)

**Review gate.** Owner and Aster visual review is pending, including assessment of the Virgo filament contrast under ordinary room lighting.
