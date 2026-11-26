# Reach V11 Stage 3 developer review

November 26, 2026. Stage 3 adds ten isolated Destination Jump treatments. The review round trip starts at Earth, visits the ten Stage 3 encounters and turns at M87*. The six Aster-accepted treatments remain selectable through the Stage 1 and Stage 2 previews. The production route still has 119 stops in its V10 order. Owner/Aster review is the integration gate. [Destination Jump instructions](../DeveloperTools/README.md)

## Observation sequences

The browser boards show early, middle and late outbound observation plus the middle return view. The native boards show the same physical three-display layout for each encounter. Full-size source frames are in the evidence directory.

| Group | Browser observation sequence | Native screenshots |
| --- | --- | --- |
| 3A | [Existing destination enhancements](v11-stage3-evidence/stage-3a-observation-sequence.jpg) | [Three physical displays](v11-stage3-evidence/stage-3a-native-displays.jpg) |
| 3B | [Extended encounters](v11-stage3-evidence/stage-3b-observation-sequence.jpg) | [Three physical displays](v11-stage3-evidence/stage-3b-native-displays.jpg) |
| 3C | [Additional encounters](v11-stage3-evidence/stage-3c-observation-sequence.jpg) | [Three physical displays](v11-stage3-evidence/stage-3c-native-displays.jpg) |

| Encounter | What to look for | Morphology reference |
| --- | --- | --- |
| Halley's Comet | The flyby moves from the illuminated green-white coma into the curved dust fan and straight blue ion tail. The ion tail tracks the instantaneous anti-solar axis. The return traverses the encounter in reverse. | [NASA comet facts](https://science.nasa.gov/solar-system/comets/facts/) |
| Eta Carinae | The camera shifts across two textured hollow lobes and the thin equatorial ejecta that cross at the bright waist. The close encounter suppresses the wider Carina background photograph. | [Hubble view of the Homunculus](https://science.nasa.gov/image-detail/etacarinae-hubbleschmidt-1764/) |
| Virgo A | The fly-along enlarges the blue knots of the relativistic jet, then widens to reconnect the jet with the warm nucleus. The jet width and curvature are exaggerated for readability. | [Hubble jet time series](https://science.nasa.gov/asset/hubble/galaxy-m87-jet-annotated/) |
| Centaurus A | The warmer stellar body is crossed by a dark lane whose attenuation changes with viewpoint. Two uneven blue outflows remain legible above and below it. | [ESO optical and radio composite](https://cdn3.eso.org/public/images/eso0903a/) |
| Fornax A | Starts on the optical galaxy, then reveals two diffuse false-color radio lobes during the pullback. The galaxy stays in frame for scale. [Native late reveal](v11-stage3-evidence/native-fornax-late-primary.jpg) | [MeerKAT observations](https://doi.org/10.1051/0004-6361/201936867) |
| Antennae Galaxies | Two differently inclined spirals and a pink overlap give way to the full pair of curving tidal tails as the camera backs out. | [Hubble observations](https://science.nasa.gov/asset/hubble/antennae-galaxies/) |
| Tadpole Galaxy | The fly-along gives the viewer a close pass beside the asymmetric host, tracks the tail, then pulls back to frame their relationship. The return follows the path in reverse. [Native late reveal](v11-stage3-evidence/native-tadpole-late-primary.jpg) | [Hubble morphology](https://science.nasa.gov/asset/hubble/the-tadpole-galaxy-distorted-victim-of-cosmic-collision/), [SIMBAD anchor](https://simbad.u-strasbg.fr/simbad/sim-id?Ident=Tadpole+Galaxy) |
| M33 X-7 | The orange disk crosses behind the blue companion at mid-observation. Each disk point fades only when the camera-to-point ray intersects the donor silhouette. [Native eclipse](v11-stage3-evidence/native-m33x7-eclipse-primary.jpg) | [Chandra observations](https://www.chandra.cfa.harvard.edu/photo/2007/m33x7/), [Orosz et al.](https://pubmed.ncbi.nlm.nih.gov/17943124/) |
| NGC 602 | Dust slopes and lit ridges form an irregular cavity around a young blue cluster. The near and far structures move apart during the oblique pass. | [ESA/Webb observation](https://esawebb.org/images/weic2425a/) |
| Hoag's Object | The viewing angle changes across the blue ring, its clear gap and its compact amber nucleus. | [Hubble morphology](https://science.nasa.gov/missions/hubble/a-strange-ring-galaxy/), [SIMBAD anchor](https://simbad.u-strasbg.fr/simbad/sim-id?Ident=Hoag%27s+Object) |

All ten use original seeded geometry. No reference photographs, radio maps or derived textures are bundled for Stage 3. Geometry, color, timing and apparent scale are illustrative. Halley's coma shows an active apparition around the existing moving comet. The M33 X-7 sequence uses a separate illustrative local model at the catalogue sky position and distance, with a compressed eclipse and enlarged components. [Universe MIT source boundary](REACH-UPSTREAM-MIT-CUTOFF-01.md)

## Reconstruction and scope

- The Stage 3 route completed 22 legs, including its return to Earth. All 140 cruise, observation and departure reconstruction samples matched the continuing director for camera pose, phase, effect progress and odometer. There were 60 directional observation poses. Production parsing rejected the Stage 3 checkpoints. The production ordered-ID SHA-256 remained `6f1bbb345b7c7659792e78e41b1b225edad1239f799fd49ba7a38e683a8b334b`. [Stage 3 checkpoint evidence](v11-stage3-evidence/checkpoints.json)
- The Destination Jump launcher loaded 119 production stops and 52 development selections. The source test exercised all ten Stage 3 destinations at two and eight seconds of cruise, including observation, departure, return and fresh repeat. The queue UI self-test and six accepted V11 stage tokens also passed.
- The four polished Stage 1 and two Stage 2 encounters reproduced all 84 captured checkpoints exactly against the accepted Stage 2 review artifacts. [Polished Stage 1 reference](v11-stage2-evidence/polish/checkpoints.json), [Stage 2 reference](v11-stage2-evidence/checkpoints.json)
- The Universe typecheck, isolated offline web build and native Debug build passed. Warnings concerned the Vite bundle size and the existing WindowsBase, WinForms DPI and unavailable NuGet audit-service warnings.
- Stage 3 extends the developer stop definitions, authored poses, checkpoint bounds and scoped effect renderer. The V11 review schedule continues to use 30 FPS. Shared panorama projection files were outside the edit. The isolated developer routes run without a journey store.

## Performance and synchronization

The Edge fixture uses one 2560 x 1440 view or the three-view 3840 x 2160, 2560 x 1440 and 1920 x 1080 layout on the RTX 4080 SUPER through ANGLE D3D11. Each moving observation sample lasts about three seconds. A separate sample covers cold entry after the previous layer has been released. Render-return timings measure CPU time around the render call. Native cadence measures publication and consumption of panorama frames. Neither metric measures GPU completion.

| Encounter | Single / mean three-view FPS | Three-view interval p95, max (ms) | Three-view render-return p95 (ms) | Cold-entry interval max (ms) | Points per view |
| --- | ---: | ---: | ---: | ---: | ---: |
| Halley's Comet | 30.00 / 30.02 | 38.9 | 0.6 | 39.1 | 18,680 |
| Eta Carinae | 30.00 / 30.00 | 33.4 | 0.5 | 33.6 | 18,680 |
| Virgo A | 30.00 / 30.00 | 33.4 | 0.6-0.7 | 33.8 | 20,300 |
| Centaurus A | 30.00 / 30.00 | 33.4 | 0.5-0.6 | 33.5 | 24,600 |
| Fornax A | 30.00 / 30.00 | 33.4 | 0.5 | 33.5 | 22,900 |
| Antennae Galaxies | 30.00 / 30.00 | 33.4 | 0.5 | 33.7 | 21,800 |
| Tadpole Galaxy | 30.00 / 30.00 | 33.4 | 0.5 | 33.5 | 20,500 |
| M33 X-7 | 30.00 / 30.00 | 33.5 | 0.5 | 38.9 | 22,100 |
| NGC 602 | 30.00 / 30.00 | 33.4 | 0.5 | 33.5 | 19,140 |
| Hoag's Object | 30.00 / 30.00 | 33.4 | 0.5 | 33.8 | 20,200 |
| Stage 2 Sagittarius stream | 30.00 / 30.00 | 33.4 | 0.5-0.6 | 66.7 | 23,000 |
| Stage 2 NGC 4650A | 30.00 / 30.00 | 33.4 | 0.4-0.5 | 33.5 | 21,000 |
| Stage 1 Markarian reference | 30.00 / 30.00 | 33.4 | 0.5 | 39.0 | 19,250 |

All three views agreed on checkpoint position, orientation and normalized effect progress after the pause propagated. All ten point layers were disposed by late departure and cold re-entry recreated the same point counts. The peak attribute allocation was 885,600 bytes per view before renderer overhead. The encounter layer allocates no textures. The browser fixture detected no shader errors, context losses, external resource entries or journey keys. [Stage 3 raw browser results](v11-stage3-evidence/browser-single-panorama.json), [accepted Stage 2 baseline](v11-stage2-evidence/browser-single-panorama.json), [Stage 1 Markarian reference](v11-stage1-evidence/browser-single-panorama.json)

In the offline native host, the ten Destination Jump trips reached observation on all three physical displays. The short sequence-rate samples ranged from 29.80 to 30.35 Hz across views, compared with 29.87 to 29.91 Hz in the Stage 2 native samples. The three windows' sampled sequence numbers matched or differed by one. Each view reported empty journey storage. [Stage 3 native status records](v11-stage3-evidence/), [Stage 2 native review](REACH-V11-STAGE2-RESULTS.md#native-three-display-review)

The native close pass brings Halley's coma to the left edge of the primary. Eta Carinae's upper lobe and part of Hoag's outer ring extend above it at the captured angle. The Tadpole's middle shot follows the tail before the late view returns the host into frame. The observation sequences provide the wider single-view reference. The native sample covers this monitor layout and short observation windows. Owner settings, native state and the pending reset marker retained their pre-capture hashes or absence.

## Source and review tooling

| Repository | Files and responsibilities |
| --- | --- |
| Universe | `ReachStage3.ts` defines stops, cards, anchors, axes and observation poses. `ReachStage3Samples.ts` defines the seeded geometry. `ReachStage1.ts` dispatches the poses, and `ReachStage1View.ts` reuses the existing GPU layer lifecycle and adds progress-driven shader treatments. |
| Universe | `ReachVoyageDirector.ts` resolves the review route and supplies body-relative poses. `JourneyState.ts` handles the farther developer anchors. `main.ts` supplies authoritative targets and applies scoped background fades. |
| Screensaver | `Program.cs` admits the Stage 3 queue tokens. The [DeveloperTools](../DeveloperTools/README.md) listing and source test cover their selection and playback. The [review runners](v11-stage1-evidence/) produce Stage 3 reconstruction, browser and native evidence. |

Production integration and owner/Aster visual acceptance are pending. There was no deployment, owner journey reset, commit or push.
