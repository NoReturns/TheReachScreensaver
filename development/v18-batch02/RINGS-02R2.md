# Batch 2R2: Chariklo's rings, three treatments for owner selection

**Outcome, December 15, 2026: the owner accepted treatment B, the orbiting particles.** The owner's words: the ring still looks
somewhat geometrically perfect, but its granular structure and irregular material distribution are substantially more
convincing than A and C. A and C were removed. The comparison below is kept as the record. Final results are in
[CLOSEOUT-02R2.md](CLOSEOUT-02R2.md).

Hyperion and Didymos are accepted and unchanged.

## The thin diagonal lines

**Cause:** the app's own orbit guide lines for other Solar System bodies. Seen from Chariklo, they cross the view as near-straight
lines. Switching off line drawing in the held frame removes them. Nothing else changes. They are not part of the rings.

**Fix (B and C only):** the guide lines fade out while Chariklo grows from 6 to 40 pixels across. They return as it shrinks again.
No other encounter is affected. A keeps them, as the unchanged control.

## Why A looks manufactured

Its width changes, but its density stays the same where it is wide and where it is narrow. It is also one rigid sheet that turns
with a texture. Real narrow rings are different: the same material is packed denser where the ring is narrow, and inner
particles overtake outer ones.

## What B and C share (both drawn from the measurements)

| Feature | Value | Basis |
|---|---|---|
| Mean radii | 385.9 and 399.8 km, unchanged | Morgado and others 2021 |
| Main ring width | 4.8 to 9.1 km around the ring, from a once and a twice around change | Measured range; Bérard and others 2017 and Gomes-Júnior and others 2025 favour these two modes |
| Density | Higher where narrow: the same material spread over the width | Occultations show opacity falling as width rises |
| Eccentricity | 0.0065, a radial lean of ±2.5 km. The outer ring's long axis lies 49° away | Fits under the 0.022 limit and the 3.3 km circular fit; a 2.3 km centre offset was seen |
| Gap | 7.1 to 12.4 km edge to edge | Follows from the above. Observed separation varies by 2 to 4 km |
| Crowded edges | Strong in some places, weak in others | W-shaped profile seen at some crossings, absent at others |
| Edges | Sharp. The last particles thin out over about 0.2 to 0.3 km | Measured transition under about 1 km |
| Mean optical depth | 0.44, as in A | Between the pre-JWST 0.30 and the JWST opacity 0.43 |
| Orbital motion | Each particle keeps its own orbit. Inner ones gain 1.4% a turn on the middle, outer ones lose | Kepler's law |

**Illustrative:** the size, depth and brightness of single swarms; clumps from 1 to 60 km; clumps brighter than the layer
they lie in; occasional bright grains. Each swarm stands for many metre-sized particles. None is a boulder.

## The three treatments

- **A, 02R:** one textured sheet. Unchanged.
- **B, particles:** 390,000 swarms. Far away, fewer swarms stand for more material each, and every one fades on its own.
- **C, hybrid:** 195,000 swarms carry 62% of the material close by. The rest is a smooth sheet with the same structure. As the
  distance grows, or the view comes edge-on, the sheet takes over smoothly. The faint outer ring, thought to be fine dust,
  keeps more of its material in the sheet.

## Measurements (one display, 1920 × 1080, real renderer)

| Measure | A | B | C |
|---|---|---|---|
| Ring light on approach and from above | 100 | 82–85 | 96–97 |
| Ring light, normal observation and close views | 100 | 80–98 | 91–110 |
| Ring light almost edge-on | 100 | 83–105 | 119–127 * |
| Shimmer: light change at 50, 97 and 150 s not explained by motion | 3.6, 2.0, 1.8% | 8.0, 2.7, 3.0% | 6.1, 2.5, 2.1% |
| Whole-ring brightness change between frames | under 0.4% | under 0.4% | under 0.4% |
| Three-display seams: position of the ring | within 2 px | within 4 px | within 3 px (measured before the last width change) |
| Longest frame, one display | 38.9 ms | 52.8 ms (1 frame) | 46.6 ms |
| Longest frame, three displays | 72.2 ms (02R) | 55.7 ms | 72.2 ms |
| Steady frame time | 33.3 ms | 33.3 ms | 33.3 ms |
| Preparation (mesh, shaders) | 22, 206 ms | 35, 228 ms | 34, 259 ms |
| Memory, GPU memory | 1120, 369 MB | 1118, 360 MB | 1104, 361 MB |

\* Near the edge, C's near arc is about 1.15 times wider than A's at those moments (7.9 km against 6.9 km), because the width
now belongs to the ring and no longer turns with a texture. The rest, 5 to 10%, comes from the clumps.

The particles need no stored data and no extra memory. Their cost lies within the variation between runs.

**Starlight hidden behind the rings** is about twice that of A close up. That follows from the full optical depth. A
let more starlight through than its depth implies.

## Recommendation at review time: C (not chosen)

C keeps A's brightness at a distance and in panoramas. Close by, it shows material that moves at its own speed. It has the
least shimmer of the two new treatments. B is more granular. Seen from afar it is 15 to 20% dimmer and grainier.

**Not shown or tested:** body and ring shadows on each other (none at this date, as before); fullscreen and real monitors; long
live viewing by eye. A, B and C remain in separate builds until the owner chooses. The other two are then removed.
