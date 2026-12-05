# Reach V17 Stage 3 results

Date: 2026-12-04. Authorised by directive ASTER-REACH-V17-STAGE3-01, under the same isolation rules as Stages 1 and 2.

**Status: the owner accepted all five previews on 2026-12-04. No substitutions are needed. Stage 4 has not started.**

Automated checks passed. Visual acceptance is the owner's decision, recorded at the end of this report.

- Nothing was installed, committed, pushed or added to the production route.
- This report is the only new file in either repository from this stage. The destination audit and the Stage 1 and 2 reports were already untracked.
- All scene source, builds and evidence are in the ignored folder `artifacts/v17-stage3/`. It also contains the accepted Stage 1 and Stage 2 scenes.
- Base revisions: Screensaver 897b866 and Universe 98af9e6. Neither canonical source tree changed.

Aster accepted Stage 2 in the same directive. All five of its destinations stay, including Luhman 16, with no substitutions or extra revisions.

## Run a preview

Any mouse movement or key press exits.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\artifacts\v17-stage3\Jump-V17Stage3.ps1 Arrokoth
```

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\artifacts\v17-stage3\Jump-V17Stage3.ps1 Comet67P
```

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\artifacts\v17-stage3\Jump-V17Stage3.ps1 HH211
```

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\artifacts\v17-stage3\Jump-V17Stage3.ps1 SS433
```

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\artifacts\v17-stage3\Jump-V17Stage3.ps1 EpsilonAurigae
```

Add `-CruiseSeconds 30` to change the cruise time (2 to 120 seconds, default 12). For Arrokoth and Comet 67P, keep it at 8 or more. See limitation 5.

Each run repeats a round trip: Earth, the destination, the Moon, then back. Every run uses a new disposable profile under `artifacts/v17-stage3/sessions/` and does not read or write the owner's journey.

## Visual evidence

Start with the five boards in `artifacts/v17-stage3/evidence/`:

| File | Shows |
| --- | --- |
| `irregular-bodies.jpg` | Arrokoth and Comet 67P side by side |
| `jets-comparison.jpg` | HH 211 and SS 433 / W50 |
| `epsilon-aurigae-eclipse.jpg` | The eclipse, then the climb that reveals the disc |
| `native-panoramas.jpg` | All three displays together |
| `primary-review-board.jpg` | Arrival, observation, late hold, departure and return for all five |

Full-size captures are named `<scene>-<view>-<display>.jpg`, where `<display>` is `3840x2160`, `primary` (2560x1440) or `1920x1080`. All come from the native host on the three physical displays.

## What each scene shows

Each card separates observed, reconstructed and artistic content, and states scale and time.

| Scene | Observed | Reconstructed | Artistic | Time shown |
| --- | --- | --- | --- | --- |
| Arrokoth | Outline, two lobes, bright neck, crater, slow rotation | Thickness, from a 2026 fit to the flyby images | Fine relief, and all of the side never seen | About 8 hours |
| Comet 67P | Two layered lobes, cliffs, pits, dusty neck, dust jets | The nucleus, modelled by hand from published sizes | Exact terrain, boulders, where the jets rise | About 3.5 hours |
| HH 211 | Both jets, their knots and wiggle, the bow shocks | Depth, and the jets inside the dark core | Gas texture, brightness, colours | About 100 years |
| SS 433 / W50 | Corkscrew jets, distant shocks, stretched shell | Depth, and the dark gap between corkscrew and shocks | Gas texture, brightness, colours | About 16 months |
| Epsilon Aurigae | The eclipse, and images of the disc crossing the star | Disc tilt, thickness, hidden hot star | Dust texture, gap at the centre | About 4 years |

### Arrokoth

- The camera looks down on the side New Horizons saw, then sinks to the equator to show how flat the larger lobe is.
- The model is 34.6 by 19.4 by 14.0 km. The published fit is 34.5 by 19.8 by 13.8 km.
- It turns 186 degrees, 600 times faster than real time. The spin phase in this decade is unknown, so the starting angle is chosen.
- The surface is smooth, red and lightly mottled, with a bright neck and the large crater. Brightness is raised several times.

### Comet 67P

- The camera meets both lobes side on, closes on the neck, then rounds the smaller lobe. The closest pass is 1.4 km.
- The model is 4.5 by 4.0 by 3.0 km with a volume of 18.5 cubic km. The published volume is 18.6.
- It turns 102 degrees, about 240 times faster than real time.
- The surface is grey and rough, with terraces, cliffs, pits, boulders and dust in the neck. Six dust jets rise from it and stop in shadow.
- The comet is now about 4.2 AU from the Sun, where it would be much quieter. The card says the jets are shown as in 2014-15.

### HH 211

- The camera starts at the shock where one jet ends, follows the jet inward, and stops beside the dark core. The protostar is never drawn.
- Jet angle on the sky, tilt, knot spacing (750 au) and wiggle length (1,530 au) follow published values. Knots move at the measured speed.
- The jet is drawn wider than it really is, and the card says so.

### SS 433 and W50

- The visit starts on the corkscrew, which turns three times at the real 162-day period. The view then widens about 1,700 times to W50, where the jets light up again and stretch the old shell.
- Each part is to scale. The widening joins two scales, and the card says so.
- Opening angle, tilt and speed follow the published precessing-jet model. The two sides look different only because the camera is close. Light travel time, which skews the real radio images of the corkscrew, is not drawn.

### Epsilon Aurigae

- The view from Earth comes first. The disc slides over the star and dims it by 0.84 magnitudes for 1.9 years. The observed eclipse lasts about 1.8 years.
- The camera then climbs out of the plane and the dark bar becomes a disc with a small hot star at its centre.
- Star, disc and separation use angles measured by interferometry, so their proportions hold at any distance. The distance itself is disputed. The scene uses 1,000 parsecs.

**Distinction from other encounters.** This is the only scene where a disc causes the eclipse. The Double Pulsar eclipse is caused by a magnetosphere, WASP-121 b is a planet transit, and PDS 70 and GW Orionis are luminous discs seen from outside. Here the disc is dark first and is explained by moving.

## Irregular-body geometry

A body can now name an authored shape. Without one, it uses the spheroid renderer exactly as before.

- **Authoring.** A shape is a short function that describes solid and empty space, plus a paint function. It is not limited to two joined bodies. There is no model importer, and both shapes are original.
- **Drawing.** Each shape becomes one opaque, closed mesh with correct depth and outlines. It casts shadows on itself from the real direction of the Sun.
- **Building.** The mesh is built off the main thread during cruise. It always produces the same result.
- **Release.** Mesh, jets, shadow map and worker are all released on departure.
- **Size.** Arrokoth has 321,484 triangles and 67P has 356,264. Each uses about 8 MB of mesh data.
- **Reuse.** Phobos, Vesta and others could use it later. None was changed.

## Performance

Measured in the native host, on all three displays at once, with an RTX 4080 SUPER. Each figure is the worst of the three displays.

| Scene | FPS | p95 ms | p99 ms | Worst ms | Cold entry ms | Warm entry ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Arrokoth | 30.0 | 33.4 | 33.5 | 55.6 | 33.4 | 33.4 |
| Comet 67P | 30.0 | 33.4 | 38.8 | 55.7 | 33.4 | 33.4 |
| HH 211 | 30.0 | 33.4 | 38.9 | 55.5 | 33.4 | 33.4 |
| SS 433 / W50 | 29.97 | 33.4 | 38.9 | 83.3 | 33.4 | 33.5 |
| Epsilon Aurigae | 30.0 | 38.8 | 39.0 | 55.6 | 33.4 | 33.5 |

- "Entry" is the frame interval when the scene first appears. The target interval is 33.3 ms.
- Shaders took about 170 to 300 ms to prepare cold and 10 to 26 ms warm, away from the frame.
- The two body meshes took about 2.0 seconds (Arrokoth) and 3.7 seconds (67P) to build in the background.
- SS 433 had the one longest frame, 83.3 ms. I did not tune further because the target was met.
- **GPU time and headroom were not measured**, so slower hardware may not hold 30 FPS.

## Validation

| Check | Result |
| --- | --- |
| Deterministic reconstruction | 90 of 90 passed, 18 per scene, both directions. Geometry, shaders and moving parts are identical on rebuild. |
| Meshes | Both are closed, with no open edges. |
| Three-display continuity | Every capture includes three views. Displays differed by at most one shared frame, and motion depends only on visit progress. |
| Directions | Approach, observation, departure and return were captured for every scene. |
| Resource disposal | Geometry and materials were released after both visits on every display. No WebGL context was lost. Release of the shadow map was read in the code but not counted in the native run. |
| Checkpoints | The production parser rejects preview saves. Previews wrote no journey keys. |
| Production replay | The final preview source was tested on the V16 route. 230 destinations, 458 legs and 2,333 restorations passed and match the Stage 2 receipt. |
| Stage 1 and 2 scenes | Poses, samples, geometry and shaders have the same digests in the Stage 2 and Stage 3 trees. |
| Stage 1 and 2 folders | 6,180 files are identical before and after. |
| Existing source | Identical apart from additions and extended lines. |
| Existing encounters | Phobos, Vesta, Ceres, Halley, Double Pulsar and CK Vulpeculae were drawn headlessly by the foundation and Stage 3 bundles. See the note below. |
| Installed V16 | 104 of 104 manifest entries match. The Windows screensaver selection is unchanged. |
| Owner launcher | All five names ran for 12 seconds under Windows PowerShell 5.1 and closed normally. |

**Existing encounters.** Phobos, Ceres, Double Pulsar and CK Vulpeculae have no differing pixels. Vesta differs in 1 pixel and Halley in 26. The untouched foundation bundle also differs from itself by up to 27 pixels when drawn twice. The Halley difference is one star-like dot whose brightness changes between runs, so I read this as existing variation and not a Stage 3 change. Its cause was not investigated. These comparisons used the bundle before a final camera change to Arrokoth. Existing scenes do not use that code.

**Owner data.** 40 fingerprinted files changed or were added, and 6 were removed. All are in the owner's WebView2 profile and today's log.

- The installed screensaver ran by itself from 13:39:40 to 14:39:35, started by Windows and ended by mouse movement.
- No changed file is newer than 14:39:35. My successful three-display runs started after that.
- No preview uses that profile. I conclude the installed screensaver made these changes. Its own journey will have advanced, as it should.
- Because of this I cannot show that the profile is byte-identical, as I could for Stage 2.

**Unsuccessful native runs.** The two earliest native attempts, for Arrokoth and 67P at 13:47, ended without a normal exit while the owner's screensaver was on the screens. I stopped native work until it had closed. They were followed by ten complete runs that exited normally. The final evidence comes only from complete runs.

### Moving-detail stability

Ten consecutive slow-moving frames were compared on each display. The figures show how far each small block departs from its own trend, on the primary display.

| Scene | Median % | p95 % | p99 % |
| --- | ---: | ---: | ---: |
| Arrokoth | 0.35 | 38.11 | 128.23 |
| Comet 67P | 0.65 | 7.20 | 28.74 |
| HH 211 | 0.53 | 3.87 | 8.17 |
| SS 433 / W50 | 0.70 | 3.78 | 6.60 |
| Epsilon Aurigae | 0.74 | 10.38 | 61.37 |

Arrokoth's high figures come from background stars and its moving outline. I mapped them, and the lit surface itself is steady. 67P is the same, with small changes at shadow edges. The side displays show mostly stars and have higher values, up to 726% at p99. I did not map those. This is supporting evidence, not a pass mark. Full results are in `fine-line-stability.json`. Please watch motion on all three displays.

## Limitations for review

1. **67P is a model, not a survey.** Its lobes, volume, cliffs and layers follow published sizes. Someone who knows Rosetta images will find individual features out of place.
2. **Arrokoth looks smooth up close.** The flyby saw little fine detail, so I added little. It can look slightly like clay or bread.
3. **67P close up.** During the neck pass the comet fills most of two displays, and part of the small lobe is above the top edge.
4. **SS 433 widening and shape.** The corkscrew shows where the jet material is, without the skew that light travel time adds in real radio images. For a few seconds mid-visit the primary display shows little but faint gas while the bright shocks cross the side displays.
5. **Short cruises.** If a cruise ends before a body's mesh is ready, the mesh is finished at once and the picture may pause. The default 12 seconds was enough. Shorter cruises were not tested.
6. **Planet orbit lines** cross the sky at 67P. This is how Reach already draws the Solar System, so I left it.
7. **Epsilon Aurigae's disc** is dim during the eclipse by design. The gap at its centre is artistic.
8. **Partly read sources.** These are marked in the source table.
9. **Not tested.** Long unattended runs, other graphics hardware, and a native run on one display. Single-display framing was checked only in headless stills.
10. **Not integrated.** The scenes are not in the production route. Arrokoth and 67P also need catalogue records, which exist only on their preview routes.

## Sources

| Scene | Reviewed |
| --- | --- |
| Arrokoth | Porter et al. 2026, [arXiv:2605.30069](https://arxiv.org/abs/2605.30069) (shape, size and pole table checked against the text); Spencer et al. 2020, [2004.00727](https://arxiv.org/abs/2004.00727), in part |
| Comet 67P | [arXiv:1505.07021](https://arxiv.org/abs/1505.07021) and [1609.09774](https://arxiv.org/abs/1609.09774), in part; Penasa et al. 2017 for the layers; ESA Rosetta pages for lobe sizes |
| HH 211 | Lee et al., [arXiv:0708.1365](https://arxiv.org/abs/0708.1365), [1003.1355](https://arxiv.org/abs/1003.1355), [1511.07973](https://arxiv.org/abs/1511.07973), in part; ESA/Webb image weic2322a |
| SS 433 / W50 | H.E.S.S. Collaboration 2024; Blundell and Bowler; Cherepashchuk et al.; Goodall et al. 2011, all in part |
| Epsilon Aurigae | Kloppenborg et al. 2015, [arXiv:1508.01909](https://arxiv.org/abs/1508.01909) |
| Orbits | JPL Horizons, 2026-12-04 |

Figures were used for measurement only. No published image, texture, shape model or code is included. All geometry and shaders are original.

## Recorded for later

### Visual integrity review of 250 destinations

Nothing here was investigated during Stage 3. The future review should consider, for existing destinations:

- physically motivated rotation of stars and planets
- orbital motion in binary and multiple systems
- time-dependent astronomical structures
- labels that state accelerated time
- better gas and dust surfaces (this includes the surface note from Stages 1 and 2)
- scientifically supported irregular shapes, using the geometry built here

Objects must not be animated indiscriminately. Motion must add to the scientific or visual identity of the encounter.

### Reserve candidate: the Africa Nebula and Circinus X-1

Recorded as an additional Stage 4 reserve. It could replace the Bullseye Galaxy. **No substitution is authorised.**

- **What it is.** A radio nebula about 16 parsecs across, around a neutron star less than about 4,600 years old. The neutron star feeds on a companion and fires swinging jets at about 0.3 times the speed of light. The jets have broken out through the supernova remnant and blown bubbles on two sides. The paper calls this the first observed case.
- **What is new.** [SARAO's MeerKAT+ release](https://www.sarao.ac.za/news/meerkat-extension-delivers-first-light-images-as-international-partnership-advances-south-africas-radio-astronomy-leadership/) of 3 December 2026 shows marked changes near the centre compared with an image from three years earlier. The page does not name Circinus X-1. The main paper is [MNRAS 541, 4011](https://academic.oup.com/mnras/article/541/4/4011/8211002) (2025). I read its later sections only through an automated summary, so check the figures before using them.
- **Roster overlap.** Neither the Africa Nebula nor Circinus X-1 is in the roster. The existing Circinus Water Masers stop is a different object, a galaxy.
- **Different from audit reserve R8.** R8 is the set of X-ray dust rings around the same star. Those are light echoes and appear only from Earth's direction. This candidate is the physical nebula and its jets, which can be visited.
- **Main concern.** SS 433 / W50 also shows swinging jets deforming a remnant. The difference would be a young neutron star, a breakout in progress, and change seen within three years. A treatment should use that change and avoid a second corkscrew. The Guitar Nebula, Cygnus X-1 and V404 Cygni are weaker overlaps.
- **Case against the Bullseye.** The audit already lists it among the weakest entries, because it would be the fifth ring galaxy.

### Gaia DR4

A future investigation should ask whether DR4 improves Reach's catalogue, stellar distances, positions, motions, binary systems and galactic structure. Nothing was downloaded, and the catalogue pipeline was not touched.

- Links: [documentation](https://gea.esac.esa.int/archive/documentation/GDR4/) and [archive](https://gea.esac.esa.int/archive/).
- The directive gives the release date as 2 December 2026. The documentation page I read is dated 30 November 2026. The archive page showed me only a placeholder, so I did not confirm the date there.
- The documentation describes about 2.8 billion sources, observations to 20 January 2020, and about 426 TB of data. Any use should be a small query for specific stars.
- Epsilon Aurigae is a useful test case because its distance is disputed. A bright star with orbital motion may still be difficult for Gaia.

### Keep all three preview folders

`artifacts/v17-stage1/`, `artifacts/v17-stage2/` and `artifacts/v17-stage3/` hold the scene source until integration. Stage 3's source includes all 15 scenes.

## Owner decision

On 2026-12-04 the owner accepted all five scenes as built: Arrokoth, Comet 67P, HH 211, SS 433 / W50 and Epsilon Aurigae.

- The limitations above were listed for that review and remain on record.
- The Africa Nebula stays a Stage 4 reserve. No substitution for the Bullseye Galaxy has been decided.
- The maintenance notes and the Gaia DR4 investigation stay open for later.
- This decision does not cover Stage 4, production integration, installation or commits.
