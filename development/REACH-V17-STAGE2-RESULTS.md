# Reach V17 Stage 2 results

Date: 2026-12-04. Authorised by the owner's instruction to proceed to Stage 2, under the same isolation rules as Stage 1.

**Status: the owner accepted all five previews on 2026-12-04. No substitutions are needed. Stage 3 has not started.**

Automated checks passed. Visual acceptance is the owner's decision, recorded at the end of this report.

- Nothing was installed, committed, pushed or added to the production route.
- This report is the only new file in either repository from this stage. The destination audit and Stage 1 report were already untracked.
- All scene source, builds and evidence are in the ignored folder `artifacts/v17-stage2/`. It also contains the accepted Stage 1 scenes.
- Base revisions: Screensaver 897b866 and Universe 98af9e6. Neither canonical source tree changed.

## Run a preview

Use this command. Any mouse movement or key press exits.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\artifacts\v17-stage2\Jump-V17Stage2.ps1 Luhman16
```

Replace the last word with `HR8799`, `WASP121`, `PDS70` or `GWOrionis`. Add `-CruiseSeconds 30` to change the cruise time (2 to 120 seconds, default 12).

Each run repeats a round trip: Earth, the destination, the Moon, then back. Every run uses a new disposable profile under `artifacts/v17-stage2/sessions/` and does not read or write the owner's journey.

## Visual evidence

Start with the four boards in `artifacts/v17-stage2/evidence/`:

| File | Shows |
| --- | --- |
| `disc-comparison.jpg` | HR 8799, PDS 70 and GW Orionis at matching moments |
| `planet-comparison.jpg` | Luhman 16 and WASP-121 b |
| `native-panoramas.jpg` | All three displays together |
| `primary-review-board.jpg` | Approach, arrival, observation, departure and return for all five |

Full-size captures are named `<scene>-<view>-<display>.jpg`, where `<display>` is `3840x2160`, `primary` (2560x1440) or `1920x1080`.

## What each scene shows

Each card separates observed, reconstructed and artistic content. It also has a new **Scale** row that states any enlargement.

| Scene | Observed | Reconstructed | Artistic | Scale |
| --- | --- | --- | --- | --- |
| Luhman 16 | Changing brightness, rotation, coarse maps of dark regions | Cloud bands, tilt of both worlds | Fine cloud detail, colours | Globes to scale; the gap between them is closed up about 1,700 times |
| HR 8799 | Four moving planets, inner and outer dust belts | Full orbits, fitted to part of each path | Planet colours, light trails, dust texture | Orbits and belts to scale; star and planets greatly enlarged |
| WASP-121 b | Helium absorption before, during and after transit | Both gas streams, from a simple model that does not fit every detail | Gas glow and texture, star and planet surfaces | Star, planet and orbit to scale |
| PDS 70 | Dust ring, cleared gap, two planets, compact dust at planet c | Ring thickness, flat shape of the dust at planet c | Colour, fine dust texture, planet surfaces | Dust to scale; star and planets enlarged |
| GW Orionis | Three dust rings, the tilted inner ring, its shadows | Warped surface between the rings | Dust texture, thickness, colour | Rings and star orbits to scale; stars enlarged |

### Luhman 16

- Two nearby brown dwarfs turn during a nine-hour visit: A once every 7 hours and B once every 5.28 hours.
- B has broken cloud with hot gaps, a dark mid-latitude region and a brighter area near the pole, following the published map. A has thicker, more even cloud.
- The audit asked for a replacement if this reads as two recoloured planets. In my view it does not, because B is patchy and A is veiled. Both are still glowing orange globes, so this was the closest call. The owner kept it, and TRAPPIST-1 was not needed.

### HR 8799

- About 230 years pass during the visit. Light trails show each planet's recent path.
- The published 1:2:4:8 periods are measured from closest approach to closest approach, while the orbits themselves turn slowly. I first left out that turning, and planet b drifted away from its observed positions. I derived a turn of -0.125 degrees a year from the paper's own mean period ratios.
- With that correction, all four planets fall within 22 milliarcseconds of Keck positions from 2009 and 2012. Their distances from the star on the sky are about 370 to 1,720 milliarcseconds. The Keck table was read through an automated page extraction and not checked against the printed table.
- Planet surfaces are plain. The possible fifth companion is left out because it is not settled.

### WASP-121 b

- The visit starts with the transit as seen from Earth. It then climbs to show one stream running ahead of the planet and one trailing behind, and ends beside the planet.
- The streams cover 54% of the orbit, as observed. Their width and path are my approximation of the published model.
- The orbit's direction on the sky is unknown, so it is an artistic choice.
- The Large Magellanic Cloud lies almost behind this star and looked like a dotted ball. It is hidden during this visit only.

### PDS 70

- The camera crosses the bright ring into the cleared gap and settles beside the small disc at planet c, with the star and the far side of the ring behind it.
- Planets b and c use their measured July 2019 positions. They do not move during the visit.
- The dust at planet c has not been resolved. Its flat disc shape, inner hole and texture are not observed.

### GW Orionis

- The camera comes in over the outer rings so the tipped inner ring stands up out of them. The inner ring's shadows fall across the dust outside it.
- Three stars follow their measured orbits over four years.
- The dust between the middle ring and the break turns smoothly between two measured planes. That blend is mine, not the published surface.

## The three disc scenes together

In my view they are clearly different, and no substitution is needed.

| | HR 8799 | PDS 70 | GW Orionis |
| --- | --- | --- | --- |
| Main action | Four planets on a fast clock | Entering the gap to reach a small disc | Rings tilted out of line, casting shadows |
| Dust | Faint, thin, transparent belts | Thick, opaque ring with a wide gap | Opaque, warped, torn |
| Light | Infrared planets, pale violet belt | Amber glow of the dust itself | Starlight scattered from dust |
| Closest view | Above the orbits | Beside planet c | Through the tipped ring |

PDS 70 and GW Orionis are closest in colour. Their shapes separate them.

## Performance

Measured in the native host, on all three displays at once, with an RTX 4080 SUPER. Each figure is the worst of the three displays.

| Scene | FPS | p95 ms | p99 ms | Worst ms | Cold entry ms | Warm entry ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Luhman 16 | 30.0 | 33.4 | 38.9 | 55.6 | 33.4 | 33.4 |
| HR 8799 | 30.0 | 33.4 | 33.5 | 55.5 | 33.4 | 33.4 |
| WASP-121 b | 30.0 | 33.4 | 38.9 | 50.0 | 33.4 | 38.9 |
| PDS 70 | 30.0 | 33.4 | 38.9 | 55.6 | 33.4 | 33.4 |
| GW Orionis | 30.0 | 33.4 | 33.5 | 55.6 | 33.4 | 33.4 |

- "Entry" is the frame interval when the scene first appears. The target interval is 33.3 ms.
- The first version stalled for 89 to 200 ms on first entry because a shader was compiled twice. That is fixed, and the table shows the final result.
- Shaders are prepared during cruise, several seconds before entry. Preparation took about 250 to 290 ms cold and 10 to 25 ms warm.
- Geometry and materials were released after both visits on every display. The noise texture's release was confirmed in the in-memory test. No WebGL context was lost.
- These scenes do most of their work on the graphics card. **GPU time and headroom were not measured**, so slower hardware may not hold 30 FPS.

## Validation

| Check | Result |
| --- | --- |
| Deterministic reconstruction | 90 of 90 passed, 18 per scene, both directions. Geometry, shaders and moving parts are identical on rebuild. |
| Stage 1 scenes | Poses, samples, geometry and shaders have the same digest in the Stage 1 and Stage 2 trees. They were not captured again. |
| Three-display continuity | All captures include three views. Displays differed by at most one shared frame. |
| Directions | Approach, observation, departure and return captured for every scene. |
| Camera framing | The subject stays on or near the primary display. This check found planet c swinging out of view at PDS 70, and fast turns at GW Orionis. All three disc scenes now have smoother paths. |
| Checkpoints | The production parser rejects preview saves. Previews wrote no journey keys. |
| Production replay | The preview source was tested on the V16 route. 230 destinations, 458 legs and 2,333 restorations passed and match the foundation baseline. |
| Turnaround | Hercules A is unchanged. |
| Existing source | Identical apart from additions, extended lines and two replaced lines reviewed by hand. |
| Existing scenes | Double Pulsar and CK Vulpeculae were drawn by the foundation and Stage 2 bundles at 40% of the visit on the primary display. There were no differing pixels. |
| Installed V16 | 104 of 104 manifest entries match. |
| Owner data | 11,755 fingerprinted files and the Windows screensaver selection are identical before and after Stage 2. |
| Owner launcher | GW Orionis ran for 12 seconds under Windows PowerShell 5.1 and closed normally. The other four names were not launched this way. |

Two notes on owner data:

- The installed screensaver ran normally between Stage 1 and Stage 2 and updated its own cache and log. The Stage 2 baseline was taken after that.
- I overwrote Stage 1's `owner-before.json` by running its fingerprint tool again. I restored it from `owner-after.json`, which had been verified identical. No owner file was affected.

### Moving-detail stability

Ten consecutive slow-moving frames were compared on each display. The figures show how far each small block departs from its own trend.

| Scene and display | Median % | p95 % | p99 % |
| --- | ---: | ---: | ---: |
| Luhman 16, 2560x1440 | 0.95 | 5.68 | 12.34 |
| Luhman 16, 1920x1080 | 3.20 | 30.38 | 108.63 |
| HR 8799, 3840x2160 | 0.98 | 4.35 | 6.81 |
| WASP-121 b, 2560x1440 | 0.47 | 4.42 | 27.59 |
| WASP-121 b, 3840x2160 | 2.21 | 12.74 | 46.24 |
| PDS 70, 2560x1440 | 0.27 | 3.27 | 13.19 |
| GW Orionis, 2560x1440 | 0.34 | 1.90 | 3.37 |

This is supporting evidence, not a pass mark. The full results are in `fine-line-stability.json`. Luhman 16 is highest on the 1920x1080 display, where only the edge of globe B appears. I attribute that to the moving edge and turning clouds, which is an inference. Please watch motion on all three displays.

## Limitations for review

1. **Surfaces still look somewhat artificial.** See the recorded note below.
2. **Luhman 16 similarity.** Both globes are orange, and they differ mainly in cloud pattern.
3. **Soft dust close up.** PDS 70 and GW Orionis have smooth areas where the camera passes near the dust.
4. **GW Orionis gap.** From some angles the gap around the tipped ring looks like a dark diamond with sharp corners. This is the warped inner edge seen at a slant.
5. **Approximated structure.** This covers the WASP-121 b streams, the GW Orionis warp, and all dust thickness.
6. **Partly read sources.** These are marked in the source table.
7. **Not tested.** This covers long unattended runs of the previews, other graphics hardware, and a single-display native run.
8. **Not integrated.** The scenes are not in the production route. Integration will need its own route, checkpoint and retention checks.

## Sources

| Scene | Reviewed |
| --- | --- |
| Luhman 16 | [arXiv:1401.8145](https://arxiv.org/abs/1401.8145); in part: [2408.09606](https://arxiv.org/abs/2408.09606), [2407.09194](https://arxiv.org/abs/2407.09194), [2403.02260](https://arxiv.org/abs/2403.02260), [1706.00657](https://arxiv.org/abs/1706.00657), [1708.02714](https://arxiv.org/abs/1708.02714) |
| HR 8799 | [arXiv:2009.07006](https://arxiv.org/abs/2009.07006), [2104.02088](https://arxiv.org/abs/2104.02088); in part: [1604.08157](https://arxiv.org/abs/1604.08157) (position table), [1807.05898](https://arxiv.org/abs/1807.05898), [2503.13608](https://arxiv.org/abs/2503.13608), [2609.20996](https://arxiv.org/abs/2609.20996) |
| WASP-121 b | [arXiv:2510.09809](https://arxiv.org/abs/2510.09809), [1506.02471](https://arxiv.org/abs/1506.02471) (abstract only), Wikipedia for some parameters |
| PDS 70 | [arXiv:2108.07123](https://arxiv.org/abs/2108.07123), [1902.07639](https://arxiv.org/abs/1902.07639), [2411.04091](https://arxiv.org/abs/2411.04091), [2101.04187](https://arxiv.org/abs/2101.04187) (in part), ESO images eso2111a and eso2111c |
| GW Orionis | [arXiv:2004.01204](https://arxiv.org/abs/2004.01204), [2004.03135](https://arxiv.org/abs/2004.03135), ESO image eso2014 |
| Coordinates | CDS Sesame |

Figures were used for measurement only. No published image, texture or code is included. All geometry and shaders are original.

## Recorded for later

**Surface appearance (owner decision, 2026-12-04).** Surfaces look slightly artificial. The owner chose to revisit this during the full 250-destination visual review. Nothing was reworked for it in the accepted Stage 1 scenes. The review should include both stages.

**Stage 3.** Irregular-body geometry for Arrokoth and 67P remains approved for Stage 3 only and was not implemented.

**Keep both preview folders.** `artifacts/v17-stage1/` and `artifacts/v17-stage2/` hold the only copies of the scene source until integration.

## Owner decision

On 2026-12-04 the owner accepted all five scenes as built: Luhman 16, HR 8799, WASP-121 b, PDS 70 and GW Orionis.

- Luhman 16 stays. TRAPPIST-1 is not used in its place.
- The limitations above were listed for that review and remain on record.
- The surface-appearance note stays open for the 250-destination visual review.
- This decision does not cover Stage 3, production integration, installation or commits.
