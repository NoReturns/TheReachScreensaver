# Reach V11 destination diversity audit

November 26, 2026. Phase 1 report for owner and Aster review.

**First choices.** Review M82's starburst wind and SN 1987A's evolving shock illumination as improvements to two existing stops. They introduce different observation experiences without adding route legs. For new stops, review Markarian's Chain as a modest spatial encounter and the Sagittarius dwarf tidal stream as a larger experiment. V838 Monocerotis is the strongest new Milky Way exception. Keep M87* as the turnaround. The Antennae, Fornax A and other candidates farther from Earth than M87* are listed separately within each group.

## V10 baseline

The live source resolves 119 unique stops and 236 round-trip legs. The route begins at Earth, turns at M87*, and retraces the stops in reverse. The 47 Solar System stops include spacecraft. The remaining stops comprise 35 Milky Way and 37 extragalactic destinations, counting the Magellanic Clouds and their internal targets as extragalactic. Four extragalactic anchors in the existing route are farther from Earth than the M87 final pair under the catalogue's distance conventions. The route is a presentation sequence. [Integration and native evidence](REACH-V10-INTEGRATION-RESULTS.md), [Current route construction](../../Universe/src/reach/ReachVoyageDirector.ts#L225), [Catalogue](../../Universe/src/galaxy/galaxies.ts#L64)

The inventory below groups each destination by physical class and the rendering and camera treatment it actually receives. Library profiles such as `star` and `galaxy` also cover compact bodies and observational fields. The register at the end maps these groups to all route IDs and positions. Appearance descriptions come from source, with existing V10 captures used as the baseline evidence for the accepted treatments. Diversity judgments, camera proposals and performance estimates are audit assessments.

| Group | Count | Classification, rendering and appearance | Approach, observation and departure |
| --- | ---: | --- | --- |
| Surface planets | 4 | Mercury, Venus, Earth, Mars. Solid globes using the body shaders, with base offline maps for Earth and Mars. Atmosphere, cloud and mapped terrain differentiate the discs. | Sunlit approach when needed, close orbit and expanding pull-away. Earth also opens and closes the cycle. |
| Giant planets | 4 | Jupiter, Saturn, Uranus, Neptune. Gas shader family. Jupiter uses a source map. Saturn's prominent rings and the ice giants' colors and rings change the outline more than another gas disc would. | Lit approach with ring-aware standoff, slow orbit and pull-away. |
| Dwarf planets | 5 | Ceres, Pluto, Haumea, Makemake, Eris. Solid-body path with differing color and shape parameters. Haumea's elongation stands out. | Planet-profile approach, orbit and pull-away. |
| Small bodies | 2 | Vesta and Halley's comet. Small irregular solids. Halley's V10 stop presents the nucleus via the small-body mesh path. | Lit close approach, short hold with slow orbit, then pull-away. |
| Moon flybys | 21 | Rocky and icy satellites. Mapped examples include the Moon, Phobos, Deimos, the four Galileans and five Saturnian moons. Remaining finishes use procedural surfaces. Parent backdrops, texture and silhouette distinguish subjects. | Approach from outside the parent orbit, with parent behind when framing allows. Camera sweeps around the lit moon while the radius grows, then continues outward. |
| Spacecraft | 10 | GLB spacecraft, including distinct ISS, Hubble, Webb, Parker and Juno silhouettes. Voyager pair shares a model. Pioneer pair and representative New Horizons share another model. | Close lit approach, slower orbit than solid bodies, then pull-away. |
| Sun | 1 | Stellar shader, animated photosphere and corona. | Solar body approach, close observation orbit and pull-away. |
| Individual stellar portraits | 19 | Stellar discs and coronae share a renderer. Color, surface motion and temperature vary across dwarfs, giants, supergiants, Wolf-Rayet and Cepheid targets. The view of Sirius A centers on A. Eta Carinae uses this treatment despite being a binary system. | Body/system acquisition and near-star blending, slow close orbit and radial withdrawal. |
| Stellar pair | 1 | Alpha Centauri A/B. Two stellar surfaces and an authored barycentric encounter. | Establish the pair, approach the stars in sequence and re-establish the pair before departure. |
| Pulsars | 3 | Vela, Lich and Crab pulsars. Compact stellar body and rotating beam geometry. Lich adds a planetary system. | System entry, close body orbit with sweeping beams and radial departure. |
| Stellar black hole systems | 5 | A0620-00, Cygnus X-1, V404 Cygni, LMC X-1 and LMC X-3. Compact body, accretion disc and screen-space lens. Companions supply context. | System entry and close lens view. The LMC targets have explicitly authored radius and inclination. Slow orbit and pull-away. |
| Galactic nuclei | 4 | Sagittarius A*, M31*, Centaurus A* and M87*. Same lens family at supermassive scale, with system-specific framing. | Sagittarius A* has an authored multi-angle sweep. Other nuclei use authored inclinations and standoffs with close orbit and pull-away. M87* triggers the return direction. |
| Photo nebulae | 10 | Helix, Dumbbell, Ring, Orion, Lagoon, Eagle, Carina, Tarantula, NGC 346 and NGC 604. Planetary shells and ionized star-forming clouds have different source morphology, rendered by a shared atlas and image-derived depth path. | FOV-framed landmark approach, eased 30-degree observation orbit, then pull-away. |
| Photo remnants | 3 | Crab, Cassiopeia A and SN 1987A. Photo sprite and remnant shell depth. Source morphology distinguishes Crab filaments, Cas A ejecta and SN 1987A's rings. | Same photographic approach, orbit and departure as nebulae. |
| Photo clusters | 3 | Pleiades, Omega Centauri and NGC 1850. Photo sprite with point-cloud depth. NGC 1850 starts from an authored vantage to preserve both cluster cores. | FOV-framed acquisition, 30-degree photographic orbit and pull-away. |
| Procedural clusters | 2 | Mayall II and NGC 206. Bright collective stellar concentrations via the landmark path. G1 is a globular cluster. NGC 206 is a large stellar association. | FOV-framed point approach, stationary observation and withdrawal. |
| Procedural galaxies | 18 | Whole galaxies with sprite-to-cloud LOD. Five model families across the live stops. Inclination, color, arm count, radius and bulge vary. NGC 1300 and the Needle have explicit face-on and edge-on presentations. | FOV-framed approach, normally biased toward the disc normal for non-ellipticals. Fixed observation and pull-away. |
| Galaxy image encounters | 4 | M64 (dust lane), Cartwheel (collision ring), Stephan's Quintet (interacting group with a foreground projection), Cosmic Horseshoe (strong lens field). One scoped, world-anchored image per encounter. M64 has a local spiral model for approach. | Authored viewing axis and fit, distance/angle-dependent image reveal, fixed observation and fade during withdrawal. |

[Director phase and approach code](../../Universe/src/reach/ReachVoyageDirector.ts#L723), [Galaxy vantage](../../Universe/src/reach/ReachGalaxyEncounter.ts#L18), [Encounter image lifecycle](../../Universe/src/reach/ReachEncounterImageView.ts#L39), [Surface image records](../../Universe/src/reach/ReachVisualAssets.ts#L19), [Spacecraft models](../../Universe/src/data/spacecraft.ts#L36), [Landmark image data](../../Universe/src/data/landmarkImages.ts), [Body and beam renderers](../../Universe/src/render/BodyRenderer.ts)

### Where the route repeats

- The 21 moon flybys share a recognizable maneuver. Parent framing, maps and visible irregularity do differentiate individual moons. The two Voyager and two Pioneer visits are particularly direct asset repeats. Adding more small ice worlds or ordinary spherical bodies would mostly extend the existing rhythm.
- Nineteen stellar portraits use the same close-disc grammar. Eta Carinae and V1 illustrate the difference between unusual astrophysics and an unusual visible encounter. Three pulsars have beam motion, and the Alpha pair already demonstrates the value of a change in shot structure.
- Nine black-hole stops share the lens family. Inclination, companions and Sagittarius A*'s sweep help. Another mass or host alone adds little perceptual range.
- Eighteen procedural galaxy stops hold a fixed observation. Their catalogue models break down into seven spirals, three barred spirals, three ellipticals, three irregulars and two lenticulars. The Needle and NGC 1300 get a deliberate silhouette reveal. Generic M82, Centaurus A, M51 and M87 do not expose all the outflow, companion or jet structure implied by their real counterparts.
- Sixteen photographed landmarks span several physical classes yet use the same camera sweep. The four V10 galaxy image encounters add distinct silhouettes with a common fixed reveal. Another static frame merits a stop only when its structure reads immediately at route scale.
- In the saved V10 comparison frames, M106 reads as a bar and two diffuse arms. Cartwheel's spokes and the Horseshoe's blue arc read at a glance. The Quintet's five visible galaxies share one apparent plane through the hold. Those frames give a direct benchmark for stronger silhouettes and for Markarian's proposed depth and camera movement. [M106](v10-stage3-evidence/single-m106-0.png), [Cartwheel](v10-stage3-evidence/single-cartwheel-0.png), [Cosmic Horseshoe](v10-stage3-evidence/native-horseshoe-primary.png), [Quintet](v10-stage3-evidence/single-quintet-0.png)
- The clearest underrepresented experiences are observing change over time, flying along extended structure, seeing several galaxies in depth, and moving between a galaxy's optical body and outflow. V10 has neither a measured tidal stream encounter nor an authored galaxy-scale wind, jet or radio-lobe reveal.

## Unused local material and earlier decisions

| Source or prior candidate | Audit finding |
| --- | --- |
| Named galaxy catalogue | Of 54 base extragalactic records, 19 have direct stops and 35 are unused as destinations. The remaining three V10 catalogue anchors are Cartwheel, Quintet and Horseshoe. Existing unused names are listed below. A catalogue record can be useful as a world anchor even when its procedural shape cannot express the object's signature. |
| Landmarks | NGC 602 and SN 1885A are the remaining unused extragalactic landmark records. R136a1, WOH G64 and V1 are already counted under their stellar aliases. NGC 1850 took the final slot in the 4 x 4, 512 px atlas. Its counterpart in the encounter provenance folder is not a fifth scoped galaxy texture. A new NGC 602 still can use scoped residency after generalizing the image target, or an alternate use of the scoped path through a data anchor. |
| Compact objects | M33 X-7, M81*, M106* and M104* remain unused as extragalactic stops. Their hosts, systems, orbital and lens machinery are present. M33 X-7 is worth a conditional eclipse trial. The remaining three repeat the nucleus format and are lower priority. |
| Camera and geometry | Alpha and Sagittarius A* provide local precedents for deterministic shot paths. LightPulse is an explorer tour effect with reusable presentation concepts. Procedural stars, near-cloud slots, floating origin and FarUniverse layers give depth and background context. FarUniverse's synthetic knots supply no observed membership. The local developer panorama and lens pilots have separate acceptance history. |
| Payload and explorer assets | The 16 registered landmark JPEGs and all four scoped V10 galaxy images are in current use. Local explorer-only material includes Perseverance, a representative Curiosity use, and the unselected legacy ISS model. Dawn and Galileo GLBs plus tour and narration media are omitted from the Reach package. Map resources, in-system orbital bodies and mesh models do not fill the priority extragalactic gaps. Existing tour text, voice and imagery need individual rights before any reuse. |
| Prior V10 candidates | The accepted V10 seven already occupy their proposed roles. NGC 602 remains a reserve. Antennae, Fornax A and Markarian's Chain are revived only for their tails, radio structure or group geometry. Hoag remains a ring alternate. SN 1885A remains deferred due to compactness, proximity to M31* in presentation and weak identity in the current shell model. NGC 1365 remains deferred because the accepted NGC 1300 covers the bar silhouette. The earlier V10 group and lens reserves, Quintet and Horseshoe, are already live. |

Unused base galaxy catalogue entries by role:

- **Satellite / dwarf**: Barnard's Galaxy, IC 1613, WLM, Sculptor Dwarf, Fornax Dwarf, Leo I and Sagittarius Dwarf. Favor the latter only with a visible stream.
- **Inclined or edge-on**: NGC 55, NGC 3628, M108, NGC 891 and NGC 7331. The Needle and Sombrero already cover the dominant silhouette. The Leo Triplet is a reserve concept contingent on displaying the tidal plume, with Quintet as the comparison.
- **Spiral, bar and active host**: M83, NGC 2403, M63, M94, M74, M77, M65, M66, M95, M96, M109 and NGC 1365. M94's ring and M77's active core would need a specific visible treatment. Generic registrations are deferred.
- **Virgo / other neighbors**: M49, M60, M86, M84, M100, M99, M61, M105 and M58. Reuse eligible members as group context, without separate routine stops.
- **Distinctive if rendered specifically**: Fornax A and the Antennae.

[Prior V10 reserves and image rights](REACH-V10-DESTINATION-AUDIT.md), [Universe asset notice](../../Universe/NOTICE.md), [Build and package asset rules](../BUILD_FROM_SOURCE.md), [Atlas loader](../../Universe/src/render/LandmarkSprites.ts#L56), [Local tour effect](../../Universe/src/render/TourEffects.ts)

## Original upstream and MIT boundary

The original project is Berk Comba / BigBrains' *Your Eyes In Space*. The recorded final MIT snapshot is `e52056897364e060fbd6d00951628f163b57d7a1`. Its direct child `cdbf6c29d0872ba8c81c57a6d9bf02206744ea43` relicenses the code under AGPL-3.0-or-later and introduces separate content terms. The current public README still declares AGPL. This audit uses the previous immutable-tree comparison and the current public project description and transition metadata. The pinned MIT license page could not be retrieved through the GitHub HTML view in this pass. The recorded comparison found zero new extragalactic galaxy, landmark or black-hole definitions between divergence and the cutoff. [Recorded source comparison](REACH-UPSTREAM-MIT-CUTOFF-01.md), [Upstream README](https://github.com/berkcomba/youreyesinspace), [Relicensing commit](https://github.com/berkcomba/youreyesinspace/commit/cdbf6c29d0872ba8c81c57a6d9bf02206744ea43)

| Upstream capability | V11 disposition |
| --- | --- |
| MIT-era stellar motion, ring illumination, nearby ring particles and tile horizon work | Options for stellar or Solar System presentation. Prior cutoff audit identifies the original commits and dependencies. Ring illumination and a close Saturn passage would deepen one existing theme. Extra KBOs Sedna, Gonggong, Quaoar and Orcus add little silhouette range with the inherited body path. |
| Post-cutoff peculiar galaxies, including ring, polar, warped and interacting systems | Scientific ideas for original work. Polar ring and long tidal-tail morphology survive screening. The Mice, Arp 273, NGC 2207/IC 2163, Penguin and Egg, Atoms for Peace and other collision rings compete for attention with Quintet, Cartwheel and the stronger candidates below. Candidate geometry or images come from independent archives and literature. |
| Post-cutoff volumes, far-cluster resolution and survey integration | Useful reference points for capability scouting. Broad catalogue coverage does little for encounter diversity. This audit proposes original, bounded spatial work for one named group or stream. |
| Live upstream pulsar, exoplanet, brown dwarf and deep-sky survey breadth; narrated events, terrain and newer lens work | Scope clues from public documentation. A catalogue count does not establish a differentiated visual path or data redistribution rights. The transition already places events, terrain and the automatic resolution governor outside the verified MIT window. No new import proposed. |

Use local MIT source and original Reach implementation. Preserve the full MIT grant, copyright, creator attribution and dependency notices. Separate source from observational data, images, narration, marks and catalogues. The prior HYG CC BY-SA obligations continue to apply to that dataset. This audit uses public feature descriptions only for post-cutoff scouting. [Prior comparison and exclusions](REACH-UPSTREAM-MIT-CUTOFF-01.md#7-v9-reconciliation), [Earlier post-cutoff feature inventory](REACH-V10-DESTINATION-AUDIT.md#upstream-and-the-mit-cutoff)

## Candidate evaluation

Distances are approximate from Earth and rounded for selection. Mly means million light-years. For far lenses, use the foreground anchor and state the distance convention separately from redshift and background-source distance. **Beyond M87*** means farther from Earth than the roughly 53-55 Mly turnaround anchor. It does not imply a new terminal stop. Existing-route enhancements keep the same named stop. Priority reflects visual distinction, encounter structure, asset readiness and panorama cost. [M87 distance reference](https://www.nasa.gov/missions/spitzer/the-giant-galaxy-around-the-giant-black-hole/)

**Shared asset and performance assumptions.** The native host creates a WebView2 per display. Reach followers use the primary pose while each view renders its own slice and allocates its own scene assets. Use one world-space anchor and shared elapsed time for any reveal. A square 1024 px mipmapped RGBA8 still is about 5.3 MiB per view or 16 MiB across three, excluding decoded bitmap copies and driver overhead. Two simultaneous stills can double the texture component. These are proposed budgets. Three cloud slots per view are available within the current 18-radius policy, with caps of 160,000 points per external cloud and 260,000 for the Milky Way. The all-resident photolandmark atlas is full. Its 2048 px RGBA8 base is 16 MiB per view before mipmaps, and each photographic cloud has 24,000 points. Retain bounded, encounter-scoped residency for additional imagery. [Host view](../Application/ReachWebApplication.cs#L460), [Panorama synchronization](../../Universe/src/reach/ReachPanorama.ts), [Cloud allocation](../../Universe/src/main.ts#L1402), [Photo-cloud generator](../../Universe/src/render/NebulaClouds.ts#L13)

**Asset rights.** Where an ESA/Hubble, ESA/Webb or ESO candidate image is named, use the exact archive credit and applicable CC BY 4.0 terms, subject to the asset's own wording and third-party exceptions. Record the source URL, credit, license, crop, recoloring, wavelength mapping, derivative dimensions and hash in offline provenance. Preserve credits in packaging. For original procedural work, cite the observations and retain local MIT and dependency notices. Figures, datasets, models and videos need their own clearance if redistributed. References below identify proposed source material. No asset derivatives or distribution clearances were produced during this audit. [ESA/Hubble terms](https://esahubble.org/copyright/), [ESA/Webb terms](https://esawebb.org/copyright/), [ESO terms](https://www.eso.org/public/outreach/copyright/), [Package attribution](../packaging/ATTRIBUTION.md)

### A. Largely existing rendering

| Candidate, class and distance | Distinction and camera | Reuse and new requirements | Complexity and three-monitor cost | Rights and priority |
| --- | --- | --- | --- | --- |
| **Centaurus A**, active radio galaxy, ~13 Mly. Existing-stop treatment. | Approach the familiar lenticular silhouette, settle into an optical/submillimetre composite that exposes the dust lane and outflow, then pull back before the existing nucleus visit. The change of wavelength gives a different reveal than M64's optical dust. ESO's close composite covers the inner outflow. | Reuse `g17`, image axis, scoped handoff and departure fade. Author one derivative and fit it to the inner field. Full giant lobes would require a different source and treatment. | Low. One active image per view. Check dust detail and visible outflow length at primary safe-area scale. | ESO image and full component credits under its terms. **First A choice** if the composite reads at route scale. [ESO observation and asset](https://www.eso.org/public/news/eso0903/) |
| **NGC 602**, young cluster with dusty star-forming ridges, ~200,000 ly. New SMC stop. | Reveal the cavity and ridges at an oblique-feeling composition from outside the cluster. Pause with ridge and stars together, then withdraw toward the SMC outskirts. Its key contrast is the dark ridge perimeter versus NGC 346's bright formation structures. | Reuse `l-ngc602` and the V10 scoped still presentation. Extend image-target registration to a landmark or use a host-relative observation anchor. No new atlas slot or shader. | Low to moderate. One still per view, with a temporary decode and upload. Check that the ridges survive downsizing and the main cluster stays inside the primary. | ESA/Webb `weic2425a` credit includes NASA, CSA, P. Zeidler, E. Sabbi, A. Nota and M. Zamani. **Reserve**, subject to direct comparison with NGC 346. [Webb image](https://esawebb.org/images/weic2425a/), [Distance and science](https://esawebb.org/news/weic2425/) |
| **M33 X-7**, eclipsing stellar black-hole binary, ~2.6-3 Mly. New M33 stop. | Start wide with both bodies, drift toward the observed eclipse alignment, then depart obliquely to separate them. Use clearly labeled compressed timing if showing an eclipse. A close lens portrait alone repeats LMC X-1/X-3. | Reuse local `m33x7`, the binary orbit, black-hole view and Alpha's framing precedent. Add camera and orbital-phase direction. If apparent occlusion fails with the existing lens pass, defer the eclipse rather than adding a new effect in this group. | Low to moderate for a pose trial. Three lens passes can be costly. Measure cold entry and source occlusion on the primary and followers. | MIT/local models and scientific credit. The linked Chandra composite is a reference with separate image credits. **Conditional reserve** behind non-compact encounters. [Chandra distance and binary evidence](https://www.chandra.cfa.harvard.edu/photo/2007/m33x7/) |

#### A candidates beyond M87*

| Candidate, class and distance | Distinction and camera | Reuse and new requirements | Complexity and three-monitor cost | Rights and priority |
| --- | --- | --- | --- | --- |
| **Antennae, NGC 4038/4039**, merging spiral pair, ~65-75 Mly in the cited archives. | Approach a single anchor, hold both nuclei and both long tails in one oblique-looking frame, then retreat along the tail axis. Compare against Quintet. Without readable tails this becomes another image of interacting cores. | Reuse `g54` and scoped photo reveal. Crop a suitable ground-based field around both tails. The VLT and Hubble nucleus views are reference alternatives for detail. | Low for the still. One texture per view. Faint tails and the image's aspect ratio are the main single-view and seam risks. | Start from ESO/DSS2 `eso1137f`, with ESA/Hubble and DSS2 credit and Davide De Martin acknowledgement. Confirm DSS2 derivative terms and tail readability before selection. **High beyond-M87* reserve**. [ESO wide-field asset](https://www.eso.org/public/images/eso1137f/), [Hubble core and distance](https://science.nasa.gov/asset/hubble/antennae-galaxies/) |
| **Tadpole Galaxy, UGC 10214**, interacting spiral with a long one-sided tidal tail, ~420 Mly. | Arrive toward the nucleus, ease laterally along the frame toward the chain of bright knots and end with a wide pull-away. Its asymmetry and long reading direction distinguish it from Quintet's compact grouping. | Reuse one world-space plate, a new catalogue anchor, and shared camera glide. Add a mask/crop that retains the full tail and control the off-axis image fade through the glide. | Low to moderate. One texture per view. Thin tail visibility is the budget gate. Keep a complete readable composition on one monitor before using the panorama for scale. | NASA, ESA, Holland Ford and ACS Science Team archive credit and exact derivative terms. **Alternate to Antennae**. Favor the one that reads at the smaller texture size. [Hubble image and distance](https://science.nasa.gov/asset/hubble/the-tadpole-galaxy-distorted-victim-of-cosmic-collision/) |
| **Hoag's Object**, detached ring galaxy, ~600 Mly. | Front-on approach, quiet hold on the blue ring, clear gap and yellow core, then retreat along the image axis. The clean separation differs from Cartwheel spokes, though both center on a ring. | Reuse V10 scoped image and add an anchor with independent coordinates. One cropped, feathered still. | Low. One square-ish texture/view. Keep complete ring clear of both seam and card. | ESA/Hubble `opo0221a`, NASA/ESA and Hubble Heritage Team under archive terms. **Low alternate** if a second ring is specifically wanted. [Hubble image](https://esahubble.org/images/opo0221a/), [NASA distance](https://science.nasa.gov/missions/hubble/a-strange-ring-galaxy/) |

### B. Moderate rendering extensions

| Candidate, class and distance | Distinction and camera | Reuse and new requirements | Complexity and three-monitor cost | Rights and priority |
| --- | --- | --- | --- | --- |
| **M82**, starburst galaxy and bipolar galactic wind, ~12 Mly. Existing-stop enhancement. | Arrive near edge-on, hold disk and both plumes, make a shallow rise along one plume and back out with the outflow still visible. Wind filaments change the silhouette and give the camera a second subject. | Reuse `g20`, galaxy LOD and authored vantage. Add a small world-anchored filament layer and common reveal phase. The credited Hubble mosaic can be a one-image scale and composition pilot. Distinguish artistic motion from observed gas velocities. | Moderate. Budget one low-count point or ribbon layer, scoped to the encounter. Wide alpha overdraw and cloud allocation at entry dominate risk. | Original geometry from independent references. Any Hubble derivative credits NASA, ESA and Hubble Heritage Team. **First spatial prototype**. [Hubble mosaic](https://esahubble.org/images/heic0604a/), [NASA/JAXA wind description](https://science.nasa.gov/missions/xrism/nasa-jaxas-xrism-telescope-clocks-hot-wind-of-galaxy-m82/) |
| **SN 1987A**, young supernova remnant, ~168,000 ly. Existing-stop enhancement. | Approach to show the equatorial ring, settle for compressed sequential hotspot brightening, then pull back to show the outer rings. Present shock illumination as change over observation epochs. | Keep the existing LMC anchor and photograph as context. Add an aligned series of time-gated highlights or two registered epoch plates with a short dissolve. The supplied landmark image remains available for ordinary context. | Moderate. Prefer a small animated overlay. With epoch plates, record two-texture peak, predecode and release in all contexts. A shared elapsed phase keeps hot spots synchronized. | Retain the bundled ESA/Hubble/NASA credit. Clear and credit each exact epoch asset or cite observations for original geometry. **First temporal prototype**. [NASA time series](https://science.nasa.gov/missions/hubble/the-dawn-of-a-new-era-for-supernova-1987a/), [Webb shock and ring description](https://science.nasa.gov/missions/webb/webb-reveals-new-structures-within-iconic-supernova/) |
| **Markarian's Chain**, apparent chain of galaxies in Virgo, ~50-55 Mly as a field. | Enter along the chain near M84 and M86, glide sideways to reveal different apparent depths, then widen toward Virgo A. This adds a spatial group and lateral motion distinct from the Quintet still. Keep ordinal placement before the M87 pair as part of the Virgo sequence. | Reuse catalogue `g29` and `g28`, existing background sprites and a new group anchor. Add selected identified members, an authored member-distance model and a move that preserves the projected line. Use sprites for most members. Avoid assuming one common 3D plane or a uniform group velocity. | Moderate. Keep live clouds inside the current cap, plan fewer than three near clouds for the first trial, and hold stable sprite/near handoff. Measure allocation churn during the pan. | Original layout from independent coordinate and distance records. The linked APOD image is copyrighted by Chuck Ayoub and is a reference. **First new extragalactic stop to review**. [Field and image credit](https://science.nasa.gov/image-article/apod-2026-may-1-markarian-s-chain/) |
| **Virgo A (M87)**, giant elliptical with a relativistic jet, ~55 Mly. Existing pre-turnaround stop. | Start wide with M87, ease along the lateral jet and frame its bright knots, then align toward the existing nucleus encounter. Distinct direction and scale bridge the host and its black hole. | Reuse `g25`, galaxy and authored camera paths. Add an encounter-scale low-count jet mesh or sprites and a scale handoff that keeps the nucleus centered. Length and brightness are presentation parameters. | Moderate. Cap knot count and additive coverage. Measure startup near the galaxy-to-lens transition, with the full-screen pass reserved for the nucleus framing. | Cite NASA observations for original geometry. Archive composites carry multiple instrument and processing credits if used. **High runner-up**, after M82 establishes a differentiated outflow. [NASA M87 and jet](https://www.nasa.gov/missions/spitzer/the-giant-galaxy-around-the-giant-black-hole/), [Hubble jet sequence](https://science.nasa.gov/asset/hubble/galaxy-m87-jet-annotated/) |
| **V838 Monocerotis**, eruptive star and interstellar dust light echo, ~20,000 ly. New Milky Way stop. | Approach a dim star inside the dust, hold nearly still through selected registered epochs as the illuminated pattern moves outward, then retreat on axis. The spectacle is moving illumination through existing dust. | Reuse the scoped image lifecycle and landmark framing. Add an elapsed-driven epoch sequence with co-registered stars, matched crops and exposure, explicit dates, and a shared departure fade. | Moderate. Limit to two simultaneous textures per view. Verify decode cadence, seams and brightness continuity, especially when entering an epoch near the end of a restored hold. | ESA/Hubble `heic0617a` credits NASA, ESA and H. Bond (STScI). Check the terms and credits of every additional epoch and record registration changes. **Highest new Milky Way priority**. [Hubble epoch images](https://esahubble.org/images/heic0617a/), [NASA light-echo explanation](https://science.nasa.gov/missions/hubble/light-echoes-from-v838-mon/) |
| **Eta Carinae and its Homunculus**, massive binary and bipolar circumstellar ejecta, ~7,500 ly. Existing-stop enhancement. | Arrive outside the two lobes, make a shallow arc across their waist, then depart past one lobe with both still readable. The silhouette replaces a generic close stellar surface with a known three-dimensional structure. | Reuse Eta's anchor, star and authored-shot precedents. Add a bounded two-lobe mesh or point shell with a central extinction lane and art-directed illumination. Keep the broader Carina Nebula visit distinct. | Moderate. A small shell is feasible. Layered dust, emissive surfaces and the star can create fill and corner contrast issues, especially on the high-resolution view. | NASA/ESA HST credit for the ESO reference. Cite source morphology if producing original geometry. Any downloaded 3D model has separate terms. **Strong Galactic upgrade reserve**. [ESO Homunculus](https://www.eso.org/public/images/eso0336a/), [NASA 3D reference](https://science.nasa.gov/3d-resources/eta-carinae-homunculus-nebula-high-mass-loss-rate/) |

#### B candidate beyond M87*

| Candidate, class and distance | Distinction and camera | Reuse and new requirements | Complexity and three-monitor cost | Rights and priority |
| --- | --- | --- | --- | --- |
| **Fornax A, NGC 1316**, radio galaxy and merger remnant, ~60-62 Mly. | Approach the optical host, draw back as two false-color radio lobes appear and reveal the scale contrast, then depart along the lobe axis. This is a change of wavelength and scale. Prefer it over a second dust-lane portrait. | Reuse `g51`, scoped image lifetime, and framed departure. Add optical-to-radio co-registration and independently anchored low-detail lobes or a two-stage plate. Prefer original lobe geometry if image terms are unresolved. | Moderate. Budget one optical still plus small lobe layer, or two stills only during the transition. Keep the complete lobe pair readable on one monitor. | Credit MeerKAT/INAF/SARAO and exact research contributors if licensed imagery is used. The prior cleared Hubble image covers optical dust only. **Highest B candidate beyond M87***. Compare directly to Centaurus A's inner-outflow treatment. [Radio study](https://doi.org/10.1051/0004-6361/201936867), [INAF distance and radio context](https://www.media.inaf.it/2020/01/29/fornax-a-meerkat/), [MeerKAT survey imagery and credits](https://sites.google.com/inaf.it/meerkatfornaxsurvey/pretty-pictures), [Optical asset](https://esahubble.org/images/opo0511a/) |

### C. Substantially new rendering

| Candidate, class and distance | Distinction and camera | Reuse and new requirements | Complexity and three-monitor cost | Rights and priority |
| --- | --- | --- | --- | --- |
| **Sagittarius dwarf spheroidal and stream**, disrupting Milky Way satellite, ~86,000 ly to its core. | Approach from outside the Galactic disc, trace a visible section of one stellar stream, then pull back to reveal its orientation around the Milky Way. The stream is diffuse. Use a labeled density enhancement to make the wrapping shape legible. | Reuse Milky Way and dwarf anchor `g13`, world frames, floating origin and point renderer. Add a traced, variable-width 3D stream with independent data, distance bins, LOD and camera blocking against the disc. Reconcile the local dwarf record's 20 kpc estimate with the selected science value before placement. | High. Stream points and soft coverage overlap the heavy Milky Way cloud. First trial should use one bounded arc, a capped point budget and stable LOD across seams. | Cite stream studies and distance work. Check survey terms if distributing samples or derived catalogue products. Original procedural geometry with MIT notices can use published parameters. **First C concept** if the silhouette reads against the Milky Way. [Stream model and observed tracks](https://doi.org/10.1088/0004-637x/714/1/229), [Core distance](https://doi.org/10.1051/0004-6361/201730707) |

#### C candidates beyond M87*

| Candidate, class and distance | Distinction and camera | Reuse and new requirements | Complexity and three-monitor cost | Rights and priority |
| --- | --- | --- | --- | --- |
| **NGC 4650A**, polar-ring galaxy, ~130 Mly. | Approach along the host plane, then move above it so the near-perpendicular structure opens and the two planes separate before departure. The change in viewpoint delivers the signature that a flat Cartwheel or Horseshoe does not. | Reuse galaxy point material, floating origin and authored camera. Add independent host and polar components, relative orientation and density, dust, and coupled LOD. An archival still can establish the intended framing before original spatial work. | High. Treat the two components as one encounter point budget with coordinated LOD. Verify blending where the planes overlap and movement crosses seams. | Original geometry from independent references. ESA/Hubble `opo9916a` attribution and CC BY terms apply to any reused image. Post-cutoff upstream models are excluded. **Highest spatial C candidate beyond M87***. [Hubble morphology](https://esahubble.org/images/opo9916a/), [ESO distance reference](https://www.eso.org/public/archives/books/pdfsm/book_0002.pdf) |
| **Abell 370 and the Dragon Arc**, rich galaxy cluster and strong lens, ~4-5 billion ly to the lens in cited studies and archive conventions. | Establish a broad cluster field, move to a narrow observation axis to follow arcs among member galaxies, then widen and depart. Distinguish observed source images and a separate illustrative lens view. The crowded field and multiple arcs provide different scale from the Horseshoe. | Reuse galaxy sprites, local image plane for reference, and shared panorama projection. For the spatial experience, add authored members and distinct background distances, plus cluster-scale lens mapping from a compatible model or original bounded approximation. The compact-hole post-pass addresses a different problem. | Very high. Multi-member LOD and view-sized lensing are the main costs. Prefer localized rendering and bounded sources over three whole-viewport passes. A single still is cheaper and overlaps two existing V10 encounters. | ESA/Hubble Frontier Fields full archive credit for the image. Confirm exact lens-model rights before bundling data. Document foreground distance convention and arc source distance separately. **Long-range research reserve**. [Hubble cluster field](https://esahubble.org/images/heic1711a/), [Dragon Arc and distance](https://www.cfa.harvard.edu/news/a-treasure-trove-of-unseen-stars-seen-beyond-the-dragon-arc) |

## Owner and Aster review

- Compare M82, SN 1987A and Markarian's Chain side by side as three different experiences: wind, change over time and group parallax. Centaurus A is the lowest-effort comparison path. V838 Mon is the strongest alternative if a new time-driven stop is preferred to revising a remnant.
- Compare any proposed new stop to its closest V10 counterpart at equal apparent scale. Give the subject room on the primary with the card visible. Check one monitor and the accepted three physical resolutions, with the same world orientation and observation phase across slices. Review approach, observation and departure in both directions and from a restored mid-encounter state.
- Use V10's 30 FPS schedule as the comparison baseline. Measure frame intervals and cold-entry stalls alongside cadence, texture/point peaks and repeated departure cleanup. The existing roughly 30 FPS bounded fixture measured software render returns. It does not establish headroom for new effects. Verify native mixed-DPI presentation in isolation if an implementation is later approved. [V10 cadence and residency evidence](REACH-V10-INTEGRATION-RESULTS.md#validation)
- Keep the M87* turnaround for this review. Every farther candidate is a separate detour decision. Reconcile candidate anchors, directional phases and restart behavior with the current route/checkpoint and host reset contracts only after a scope decision. This audit makes no new save-policy choice.

## Validation and inventory

The production route was decoded from the current Universe working tree using `DeveloperTools/list-destination-jumps.mjs`. Base commits are `6e32e74b45f13e5158b9f2e9f2f2dc44f1d970bd` for Screensaver and `5ed84187c16930517ea3c07261cd4c330e2b41c5` for Universe, with the accepted V10 work present in their working trees. The ordered IDs, group coverage and terminal stop were checked mechanically. The SHA-256 of the compact ordered-ID JSON is `6f1bbb345b7c7659792e78e41b1b225edad1239f799fd49ba7a38e683a8b334b`, matching the accepted V10 route. Source confirms rendering and camera paths. Candidate appearance, panorama performance and full asset clearance need later evaluation. This review used existing V10 native/browser evidence and ran no new playback.

| Outbound index | Source ID | Destination | Inventory group and visible signature |
| ---: | --- | --- | --- |
| 0 | `earth` | Earth | Surface planets / Mapped blue globe |
| 1 | `iss` | ISS | Spacecraft / NASA ISS station model |
| 2 | `moon` | Moon | Moon flybys / Mapped cratered disc |
| 3 | `hubble` | Hubble Space Telescope | Spacecraft / Hubble cylinder and panels |
| 4 | `jwst` | James Webb Space Telescope | Spacecraft / Webb mirror and sunshield |
| 5 | `mars` | Mars | Surface planets / Mapped rust-colored globe |
| 6 | `sun` | Sun | Sun / Bright solar disc and corona |
| 7 | `parker` | Parker Solar Probe | Spacecraft / Parker heat-shield silhouette |
| 8 | `mercury` | Mercury | Surface planets / Procedural cratered globe |
| 9 | `venus` | Venus | Surface planets / Cloudy atmosphere |
| 10 | `phobos` | Phobos | Moon flybys / Mapped irregular moon |
| 11 | `deimos` | Deimos | Moon flybys / Mapped irregular moon |
| 12 | `vesta` | Vesta | Small bodies / Cratered asteroid |
| 13 | `ceres` | Ceres | Dwarf planets / Cratered dwarf globe |
| 14 | `jupiter` | Jupiter | Giant planets / Mapped bands and storms |
| 15 | `juno` | Juno | Spacecraft / Juno solar-panel wings |
| 16 | `io` | Io | Moon flybys / Mapped volcanic terrain |
| 17 | `europa` | Europa | Moon flybys / Mapped fractured ice |
| 18 | `ganymede` | Ganymede | Moon flybys / Mapped mottled terrain |
| 19 | `callisto` | Callisto | Moon flybys / Mapped cratered terrain |
| 20 | `saturn` | Saturn | Giant planets / Broad ring plane |
| 21 | `mimas` | Mimas | Moon flybys / Mapped cratered ice |
| 22 | `enceladus` | Enceladus | Moon flybys / Mapped bright icy terrain |
| 23 | `tethys` | Tethys | Moon flybys / Mapped icy terrain |
| 24 | `dione` | Dione | Moon flybys / Mapped rocky-ice terrain |
| 25 | `rhea` | Rhea | Moon flybys / Mapped cratered ice |
| 26 | `titan` | Titan | Moon flybys / Hazy atmosphere |
| 27 | `iapetus` | Iapetus | Moon flybys / Two-tone terrain treatment |
| 28 | `halley` | 1P/Halley | Small bodies / Dim irregular nucleus |
| 29 | `uranus` | Uranus | Giant planets / Pale ice giant and rings |
| 30 | `miranda` | Miranda | Moon flybys / Procedural icy moon |
| 31 | `ariel` | Ariel | Moon flybys / Procedural icy moon |
| 32 | `umbriel` | Umbriel | Moon flybys / Procedural dark moon |
| 33 | `titania` | Titania | Moon flybys / Procedural icy moon |
| 34 | `oberon` | Oberon | Moon flybys / Procedural icy moon |
| 35 | `neptune` | Neptune | Giant planets / Blue ice giant and rings |
| 36 | `triton` | Triton | Moon flybys / Procedural icy disc |
| 37 | `pluto` | Pluto | Dwarf planets / Procedural dwarf globe |
| 38 | `charon` | Charon | Moon flybys / Procedural icy companion |
| 39 | `haumea` | Haumea | Dwarf planets / Elongated dwarf body |
| 40 | `makemake` | Makemake | Dwarf planets / Procedural reddish dwarf |
| 41 | `newhorizons` | New Horizons | Spacecraft / Representative Pioneer model |
| 42 | `eris` | Eris | Dwarf planets / Procedural bright dwarf |
| 43 | `pioneer11` | Pioneer 11 | Spacecraft / Pioneer shared model |
| 44 | `pioneer10` | Pioneer 10 | Spacecraft / Pioneer shared model |
| 45 | `voyager2` | Voyager 2 | Spacecraft / Voyager shared model |
| 46 | `voyager1` | Voyager 1 | Spacecraft / Voyager shared model |
| 47 | `star:c64548` | Proxima Centauri | Individual stellar portraits / Red dwarf |
| 48 | `alpha-centauri-ab` | Alpha Centauri A/B | Stellar pair / Authored double-star sequence |
| 49 | `star:c80155` | Barnard's Star | Individual stellar portraits / Red dwarf |
| 50 | `star:c108500` | Wolf 359 | Individual stellar portraits / Red dwarf |
| 51 | `star:c49269` | Lalande 21185 | Individual stellar portraits / Red dwarf |
| 52 | `star:c29786` | Sirius A | Individual stellar portraits / Bright A-type disc |
| 53 | `star:c109365` | Ross 248 | Individual stellar portraits / Red dwarf |
| 54 | `star:c15247` | Epsilon Eridani | Individual stellar portraits / K-type disc |
| 55 | `star:c7458` | Tau Ceti | Individual stellar portraits / G-type disc |
| 56 | `star:c83130` | Vega | Individual stellar portraits / A-type disc |
| 57 | `star:c19796` | Aldebaran | Individual stellar portraits / Orange giant |
| 58 | `star:c10818` | Polaris | Individual stellar portraits / Yellow supergiant portrait |
| 59 | `l-pleiades` | Pleiades (M45) | Photo clusters / Reflection nebulosity with cluster |
| 60 | `star:c25822` | Betelgeuse | Individual stellar portraits / Red supergiant |
| 61 | `star:c73646` | Antares | Individual stellar portraits / Red supergiant |
| 62 | `l-helix` | Helix Nebula (NGC 7293) | Photo nebulae / Extended planetary-nebula shell |
| 63 | `l-vela` | Vela Pulsar | Pulsars / Pulsar beams |
| 64 | `l-m27` | Dumbbell Nebula (M27) | Photo nebulae / Bipolar planetary nebula |
| 65 | `star:c22577` | Rigel | Individual stellar portraits / Blue supergiant |
| 66 | `l-m42` | Orion Nebula (M42) | Photo nebulae / Bright star-forming field |
| 67 | `star:c92866` | Deneb | Individual stellar portraits / Bright supergiant disc |
| 68 | `l-lich` | Lich (PSR B1257+12) | Pulsars / Pulsar beams and planets |
| 69 | `l-m57` | Ring Nebula (M57) | Photo nebulae / Compact annular planetary nebula |
| 70 | `a0620` | A0620-00 | Stellar black hole systems / Stellar lens and donor |
| 71 | `l-m8` | Lagoon Nebula (M8) | Photo nebulae / Emission cloud |
| 72 | `l-m16` | Eagle Nebula (M16) | Photo nebulae / Ionized pillars |
| 73 | `l-m1` | Crab Nebula (M1) | Photo remnants / Filamentary remnant |
| 74 | `l-crabpsr` | Crab Pulsar | Pulsars / Pulsar beams |
| 75 | `cygx1` | Cygnus X-1 | Stellar black hole systems / Stellar lens and massive donor |
| 76 | `star:l3` | Eta Carinae | Individual stellar portraits / Massive-binary primary portrait |
| 77 | `v404` | V404 Cygni | Stellar black hole systems / Stellar lens and donor |
| 78 | `l-carina` | Carina Nebula (NGC 3372) | Photo nebulae / Complex emission cloud |
| 79 | `l-casa` | Cassiopeia A | Photo remnants / Filamentary remnant shell |
| 80 | `l-omegacen` | Omega Centauri | Photo clusters / Dense globular field |
| 81 | `sgra` | Sagittarius A* | Galactic nuclei / Authored lens sweep |
| 82 | `star:l15` | R136a1 | Individual stellar portraits / Hot Wolf-Rayet portrait |
| 83 | `l-30dor` | Tarantula Nebula (30 Doradus) | Photo nebulae / Extended emission field |
| 84 | `l-sn1987a` | SN 1987A | Photo remnants / Ringed remnant |
| 85 | `star:l17` | WOH G64 | Individual stellar portraits / Red supergiant portrait |
| 86 | `galaxy:g3` | Large Magellanic Cloud | Procedural galaxies / Irregular cloud |
| 87 | `lmcx1` | LMC X-1 | Stellar black hole systems / Inclined stellar lens |
| 88 | `lmcx3` | LMC X-3 | Stellar black hole systems / Inclined stellar lens |
| 89 | `l-ngc1850` | NGC 1850 | Photo clusters / Double-cluster photograph |
| 90 | `galaxy:g4` | Small Magellanic Cloud | Procedural galaxies / Irregular cloud |
| 91 | `l-ngc346` | NGC 346 | Photo nebulae / Cluster and sculpted gas |
| 92 | `galaxy:g5` | M32 | Procedural galaxies / Compact elliptical glow |
| 93 | `galaxy:g1` | Andromeda (M31) | Procedural galaxies / Inclined spiral |
| 94 | `l-g1` | Mayall II / G1 | Procedural clusters / Compact globular glow |
| 95 | `l-ngc206` | NGC 206 | Procedural clusters / Extended stellar association |
| 96 | `star:l23` | Hubble's V1 Cepheid | Individual stellar portraits / Cepheid stellar portrait |
| 97 | `m31star` | M31* | Galactic nuclei / Nuclear lens |
| 98 | `galaxy:g6` | M110 | Procedural galaxies / Elongated dwarf elliptical glow |
| 99 | `galaxy:g2` | Triangulum (M33) | Procedural galaxies / Spiral disc |
| 100 | `l-ngc604` | NGC 604 | Photo nebulae / Emission region |
| 101 | `galaxy:g16` | NGC 300 | Procedural galaxies / Spiral disc |
| 102 | `galaxy:g14` | Sculptor Galaxy (NGC 253) | Procedural galaxies / Inclined bar model |
| 103 | `galaxy:g20` | Cigar Galaxy (M82) | Procedural galaxies / Irregular model |
| 104 | `galaxy:g19` | Bode's Galaxy (M81) | Procedural galaxies / Spiral disc |
| 105 | `galaxy:g17` | Centaurus A | Procedural galaxies / Lenticular model |
| 106 | `cenastar` | Centaurus A* | Galactic nuclei / Inclined nuclear lens |
| 107 | `galaxy:g33` | Black Eye Galaxy (M64) | Galaxy image encounters / Photographic central dust band |
| 108 | `galaxy:g22` | Pinwheel Galaxy (M101) | Procedural galaxies / Open spiral disc |
| 109 | `galaxy:g36` | M106 | Procedural galaxies / Bar model |
| 110 | `galaxy:g23` | Whirlpool Galaxy (M51) | Procedural galaxies / Spiral model |
| 111 | `galaxy:g24` | Sombrero Galaxy (M104) | Procedural galaxies / Bulge and inclined disc model |
| 112 | `galaxy:g49` | NGC 1300 | Procedural galaxies / Authored face-on bar |
| 113 | `galaxy:g48` | Needle Galaxy (NGC 4565) | Procedural galaxies / Authored thin edge-on disc |
| 114 | `galaxy:g56` | Stephan's Quintet | Galaxy image encounters / Photographic interacting group |
| 115 | `galaxy:g55` | Cartwheel Galaxy | Galaxy image encounters / Photographic rings and spokes |
| 116 | `galaxy:g57` | Cosmic Horseshoe | Galaxy image encounters / Photographic lensed arc |
| 117 | `galaxy:g25` | Virgo A (M87) | Procedural galaxies / Elliptical halo |
| 118 | `m87star` | M87* | Galactic nuclei / Turnaround lens |
