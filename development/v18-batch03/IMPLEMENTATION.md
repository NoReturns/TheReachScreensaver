# 3I/ATLAS: implementation, V18 Batch 3

Isolated candidate, checkpointed locally at the Batch 3 closeout (REACH-V18-BATCH03-02). It has one treatment, the
owner's accepted treatment A, "grains". Everything below is active only in the Batch 3 build
(`node DeveloperTools/v18-batch03/build.mjs`, into `artifacts/v18-batch03/host`), which sets the Batch 1, 2 and 3 flags.
An ordinary build and the Batch 2 build are unchanged in behaviour (see [VALIDATION.md](VALIDATION.md)).

**Closeout consolidation.** The rejected treatment B ("volume") was removed: the treatment flag
(`__REACH_V18_BATCH3_TREATMENT__`), its backlit camera stations and round, its 12× brightening and exposure table, its
three nested 3D dust grids and their textures, and its analytic near-nucleus outflow and dust ray march. What A drew is
unchanged: the same grain sampling, swarms, fade, exposure, brightening, gas march, camera and clock. Captures of the
final build match the accepted review captures (see [VALIDATION.md](VALIDATION.md)).

## What was reused, and what was not

- **Batch 2 body-scene machinery**: station and round camera paths, the scene clock, departure, card, recipes, the
  prepared-mesh format (RSB1), the surface shader and its shadow maps, the ephemeris pack method. 3I/ATLAS is one more
  `BodyScene` in the Batch 2 table.
- **Comet 67P and Halley were reviewed and not touched.** Their accepted renderers draw a nucleus with an attached coma
  and tail tuned to their own looks; neither carries a dust model, jets with measured wobble, or an anti-tail. Reusing
  them would have meant changing a shared renderer, which the brief rules out. The new coma lives in its own module,
  `src/render/comet/`, used by nothing else.

## Universe (sibling repository), new files

| File | Role |
|---|---|
| `src/reach/ReachV18Batch3Flag.ts` | the build flag |
| `src/reach/ReachV18Batch3.ts` | the scene: catalogue record, straight path renewed from the pack, camera stations, card, placement between Iapetus and Halley |
| `src/reach/ReachV18Batch3Ephemeris.json` | reference track (barycentric daily states) and the epoch geometry, written by `ephemeris.py` |
| `src/render/comet/look.ts` | the shared physical model: clock (432), nucleus shape and spin, scene axes, jets and their wobble, dust rate, brightening |
| `src/render/comet/Coma.ts` | the coma as grains and swarms, the gas glow, the exposure table and the outer-dust enhancement |

## Universe, changed files (all guarded by the flag)

| File | Change |
|---|---|
| `ReachV18Batch2.ts` | merges the Batch 3 scene, card and placement; a linear orbit is renewed by `renewAtlasPath`; the body state carries the scene frame |
| `ReachKernelEphemeris.ts` | maps `atlas3i` to SPK 1004083 |
| `ReachPanorama.ts` | composition shift beside the card for `atlas3i` |
| `ReachExpeditionTiming.ts` | timing family `development:v18-batch3` |
| `ReachRecipeRevisions.ts` | provenance names Batch 3 for `atlas3i` |
| `ReachV17Layers.ts` | empty layer sample for `atlas3i` |
| `ReachVoyageDirector.ts` | comment only |
| `main.ts` | merges the Batch 3 ephemeris targets |
| `render/smallbody/skins.ts` | `atlas3i` design: dark, slightly red skin and a `comet` field naming the grain file and the bright coma's radius for the preparation lifecycle, 200,000 km |
| `render/smallbody/SmallBody.ts` | loads the grain file beside the meshes, builds and updates the `Coma`, can hide the nucleus alone, disposes the coma |
| `render/BodyRenderer.ts` | a comet is prepared while its 200,000 km bright coma would span more than 1.2 pixels and released below 0.6 pixels (or when it is the upcoming destination); the coma stays drawn when the nucleus is below a pixel |

The `Coma` module and the small 3I ephemeris JSON are bundled in every build but run only for a body whose design has
a `comet` field, which exists only in the Batch 3 catalogue.

## Screensaver, new and changed

| Path | Role |
|---|---|
| `DeveloperTools/v18-batch03/ephemeris.py` | fits the Horizons SPK into a copy of the Batch 2 pack (existing bytes asserted identical); writes the reference track and epoch geometry |
| `DeveloperTools/v18-batch03/nucleus.py` | the nucleus mesh, with the Batch 2 mesh kit |
| `DeveloperTools/v18-batch03/dust.py` | the Finson–Probstein dust model and its grain file |
| `DeveloperTools/v18-batch03/build.mjs` | isolated candidate build (`host`) |
| `DeveloperTools/v18-batch03/validate.mjs` | 20 focused checks against the real modules |
| `DeveloperTools/v18-batch03/behave.mjs`, `disposal.mjs`, `perf.mjs` | in-app behaviour, GPU resources, frame pacing and memory (adapted from Batch 2) |
| `DeveloperTools/v18-batch03/capture.mjs`, `session.mjs`, `load.mjs`, `encode.py`, `sheet.py`, `smoke.mjs`, `review.sh` | headless captures, clips, and boards against the accepted captures |
| `DeveloperTools/Launch-DestinationJump.ps1` | `-V18Batch3 atlas3i` (`-Treatment grains` still accepted, as in the reviewed command); fullscreen token 256 |
| `development/REACH-DEVELOPMENT-ROADMAP.md`, `development/v18-destination-consolidation/IMPLEMENTATION.md` | Batch 2 acceptance reconciled; Batch 3 closed; future Saturn ring stage recorded |

Generated data stays local under `artifacts/v18-batch03` (kernel, meshes, grain file, builds, captures, reports). The
historical comparison evidence stays there too, apart from the runtime: the accepted review build `host-grains`, the
treatment B build in `old/host-volume`, the A-versus-B boards and captures (`review-A`, `review-B`, ...).

## How the coma is drawn

One physical model (`look.ts`), one grain file (`atlas3i-dust.bin`, 360,000 grains, 8.6 MB) and one brightness rule:
a column of optical depth τ returns τ times the light of a lit face of the nucleus, shaped by a comet-dust phase
function, then brightened by the exposure (24 times beside the nucleus). Starlight behind is dimmed by the true τ.

Instanced soft sprites, premultiplied:
- *Far grains*: an even sample of 140,000 of the model's grains older than 68 hours, each carrying the cross-section of
  those left out, drifting along its own velocity and renewed once a day, faded in and out, so the cloud flows without
  repeating. Sprite size grows with distance from the nucleus.
- *Near grains*: 120,000 procedural swarms released in the last 68 hours, in 13 doublings of age, leaving the three
  wobbling jets (82%) and the whole sunlit side (18%), each with its own radius, speed and radiation pressure.
- *Bounded overdraw*: a swarm that looms larger than 10–28 pixels because it passes close to the camera fades out, as
  foreground haze would, so the cost stays bounded however close the camera comes. The first version drew 672,000
  swarms without that limit and took about 150 ms of GPU time per frame in the inner coma; a version that thinned large
  swarms and brightened the rest was fast but showed bright "bokeh" blobs, and was rejected.
- Camera: from the Sun's side, nucleus surface in full light (phase 25–110°, mean 66°).
- Gas: a green C2 glow and a blue CO+ ion tail with streaming rays (illustrative), marched in a 3.2 million km box, 28
  steps spaced as sinh about the closest approach to the nucleus.

*Rejected treatment B, for the record:* one ray march of the dust as a continuous medium (three nested 96³ grids and an
analytic outflow), seen backlit from the far side. Its captures stay in the artifacts; its code is gone.

## Clocks and restoration

The scene clock is the voyage's encounter clock (seconds since arrival). The comet's own time is that clock × 432
(`ATLAS_CLOCK`), so the 7.2-hour wobble takes a minute. All animation, grain drift and noise are functions of that one
value; there is no second timing authority, and a restart restores the same picture (`validate.mjs` and `behave.mjs`).
