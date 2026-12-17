# REACH-V18-INTEGRATION-STAGE-03D-R1: Saturn corrections after SAT-07

**Status (17 December 2026): CLOSED, accepted.**
- **Owner visual acceptance:** granted for Stage 03D-R1.
- **Aster technical acceptance:** granted with the documented limitations (see [Acceptance](#acceptance-and-closeout)).

Nothing was pushed.

SAT-07 native system stability is provisionally accepted (owner, 17 December). Owner visual acceptance of Stage 03D is still
pending. R1 addresses four owner observations:
- particle motion (SAT-02);
- the static hold at the end of the traversal;
- a double halo around Saturn;
- the missing Mimas observation stage.

It changes nothing else: Treatment C, the S1 rings, destination identities, tokens and navigation anchors are as in 03D.

## Rollback baseline

The 03D candidate is preserved unchanged, renamed but not rebuilt:
- `artifacts/v18-integration/web-stage03d-candidate-261217`: candidate `067a6847…f3b3`.
- `artifacts/v18-integration/planner-host-stage03d-candidate-261217`: planner `75c8d305…28c3`, the build SAT-07 ran.

The R1 candidate takes the canonical paths:
- `artifacts/v18-integration/web`: package digest `00c522dfd88581863264ee8bf8e95c544df7d8e3d2367f8e1ff1d3a1b2048bb5`.
- `artifacts/v18-integration/planner-host`: package digest `822147bbebaca098a43ea9eeb58928d6db165869b2be5640e0fba5a4bf6a441f`.

The build id is unchanged (`reach-v18-integration-stage-03d`). To roll back, move the two R1 folders aside and rename the
03D folders to `web` and `planner-host`.

## 1. Particle motion (SAT-02)

**Owner observation:** between 2:25 and 2:15 remaining, which is 95–105 s into the traversal as the camera enters the layer,
rocks orbit apparently empty points and spin unnaturally.

**Diagnosis:** `DeveloperTools/v18-saturn-rings/motion-model.mjs` is a CPU model of `particleAt`. It measures each particle's
motion relative to its Keplerian guiding centre; the guiding-centre motion is the credible Saturn-centric part. Three terms
were responsible:

1. **The clearance tube** (largest effect on the nearest, biggest rocks).
   - Particles near the camera's straight path through the layer were pushed radially out of a tube around it.
   - A rock that sheared past the axis had its push direction swing through 180°, so it circled the empty path ahead of the
     camera: up to 20 m per 10 s on the nearest blocks.
2. **The wake pull.**
   - Particles follow the self-gravity wake field, whose generations renew every 29 s with a linear (triangular) crossfade.
   - Each renewal carried every particle around a loop about its guiding centre, with velocity kinks twice per period: peaks of
     2.7 m/s and up to 10 m/s².
   - Over 10 s windows, up to 43 of 68 moving tracks near the camera curled back on themselves.
3. **Spin.**
   - Every particle tumbled at 4× the accelerated orbital rate, including 29 m blocks: up to 2.8°/s.

**Correction** (`src/render/saturn/near/glsl.ts`, `treatments.ts`):
- **Clearance:** the push is now across the shear flow only. In the plane normal to the path, one axis follows the Keplerian
  shear and the other is normal to it. A guiding centre's position on the normal axis never changes, so the side a rock passes
  on is fixed: rocks stream past above or below the path and never circle it.
  - Peculiar motion across the flow is limited near the path, so it cannot carry a rock past the axis.
  - The tube radius is unchanged: clearance 6 m plus the particle's bounding radius.
- **Wake pull:** particles follow the wake generations on three renewal periods (87 s, `PULL_PERIODS`) with eased (smoothstep)
  weights.
  - The displacement amplitude, and so the wake contrast and particle density, is unchanged.
  - Particles gather into and leave the wakes at about the layer's random-velocity scale.
  - The unresolved layer's wake pattern, its 29 s renewal and the accepted look are unchanged.
- **Spin:** follows near-equipartition. It falls as 1/a, from 4× the orbital rate for the smallest drawn particles to about the
  orbital rate for the largest.
- **Unchanged:** epicycles, vertical oscillation, shear, density, sizes, shapes and lighting.

**Measured** (`REACH-V18-INTEGRATION-STAGE-03D-R1-particle-motion.json`): CPU model, particles within 150 m of the camera,
10 s windows from 85 s to 165 s.

| | 03D | R1 |
|---|---|---|
| Curled tracks (loops or reversals) per window | 43, 17, 2, 0, 13, 4 | 0 in every window |
| Peculiar path per 10 s, median | 4.3–11.6 m | 2.9–5.9 m |
| Fastest spin | 2.76°/s | 1.81°/s |
| Minimum clearance (model) | 8.3 m | 16.5 m |

**GPU clearance probe** (`v18-saturn-rings/measure-s2.mjs --only clearance`, fixture `host-s3dr1c`, whole traversal): the
minimum distance from the camera to any particle's bounding sphere is 7.08 m for Treatment C (required: 6 m). Treatments A and
B: 1.72 m and 3.18 m.

**Motion clips** (headless, real renderer, 1280×720, 24 fps, 88–110 s):
- `artifacts/v18-saturn-rings/captures/r1-sat02-03d/r1-sat02-03d.mp4`;
- `artifacts/v18-saturn-rings/captures/r1-sat02-r1/r1-sat02-r1.mp4`.

The owner's window is 7–17 s into each clip.

## 2. Observation continuity

**Owner observation:** the camera goes abruptly from flowing movement to an effectively stationary final pose.

**Cause:**
- The S2 retreat is exponential. At 240 s it was moving at full speed: the view was zooming out at a constant rate of
  1/5.9 s, the camera at thousands of km/s.
- The encounter then clamped the clock and held that pose for the rest of the observation (189 s in SAT-07).

**Correction:**
- **Retreat** (`choreography.ts`): the retreat's clock is warped over its last 14 s (`EASE_OUT`) so that speed and
  acceleration both reach zero at 240 s.
  - Its time constant is re-solved, so it still ends 30,000 km out with the same final framing.
  - Peak retreat speed falls from about 5,000 to 2,450 km/s.
  - The approach and the glide are unchanged.
- **Drift** (`ReachV18Saturn.ts`): after the sequence, the camera and its view turn together about Saturn's pole, prograde.
  - The rate rises from zero over 40 s to 0.1°/s (`SATURN_RINGS_DRIFT`); it is about 207 km/s at the retreat's distance.
  - Nothing repeats, restarts or speeds up. Distance from Saturn is constant, so any observation length is bounded.
- **Departure:** it inherits the drift through `saturnRingsTurnRate`, which eases the turn out. A V18 departure starts with zero
  radial speed, so position and angular velocity are continuous into it.

**Measured:**

`test-reach-v18-saturn-insertion-boundary.mjs` passes. It now covers two minutes of drift and asserts, for both lit faces:
- the retreat ends at rest;
- the camera is at rest at 240 s;
- the view's turn rate is continuous across 240 s;
- the steady drift rate is right.

Pure-pose check against the director's departure equations (`departurePath`), for observations of 240, 300, 360, 429, 540, 900
and 3,600 s:

| Observation | Speed into → out of departure | View turn rate into → out of departure |
|---|---|---|
| 240 s (sequence end) | 14.8 → 23.2 km/s | 0.0053 → 0.0053°/s |
| Every longer observation | 207.3 → 207.9 km/s | 0.0744 → 0.0743°/s |

- The small velocity differences are the finite-difference step (20 ms) against the departure's existing ease-in
  acceleration, not a jump.
- At 240 s the camera is at rest apart from the anchor's co-orbit (about 15 km/s).

**Motion clips** (headless S2 fixture, 1280×720, 12 fps, 222–282 s):
- `artifacts/v18-saturn-rings/captures/r1-ending-r1/r1-ending-r1.mp4`: R1, with the eased end of the retreat and the start of
  the drift.
- `artifacts/v18-saturn-rings/captures/r1-ending-03d-held/r1-ending-03d-held.mp4`: 03D as production played it, the fixture's
  frames to 240 s and then the held pose.
  - The 03D fixture itself extrapolates the retreat past 240 s, because it has no clamp. That is in
    `r1-ending-03d/r1-ending-03d.mp4` and is not what production showed.

**Real-time replay:** see [Integration replay](#integration-replay).

## 3. Saturn double halo

**Owner observation:** a double atmosphere or glow around Saturn during the planetary encounter.

**Investigation:** the S1 fixture (`host-r1s1`) was rendered with each pass toggled:
- `atmos=0`: no atmosphere shell;
- `limb=0`: no limb term in the globe shader.

Captures are in `artifacts/v18-saturn-rings/captures/r1-halo-*` and `r1-halo-saturn-default-sheet.jpg`.

**Cause:**
- The production atmosphere shell (`BodyView`, `atmosphere.frag`) is a sphere of 1.048 equatorial radii, and its
  planet-occlusion test uses a sphere of the equatorial radius.
- Saturn's globe is drawn oblate (flattening 0.098, about 5,700 km lower at the poles).
- Away from the equator, the shell therefore glows as a second, detached rim up to a tenth of a radius off the real limb. It
  also lies across the rings in front of the globe.
- The globe shader's own limb term follows the oblate limb correctly.
- The S1 rings, the ring shadow and bloom play no part.
- The same shell was already disabled for Jupiter.

**Correction:**
- `BodyView.shellHidden` hides the shell.
- `ReachV18SaturnRingsView` sets it on every Saturn view where the S1 rings attach, so only in integration builds.
- The globe, its limb term, the S1 rings and the S1 ring shadow are unchanged. Other bodies, and ordinary builds, are unchanged.

**Evidence:** Mimas → Saturn jump on the 03D and R1 planner hosts (headless, 1920×1080), at the same moment of the observation:
- `artifacts/v18-integration/stage03d-r1/halo-pair.jpg`;
- `artifacts/v18-integration/stage03d-r1/halo-limb-crop.jpg`.

The detached glow off the polar limb is gone, and the globe and ring shadow are identical.

## 4. Mimas observation

**Owner observation:** in the SAT-07 queue, Mimas went from NEXT to DEPART with no observation stage.

**Finding:** this is the itinerary's moon design. It is neither a queue-specific defect nor a regression.
- **Code:** every moon in the production itinerary has the `moon` profile. That is 21 stops, including the Moon, Phobos, Titan,
  Iapetus and Mimas (`ReachVoyageDirector.ts`, stop list).
- **Code:** since the voyage director was introduced (`abc3f3f`, 10 October 2026), a moon arrival runs a flyby, a slow orbit
  with a radial pull-back. It has no observation stage, and the HUD labels a flyby "DEPART".
- **Code:** the developer queue uses the same stop objects.
- **Observed:** a plain Saturn → Mimas destination jump, with no queue, on the accepted 03C planner host
  (`planner-host-stage03c-accepted-261217`, which predates any Saturn work) went CRUISE → NEXT → DEPART: MIMAS (a 14 s flyby).
  It had no OBSERVE stage, as in SAT-07 (`artifacts/v18-integration/stage03d-r1/mimas-03c/record.json`).

Nothing was changed. Giving moons an observation stage would be an itinerary-wide timing change outside this stage.

## Integration replay

**Run:** a headless replay of the real R1 integration bundle (`planner-host/dist`), Saturn → Saturn — Through the A Ring, cruise
6 s, 620 s. Record: `artifacts/v18-integration/stage03d-r1/traversal-replay.log`, with frames every 3 s at quarter scale.

**Sequence:** CRUISE → NEXT → OBSERVE 03:58 at 18 s → ARRIVED at 258 s. The bundle's compiled timing gives this destination a
240 s observation. There were no errors.

**Mean frame-to-frame change** (grey levels per 3 s):

| Time | Change | Phase |
|---|---|---|
| 234–249 s | 12–27 | retreat at speed |
| 252 s | 7.5 | easing |
| 255 s | 4.0 | easing |
| 258 s | 0.6 | at rest at the end of the observation |

There is no step. In 03D the camera stopped from full retreat speed in a single frame.

**After 258 s** the destination jump has ended (ARRIVED) and the developer tool holds its final frame: change 0.04. That is the
tool's end state, not the encounter's.

**Limitation:** with the integration bundle's 240 s observation, the drift's 40 s ease-in never starts before the observation
ends. The drift only shows when an observation is longer than 240 s, as in SAT-07's 429 s.
- Neither the integration bundle nor the replay tool can lengthen the observation: timing is compiled in, and the bundle
  rejects the timing-profile switch.
- Longer observations are therefore covered by:
  - the pure-pose checks above;
  - the S2 fixture clip;
  - the fixture launcher with `-ObservationSeconds`.
- The integration path, including the departure, has not been run past 240 s.

## Acceptance and closeout

**Accepted 17 December 2026.**
- **Owner visual acceptance:** granted.
- **Aster technical acceptance:** granted, with these documented limitations:
  - The integration path has not been run past a 240 s observation, so the drift and the departure after a longer observation
    are covered only by pose checks and the fixture (see [Integration replay](#integration-replay)).
  - The particle statistics come from the CPU model; the clearance figure is from the real renderer.
  - The R1 changes have not been run on the native host. SAT-07 native system stability, provisionally accepted on the 03D
    candidate, is carried forward.
  - Native endurance, memory and performance certification is not performed.

**Carried to the post-integration polish pass** (no further Saturn changes in this stage):
- the remaining minor visual issues;
- the particle and layer wake-renewal mismatch (87 s against 29 s);
- the drift's rate and direction, a presentation choice.

**Mimas:** moon flybys without an observation stage are the itinerary design. Any change is a separate, itinerary-wide stage.

**Local acceptance checkpoints** (never pushed):

| Repository | Branch | Stage 03D | Stage 03D-R1 |
|---|---|---|---|
| Universe | `dev/2026-11-15-rendering-checkpoint` | `083c1ee` | `a892e27` |
| Screensaver | `dev/2026-11-15-host-checkpoint` | `b95691f`, `04fad14` (SAT-07) | `1250c73` and this closeout commit |

**Accepted builds:**
- Integration candidate `artifacts/v18-integration/web`: package digest
  `00c522dfd88581863264ee8bf8e95c544df7d8e3d2367f8e1ff1d3a1b2048bb5`.
- Planner host `artifacts/v18-integration/planner-host`: package digest
  `822147bbebaca098a43ea9eeb58928d6db165869b2be5640e0fba5a4bf6a441f`.
- The build id stays `reach-v18-integration-stage-03d`.

**Rollback:** the 03D candidate, under `artifacts/v18-integration/*-stage03d-candidate-261217`.

**Cleanup:**
- Done on owner authorization at closeout: 899 MiB removed.
- Receipt: `REACH-V18-INTEGRATION-STAGE-03D-R1-cleanup-receipt.json`.
- It records the four removed directories, the JPEG frame ladders removed from the five capture folders, and the SHA-256 of
  every retained motion clip.

## Constraints kept

- Treatment C parameters, the S1 rings and the accepted framing are unchanged:
  - sizes, thickness, wake wavelength and contrast, clumping, speed, glide and clearance radius;
  - the approach, glide and final distance.
- No new destinations; tokens and anchors are unchanged.
- No renderer-wide performance work.
- No full validation-suite rerun. Targeted checks only:
  - the insertion-boundary test;
  - the GPU clearance probe;
  - motion clips;
  - pass-toggle captures;
  - integration replays.
- Local commits only.

## Owner review commands

**Integration** (all four issues, fullscreen on the owner's displays; the R1 planner host is now `planner-host`):

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -V18Integration
```

- **Traversal and ending:** FROM **Saturn**, TO **Saturn — Through the A Ring**, cruise 12 s.
  - Particle motion is in the window 2:25–2:15 remaining.
  - The drift follows the sequence end; the departure follows the observation.
  - The observation length comes from the built-in timing. The integration bundle has no observation override: its timing is
    compiled in, and it rejects the timing-profile switch. The 03D record's instruction to preview `saturn-rings@1` at 240 s
    does not apply to this build.
- **Halo:** FROM **Mimas**, TO **Saturn**.
- **Mimas:** FROM **Saturn — Through the A Ring**, TO **Mimas**. Expect a flyby, as before.

**Observation lengths** (windowed S2 fixture of the R1 code: the 240 s sequence, then the drift until the observation ends, then
it loops):

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -SaturnRings traverse-c -SaturnRingsHost host-s3dr1c -ObservationSeconds 300
```

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -SaturnRings traverse-c -SaturnRingsHost host-s3dr1c -ObservationSeconds 600
```

`-SaturnRingsHost` is new in R1. Without it the launcher uses the accepted `host-s2` fixture as before.

## Files

Universe:
- `src/render/saturn/near/glsl.ts`: particle motion, clearance and spin.
- `src/render/saturn/near/treatments.ts`: `PULL_PERIODS` and the spin note.
- `src/render/saturn/near/choreography.ts`: retreat ease-out.
- `src/reach/ReachV18Saturn.ts`: drift.
- `src/render/BodyRenderer.ts`: `shellHidden`.
- `src/reach/ReachV18SaturnRingsView.ts`: sets `shellHidden`.
- `src/dev/saturn-traverse.ts`: the fixture uses the production plan and drift, and the observation no longer stretches the
  choreography.
- `src/dev/saturn-rings.ts`: development toggles `atmos` and `limb`.

Screensaver:
- `DeveloperTools/v18-saturn-rings/motion-model.mjs`, `motion-diagnosis.mjs`, `ts-register.mjs` and `ts-resolve-hook.mjs`.
- `DeveloperTools/v18-integration/test-reach-v18-saturn-insertion-boundary.mjs`: drift and continuity.
- `DeveloperTools/v18-integration/replay-panorama.mjs`: the `--timing` option.
- `DeveloperTools/Launch-DestinationJump.ps1`: `-SaturnRingsHost`.
- This record, and `REACH-V18-INTEGRATION-STAGE-03D-R1-particle-motion.json`.

## Artifact retention

**Canonical:**
- `artifacts/v18-integration/web` and `artifacts/v18-integration/planner-host` (R1).
- `artifacts/v18-integration/*-stage03d-candidate-261217` (rollback).
- `artifacts/v18-saturn-rings/host-s3dr1c`: the S2 fixture of the final R1 code.
- `artifacts/v18-saturn-rings/host-r1s1`: the S1 fixture with the halo toggles.

**Evidence:** the `.mp4` files listed above; `artifacts/v18-integration/stage03d-r1/`;
`artifacts/v18-saturn-rings/reports/measure-s2-host-s3dr1*.json`.

**Removed at closeout** (owner authorization; see the cleanup receipt):
- `artifacts/v18-saturn-rings/host-s3dr1` and `host-s3dr1b`;
- `artifacts/v18-integration/building-1797547468244`;
- `artifacts/v18-integration/stage03d-r1/probe300`;
- the JPEG frame ladders of `r1-sat02-03d`, `r1-sat02-r1`, `r1-ending-03d`, `r1-ending-r1` and `r1-ending-03d-held`.

The `.mp4` clip and `record.json` in each of those folders are kept.

## Risks and unverified points

- **Not seen natively:** nothing in R1 has been seen on the native host or by the owner. Motion evidence is headless.
- **Particle model is approximate:** the CPU model's hashes approximate the GPU's, so the statistics are model statistics. The
  GPU clearance probe and the clips are of the real renderer.
- **Wake patterns:** the particles' wake pattern and the unresolved layer's now renew on different periods (87 s and 29 s).
  Where both carry the wakes, at the particles' hand-over distances of 0.6–9 km, their crests can differ by part of a
  wavelength. The 03D and R1 stills at 100 s and 105 s look alike at review scale; the owner should judge this in motion.
- **Drift look:** the drift's rate (0.1°/s) and direction (prograde) are a presentation choice. Over a 540 s observation it
  turns the view about 28° around Saturn.
