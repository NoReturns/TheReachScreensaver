# REACH V18 Stage 04C-B | Through the Wall, final scenic refinement

13 December 2026. Isolated developer fixture. Aster granted technical and still-image artistic acceptance for the refined Concept B with the .95 density treatment and this camera path. Owner motion acceptance is separate and pending.

## Recommendation

Adopt **the refined path with the accepted 04C-A selected-individual treatment, unchanged**. One candidate, no alternatives.

The encounter now opens high and to the side, where the wall reads as one diagonal ridge with dark gaps on both sides. It holds there while moving slowly, then descends. The ridge breaks up into separate concentrations and foreground galaxies, and the camera settles into Concept B's original drift.

Review in this order:

1. [Original above, refined below, real time](media/original-above-refined-below.mp4), 70 s
2. [Refined approach and settling, real time](media/refined-approach.mp4), 90 s
3. [Complete eight minutes at 8x](media/refined-complete-8x.mp4), 60 s
4. [Original versus refined stills](media/1-original-vs-refined.png), then the [switchable comparison](compare.html) (Space switches, 1:1 for detail)

| Evidence | Files |
| --- | --- |
| Structural reveal | [board](media/2-structural-reveal.png), [8 s panorama](media/panorama-008s.png) |
| Transition | [board](media/3-transition.png), panoramas at [24](media/panorama-024s.png), [36](media/panorama-036s.png), [48](media/panorama-048s.png) and [60 s](media/panorama-060s.png) |
| Observation | [board](media/4-observation.png), [early](media/panorama-110s.png), [middle](media/panorama-240s.png), [late](media/panorama-420s.png) |
| Brightness | [8 s](media/5-treatment-008s.png), [60 s](media/5-treatment-060s.png), [240 s](media/5-treatment-240s.png) |
| Native pixels | [crops](media/6-native-crops.png), [display join](media/seam.png) |

## Weak points to judge

- The far-left display starts nearly empty for about 20 s. The galaxies end there because the selection and survey end there.
- The right display stays the sparsest throughout the observation.
- The ridge merges into a dense background near the top of the opening frame. Those galaxies are real and lie behind the wall.
- At 61 s an orange elliptical crosses the far right display at up to 1,180 px/s. It is the fastest large galaxy left.
- From about 75 s the drift is the original 0.2 Mpc/s. It was kept on purpose and may still feel nearly still.
- I checked stills, sampled frames and measured the motion. How the movement feels is for the owner to judge.

## Camera

The whole path is one function in [path.js](path.js): Concept B's accepted drift, plus a reveal offset that fades on a smooth S-curve. There are no joins between phases. A small bow in the middle of the approach steers around individual galaxies.

| Phase | Time | What happens |
| --- | --- | --- |
| Reveal | 0 to about 24 s | Oblique view from 275 Mpc, moving at 0.9 to 3.6 Mpc/s |
| Approach | about 24 to 75 s | Descent, peak 4.0 Mpc/s near 30 s, then continuous slowing |
| Observation | 75 to 480 s | Original Concept B drift. The remaining offset fades below 1 Mpc by 90 s |

| Sampled at 30 Hz | Refined | Original B |
| --- | ---: | ---: |
| Peak speed, Mpc/s | 3.98 | 12.82 |
| Peak acceleration, Mpc/s² | 0.14 | 1.15 |
| Largest velocity change per frame | 0.26% | 0.30% |
| Peak turn, °/s | 0.96 | 1.20 |
| Total turn over 480 s | 50° | 38° |
| Reversals of travel | 0 | 0 |
| Galaxies over 30 px radius moving faster than 1,500 px/s | 0 | 54 |

Both foreground counts use all 153,806 galaxies. The original concept drew far fewer, so its own movie shows fewer fast passages than 54.

The heading swings 14.5° one way during the approach, then eases back by 1° over about 50 s. Original B eases back in the same way.

An earlier version of this path passed the summary checks but let a large spiral cross half the screen height in half a second. Frame inspection caught it. The bow was added and all evidence was regenerated.

## Surrounding galaxies

The 04C-A selection code is executed as it stands, with the new camera poses and this path's own motion bounds. All 21,104 regional galaxies are drawn individually in every view.

| Surrounding galaxies | Left | Centre | Right | Distinct in any view |
| --- | ---: | ---: | ---: | ---: |
| 04C-A path | 48,986 | 89,669 | 21,740 | 96,592 |
| This path | 42,923 | 65,583 | 17,011 | 81,419 |
| Actually needed at 10 Hz | 32,817 | 57,985 | 13,327 | |
| Missing | 0 | 0 | 0 | |

The last two rows come from a separate brute-force projection of all 132,702 surrounding sources at 4,801 poses, in [coverage.py](coverage.py). The selection belongs to this path only. Any further camera change needs a new one.

## Brightness

Only the density-dependent gain was varied. Exposure, layer gain, distance response, colour and galaxy scale stayed fixed. There is no wall-specific boost and no selection-box dimmer.

| Density gain | Light at 8 s, left / centre / right | Bright pixels at 8 s | Dense patches over mean, 8 / 240 s |
| --- | ---: | ---: | ---: |
| **.95, recommended** | 4.54 / 16.87 / 2.62 | 167,929 | 5.75 / 6.83 |
| .85, modest reduction | 5.05 / 18.88 / 2.92 | 199,455 | 5.54 / 6.56 |
| Off, reference | 7.55 / 27.83 / 4.35 | 374,497 | 4.99 / 5.69 |

Light is the mean green level above background on a 0 to 255 scale. The modest reduction brightens the centre by 12% and the flanks by 11%, so it changes overall brightness and not the balance. It also softens the ridge and adds 19% more bright pixels. Turning the gain off fills the dark gaps and crowds the centre. Neither serves the structural reveal. If the owner finds the flanks too faint, .85 is the safe next step.

## Checks

[Full record](verification.json).

| Check | Result |
| --- | --- |
| Positions and identities | Pass. Regional positions recomputed from the 04A archive are bitwise equal. Surrounding records are byte equal to 04C-A. 153,806 distinct IDs, no duplicates. |
| Complete-population reference | Pass. At 15 poses, three selected slices differ from one wide render of every galaxy by at most 1 level of 255, joins included. Up to 9,942 of 6.2 million pixels differ by that one level. |
| Repeatability and restoration | Pass. 15 of 15 frames matched in reverse order, and 15 of 15 after rebuilding the views. No counted GPU resources leaked. |
| Representation | Pass. Every rendered pose was asserted to be in the all-individual regime. No aggregate is drawn and no handoff occurs. |
| Movies | Pass. All 2,701, 1,801 and 2,101 frames decode with no sudden frames. |
| Earlier stages | Pass. All 345 files in Stages 01 to 04C-A are unchanged by hash. Universe is unchanged. |

## Cost

Two headless runs each, three sequential 1920 x 1080 views, RTX 4080 SUPER.

| | Original B | 04C-A selected | This candidate |
| --- | ---: | ---: | ---: |
| Galaxies and cells submitted, three views | 59,172 | 223,707 | 188,829 |
| Attribute data, MB | 6.98 | 20.58 | 17.37 |
| JavaScript heap, MB | 38 | 160 | 122 |
| Prepared three-view frame, median ms | 1.1 | 1.2 | 1.2 |
| Prepared three-view frame, 95th percentile ms | 1.3 to 1.4 | 1.4 | 1.4 to 1.5 |

The candidate is lighter than the accepted 04C-A treatment, mainly in the centre view. Loading and building all three views took about 0.4 s. One frame reached 12 ms in one run. Offline selection takes about 1.2 s. These short prepared samples do not certify live preparation, native cadence or three physical monitors. System-wide memory was not resampled, because the cost fell.

## Scientific constraints and rights

Positions come from redshift, so some elongated knots are velocity stretching and not real shapes. Dark areas mean no galaxy in this selection, not proven voids. Brightness, colour response, shape detail and the tenfold galaxy scale are illustrative. The card should still say "Sloan Great Wall region". No galaxy, fog, filament or bloom was added.

SDSS-III DR8 via astroML, under the terms in [the 04A report](../v18-stage04a/REPORT.md). **Local research and review only.** Packs, images and movies are ignored by Git and must not be distributed. The full-size panoramas carry no attribution on the image.

## Still open

Live preparation, native performance, redistribution clearance and the general aggregate-to-individual handoff. No production, route, installed or Windows change was made, and the roadmap entry was added at the acceptance checkpoint.

## Reproduction

With the local 04A, 04B and 04C-A data and the 04B captured frames present, run from this folder: `python prepare.py`, `node render.mjs`, `./encode.ps1 -Encoder <ffmpeg>`, `python verify.py`. Verification also reads the recorded checks and cost runs under `development/runs/v18-stage04c-b`, made with `node run.mjs x '<jobs>'` using the `compare` and `cost` calls in [fixture.js](fixture.js).
