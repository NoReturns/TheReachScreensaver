# REACH V18 Stage 04B | Sloan Great Wall artistic development

13 December 2026. Isolated developer fixture. The owner provisionally selected B, Through the Wall. Preserve all three concepts for review.

## Recommendation

Develop **B, Through the Wall**. It is the only concept where the viewer is inside the structure: individual galaxies resolve and pass at the flanks while the wall's dense concentrations stay far ahead. That gives the strongest sense of size. Use **C, The Cosmic Landscape**, as the alternative if filling all three displays matters more than depth.

Start with [B in real time](media/through-the-wall.mp4) (70 s, the approach and settling), then [the whole eight minutes at 8x](media/through-the-wall-8x.mp4), then the boards.

Weak points to judge before accepting B:

- Its outer displays are sparse, and the wall reads as clustered masses ahead. A shows the continuous ridge more clearly.
- All three concepts are restrained and fairly dark. On a bright desktop or a scaled-down image the far galaxies nearly vanish. Judge at full size.
- Most galaxies remain points. Discs stay small even at ten times true size, so morphology is a foreground accent and not a general texture.
- After about a minute the drift is very slow (0.2 Mpc/s). It is meant for a long observation, but may feel nearly still.

## The three concepts

Each runs 480 s: an approach that decelerates continuously, then a slow drift that never stops.

| Concept | Board and panoramas | Intent | Strength | Weakness |
| --- | --- | --- | --- | --- |
| A, The Great Expanse | [board](media/board-a-expanse.png), [early](media/panorama-a-expanse-early.jpg), [late](media/panorama-a-expanse-late.jpg) | High oblique view. The ridge sweeps across the panorama as one arc, with large empty areas around it. | Clearest reading of the whole wall | Most map-like. No resolved foreground. The cut-out edge is visible, above all during the reveal. |
| B, Through the Wall | [board](media/board-b-through.png), [early](media/panorama-b-through-early.jpg), [late](media/panorama-b-through-late.jpg) | Enter at the sparse low-RA end and travel along the wall toward its rich part. | Best depth, parallax and foreground detail | Sparse flanks. The wall is seen nearly end-on. |
| C, The Cosmic Landscape | [board](media/board-c-landscape.png), [early](media/panorama-c-landscape-early.jpg), [late](media/panorama-c-landscape-late.jpg) | Drift sideways 70 to 80 Mpc in front of the wall, as if passing a mountain range. | Fills three displays, with many separate concentrations and gaps | Flatter. A straight upper survey edge shows in the reveal. |

Against [the 04A baseline](media/baseline-comparison.png), the same 21,104 sources at the same positions go from near-uniform white particles with soft grey blobs to separated depth layers, measured colour variation and darker gaps. The 04A overview shows the complete ridge at a glance better than any of these. That is what it was built for.

## What changed, by category

The [treatment ladder](media/treatment-ladder.png) adds colour, distance, environment and scale one at a time from an identical camera pose.

### Exposure

- Exposure constant unchanged at 2.35. Layer gain 2.8 (A, B) and 3.0 (C).
- The tone curve compresses the brightest channel and keeps the colour ratio, with slight highlight desaturation. Dense knots keep their colour instead of going white.
- Background is (.007, .010, .020). No bloom, fog, filament or diffuse material was added.

### Shader

- Brightness falls with distance on a softened power: 1.15 referenced to 140 Mpc in A, 1.4 referenced to 90 Mpc in B and C. Physical flux would be 2.
- Galaxies in locally dense surroundings are brighter. The measure is neighbours within 5 Mpc against the mean at that survey distance. This is the strongest interpretive choice here. It makes the wall stand out from its surroundings more than light alone would.
- Point size varies gently with brightness. Point peaks are compressed, and resolved galaxies fade at the rim instead of ending in a hard circle.
- Permanently aggregated cells draw tighter, which removes the soft blobs seen in 04A.

### Colour

- Colour follows measured SDSS g-r, corrected for foreground dust, across a blue to warm ramp. The ramp hues are artistic. No K correction.
- Display light is intrinsic r-band luminosity, clipped to .22 to 7. 04A used apparent magnitude.
- The near side looks bluer at least partly because the survey records faint blue galaxies only nearby. Do not present it as a physical gradient.

### Morphology

- Discs are drawn **6x true size in A and 10x in B and C**. True size would leave almost all of them as points.
- Shape class is a proxy from measured concentration and colour: 7,164 elliptical, 2,553 lenticular, 7,651 spiral, 3,407 barred, 329 irregular. These are not visual classifications. The split between barred and unbarred is a seeded assignment, not a measurement.
- Arms, orientation and inclination are procedural. The detailed 150,000-sample procedural spiral is not used in any concept.

### Camera

- The 04A path was not reused. Position and look target are smooth cubic curves with continuous velocity and acceleration. The approach is an exponentially decaying offset on the same curve, so it has no separate stop.
- The view stays level and never orbits. B turns at up to 1.2 degrees per second during the approach.

| Sampled at 30 Hz | A | B | C | 04A diagnostic path |
| --- | --- | --- | --- | --- |
| Travel reversals | 0 | 0 | 0 | 3 (plus 9 sideways pan reversals) |
| Largest heading change per frame | 0.042° | 0.040° | 0.065° | 180° |
| Largest velocity change per frame | 0.28% | 0.30% | 0.30% | 200% |
| Speed at 10 / 60 / 300 s, Mpc/s | 8.4 / 0.24 / 0.15 | 5.2 / 0.22 / 0.20 | 6.3 / 0.16 / 0.13 | |

Camera speeds are presentation only, far beyond any physical travel.

## Scientific constraints

- Every source keeps its 04A position, identity and cell. Nothing was moved, infilled or invented, and the stored resident positions are bitwise equal to 04A.
- Positions come from redshift. Velocity distortion stretches clusters along the line from Earth, and that stretching is not corrected. Some elongated knots are therefore not real shapes.
- Dark areas mean no galaxy in this selection. They are not established voids. Survey limits, fibre conflicts and the brightness limit all contribute.
- Membership of the physical wall is not assigned. The card should say "Sloan Great Wall region".
- Suggested card wording: "Galaxy positions from SDSS redshifts. Sizes enlarged, brightness and appearance illustrative."

## For review, not adopted: observed surroundings

[Comparison image](media/proposal-observed-context.png). Several hard edges come from our selection box and not from the survey. The same pinned tables hold 132,702 more galaxies in a wider box. Drawn dimly, these real observations dissolve much of the cut-out and leave the wall prominent. The survey's southern limit remains a real edge.

The contrast in that image is partly our doing. The surroundings are drawn at 40% weight, grouped in coarser 6 Mpc cells and given one flat environment value, which hides their own clustering. An adopted version should treat both regions alike, or say on the card that the surroundings are subdued.

This is off by default and absent from every board, panorama and movie listed above. It needs a decision because it adds 52,056 drawn cells per view, and nearby cells still show as soft blobs. I recommend pursuing it: it would improve all three concepts, B's sparse flanks in particular. It needs the first requirement below.

## New technical requirements for Codex review

1. **Observed context layer**, if approved: a budget for roughly 52,000 further aggregates per view, with finer cells near the camera path.
2. **Path-based residency.** Here the 10,000 resident galaxies are chosen offline for one known camera path. Another path needs another pack. Residency is not chosen live.
3. **Aggregate to member handoff.** The concepts begin after it, so it never appears. On an artificially longer approach it was smooth between samples but mean image level differed from full members by up to 6.45%. The cause was not isolated. Resolve this before adopting an approach from beyond about 330 Mpc.
4. **All 21,104 as individuals.** About 90% of the outer cells already hold a single galaxy. Dropping aggregation might simplify this scene. It exceeds the agreed budget and was not tested.
5. **Extra per-galaxy attributes.** Records grow from 32 to 56 bytes, about 1.3 MB per pack, and the modified sprite shader would need a production equivalent.

The readiness fix required by 04A still stands before any live integration.

## Checks

[Record](verification.json). [Pack manifest](manifest.json).

| Check | Result |
| --- | --- |
| Identity and membership | Pass. Each pack accounts for all 21,104 sources once. Residents are 10,000 (A), 9,998 (B) and 10,000 (C). |
| Panorama alignment | Pass. 132 comparisons of one wide render with three stitched displays differ by at most 1 of 255, seams included. B at 5760 x 1080, A and C at 3840 x 720. [Seam crop](media/seam.png) |
| Repeatability | Pass. 18 of 18 reverse-order frames and 6 of 6 rebuilt views matched. |
| Cleanup | Pass. 21 disposed views left no counted GPU resources. |
| Representation continuity | Concepts pass by construction because no handoff occurs. The longer test approach has the 6.45% deviation noted above. |
| Aggregate size | Estimated largest permanently aggregated cell at 1080p is 4.6 px (A), 8.1 px (B) and 5.9 px (C). 04A's own path stayed under 0.5 px, so this is a looser tolerance. |
| Movies | All 2,101 and 1,801 frames decode with no blank or sudden frames in the numerical check. |
| 04A preserved | Pass. All 19 recorded file hashes match the start of this stage. Universe is unchanged. |

Not tested: frame timing, memory, native fullscreen, physical displays, live preparation. I inspected stills and boards and checked the movies only numerically, so how the motion feels is for the owner to judge. The encoded movies are about one level of 255 darker on average than their source frames. Judge exposure on the panoramas.

## Rights

SDSS-III DR8 via astroML, under the terms set out in [the 04A report](../v18-stage04a/REPORT.md). **Local research and review only.** The packs, boards, panoramas and movies derive from restricted data and are ignored by Git. Do not distribute them. Attribution is on the concept boards and in the movie metadata. The panoramas carry none on the image.

## Files and reproduction

The local checkpoint includes source and review documentation in `development/v18-stage04b`. The generated manifest includes a scientific anchor and stays local with the ignored media, packs and captured frames in `development/runs/v18-stage04b-final`. Reproduction requires the separate local Stage 04A fixture.

With the 04A local data present, Node 24, Edge and Python with NumPy and OpenCV, run in order from this folder: `python prepare.py`, `node render.mjs`, `./encode.ps1 -Encoder <ffmpeg>`, `python verify.py`. Camera and style values for all concepts are in [concepts.js](concepts.js).
