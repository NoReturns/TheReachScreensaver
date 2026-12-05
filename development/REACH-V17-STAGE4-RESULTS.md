# Reach V17 Stage 4 results

Date: 2026-12-04. Authorised by directive ASTER-REACH-V17-STAGE4-01, under the same isolation rules as Stages 1 to 3.

**Status: the owner accepted all five previews on 2026-12-04. No substitutions are needed. Aster's review is pending. Consolidation and production integration have not started.**

- The Africa Nebula passed its scientific screening, and the owner accepted how it looks, so it takes the Bullseye Galaxy's place.
- Nothing was installed, committed, pushed or added to the production route.
- This report is the only new file in either repository from this stage. The audit and the Stage 1 to 3 reports were already untracked.
- All scene source, builds and evidence are in the ignored folder `artifacts/v17-stage4/`. It also contains the 15 accepted scenes.
- Base revisions: Screensaver 897b866 and Universe 98af9e6. Neither canonical source tree changed.

Aster accepted Stage 3 in the same directive. All five of its destinations and the irregular-body geometry stay as built.

**One decision needs attention before integration.** Two or three accepted Stage 3 scenes are drawn at the wrong angle on the sky. See [Stage 3 finding](#stage-3-finding-sky-angle).

## Run a preview

Any mouse movement or key press exits.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\artifacts\v17-stage4\Jump-V17Stage4.ps1 RadcliffeWave
```

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\artifacts\v17-stage4\Jump-V17Stage4.ps1 3C75
```

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\artifacts\v17-stage4\Jump-V17Stage4.ps1 J1531
```

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\artifacts\v17-stage4\Jump-V17Stage4.ps1 AfricaNebula
```

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\artifacts\v17-stage4\Jump-V17Stage4.ps1 SlugNebula
```

Add `-CruiseSeconds 30` to change the cruise time (2 to 120 seconds, default 12). Each run repeats a round trip: Earth, the destination, the Moon, then back. Every run uses a new disposable profile under `artifacts/v17-stage4/sessions/` and does not read or write the owner's journey.

## Visual evidence

Start with the five boards in `artifacts/v17-stage4/evidence/`:

| File | Shows |
| --- | --- |
| `africa-versus-ss433.jpg` | The required comparison with SS 433 / W50 |
| `j1531-chain-gate.jpg` | Whether the cluster chain reads before the galaxies |
| `radcliffe-wave-reveal.jpg` | The line of clouds becoming a wave |
| `native-panoramas.jpg` | All three displays together |
| `primary-review-board.jpg` | Arrival, observation, late hold, departure and return for all five |

Full-size captures are named `<scene>-<view>-<display>.jpg`. All come from the native host on the three physical displays.

## What each scene shows

Each card separates observed, reconstructed and artistic content, and states scale and time.

| Scene | Observed | Reconstructed | Artistic | Time shown |
| --- | --- | --- | --- | --- |
| Radcliffe Wave | Positions of 175 clouds, and the wave they follow | The motion to come, from today's measured speeds | Cloud sizes, texture, brightness, colours | Today, then 40 million years ahead (model) |
| 3C 75 | Both sources, all four jets, their bends and the meeting | Depth, and whether the meeting jets touch | Gas texture, and one colour for each black hole's jets | About 100,000 years, at an assumed jet speed |
| SDSS J1531+3414 | All 19 clusters, their threads, both galaxies | How far each cluster lies in front or behind | Detail inside the clusters, and the galaxies dimmed | One moment |
| Africa Nebula | Shell, rings, bubbles, and both fronts from 2001 to 2025 | Depth, years between images, jet direction before 2018 | Gas texture, brightness, colours | 2001 to 2025, each year labelled observed or between images |
| Slug Nebula | Glowing hydrogen, its shape on the sky, some helium | Depth, which may run millions of light-years | Fine clumps, colours, brightness raised many times | One moment |

### Radcliffe Wave

- The camera starts among the clouds near Orion and rises until it looks straight down, where they form a nearly straight line. It then drops to the side and the line becomes a wave.
- Cloud positions come from the published catalogue. The chain is 2,780 parsecs long and the fitted wave has an amplitude of 190 parsecs.
- The accelerated oscillation is labelled as a model. It stops at 40 million years, about as far as the authors trust it.
- The gold light is the Sun, drawn larger than scale.
- **Different from large-scale structure stops.** Those show networks of galaxies. This is one chain of nearby clouds with the Sun beside it, and its point is a change of viewpoint.

### 3C 75

- The visit shows all four jets, closes on the two separate sources, then goes to the place where two of the jets meet.
- One source's jets are amber and the other's are blue throughout, so each pair can be followed around its bends.
- The sources are 7.4 kiloparsecs apart. The nearest pass between the meeting jets is drawn at 1.2 kiloparsecs, because contact is not established.

### SDSS J1531+3414

- Nineteen blue clusters sit on four gas threads in front of two dimmed elliptical galaxies. The chain is 27 kiloparsecs long.
- **Gate.** In my judgement the clusters read first and the galaxies second, so I did not substitute. Please check this on `j1531-chain-gate.jpg` and in motion. If you disagree, PKS 2014-55 or the Teacup replaces it.
- The two nuclei are drawn 8.5 kiloparsecs apart, as traced from the published figure. The paper's text says about 7.

### Africa Nebula / Circinus X-1

- The visit shows the whole remnant with its two breakouts, each a ring and a bubble. The camera then goes inside and watches two wide fronts move outward between 2001 and 2025.
- The fronts move from 1.96 to 2.63 parsecs (north-west) and from 1.55 to 2.17 parsecs (south-east). These are the observed changes the directive asked for.
- The central jets are short and bent, and turn 120 degrees in 24 years. They do not form a corkscrew.
- Nothing is extrapolated past 2025.

### Slug Nebula

- The camera enters at the dark end of a thread of gas and travels along it toward the quasar lighting it.
- A violet patch near one small galaxy marks where helium has been detected.
- The thread is 474 kiloparsecs long on the sky. Its depth is unmeasured, and the scene uses 456 kiloparsecs.
- Nothing moves, because no motion is established. The rotating-disc interpretation is disputed and is not used.

## Africa Nebula screening

**Scientific screening: passed. Visual differentiation: passed in my judgement, and the owner accepted the scene.**

| Question | Finding |
| --- | --- |
| Identification | Papers place Circinus X-1, a neutron star with a companion, inside the radio nebula called the Africa Nebula. |
| MeerKAT+ provenance | [SARAO's release of 3 December 2026](https://www.sarao.ac.za/news/meerkat-extension-delivers-first-light-images-as-international-partnership-advances-south-africas-radio-astronomy-leadership/) shows changes near the centre but never names Circinus X-1. The link comes from the papers. |
| Use of that image | It gives no measurements, so the scene uses only the measured fronts up to 2025. |
| Distance | 9.4 kiloparsecs |
| Coordinates | About 15h 20m 40.8s, −57° 10′ 00″ |
| Checkpoints | Largest coordinate 2.08e17 km, far inside the normal limit |
| Route | Stop 112, between the Sagittarius Stream and the Milky Way exterior |
| Disputed | That earlier jets made the bubbles and rings is a model. One theory paper argues for jets during the explosion itself. Expansion of the shell has not been measured. |

| | SS 433 / W50 | Africa Nebula |
| --- | --- | --- |
| Main action | A corkscrew turns, then the view widens about 1,700 times | Two fronts move outward through the remnant between dated images |
| Shape | Long shell stretched from inside | Round remnant broken open on two sides, each with a ring and bubble |
| Time | 16 months | 24 years |

**Slot.** Two cheaper positions were rejected. One returned the camera inside the Milky Way straight after the exterior view. The other was one stop from SS 433.

## Updated roster and route projection

Stage 4: Radcliffe Wave, 3C 75, SDSS J1531+3414, Africa Nebula / Circinus X-1, Slug Nebula. The Bullseye Galaxy, PKS 2014-55 and GD-1 are reserves.

| Measure | Projection |
| --- | --- |
| Unique destinations | 250 |
| Directed legs | 498 |
| Turnaround | Hercules A, unchanged |
| Outbound path | 9.198e23 km in V16, 1.0182e24 km in V17 (+10.7%) |
| Longest leg | 1.134e23 km, Zig-Zag to Infinity, unchanged |
| New stops next to each other | None |

Positions of all 20 V17 stops:

| Stop | Destination | Stop | Destination |
| ---: | --- | ---: | --- |
| 20 | Comet 67P | 84 | Epsilon Aurigae |
| 43 | Arrokoth | 97 | WR 140 |
| 52 | Luhman 16 | 99 | Pa 30 |
| 62 | HR 8799 | 104 | LL Pegasi |
| 66 | GW Orionis | 106 | SS 433 / W50 |
| 69 | Barnard 68 | 109 | Radio Arc |
| 71 | PDS 70 | **112** | **Africa Nebula** |
| 73 | WASP-121 b | **205** | **3C 75** |
| 80 | HH 211 | **217** | **Slug Nebula** |
| **82** | **Radcliffe Wave** | **229** | **SDSS J1531+3414** |

| New stop | Between | Leg in, km | Leg out, km |
| --- | --- | ---: | ---: |
| Radcliffe Wave | star c92866 and Spaghetti Nebula | 1.20e16 | 3.68e16 |
| Africa Nebula | Sagittarius Stream and Milky Way exterior | 6.41e17 | 1.80e17 |
| 3C 75 | NGC 1275 and galaxy g56 | 1.78e21 | 3.17e21 |
| Slug Nebula | Dragon Arc and RBH-1 | 6.38e22 | 4.99e22 |
| SDSS J1531+3414 | galaxy g57 and 3C 273 | 3.50e22 | 2.83e22 |

**Round-trip time.** The audit assumed a 45-second hold per new stop. The authored holds total 1,012 seconds, which adds 224 seconds per round trip.

| | Seconds | Time |
| --- | ---: | --- |
| Minimum | 133,591 | 37 h 06 min 31 s |
| Midpoint | 290,084 | 80 h 34 min 44 s |
| Maximum | 446,577 | 124 h 02 min 57 s |

This is arithmetic from the configured ranges, not a measured voyage. Route tokens 230 to 249 are assigned at integration.

**Families.** Galaxies fall from 53 to 52 without the Bullseye, and the projected fifth ring galaxy no longer occurs. I count the Africa Nebula under transients and remnants, which rise from 23 to 24.

## Performance

Measured in the native host, on all three displays at once, with an RTX 4080 SUPER. Each figure is the worst of the three displays.

| Scene | FPS | p95 ms | p99 ms | Worst ms | Cold entry ms | Warm entry ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Radcliffe Wave | 30.0 | 33.4 | 38.9 | 55.5 | 33.4 | 33.4 |
| 3C 75 | 30.0 | 38.8 | 38.9 | 55.7 | 33.4 | 33.5 |
| SDSS J1531+3414 | 30.0 | 33.4 | 33.5 | 55.6 | 33.5 | 33.4 |
| Africa Nebula | 30.0 | 33.4 | 38.8 | 61.3 | 33.4 | 33.5 |
| Slug Nebula | 30.0 | 33.4 | 38.9 | 55.6 | 33.4 | 38.8 |

- "Entry" is the frame interval when the scene first appears. The target interval is 33.3 ms.
- The Africa Nebula first ran at about 23 FPS and the Slug at about 24. Skipping empty space in their shaders brought both to 30.
- The other three were measured before that change. It did not touch their shaders, so I did not measure them again.
- **GPU time and headroom were not measured.** The Africa Nebula and the Slug needed tuning to reach 30 FPS, so they are the likeliest to fall short on slower hardware.

## Validation

All rows below are from the final Stage 4 source unless stated.

| Check | Result |
| --- | --- |
| Deterministic reconstruction | 90 of 90 passed, 18 per scene, both directions |
| Three-display continuity | Every capture includes all three views, drawn from one shared panorama |
| Directions | Approach, observation, departure and return were captured for every scene |
| Resource disposal | Geometry and materials were released after both visits on every display. No WebGL context was lost. Texture release passed in the deterministic test. |
| Checkpoints | The production parser rejects preview saves. Previews wrote no journey keys. |
| Slug deep coordinates | The larger limit applies only to the Slug's own preview. Its save restores there, and another route rejects it. |
| Production replay | Run once on the final source, on the V16 route. 230 destinations, 458 legs and 2,333 restorations passed and match the Stage 2 receipt. |
| 15 accepted scenes | Poses, samples, geometry and shaders have the same digests in the Stage 3 and Stage 4 trees |
| Stage 1 to 3 folders | 9,181 files are identical before and after |
| Existing source | Identical apart from additions and extended lines |
| Existing encounters | Ceres, Phobos, Vesta, Double Pulsar and CK Vulpeculae have no differing pixels. Halley differs in 25. The foundation bundle differed from itself by up to 27 in Stage 3, so I did not pursue it. |
| Owner data and installed V16 | 11,753 fingerprinted files have no differences. 104 of 104 manifest entries match. The Windows screensaver selection is unchanged. |
| Owner launcher | All five names ran for 12 seconds under Windows PowerShell 5.1 and closed normally |

**Desktop check.** I checked that the desktop was free before the capture runs. I did not repeat the check immediately before the last native runs (moving-detail stability and the five launcher tests), although the directive asks for it.

- Checked just afterwards, the desktop had been untouched for 51 minutes and the installed screensaver was not running.
- The installed screensaver's profile and log are byte-identical to the start of the stage. I conclude it did not run during Stage 4, so nothing was interrupted.

**A check that first passed wrongly.** The existing-encounter comparison returned success when I ran it without a destination list, because it had compared nothing. The result above is from the corrected run, with six scenes drawn by both bundles.

### Moving-detail stability

Ten consecutive slow-moving frames, showing how far each small block departs from its own trend. Primary display:

| Scene | Median % | p95 % | p99 % |
| --- | ---: | ---: | ---: |
| Radcliffe Wave | 1.08 | 8.01 | 18.25 |
| 3C 75 | 1.61 | 13.90 | 31.50 |
| SDSS J1531+3414 | 0.87 | 5.80 | 13.73 |
| Africa Nebula | 0.48 | 2.05 | 3.52 |
| Slug Nebula | 0.63 | 4.54 | 18.77 |

Side displays are higher where they show mostly stars, up to 258% at p99 for the Slug. 3C 75 on the 4K display has a median of 6.55%. I did not investigate these. This is supporting evidence, not a pass mark. Please watch motion on all three displays, especially 3C 75 on the 4K one.

## Limitations for review

1. **Africa Nebula, inside view.** Amber gas fills all three displays, and the north-west front nears the top edge of the primary. A faint woven pattern is visible in the gas at full size up close.
2. **J1531 framing.** Close shots crop the upper part of the chain on the primary display. The threads look stylised, and the side displays are mostly empty.
3. **Radcliffe Wave arrival.** The Sun and neighbouring stops lie inside the wave, so it fades in during the last seconds of cruise. Until then the view shows only stars.
4. **Radcliffe Wave layout.** The information card covers part of the line, and the wave is small on the side displays. Cloud sizes are artistic because the survey gives distances, not sizes.
5. **3C 75.** Depth, colours and jet speed (a tenth of the speed of light) are assumed.
6. **Slug Nebula.** Depth and brightness are chosen. The real gas is far too faint to see.
7. **Not tested.** Long unattended runs, other graphics hardware, and a native run on one display.
8. **Not integrated.** The scenes are not in the production route. The Slug's larger coordinate limit exists only for its preview.

## Stage 3 finding: sky angle

I found this while aligning the Stage 4 scenes with the sky. **I did not change any accepted scene.**

| Accepted scene | Drawn | Published | Error |
| --- | ---: | ---: | ---: |
| HH 211 jet | 89.5° | 116.1° | 26.6° |
| SS 433 axis | 90.0° | 98.2° | 8.2° |
| Epsilon Aurigae | Not measured | | Probably 27°, inferred from the same code |

- **What it means.** The shapes are right, but each is rotated on the sky. North is not where it should be.
- **Cause.** The preview code gives these scenes unrotated axes while the camera is rotated. The Stage 3 test added the rotation back, so it missed the error.
- **Stage 4.** Drawing and camera share the same axes, and a test checks north.
- **Decision needed.** A likely small fix at integration would also change the framing you accepted, so those scenes would need another look. The alternative is to keep the accepted pictures and record the difference.

## Integration-stage requirements

1. **Cold restoration into Arrokoth and 67P.** Test restoring a saved journey directly into each encounter, with no earlier cruise to prepare the mesh. In Stage 3 the meshes took 2.0 and 3.7 seconds to build in the background, so a direct restore may pause.
2. **Resolve the sky-angle finding** above.
3. **Slug checkpoint limits.** Carry its coordinate and offset protections into the production route without widening them for other stops.
4. **Catalogue records.** Arrokoth and 67P have records only on their preview routes.
5. **Keep all four preview folders**, `artifacts/v17-stage1/` to `artifacts/v17-stage4/`. They hold the scene source until integration.

## Irregular-body geometry: potential applications

The accepted architecture is preserved. These are candidates for the visual integrity review of 250 destinations. Nothing was changed or investigated for them.

| Candidate | Why consider it |
| --- | --- |
| Phobos, Deimos | Small, visibly irregular moons with spacecraft imagery |
| Vesta | Flattened, with a giant south polar basin |
| Halley | Elongated nucleus seen by Giotto |
| Other small bodies in the route | Only where a published shape supports it |

Large round bodies should stay spheres. Each conversion adds mesh preparation time and needs its own visual acceptance.

## Sources

| Scene | Reviewed |
| --- | --- |
| Radcliffe Wave | [arXiv:2001.08748](https://arxiv.org/abs/2001.08748), [2402.12596](https://arxiv.org/abs/2402.12596). CC0 data: [doi:10.7910/DVN/07L7YZ](https://doi.org/10.7910/DVN/07L7YZ), [doi:10.7910/DVN/K16GQX](https://doi.org/10.7910/DVN/K16GQX) |
| 3C 75 | [astro-ph/0603272](https://arxiv.org/abs/astro-ph/0603272), [1612.02341](https://arxiv.org/abs/1612.02341), [Chandra](https://chandra.si.edu/photo/2006/a400/), NRAO [6 cm](https://www.nrao.edu/archives/items/show/33374) and [20 cm](https://www.nrao.edu/archives/items/show/33375) images |
| SDSS J1531+3414 | [1407.2251](https://arxiv.org/abs/1407.2251), [2312.06762](https://arxiv.org/abs/2312.06762) |
| Africa Nebula / Circinus X-1 | [2507.22998](https://arxiv.org/abs/2507.22998), [2509.08951](https://arxiv.org/abs/2509.08951), [2601.15400](https://arxiv.org/abs/2601.15400), [2508.10843](https://arxiv.org/abs/2508.10843), [SARAO release](https://www.sarao.ac.za/news/meerkat-extension-delivers-first-light-images-as-international-partnership-advances-south-africas-radio-astronomy-leadership/) |
| Slug Nebula | [1401.4469](https://arxiv.org/abs/1401.4469), [1811.11783](https://arxiv.org/abs/1811.11783), [1807.00054](https://arxiv.org/abs/1807.00054) |

Figures were used for measurement only. No published image, texture or code is included. The Radcliffe Wave uses the published CC0 cloud positions. All geometry and shaders are original.

## Owner decision

On 2026-12-04 the owner accepted all five scenes as built: Radcliffe Wave, 3C 75, SDSS J1531+3414, Africa Nebula / Circinus X-1 and Slug Nebula.

- The Africa Nebula replaces the Bullseye Galaxy. The J1531 substitution was not used.
- The Bullseye Galaxy, PKS 2014-55 and GD-1 stay in reserve.
- The limitations above were listed for that review and remain on record.
- The Stage 3 sky-angle finding is still undecided.
- Aster's review of Stage 4 is pending.
- This decision does not cover consolidation, production integration, installation or commits.
