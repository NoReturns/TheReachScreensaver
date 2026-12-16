# REACH-V18-SATURN-RINGS-S1: Saturn ring reconstruction, isolated multi-scale rendering proof

Status: **S1 accepted** as the distant and intermediate rendering foundation (build `host`, snapshot under `artifacts/v18-saturn-rings/baseline-s1-source/`). **S2** ring-plane traversal closed with **Treatment C** selected — see [S2/CLOSEOUT-01](S2/CLOSEOUT-01.md). Isolated only; not production-integrated.

| Record | Contents |
|---|---|
| [SCIENCE.md](SCIENCE.md) | Radial optical-depth profile inventory, provenance labels, audit verification |
| [IMPLEMENTATION.md](IMPLEMENTATION.md) | Architecture: L0 sheet, L1 sector, transition, isolation, lifecycle |
| [VALIDATION.md](VALIDATION.md) | Determinism, continuity, seam, lifecycle and regression gates |
| [PERFORMANCE.md](PERFORMANCE.md) | Pacing, CPU, GPU, draw calls, memory, budget comparison |

## 1. Summary

S1 replaces Saturn's production ring (one textured annulus with three gaps and a linear-opacity shadow) with two
representations. The change lives in an isolated fixture and candidate build only.

- **L0, the whole ring system as a continuous, physically lit sheet.** It is driven by a 75,400 km radial optical-depth
  model: D, C, B, Cassini Division, A, the Roche Division and the F ring, with 13 gaps and divisions, their ringlets,
  C-ring plateaus and A-ring density waves. Light uses thin-layer single scattering with multiple scattering for the lit
  and unlit faces, so the B ring goes dark when backlit. Transmission is prefiltered: sub-pixel gaps stay visible and do
  not shimmer. Saturn's shadow on the rings (oblate globe, penumbra) and the rings' shadow on Saturn both come from the
  same optical-depth tables.
- **L1, one representative B-ring sector at about 105,000 km (1,200 × 2,930 km) as a field of self-gravity-wake swarms.**
  The field holds 59,974 instanced swarms and moves with Keplerian differential motion. Each swarm has a stable
  identity derived from its orbit. Opacity is conserved, so the field does not shimmer. There are no per-instance
  buffers, and all the swarms are drawn in one instanced call.
- **The transition is proven:** one shared weight hands optical depth from L0 to L1 by distance and position. Approach
  and retreat keep luminance within 0.6% (mean 0.18%) and background transmission within measurement noise. Nothing pops
  or is reseeded. Rendering any time gives the same pixels whatever was rendered before.

Every automated gate passes headless on the final build (VALIDATION.md, PERFORMANCE.md). The first final run
showed the sector as a visible patch at the graze pose; that was fixed and every gate re-run. **Visual acceptance is the owner's.** The
closest views read as clumpy granular material in motion, but S1 cannot settle whether they read as wakes rather than
as sand or gravel; that needs the owner's eye (see 12).

## 2. Profile inventory

See SCIENCE.md: region boundaries, mean and range of optical depth per region, gaps with centre, width and ringlets,
density waves, colour and dust share. Each value is labelled **measured** (published occultation or imaging
values), **derived** (computed from measured values), **modeled** (a fitted or statistical structure standing in for
detail too fine to tabulate, such as B-ring irregular steps) or **illustrative** (chosen for presentation).

Audit verification, also in SCIENCE.md:
- `RingGeometry` order was wrong in the audit: production is 384 angular × 24 radial segments.
- The production gap's second value is the full width.
- Production's Cassini gap sits about 2,400 km inside the real division.
- Production has no D ring, no A-ring outer edge structure and no F ring.
- The globe's equatorial radius is 60,198 km, against 60,268 km published.
- The production ring shadow is linear in opacity.
- Parts of the audit's region table disagree with NSSDC; SCIENCE.md uses NSSDC for boundaries.

## 3. Architecture

See IMPLEMENTATION.md. In short:
- New Universe files only, under `src/render/saturn/` and `src/dev/`, plus the `saturn-rings.html` page. The ordinary
  build does not include them (verified).
- The fixture uses the production engine, `BodyView`, post-processing and panorama contract, so the control is the real
  production Saturn.
- The presentation clock is the only timing authority.

## 4. Budget justification

| Budget | Lanes × slots | Swarm spacing | Result |
|---|---|---|---|
| 15,000 | 78 × 193 | 15.4 km | Soft, blobby; reads as haze at the closest approach |
| 30,000 | 111 × 270 | 10.9 km | Softer clumps; little sense of particulate structure |
| **60,000 (selected)** | 157 × 382 | 7.7 km | Clumped, with the B ring's radial bands running through the field; acceptable at graze and at 220 km |
| 120,000 | 222 × 540 | 5.4 km | **Visibly crisper**, more particulate clumps at 220 km and at graze |

GPU and CPU cost do not tell the budgets apart on this machine: one instanced call each, frame GPU time 2.3-3.0 ms at
every budget, and no frames over 50 ms (PERFORMANCE.md). **60,000 is the lowest budget that meets the quality bar**, so
it is selected, as the brief asks. All gates were run at 60,000.

**Owner choice:** 120,000 looks better at the closest approach and costs nothing measurable here. It is at the brief's
ceiling and has passed only the pacing run. Adopting it means re-running the continuity and seam gates. The budget board
is `review\budgets-final.jpg` (section 5).

## 5. Comparison board

Generated outside Git under `artifacts\v18-saturn-rings\review\`:
- `board-final.jpg`: control and candidate for every fixture, matched pose and time;
- `transition-final.jpg`: the candidate's approach into L1, with the control at the same altitudes;
- `budgets-final.jpg`: the four budgets at the graze and transition poses.

The source stills and the clips are in `captures\` (each clip as `captures\<tag>\<tag>.mp4`). All come from the real renderer, headless,
at 1920×1080, with no compositing beyond tiling.

## 6. Approach and retreat

`clip-transition-final.mp4` (candidate, 90 s at 24 fps) and `clip-transition-control-final.mp4` cover the full cycle:
- descend from 40,000 km to 220 km above the sector centre;
- hold;
- climb back;
- the same pose rebuilt at the same time from a different history (VALIDATION.md, determinism).

The repeated crossings are the cycle itself: it loops, and the measured continuity run covers both directions.
`clip-graze-final.mp4` holds 320 km above the B ring.

## 7. Grazing and shadow comparisons

On the board: `saturn-graze`, `saturn-edge` (0.35°), `saturn-edge0` (exactly edge-on), `saturn-shadow` (Saturn's
shadow across the lit face) and `saturn-backlit` (unlit face), each as control against candidate.

## 8. Performance and lifecycle

See PERFORMANCE.md and VALIDATION.md. Headless on an RTX 4080 SUPER (ANGLE D3D11):
- zero frames over 50 ms in 120 s, single view and three slices;
- swarm cost below timer noise;
- one extra draw batch (ceiling 8);
- about 1.6 MB of GPU resources per view (ceiling 150 MB); about +5 MB dedicated GPU memory measured for the browser
  tree, and no memory pressure on the ordinary desktop;
- constant resource counts over 24 rebuild cycles.

This is not native three-monitor certification.

## 9. Validation and regression

See VALIDATION.md. Every gate passes. The ordinary production build contains no candidate code. Batch 1-3 Planner paths
are unchanged. Chariklo and the production Saturn files are untouched.

## 10. Destination Planner commands

Run from `C:\Storage\Screensaver` in PowerShell. Each opens the development host **windowed** (`/w`) on a new disposable
profile under `artifacts\v18-saturn-rings\sessions\`. It does not use the journey, settings, installed payload or
Windows screensaver selection. Close the window to end.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -SaturnRings control -ObservationSeconds 240
```
```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -SaturnRings candidate -ObservationSeconds 240
```
```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -SaturnRings transition -ObservationSeconds 240
```

- `control` and `candidate` play the same tour, so they can be compared directly: default arrival, wide, division,
  shadow, backlit, edge-on, graze, then transition. The tour is stretched to the observation time (minimum one 264 s
  pass) and loops.
- `transition` loops the 90 s approach and retreat.
- `-ObservationSeconds` takes 240-3600.
- Add `-ValidateOnly` to any of the three to print the executable, arguments, environment and timing without launching.

To rebuild the candidate after a source change, delete or rename `artifacts\v18-saturn-rings\host` first; the build
refuses to overwrite an existing one:

```powershell
node DeveloperTools/v18-saturn-rings/build.mjs
```

The fixture card on screen labels the representation: radial structure *reconstructed*, swarms *modeled*, clumps
*enlarged*, shear *40× faster*.

## 11. Changed files

Universe (`C:\Storage\Universe`, all new, untracked):
- `saturn-rings.html`
- `src/dev/saturn-rings.ts`
- `src/render/saturn/profile.ts`
- `src/render/saturn/SaturnRings.ts`

Screensaver:
- `DeveloperTools/Launch-DestinationJump.ps1` (modified: `-SaturnRings` switch, isolated block before the Batch 1-3 block)
- `DeveloperTools/v18-saturn-rings/` (new): `build.mjs`, `session.mjs`, `capture.mjs`, `measure.mjs`, `perf.mjs`,
  `gpuprobe.mjs`, `memprobe.mjs`, `calibrate.mjs`, `hostpath.mjs`, `review.sh`, `board.py`
- `development/v18-saturn-rings/` (new): this README, `SCIENCE.md`, `IMPLEMENTATION.md`, `VALIDATION.md`, `PERFORMANCE.md`

Pre-existing and left as they were:
- `development/REACH-DEVELOPMENT-ROADMAP.md` (modified before S1)
- `development/REACH-V18-SATURN-RINGS-AUDIT-01.md` (untracked)
- `development/v17.1-planner-sort/` (untracked)

Generated, outside Git (`artifacts/` is ignored): `artifacts\v18-saturn-rings\` holds the builds, captures, clips,
boards, reports and logs.

## 12. Limitations and S2 scope

Limitations:
- **The sector showed as a patch in the first final run.** The texture fix is described in IMPLEMENTATION.md, and the
  superseded `*-s1a` evidence is kept for comparison. The fix was judged by eye at the graze and closest poses; the
  owner should check it in motion.
- **The distant B ring reads smoother** than the control's busy procedural ringlets. The candidate's banding follows the
  model, not decorative texture. Whether it is rich enough at the default arrival distance is an owner judgement.
- **Owner visual judgement is outstanding**, above all at the closest approach: do the swarms read as ring material
  (self-gravity wakes) rather than sand or gravel? A candidate that is technically sound but visually unconvincing stays
  unaccepted.
- **Illustrative scale:** real wakes are about 0.1 km; the swarms are about 7 km, enlarged about 50-100× so that
  structure resolves at the S1 closest distance (220 km). Shear is shown 40× faster. Both are stated on the card.
- **One sector only:** outside it, the closest views show the sheet's clumping texture, not swarms. Elsewhere in the B
  ring at the same distance, the material has no depth or parallax.
- **Brightness response and gain** are calibrated by eye against Cassini natural-colour contrast, not photometrically.
  Unlit-face L1 calibration was not measured, because S1 has no close backlit composition.
- **Not established:** native host presentation, physical panorama, other GPUs and the software renderer.
- **Profile:** B-ring fine structure is modeled (statistical steps), not a tabulated occultation profile. Gap edges and
  ringlets carry published positions; their detailed shapes are modeled.

Candidate S2 scope, each part needing its own authorization:
- several resident L1 cells across a radial strip and around the azimuth, with streaming between cells;
- an L2 layer at metre to decametre scale for approaches closer than about 200 km;
- photometric calibration against Cassini ISS / VIMS radiance;
- a backlit close composition with L1 calibration of the unlit face;
- an A-ring sector with density-wave and propeller detail;
- the case for production integration (`BodyRenderer` routing, camera choreography, itinerary).

Spokes, moon wakes and other ringed planets remain outside scope.
