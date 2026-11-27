# Reach V12 destination expansion audit

27 November 2026. Phase A, for owner/Aster review.

**Recommend 15 extragalactic destinations, subject to visual review.** The first four to evaluate are M77's ionization cone, the NGC 4532 / DDO 137 hydrogen bridge, the M31 recurrent-nova shell and N44's hollow superbubble. They test four different experiences: illuminated gas around an active galactic nucleus, a radio-only connection between galaxies, a small recurrent source inside a vast old shell, and a cavity with visible near and far walls. The full roster projects to **144 destinations, 286 legs and 43 h 53 m 35 s of expected active playback**. Keep Earth as origin and M87* as turnaround. The optional distant-lens proposal requires its own review.

## V11 inventory and gaps

The complete ordered registry is in [Appendix A](#appendix-a-complete-v11-production-route). The source export was decoded and compared ID for ID with the accepted cycle and installation receipt. All 129 IDs are unique. The 52 developer alias entries are outside this count. Sources inspected were Screensaver `a4f6e6f22f7a41c4a61ed3f652c6165a01004bab` and Universe `258ff7a5ce05aea59908a536432f32c24a6e35cf`. [Production route construction](../../Universe/src/reach/ReachVoyageDirector.ts#L275), [installed route receipt](v11-install-evidence/route.json), [cycle evidence](v11-integration-evidence/cycle-result.json)

| Outbound positions | Stops | Coverage and gaps |
| --- | ---: | --- |
| 1-47 | 47 | Solar System incl. the Sun, eight planets, moons, minor bodies and spacecraft. Broad coverage. Extra KBOs have low marginal value for this brief. |
| 48-84 | 37 | Nearby and massive stars, open and globular clusters, nebulae, remnants, pulsars, stellar black holes, Galactic centre and disrupting Sagittarius Dwarf. Plenty of precedent for stellar and shell effects. |
| 85-95 | 11 | LMC and SMC, stars, X-ray binaries, NGC 1850, NGC 346, NGC 602, 30 Doradus and SN 1987A. Add a legible cavity or shock front, with each signature separated from the existing nurseries and equatorial remnant rings. |
| 96-102 | 7 | M31, two satellites, globular G1, NGC 206, Hubble's V1 and M31*. No recurrent-nova super-remnant. |
| 103-105 | 3 | M33, NGC 604 and M33 X-7. Established host-to-region and eclipse experiences. WLM and NGC 6822 fill the independent Local Group dwarf gap as separate encounters. |
| 106-129 | 24 | Normal, barred, edge-on and dust-lane galaxies, radio lobes, outflows, member groups, interacting systems, tails, collision and detached rings, a polar ring and one strong-lens image. Missing an explicit Seyfert ionization cone, radio-only dwarf bridge, far-UV outer disc reveal, ultracompact satellite zoom and dedicated quasar. Current Virgo group coverage is Markarian's Chain and Virgo A. Cosmic Horseshoe already covers a nearly complete arc. |

These are editorial ranges, with Sagittarius Dwarf counted at the Galactic transition. Alias checks include M31/Andromeda, M33/Triangulum, M51/Whirlpool, M82/Cigar, NGC 1316/Fornax A, NGC 5128/Centaurus A and M87/Virgo A. A host and its separately targeted region can each occupy one stop. The proposed NGC 4532 / DDO 137 system occupies one stop. Context objects, observational overlays and return views add zero. V11 already travels to several more distant features before returning to Virgo, and M87* remains the turnaround for that itinerary. The proposed roster stays around or inside the Virgo distance and adds no comparable deep detour. [V11 integration and existing treatment list](REACH-V11-INTEGRATION-RESULTS.md)

## Rendering capabilities and local upstream material

| Proven by code or prior validation | V12 implications |
| --- | --- |
| `ReachVoyageDirector` resolves body, star, landmark and galaxy references, authored arrival vantage, phase-based observation and outbound/inbound reversal. Normal galaxy holds use existing timing. Integrated developer encounters use a 24-second hold and `updateDeveloperPose`. | Catalogue coordinates can supply a new anchor, and phase-driven motion can reuse the V11 path. New points still need verified coordinates, a declared distance and useful framing from each neighbour. [Director](../../Universe/src/reach/ReachVoyageDirector.ts), [stop contracts](../../Universe/src/reach/ReachDestinations.ts) |
| `main.ts::updateGalaxyScale` maintains up to three local clouds per renderer. `GalaxyModel`, `GalaxyCloud` and `GalaxySprites` cover generic galaxies and LOD, with synthetic far-web context. | Catalogue membership alone earns no stop. Reuse distant sprites for hosts and companions where possible. Keep every added encounter layer explicitly bounded even when the three-cloud cap is respected. Synthetic far-web points cannot establish observed membership or depth. [Cloud selection](../../Universe/src/main.ts#L1414), [galaxy model](../../Universe/src/galaxy/GalaxyModel.ts), [galaxy cloud](../../Universe/src/render/GalaxyCloud.ts) |
| `LandmarkSprites` uses the existing 4 x 4 atlas. NGC 1850 took the last slot. `NebulaClouds` supplies generic procedural and image-derived depth. `ReachEncounterImageView` is galaxy-keyed, with one scoped texture per view, a 1024-pixel long-edge limit, distance/facing fade and abort/disposal on target change. | Class A images use added galaxy records and registrations under the current scoped cap. A new photographic landmark or simultaneous band transition would require a moderate adaptation. A flat still calls for a shallow arrival angle and a distance fade. [Atlas](../../Universe/src/render/LandmarkSprites.ts), [landmark clouds](../../Universe/src/render/NebulaClouds.ts), [scoped images](../../Universe/src/reach/ReachEncounterImageView.ts) |
| `ReachStage1View` and the Stage 1/2/3 pose helpers provide seeded point and filament geometry, bounded spatial layers, collapse/reveal effects and phase-driven composition. Production V11 integrated 16 treatments. `ReachPanorama` and the native host share one authoritative pose across display views. | Reuse the geometry and phase patterns for N44, N49, M77 and compact-cluster scenes. Novel neutral hydrogen and transient timelines require authored behaviors of their own. Put the complete defining shape on the primary/single view and use side panels for context. [Spatial renderer](../../Universe/src/reach/ReachStage1View.ts), [Stage 3 camera](../../Universe/src/reach/ReachStage3.ts#L100), [panorama contract](../../Universe/src/reach/ReachPanorama.ts), [native V11 cadence](REACH-V11-INTEGRATION-RESULTS.md#validation) |

**Local catalogue and assets.** `src/galaxy/galaxies.ts` has usable anchors for NGC 6822 (`g7`), WLM (`g9`) and M77 (`g38`). M60 (`g27`) can provide host context. Sagittarius Dwarf's catalogue data and Markarian members are already represented in authored encounters. IC 1613, Sculptor Dwarf, Fornax Dwarf, Leo I, Leo Triplet members, additional Virgo members and unvisited normal spirals remain available as records. The unused `l-sandr` landmark supplies SN 1885A facts and position. Explorer `tour-media` includes deep-field and galaxy art, and `TourEffects.ts` has LightPulse. The pulse is a useful local precedent for phase-driven transients. The art needs its own rights check and often duplicates route content. The spacecraft model pilot, unused Explorer spacecraft and alternate ISS files offer little for extragalactic scenes. Reach packages omit tours, tour media, Dawn and Galileo. [Catalogue](../../Universe/src/galaxy/galaxies.ts), [landmarks](../../Universe/src/data/landmarks.ts), [tour effects](../../Universe/src/render/TourEffects.ts), [package pruning](../BUILD_FROM_SOURCE.md), [Universe notice](../../Universe/NOTICE.md)

**MIT/AGPL boundary.** The previous pinned audit established the last MIT snapshot on the examined lineage at `e52056897364e060fbd6d00951628f163b57d7a1`, and the direct AGPL child at `cdbf6c29d0872ba8c81c57a6d9bf02206744ea43`. The pinned MIT object was absent from the local checkout examined, so the historical delta relies on the recorded immutable comparison. It found zero new extragalactic definitions between divergence and the cutoff. MIT-era tile-horizon, ring-lighting, ring-particle, stellar and procedural-visibility changes offer limited direct value to this shortlist. The post-cutoff morphology catalogue, renderers, survey integration and content have separate terms and are excluded from reuse. Local MIT source, original Reach geometry, independently sourced facts and individually cleared public assets suffice for this plan. Preserve the Berk Comba / BigBrains grant and notices, HYG's CC BY-SA terms and all applicable dependency notices. [Pinned cutoff and historical capability comparison](REACH-UPSTREAM-MIT-CUTOFF-01.md), [existing package attribution](../packaging/ATTRIBUTION.md)

## Ranked candidates

Ranks compare visual distinction, evidence, feasibility and route fit across groups. A is existing rendering with data, camera configuration and asset preparation. B adds bounded geometry, pose or reveal logic. C needs a new visual treatment built on existing components. Estimates describe relative integration and GPU risk. Positions below refer to V11 outbound placement. Distances are approximate from Earth. Mly means million light-years.

### A. Existing rendering capabilities

| Rank and target | Approach, observation and departure | Requirements, overlap and visual references |
| --- | --- | --- |
| 7. **WLM**, isolated gas-rich Local Group dwarf, 3 Mly. After M33 X-7. | Approach a low-density, oblique stellar sheet. Hold on the point-rich patch where the faint population resolves, then pull out until the patch blends into the diffuse host. | **Low.** Use the existing irregular anchor and one optional scoped NIRCam crop. The comparison must read as a sparse resolved dwarf beside the denser Magellanic Clouds. Avoid showing the side-by-side archive comparison as one sky image. ESA/Webb archive terms apply to a derivative. [Spitzer and Webb comparison with credit](https://esawebb.org/images/WLMa/) |
| 9. **Barnard's Galaxy (NGC 6822)**, low-metallicity Local Group irregular, 1.5-1.6 Mly. After NGC 602. | Pick up the irregular host from the SMC leg. Use a single facing view of the clumpy dusty field, with scattered resolved stars and bright patches, then peel away to the whole dwarf. Hubble-X illustrates a hosted nebula and gives context to the field. | **Low.** Existing irregular anchor and one registered Webb NIRCam/MIRI plate. Preserve patchy dust and clustered knots so it has a clear identity beside WLM and the SMC. The plate represents a selected field. Verify cropped scale before use. Credit ESA/Webb, NASA & CSA, M. Meixner. [Webb combined field](https://esawebb.org/images/potm2307a/), [Hubble-X reference](https://esahubble.org/images/opo0101a/) |
| 10. **NGC 5474**, peculiar M101 companion, about 22-23 Mly. After M101. | Approach the small object from M101, settle with the displaced bright component and faint distorted disc both readable, then widen in the direction of the parent. Keep the companion visibly asymmetric throughout the edit. | **Low.** New anchor and one scoped Hubble frame. The asymmetry gives it a different emphasis from M51 and the two equal-weight Antennae cores. Describe the bright feature as a projected off-centre component. Its interpretation as a bulge or small superposed companion is debated. NASA archive credits ESA/NASA. [Hubble image](https://science.nasa.gov/image-detail/potw1424a/), [structure study](https://doi.org/10.1051/0004-6361/201937284), [archive terms for the ESA/Hubble edition](https://esahubble.org/images/potw1424a/) |
| 15. **NGC 4449**, irregular starburst dwarf, 12.5 Mly. After M81. | Arrive with the full irregular footprint in view. Close on the continuous web of dusty tendrils and distributed star formation, then withdraw to show the galactic outline without a second close-up. | **Low.** New anchor and one scoped Webb plate, with the signature web checked at 1024 px. M82 has directed winds and NGC 5253 has a single embedded cluster. Drop this stop if its field still reads like a third dwarf nursery. Credit ESA/Webb, NASA & CSA, A. Adamo (Stockholm University) and the FEAST JWST team. [Webb composite and alternate bands](https://esawebb.org/images/potm2405a/) |

### B. Moderate rendering adaptations

| Rank and target | Approach, observation and departure | Requirements, overlap and visual references |
| --- | --- | --- |
| 1. **M77 (NGC 1068)**, obscured Seyfert 2, ~42 Mly in catalogue, ~35-45 Mly in release references. After Needle Galaxy. | Enter at an oblique disc angle. Settle across the cone of illuminated narrow-line gas with both the nucleus and off-axis clouds evident. Pull back toward the dusty host as that narrow region recedes. | **Moderate.** Use the M77 galaxy anchor and a bounded, asymmetric cone of original gas knots with obscuration. Test the narrow-line geometry directly against M82's galactic wind, Centaurus A's outflow and Virgo A's jet. Keep the cone legible without any lens rendering. If a plate is used, use the full credited Hubble or Webb record. [Hubble narrow-line image and credit](https://esahubble.org/images/opo9013a/), [Webb host and credit](https://esawebb.org/images/potm2604b/), [outflow geometry study](https://doi.org/10.1088/0067-0049/209/1/1) |
| 4. **N44 (LHA 120-N44)**, LMC stellar superbubble, ~160,000 ly. After LMC. | Approach a dense dusty rim off-centre. Move along the lip so the near shell slides across a clear interior and exposes the far wall. Exit past a ragged break with the cavity still framed. | **Moderate.** New LMC landmark with seeded curved filament sheets and a sparse interior cluster. Cap near-wall transparency to preserve the opening. Use the empty interior and its depth to distinguish the view from the Tarantula and NGC 602. Original geometry preferred. Archive credit ESA/Hubble & NASA, D. Gouliermis. [Hubble cavity image](https://esahubble.org/images/potm2608a/) |
| 5. **NGC 4625**, extended ultraviolet disc galaxy, ~31 Mly. After M106. | Approach the small optical disc. Hold the matched field while an illustrative UV reveal extends star-forming arms well beyond it. Withdraw with the optical disc still marking the centre. | **Moderate.** New anchor, sparse original outer-arm knots and a phase-controlled band reveal. A registered plate pair raises residency and rights cost. The effect needs arm texture and a clear scale contrast to distinguish it from Hoag's Object and Fornax A's radio expansion. The UV composite is a reference pending third-party component terms. Credit NASA/JPL-Caltech/Carnegie Observatories/DSS if used with permission. [GALEX optical/UV reference](https://science.nasa.gov/photojournal/hello-to-arms/), [discovery study](https://arxiv.org/abs/astro-ph/0506357) |
| 6. **M60-UCD1**, ultracompact dwarf near M60, ~50-55 Mly. After Markarian's Chain and before the Virgo A pair. | Establish M60 in the background and the dwarf offset from it. Ease down to the compact stellar concentration with a clear scale cue, then back away until M60 again dominates the field. | **Moderate.** New satellite anchor, existing M60 context and bounded stellar density/LOD handoff. Compare directly with G1 and M32. If the approach merely looks like another globular cluster, drop the stop. A stripped nucleus is an interpretation. The proposed view centres on stellar density and host scale. [ESA/Hubble reference and credits](https://esahubble.org/news/heic1419/) |
| 8. **IC 342**, dust-obscured spiral behind the Milky Way, ~6.6-11 Mly. After NGC 300. | Start with an Earth-facing sightline through foreground dust. Reveal the hidden spiral in a co-aligned infrared view during the hold, then depart with foreground stars and the host visibly separated by depth. | **Moderate.** New galaxy anchor and localized foreground/infrared composition. A bounded mask or ellipsoids can suggest extinction without another viewport-sized pass. Keep the Milky Way foreground out of the fictitious immediate vicinity of IC 342. Other dusty galaxies feature host dust. Here the observer's foreground drives the reveal. [Hubble central field, ESA/Hubble & NASA](https://esahubble.org/images/potw1727a/), [Spitzer reference and distance range, NASA/JPL-Caltech/UCLA](https://science.nasa.gov/photojournal/hiding-out-behind-the-milky-way/) |
| 11. **NGC 5253 radio supernebula**, embedded massive cluster in a blue compact dwarf, ~11 Mly. After Centaurus A*. | Approach the dwarf side-on with the surrounding nebula visible. During the close hold, reveal a compact embedded source using an explicitly interpreted radio/infrared view. Withdraw until the embedded source again reads as a small part of its host. | **Moderate.** New host-centred target, one bounded cluster cloud, opaque dust structure and authored scale handoff. NGC 1850 is an exposed double cluster. This works only if obscuration and scale drive the scene. Use original gas geometry unless the specific band assets are cleared. Optical credit ESA/Hubble & NASA, A. Zezas, D. Calzetti. [Hubble context](https://esahubble.org/images/potw2426a/), [supernebula observations](https://www.nature.com/articles/nature01689) |
| 12. **N49 (DEM L 190)**, asymmetric LMC SNR, ~160,000 ly. After SN 1987A. | Approach from the faint side. Traverse toward the bright twisted edge where the blast meets dense gas, hold with that shock front asymmetric in frame, then recede along the dim side. | **Moderate.** New LMC landmark, one bounded partial shell and a localized filament stack. Keep the dominant shock front distinct from the smooth SN 1987A rings and structured Cas A ejecta. Avoid depicting a magnetar association as certain or simulating a flare. [NASA/Hubble optical image and full credits](https://science.nasa.gov/image-detail/amf-0301627/), [Hubble remnant survey](https://esahubble.org/news/heic0507/) |
| 13. **NGC 404 (Mirach's Ghost)**, nearby lenticular seen beside a foreground red giant, ~11 Mly. After NGC 253. | Establish the real Earth-line pairing, then use an authored scale transition to separate the foreground star and resolve the small galaxy. Depart at an angle with the galaxy framed alone. | **Moderate.** New lenticular anchor and catalogue-checked foreground star cue. Show the pairing as a sightline from the observer's end of the leg. Avoid moving Mirach to the host. The depth reveal must carry the stop beside M32 and plain galaxy portraits. Use original geometry or clear the NASA/JPL-Caltech/DSS image components. [GALEX field and distances](https://science.nasa.gov/photojournal/ghost-of-mirach-rears-its-spooky-head/) |

### C. New visual treatments

| Rank and target | Approach, observation and departure | Requirements, overlap and visual references |
| --- | --- | --- |
| 2. **NGC 4532 / DDO 137**, pair of irregular dwarfs joined by neutral hydrogen, ~45 Mly adopted by WALLABY, possibly ~54 Mly near Virgo. After Hoag's Object, before Markarian's Chain. | Begin with separated optical dwarfs. Reveal the radio bridge in an explicitly false-colour view, slide across the connection, then rise until the much longer southwest tail comes into view on departure. | **High.** Two anchors, a sparse brightness-mapped bridge and tail and a coordinated scale reveal. The paper gives projected morphology. Use authored depth and label the interpretation. This bridge is the main subject. Antennae/Tadpole use luminous stellar tails and Fornax A uses lobes. Use original geometry and cite the WALLABY/ALFALFA science. Paper figures and survey cubes need separate terms review before bundling. [WALLABY morphology, figures and distance discussion](https://academic.oup.com/mnras/article/543/1/526/8258914), [author manuscript](https://arxiv.org/html/2509.17848) |
| 3. **M31N 2008-12a**, recurrent nova with a very large super-remnant in Andromeda, ~2.5 Mly. After NGC 206. | Approach a faint off-axis shell in the M31 field. Hold across its whole oval while one compact central flash illustrates a recurrence. Withdraw until the old shell disappears in the disc. | **High.** Host-relative nova anchor, original asymmetric shell and phase-driven central transient. The shell persists during the illustrated recurrence. Keep it visibly much larger than the flash and avoid apparent instantaneous ejecta propagation. This differentiates it from SN 1987A and the V838 travelling light echo. LJMU/Hubble composite is reference only pending rights. [Discovery paper](https://www.nature.com/articles/s41586-018-0825-4), [observed composite credited to Matt Darnley, LJMU](https://www.lancaster.ac.uk/news/first-evidence-of-gigantic-remains-from-star-explosions) |
| 14. **NGC 6946 (Fireworks Galaxy)**, spiral with numerous historically observed supernovae, 25.2 Mly. After NGC 5474. | Approach a face-on orientation. Hold the galaxy nearly steady while several dated, spatially distinct historical sites briefly appear in sequence. Return to the quiet disc and withdraw. | **High.** New galaxy anchor, independently verified event positions and selected dates, then a deterministic sparse event sequence. Label the elapsed decades as compressed time. Keep the source points subtle and readable without strobing or large bloom. Its identity is the succession across a whole galaxy, separate from a recurring flash at one source. Use original atlas marks and the ESA/Hubble image as reference or register a cleared crop. [Hubble field, distance and credit](https://esahubble.org/images/potw2101a/) |

## Other candidates reviewed

| Group and disposition | Candidate and reason |
| --- | --- |
| A, defer | **IC 1613 (~2.4 Mly), Sculptor Dwarf (~0.28 Mly), Fornax Dwarf (~0.46 Mly), Leo I (~0.82 Mly).** The local catalogue provides anchors. They compete with WLM or NGC 6822 for the dwarf slot. Fornax's individual globulars could carry a future authored system. Sculptor Dwarf is a separate object from the live Sculptor Galaxy. |
| A, reject routine versions | **M74, M83, NGC 2403, M63, M94, M95, M96, M105, NGC 55, NGC 891, NGC 7331, M108, M109, M58, M99, M100, M61 and NGC 1365.** Existing catalogue anchors are cheap. Generic profiles duplicate the route's face-on, barred, edge-on and ring treatments. NGC 1365's strong bar is covered by NGC 1300. NGC 2403's SN 2004dj has a useful archive view, but SN 1987A and the proposed Fireworks sequence offer more distinct presentations. [Prior catalogue audit](REACH-V11-DESTINATION-DIVERSITY-AUDIT.md#unused-local-material-and-earlier-decisions), [SN 2004dj image](https://science.nasa.gov/asset/hubble/a-bright-supernova-in-the-nearby-galaxy-ngc-2403/) |
| A/B, reserve | **SN 1885A (~2.5 Mly)** has a local landmark and scientific merit as an absorption remnant. The generic small shell near the M31 nucleus would be hard to read. Defer until an absorption-specific treatment can distinguish it from M31N and SN 1987A. **NGC 4214 and NGC 1569 (~10-11 Mly)** offer starburst cavities or clusters but overlap N44, NGC 4449 and NGC 5253. **NGC 3079 (~50 Mly)** has a fine nuclear superbubble, but follows M82 and M77 into crowded nuclear-outflow territory. [NGC 4214 shell observations](https://arxiv.org/abs/astro-ph/0007150), [NGC 1569 image](https://science.nasa.gov/missions/hubble/hubble-hotbed-of-vigorous-star-formation/), [NGC 3079 shell research](https://arxiv.org/abs/2404.03879) |
| B, defer | **Leo Triplet (~35 Mly), Virgo Cluster (~54 Mly), M49, M60, M84 and M86.** Consider a separate Leo encounter only if a tidal or H I map drives it. The Quintet, Markarian's Chain and NGC 4532 pair cover group silhouettes or gas structure first. A second Virgo group anchor would duplicate Markarian's Chain. Use M60 for UCD context and M84/M86 as existing field members instead of adding individual trips. |
| B, reject for V12 | **M81*, M106* and M104*.** Existing host identities and local compact-source data do not establish a new visible experience. Also reject another Cartwheel-like ring, a routine NGC 660 polar ring, and alternate stops for already live Antennae, Fornax A, NGC 4650A, Tadpole, Hoag and Markarian's Chain. |
| B/C, defer | **Mice, Arp 273, NGC 2207 / IC 2163, Penguin and Egg, Atoms for Peace and Integral Sign Galaxy.** These prior post-cutoff leads are suitable for independent scouting. Most compete with Antennae, Tadpole and the existing unusual disc shapes. Integral Sign's warp is the best spatial reserve if the curvature survives a wide camera view. A project for any of these requires independent data or original geometry. [Prior interaction and warp audit](REACH-V10-DESTINATION-AUDIT.md#upstream-and-the-mit-cutoff) |
| C, defer | **Great Attractor, Perseus-Pisces, Quipu, Shapley, Bootes Void and Sloan Great Wall.** Broad 3D structure needs observed membership or a defined survey selection, careful distance conventions and data rights. The synthetic far web is insufficient evidence. Candidate distances run from hundreds of Mly to roughly a billion ly. [Prior deep-structure audit](../../V9-ExtraGalactic.md) |

### Separate distant observation proposal

The **Einstein Cross** is the strongest separate proposal. It fills both the lensed-quasar and discrete multiple-image gaps. Keep it outside the roster, beside the existing Cosmic Horseshoe only if the owner approves another deep observation. Any different turnaround is a separate route decision. Published press distances below are approximate and convention-dependent. Confirm the lens/source redshifts and chosen cosmology before authoring actual anchors.

| Group and rank within distant proposals | Experience, scope and rights |
| --- | --- |
| C1. **Einstein Cross (Q2237+0305)**. Historical Hubble caption places the lens at ~400 Mly and the background quasar at ~8 billion ly. | Establish the foreground spiral, narrow briefly to the Earth's observed alignment and resolve four point images around the lens core, then widen and depart. Start with an archive-framed observation or bounded original image mapping on that sightline. A view-dependent version needs a separate lens approximation with foreground and source planes. Keep four images distinct from the Horseshoe's continuous arc. No second stop for the background quasar. ESA/Hubble archive image credit NASA & ESA. [Hubble image and distance convention](https://esahubble.org/images/opo9020a/) |
| C2. **3C 273**, quasar, ~2.5 billion ly per NASA's Hubble release. | Approach as a dominant unresolved core. Use a bounded coronagraph-style reveal to show the host and inner structure, then depart as the glare returns. High complexity and some overlap with Virgo A's jet. Defer until the reveal can distinguish it from a bright core plus jet. Cite the imaging team for original work. Exact image clearance follows the record and NASA policy. [Hubble coronagraph views and credits](https://science.nasa.gov/missions/hubble/nasas-hubble-takes-the-closest-ever-look-at-a-quasar/), [observational study](https://arxiv.org/abs/2402.09505) |
| C3. **Abell 370 and the Dragon Arc**, foreground cluster roughly 4-5 billion ly in NASA and ESA/Hubble releases. A transient study reports a background arc source at redshift 1.2567. | Begin with the cluster field, hold a narrow observed axis so the arc can be read among member galaxies, then widen and leave. Very high cost for spatial members and separate lens/source mapping. A still duplicates parts of Horseshoe and Quintet. Defer until cluster-scale lens mapping and asset/model rights are resolved. [Hubble field and credit](https://esahubble.org/images/heic1711a/), [NASA distance](https://science.nasa.gov/asset/hubble/galaxy-cluster-abell-370/), [source redshift study](https://arxiv.org/abs/2211.01402) |

## Proposed route and timing

The table is the recommended 15-stop roster in route order. Each row replaces the link from the left V11 stop to the right with the listed insertions. Existing stops remain an ordered subsequence. Treat ranks 12-15 as the first cuts if the distinctive shot fails, especially where two LMC shock/cavity encounters or multiple dwarf visits read alike.

| After V11 stop | V12 insertions in order | Before V11 stop |
| --- | --- | --- |
| SN 1987A | N49 | WOH G64 |
| Large Magellanic Cloud | N44 | LMC X-1 |
| NGC 602 | Barnard's Galaxy | M32 |
| NGC 206 | M31N 2008-12a | Hubble's V1 Cepheid |
| M33 X-7 | WLM | NGC 300 |
| NGC 300 | IC 342 | Sculptor Galaxy |
| Sculptor Galaxy | NGC 404 | M82 |
| M81 | NGC 4449 | Centaurus A |
| Centaurus A* | NGC 5253 radio supernebula | Black Eye Galaxy |
| M101 | NGC 5474, NGC 6946 | M106 |
| M106 | NGC 4625 | Whirlpool Galaxy |
| Needle Galaxy | M77 | NGC 4650A Polar-ring Galaxy |
| Hoag's Object | NGC 4532 / DDO 137 | Markarian's Chain |
| Markarian's Chain | M60-UCD1 | Virgo A |

| Active playback | V11 minimum / expected / maximum | V12 minimum / expected / maximum |
| --- | --- | --- |
| Earth observation to M87* arrival | 8h 45m 17s / 19h 24m 31s / 30h 03m 45s | 9h 54m 51s / 21h 58m 35s / 34h 02m 19s |
| Earth observation to next Earth arrival | 17h 28m 44s / 38h 45m 27s / 60h 02m 10s | 19h 47m 52s / 43h 53m 35s / 67h 59m 18s |

Timing assumes ordinary galaxy holds (40-100 s) for the four A stops and authored 24 s holds for the eleven B/C stops. Each insertion adds one interstellar cruise per direction (240-900 s, midpoint 570 s) and one 10 s departure per visit. The existing neighbours remain in the interstellar travel class. Per outbound traversal the increment is 4 x [290, 650, 1010] + 11 x [274, 604, 934] seconds, or [4,174, 9,244, 14,314] seconds at minimum, expected and maximum. Double those values for the round trip. The expected increase is 5 h 08 m 08 s for 30 added legs. The route is 143 legs each way. This uses unchanged V11 phase rules, including the special V11 holds already in baseline. It describes playback hours independent of elapsed days, save gaps and astronomical distance. Omitting a candidate subtracts one destination and two legs, plus 20 m 08 s expected for a B/C hold or 21 m 40 s for an A hold. [Timing rules](../../Universe/src/reach/ReachTiming.ts), [V11 baseline arithmetic](REACH-V11-INTEGRATION-RESULTS.md#expected-journey-timing)

## Image rights, offline packaging and presentation

- **Possible redistributable image sources.** ESA/Hubble and ESA/Webb archive image pages normally provide CC BY 4.0 terms with required full credit and exceptions. The linked WLM, NGC 6822, NGC 4449, N44, M77 and NGC 5253 pages publish useful credit records. Confirm the exact unannotated variant, any exceptions and placement requirements. NGC 5474's NASA image is a stable reference while the ESA/Hubble image endpoint was intermittent. Confirm its specific archive entry before using a derivative. [ESA/Hubble image terms](https://esahubble.org/copyright/), [ESA/Webb image terms](https://esawebb.org/copyright/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- **Mixed-rights references.** NASA/JPL pages provide published credits and apply their media policies, with separate terms for some third-party components. Treat the DSS/Carnegie composites, LJMU nova image and WALLABY plots/cubes as references until each use is cleared. Original geometry based on observational facts avoids bundling those files. Archive colours can encode bands or intensities and should be described accordingly. [NASA media guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/), [JPL image policy](https://www.jpl.nasa.gov/jpl-image-use-policy/)
- **Credit presentation.** Keep credits and provenance with the bundled asset records and the Credits surface. The project previously chose playback without attribution overlays. Archive terms call for accessible, unambiguous credit associated with the image. Confirm that the proposed credit presentation satisfies the selected archive terms before public packaging. Use original geometry or a separately cleared asset if the available terms and presentation cannot be reconciled. For any derivative record the archive ID, source and derivative hashes, dimensions, full credit, applicable terms and alterations. Keep packages self-contained and use local asset paths. [Existing credits and manifest convention](../packaging/ATTRIBUTION.md), [V10 overlay decision](REACH-V10-STAGE2-RESULTS.md), [V10 bundled-credit precedent](REACH-V10-INTEGRATION-RESULTS.md)
- **Performance and camera.** Use the accepted shared 30 FPS developer schedule (33.3 ms per slot) and one-primary-view composition. Keep the whole signature clear of panel joins/card at peak observation. Side panels can carry the host, tails or foreground. Budget one scoped 1024 px texture per view for A, with preflight visibility through decode and mip upload. Start B/C with one small geometry batch or capped point layer per effect, short transitions and bounded additive coverage. Prefer staged or sparse band reveals to resident pairs of large images. Three WebView2 renderer contexts mean per-view residency and fill cost matter. [Developer baseline](B1_DEVELOPER_BASELINE.md), [V11 native three-display results](REACH-V11-INTEGRATION-RESULTS.md#validation)
- **Evidence to collect if approved.** Use isolated destination jumps and save fixtures across both directions. Compare approach/hold/departure at single-view and the accepted 3840 x 2160, 2560 x 1440 and 1920 x 1080 mixed display layout. Judge cold-entry stalls, frame intervals, skipped/misaligned pose slots and memory across repeated visits, with cleanup verified on departure. Check crop, dim-feature contrast and seams with the actual native host. Audit route preservation, stable jump tokens, restore at mid-effect and reset handling as part of any later integration. A code-based feasibility estimate supplies no V12 performance result.

## Audit validation and limits

The existing source decoder reproduced the exact accepted cycle order and the receipt SHA-256 `362f37531b721c488ef4a044036ac7dec37c9d2e3e1200ad9b90a0e6e21883ca`. The recommended insertions were checked against the decoded route and the timing equation against the recorded V11 endpoints. Earlier V9, V10 and V11 audits supplied rejected and deferred candidates, and linked archive or research material supplied representative visuals and distance estimates. Candidate geometry, credits placement, exact coordinates for newly authored anchors, GPU headroom and appearance remain subject to review. Confidence is high for source route identity and arithmetic under the stated assumptions. Visual and complexity rankings are design estimates.

The sole workspace change is this audit. The installed V11 remained untouched. This phase used source and prior validation evidence without a new runtime test.

**Stop for owner/Aster review.**

## Appendix A. Complete V11 production route

Outbound ordinal, stable route ID and display/common name. The inbound leg sequence reverses these stops from M87* to Earth.

| # | Stable ID | Destination |
| ---: | --- | --- |
| 1 | `earth` | Earth |
| 2 | `iss` | International Space Station (ISS) |
| 3 | `moon` | Moon |
| 4 | `hubble` | Hubble Space Telescope |
| 5 | `jwst` | James Webb Space Telescope |
| 6 | `mars` | Mars |
| 7 | `sun` | Sun |
| 8 | `parker` | Parker Solar Probe |
| 9 | `mercury` | Mercury |
| 10 | `venus` | Venus |
| 11 | `phobos` | Phobos |
| 12 | `deimos` | Deimos |
| 13 | `vesta` | Vesta |
| 14 | `ceres` | Ceres |
| 15 | `jupiter` | Jupiter |
| 16 | `juno` | Juno |
| 17 | `io` | Io |
| 18 | `europa` | Europa |
| 19 | `ganymede` | Ganymede |
| 20 | `callisto` | Callisto |
| 21 | `saturn` | Saturn |
| 22 | `mimas` | Mimas |
| 23 | `enceladus` | Enceladus |
| 24 | `tethys` | Tethys |
| 25 | `dione` | Dione |
| 26 | `rhea` | Rhea |
| 27 | `titan` | Titan |
| 28 | `iapetus` | Iapetus |
| 29 | `halley` | Halley's Comet |
| 30 | `uranus` | Uranus |
| 31 | `miranda` | Miranda |
| 32 | `ariel` | Ariel |
| 33 | `umbriel` | Umbriel |
| 34 | `titania` | Titania |
| 35 | `oberon` | Oberon |
| 36 | `neptune` | Neptune |
| 37 | `triton` | Triton |
| 38 | `pluto` | Pluto |
| 39 | `charon` | Charon |
| 40 | `haumea` | Haumea |
| 41 | `makemake` | Makemake |
| 42 | `newhorizons` | New Horizons |
| 43 | `eris` | Eris |
| 44 | `pioneer11` | Pioneer 11 |
| 45 | `pioneer10` | Pioneer 10 |
| 46 | `voyager2` | Voyager 2 |
| 47 | `voyager1` | Voyager 1 |
| 48 | `star:c64548` | Proxima Centauri |
| 49 | `alpha-centauri-ab` | Alpha Centauri A/B |
| 50 | `star:c80155` | Barnard's Star |
| 51 | `star:c108500` | Wolf 359 |
| 52 | `star:c49269` | Lalande 21185 |
| 53 | `star:c29786` | Sirius A |
| 54 | `star:c109365` | Ross 248 |
| 55 | `star:c15247` | Epsilon Eridani |
| 56 | `star:c7458` | Tau Ceti |
| 57 | `star:c83130` | Vega |
| 58 | `star:c19796` | Aldebaran |
| 59 | `star:c10818` | Polaris |
| 60 | `l-pleiades` | Pleiades (M45) |
| 61 | `star:c25822` | Betelgeuse |
| 62 | `star:c73646` | Antares |
| 63 | `l-helix` | Helix Nebula (NGC 7293) |
| 64 | `l-vela` | Vela Pulsar |
| 65 | `l-m27` | Dumbbell Nebula (M27) |
| 66 | `star:c22577` | Rigel |
| 67 | `l-m42` | Orion Nebula (M42) |
| 68 | `star:c92866` | Deneb |
| 69 | `l-lich` | Lich (PSR B1257+12) |
| 70 | `l-m57` | Ring Nebula (M57) |
| 71 | `a0620` | A0620-00 |
| 72 | `l-m8` | Lagoon Nebula (M8) |
| 73 | `l-m16` | Eagle Nebula (M16) |
| 74 | `l-m1` | Crab Nebula (M1) |
| 75 | `l-crabpsr` | Crab Pulsar |
| 76 | `cygx1` | Cygnus X-1 |
| 77 | `l-v838-echo` | V838 Monocerotis Light Echo |
| 78 | `star:l3` | Eta Carinae |
| 79 | `v404` | V404 Cygni |
| 80 | `l-carina` | Carina Nebula (NGC 3372) |
| 81 | `l-casa` | Cassiopeia A |
| 82 | `l-omegacen` | Omega Centauri |
| 83 | `sgra` | Sagittarius A* |
| 84 | `l-sgr-stream` | Sagittarius Dwarf and Tidal Stream |
| 85 | `star:l15` | R136a1 |
| 86 | `l-30dor` | Tarantula Nebula (30 Doradus) |
| 87 | `l-sn1987a` | SN 1987A |
| 88 | `star:l17` | WOH G64 |
| 89 | `galaxy:g3` | Large Magellanic Cloud |
| 90 | `lmcx1` | LMC X-1 |
| 91 | `lmcx3` | LMC X-3 |
| 92 | `l-ngc1850` | NGC 1850 |
| 93 | `galaxy:g4` | Small Magellanic Cloud |
| 94 | `l-ngc346` | NGC 346 |
| 95 | `l-ngc602` | NGC 602 |
| 96 | `galaxy:g5` | M32 |
| 97 | `galaxy:g1` | Andromeda (M31) |
| 98 | `l-g1` | Mayall II / G1 |
| 99 | `l-ngc206` | NGC 206 |
| 100 | `star:l23` | Hubble's V1 Cepheid |
| 101 | `m31star` | M31* |
| 102 | `galaxy:g6` | M110 |
| 103 | `galaxy:g2` | Triangulum (M33) |
| 104 | `l-ngc604` | NGC 604 |
| 105 | `m33x7` | M33 X-7 |
| 106 | `galaxy:g16` | NGC 300 |
| 107 | `galaxy:g14` | Sculptor Galaxy (NGC 253) |
| 108 | `galaxy:g20` | Cigar Galaxy (M82) |
| 109 | `galaxy:g19` | Bode's Galaxy (M81) |
| 110 | `galaxy:g17` | Centaurus A |
| 111 | `cenastar` | Centaurus A* |
| 112 | `galaxy:g33` | Black Eye Galaxy (M64) |
| 113 | `galaxy:g22` | Pinwheel Galaxy (M101) |
| 114 | `galaxy:g36` | M106 |
| 115 | `galaxy:g23` | Whirlpool Galaxy (M51) |
| 116 | `galaxy:g54` | Antennae Galaxies |
| 117 | `galaxy:g24` | Sombrero Galaxy (M104) |
| 118 | `galaxy:g49` | NGC 1300 |
| 119 | `galaxy:g51` | Fornax A (NGC 1316) |
| 120 | `galaxy:g48` | Needle Galaxy (NGC 4565) |
| 121 | `l-ngc4650a` | NGC 4650A Polar-ring Galaxy |
| 122 | `galaxy:g56` | Stephan's Quintet |
| 123 | `galaxy:g55` | Cartwheel Galaxy |
| 124 | `galaxy:g57` | Cosmic Horseshoe |
| 125 | `l-tadpole` | Tadpole Galaxy |
| 126 | `l-hoag` | Hoag's Object |
| 127 | `l-markarian-chain` | Markarian's Chain |
| 128 | `galaxy:g25` | Virgo A (M87) |
| 129 | `m87star` | M87* |
