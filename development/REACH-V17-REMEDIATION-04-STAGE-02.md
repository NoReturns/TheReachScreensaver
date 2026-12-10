# Reach V17 Remediation 04, Stage 02: renderer readiness, resource management and performance

Status: **provisionally accepted at the isolated-development level by Aster
(REACH-V17-REMEDIATION-04-STAGE-02-CLOSEOUT); closeout complete; committed locally
only.** Nothing is pushed, promoted, packaged or installed. Native fullscreen did not
run, and Stage 03 has not started.

**Aster review disposition** (recorded at closeout):
- **Accepted:** the renderer preparation architecture, the procedural star cache,
  pulsar instancing, the readiness instrumentation and the measured performance
  improvements.
- **Outstanding:** native production certification, physical three-monitor
  validation, owner visual acceptance and the `test-reach-lens-pilot` fixture
  certification (section 16).
- **Closeout work:** report reconciliation (startup-latency definitions, Radio Arc
  and A0620 harness exceptions, measured versus unexercised behavior), bounded
  lifecycle verification (section 14.1) and the final checkpoint. No substantive
  correctness defect was found.

**Stage 02 acceptance clarifications** (Aster, recorded at Stage 03,
REACH-V17-REMEDIATION-04-STAGE-03 section 2; the renderer is unchanged):
- Stage 02 is accepted and closed at the isolated-development level.
- The added 0.5–0.9 s cold-restore startup latency is provisionally acceptable.
  Final startup acceptance is a Stage 06 owner visual decision.
- The late readiness completion on a disposed engine is minor tracked technical debt.
- Simultaneous physical-display cold startup remains unverified.
- Seven Universe files match their accepted-receipt fingerprints directly. `Engine.ts`
  has timestamp and build provenance but no original accepted fingerprint, because of
  the corrected receipt-generation defect.
- Sections 1 and 5 previously described the Stage 02 changes as uncommitted. They were
  committed locally as Universe `3b946ea` and Screensaver `cdbd96b`; both sections
  now say so. Nothing was pushed.

Authorization: the owner and Aster authorized Stage 02 implementation in isolated
development (assignment REACH-V17-REMEDIATION-04-STAGE-02). Stage 01 was accepted and
closed.

Evidence: [`remediation04-stage02/`](remediation04-stage02/README.md). Bulk traces,
frames and disposable builds are in `artifacts/v17-remediation04-stage02/`, which is
gitignored.

Labels:
- **Observed**: measured in a headless run, a numerical test or a harness.
- **Code finding**: established by reading the source.
- **Inference**: reasoned but not measured.
- **Visual judgment**: a human-style reading of a frame, not a measurement.

All browser measurements are headless Edge 158 with ANGLE D3D11 on the RTX 4080
SUPER, in disposable profiles, at 1280×720 unless stated otherwise. That rig exposes
`KHR_parallel_shader_compile` and `EXT_disjoint_timer_query_webgl2`. **Cold** means a
new Edge process and profile, so there are no cached programs. **Warm** means a reload
in the same process. "Baseline" is the committed Stage 01 state (Universe `9819c91`).

## 1. Starting and ending repository states

| Repository | Branch | Start | End |
| --- | --- | --- | --- |
| Universe | `dev/2026-11-15-rendering-checkpoint` | `9819c91` (9819c91e2d6d90ec42dfb97932d8fc9f163dc8ae), clean | Committed locally as `3b946ea` (3b946ea7a46aa66de1baa7989ac0648892319637): 7 modified files and 1 new file (section 17) |
| Screensaver | `dev/2026-11-15-host-checkpoint` | `fb285a6` (fb285a6fcf0af717bf03cd43f0f57e2e58795055), clean | Committed locally as `cdbd96b` (cdbd96ba96dcc89345bccba1d8a93fdc2244dba6): this report, roadmap, evidence and tooling (section 17) |

Not touched:
- Installed V17 and the Windows screensaver selection.
- WebView2 profiles, owner journeys, imagery caches and deployment backups.
- Packaging, timing defaults, the route, the catalogue and the checkpoint code.

Every browser run used a disposable profile under `artifacts/v17-remediation04-stage02/`
and the isolated `reach-astronomy.example` development origin.

## 2. Renderer and preparation architecture, before and after

**Before (Stage 01 baseline)** (code finding):
- The production path is rectilinear. An `EffectComposer` runs RenderPass →
  BlackHolePass (ShaderPass) → UnrealBloom → OutputPass.
- `Engine.prepareEncounterProgram` compiled a probe scene through three.js
  `compileAsync` (`KHR_parallel_shader_compile`). Only three consumers used it: V15+
  point layers (`ReachStage1View.prepareUpcoming`), `GalaxyCloud` and `IrregularBody`.
- Point layers were prepared only in the `NEXT` (cruise) countdown stage. When the
  layer became visible, `create()` adopted the prepared material even if its parallel
  link was still pending. That forces a synchronous link on first draw.
- Nothing else was prepared: the BlackHolePass, star and corona programs, lit-planet
  programs, and every program needed by a restored scene. three.js links a program
  on first use and calls `getProgramInfoLog`. On ANGLE D3D11 that blocks until the
  link finishes, 90–530 ms per program on this rig (observed).

**After (candidate)**:
- **One shared compile path.** `Engine.compileProgramsAsync(probe, camera, target,
  targetScene)` keys each program for its real render target. A non-null target
  means linear output and no tone mapping in three's program key. Four entry points
  use it:
  - `prepareEncounterProgram`: behavior unchanged.
  - `prepareScenePrograms()`: the live scene against the composer read buffer.
  - `prepareLensing(subject)`: the BlackHolePass material on a full-screen triangle
    into the composer write buffer, with an orthographic camera.
  - `stellarProgramProbe()`: one persistent star-surface sphere and corona plane.
- **Lensing state machine** (`idle → pending → ready | unsupported`):
  - One job serves every black hole, and equivalent requests collapse onto it.
  - Context loss or restore bumps a generation and returns the state to idle.
  - When a black hole becomes eligible before its program is ready, the pass is held
    off for at most `LENSING_DEFER_LIMIT_MS` (1,500 ms). The rest of the scene keeps
    rendering. After the limit, first use links synchronously, exactly as before.
  - Without parallel compilation the state is `unsupported` and nothing waits.
- **When preparation is requested.** There is no global preload: each request
  depends on the route position.
  - Lensing:
    - when the shared voyage destination (primary or follower) is a stop in a
      black-hole system;
    - when a system holding a black hole is loaded, which covers cold restores.
  - Stellar programs: once per page, while the voyage heads for another system.
  - Point layers: from the departure stage (`CRUISE` countdown) as well as `NEXT`,
    so a short leg still has lead time.
- **Startup preparation.** In Reach mode the first animation frame is not requested
  until the restored scene's parallel compiles finish, or until
  `REACH_STARTUP_PREPARATION_MS` (2,500 ms) elapses. The wait therefore sits between
  page load and the first frame, and it lengthens the time to the first rendered
  frame (section 6.0). This wait also covers:
  - the restored authored encounter's layer programs;
  - the irregular-body shape worker, which is requested before the wait instead of
    after it.
- **Layer adoption.** If an encounter's prepared program is still pending,
  `create()` defers for at most 1,000 ms (layer opacity 0) and then falls back.
- **Procedural stars.** `ProcStars` keeps a bounded LRU of generated cells: the
  current 5×5×5 block plus 50 cells per tier. Crossing a cell face generates only
  the newly entered slab. Output buffers are bit-identical to direct generation
  (section 5). `indexOf` is built lazily.
- **Pulsar envelope.** The 64 cone meshes of an averaged pulsar are now one
  `InstancedMesh`. The same geometry, material, matrices and blending are drawn
  with one instanced call.
- **Readiness instrumentation.** `RenderReadiness` records ten milestones per
  subject, but only with `reachReadiness=1` (development). Otherwise it is a no-op
  and creates no timing authority. It works on primary and follower pages.

## 3. Resource lifecycle and ownership

| Resource | Owner | Lifetime | Shared? | Released |
| --- | --- | --- | --- | --- |
| BlackHolePass program | `Engine.blackHole` material | Page | One program for every black hole (the lens-galaxy scenes do not use it) | With the context; on restore the state returns to idle and is prepared again |
| Lensing probe geometry (3 vertices) | `Engine` | Page | n/a | `Engine.dispose` |
| Star-surface and corona programs | `stellarProgramProbe` keeps its two materials alive (a disposed material releases its program) | Page | Every star view | Context |
| Restored-scene programs | three.js program cache | As long as some material uses them | Yes | Program reference counting |
| Point-layer programs | `ReachStage1View.prepared` attempt, then the live layer | Encounter | Point programs are shared across layers with identical defines | `cancelPreparation` on destination change or timeout (2 s); layer disposal on departure |
| Point-layer geometry (CPU samples, GPU buffers) | `ReachStage1View` | Encounter | No | Departure: 3 GPU buffers released, observed in every lens case (section 6) |
| Encounter images (Zigzag foreground, Horseshoe) | `ReachEncounterImageView` | Encounter | No | Texture released after departure (observed: 19 → 18 textures) |
| Irregular mesh (Arrokoth 7.7 MB, 67P 8.6 MB) | `IrregularBody`, built in a worker | System | No | `finish()` on system change (unchanged) |
| Procedural-star cell cache | `ProcStars` | Galaxy | No | Cleared on leaving a galaxy; LRU bound of block + 50 cells |
| Ephemeris coefficients (83.7 MB) | `ReachKernelEphemeris` per page | Page | **No: one copy per display page** | Page unload (section 9) |

Programs retained after preparation (observed): about 25 live programs at an
observation versus 16 in the baseline. The nine extra are the prepared stellar,
lensing and startup-scene variants, which the baseline linked later or not at all.
No growth was observed across repeated entries (section 6).

## 4. Finding-by-finding root-cause attribution

Every stall below was observed with a WebGL call trace from the injected probe. Each
slow call is labelled with its program's fragment length and first custom uniforms.

| Finding | Root cause | Evidence |
| --- | --- | --- |
| **§3 BlackHolePass first use** (Stage 3B: Cygnus X-1, 200.1 and 211.2 ms) | The lensing program was never prepared. Its first eligible frame linked it synchronously: `getProgramInfoLog` blocked 289–339 ms (A0620, 40 s cruise, +22.6 s, cold). Compile time is mostly driver link time; upload, render-target creation and GPU execution were each under 10 ms in the same frame. | Observed, `a0620-approach-*`, `cygx1-from-v404` |
| §3 secondary: system entry | The first stellar system reached from deep space linked the star-surface (≈300 ms) and corona (127–137 ms) programs on its first frame. | Observed |
| **Cold restore and startup** | A restored scene linked 4–7 programs in its first frame: star 275–310, sprite/point 230–250, atlas 90 and corona 120 ms. The worst first frame was 790–1,350 ms; 67P with lit planets reached 2,520 ms. | Observed in every cold case |
| **§4 Lensing scenes** | They share no resource with the BlackHolePass. Five are V15/V16 point layers; Horseshoe uses the encounter-image path. Their stalls were the restore stalls above, plus the layer's own program when adopted unprepared. | Code finding; observed |
| **§7 Radio Arc inbound** | Readiness defect: `create()` adopted a material whose parallel link was pending, forcing a synchronous link (code finding). The recognizable-framing delay is camera geometry (section 7). | Code finding; observed |
| **§7 Africa Nebula, cold arrival** | The restored encounter's point and layer programs (290 + 180 ms) were never prepared, because preparation started only in cruise. | Observed |
| **§7 Africa GPU headroom** | No GPU shortfall and no build difference. Over three alternating cold trials per build at 720p, the observation GPU mean is 9.2–9.4 ms (baseline) versus 9.4–9.6 ms (candidate), with p95 ≤ 14.3 ms and max ≤ 25.8 ms. At 2560×1440 (two trials each) the means are 11.3–11.5 versus 11.4–11.6 ms, p95 ≤ 14.1 ms. Earlier single runs (4.7–6.9 ms) differed only by session: GPU means vary across sessions by more than the build difference. | Observed, `africa-arrival-final`, `-final1440` |
| **§7 Radcliffe Wave hitch** | CPU, not GPU. `ProcStars.generateTier` regenerates all 125 cells of a 40 pc tier whenever the camera crosses a cell face. Near the Sun that is about 48,000 stars and 26–49 ms per crossing, a few times per second during the approach. | CPU profile (`radcliffe-profile`): generateTier is the largest self-time |
| **§7 Milky Way exterior** | Two separate causes. (1) The same procedural regeneration hitch, worse in the bulge: 100,000 stars, 40–73 ms, 58 frames over 40 ms in a 37.5 s cruise. (2) Late appearance is a visibility and camera-path issue, not readiness: the layer's exterior gate keeps opacity at 0 until the camera is beyond 0.94 galaxy radii. | CPU profile; readiness milestones; code finding |
| **§7 Compact targets** (M31*, Sgr A*, Cen A*, M87*) | They share the BlackHolePass program, so the lensing fix covers them (one program, code finding). The first eligible frame on the inbound from Sgr A* was observed with no deferral (`radioarc-inbound`, `milkyway-exterior`). | Code finding; observed for Sgr A* |
| **§5 Irregular bodies** | Worker mesh generation, 2.2–4.75 s in the browser (Node: Arrokoth 2.3 s, 67P 4.7 s), dominates. Program compile ≈ 0.19 s; attachment and reveal are immediate and correctly sequenced. On a cold restore the worker started only after the startup work. | Observed |
| **§10 Pulsar cost** | 64 separate cone draws (2 × 32 phases) per averaged pulsar. The added cost is mostly additive fragment fill, which draw-call batching does not remove. | Observed |
| **§11 Ambient blend window** | The second noise evaluation inside a blend window. | Observed (section 11) |
| **§9 Ephemeris** | Each display page fetches, hashes and keeps its own 83,733,696-byte coefficient buffer. | Code finding; observed (section 9) |
| **§12 Red Rectangle** | Section 12. | |

## 5. Implemented corrections

Universe (committed locally as `3b946ea`; inventory in section 17):

1. **`src/render/RenderReadiness.ts`** (new). Development-only milestone recorder:
   - Enabled only by `reachReadiness=1`.
   - At most 64 subjects and 240 samples each, sampled at most once per second.
   - `window.__reachReadiness.snapshot()` returns the record. It reads only
     `performance.now()` and never drives voyage time.
2. **`src/core/Engine.ts`**:
   - `compileProgramsAsync`, with `prepareEncounterProgram` refactored onto it
     (behavior unchanged).
   - `prepareScenePrograms`.
   - Lensing preparation: `prepareLensing`, `lensingUsable`,
     `LENSING_DEFER_LIMIT_MS`.
   - Context loss and restore handling; probe disposal.
3. **`src/main.ts`**:
   - Lensing requests from the shared destination and on system load.
   - Stellar-program preparation, once per page.
   - Bounded deferral in `updateLensing`.
   - Bounded startup preparation, covering the restored layer and an early irregular
     worker request.
   - Point-layer preparation from departure.
   - Readiness milestones for lensing.
4. **`src/render/BodyRenderer.ts`**:
   - Star-surface and corona material factories. Pure refactor, reviewed identical.
   - `stellarProgramProbe()` and `requestIrregular`.
   - Irregular-body readiness marks.
   - The averaged-pulsar envelope as one `InstancedMesh`.
5. **`src/render/shaders/beam.vert`**: applies `instanceMatrix` under `USE_INSTANCING`.
6. **`src/render/irregular/IrregularBody.ts`**: readiness marks; `settle()` factors the
   existing ready logic (unchanged behavior).
7. **`src/reach/ReachStage1View.ts`**:
   - Readiness marks.
   - Tracking of prepared attempts.
   - The bounded adoption wait (the Radio Arc fix).
   - The `preparation` promise for startup.
8. **`src/galaxy/ProcStars.ts`**: the bounded per-cell cache and lazy `indexOf`.

**Equivalence checks** (observed):
- **ProcStars.** A Node bench compared the original and cached generators frame by
  frame along three 1,500-step camera paths: local, toward the Radcliffe Wave;
  inward, to 0.9 of the Galactic Centre distance; and a diagonal path. Positions,
  magnitudes, colors, ids and `indexOf` showed **0 mismatches** (`Object.is` on
  float32).

  | Path | Regenerations | Total ms, original → cached | Worst regeneration ms, original → cached |
  | --- | ---: | --- | --- |
  | Local | 10 | 190 → 68 | 36.5 → 25.6 |
  | Inward | 185 | 7,015 → 1,287 | 73.7 → 19.4 |
  | Diagonal | 22 | 483 → 108 | 26.3 → 15.7 |

- **Pulsar.** Matched frames (section 10) differ by at most 1 LSB.

Nothing changes encounter quality, fidelity, scale, opacity, animation speed,
cameras, timings or navigation geometry.

## 6. Matched performance comparisons

All values are observed, in ms. Four startup quantities are distinguished and never
substituted for one another:
- **Page startup latency to the first frame**: navigation start → start of the first
  animation-frame callback. It includes module load, system loading and, in the
  candidate, the preparation wait.
- **Preparation wait**: the candidate's bounded startup wait (`startup-programs`
  `waitMs`), part of the startup latency above.
- **First-frame duration**: the first animation-frame callback's own duration, where
  synchronous program links land. Tables labelled *first frame* use this quantity.
- **First complete visible scene**: navigation start → `first-visible` of the
  subject the restore is about (layer, lensing or irregular body). It is measured
  only in the candidate, because the baseline has no readiness instrumentation.

**Steady** statistics are frame intervals (start to start) after the first second, so
a cold start appears only in the startup measures and in *worst*. GPU values are
labelled.

**Builds.** Baseline is `app-baseline` (Universe `9819c91`); candidate is
`app-candidate`.
- Datasets tagged `rep*`, `dev8` and `final` ran on the final candidate.
- `dev5`–`dev7` ran on intermediate candidates. The `dev7` build differs from the
  final one only in a non-functional tidy of `main.ts` (field placement and an
  increment expression).

**Headless presentation.** Edge headless shows a 38.9 / 27.7 ms alternating
presentation cadence in some runs. Means stay at 33.31–33.34 ms, so this is not
dropped frames; it explains steady p99 values near 39 ms in both builds.

### 6.0 Startup latency (cold, ranges over trials; ms from navigation start)

| Case | Trials (base/cand) | Baseline: to first frame | Baseline: first-frame duration | Baseline: to first frame complete | Candidate: to first frame | Candidate: preparation wait | Candidate: first-frame duration | Candidate: to first frame complete | Candidate: to subject first-visible |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A0620 arrival | 3/3 | 1,239–1,270 | 965–968 | 2,204–2,238 | 1,656–1,745 | 422–539 | 132–137 | **1,788–1,882** | 1,660–1,750 (lensing) |
| Africa arrival | 3/3 | 1,202–1,260 | 966–1,024 | 2,224–2,226 | 2,509–2,564 | 1,344–1,370 | 133–147 | **2,656–2,698** | 2,543–2,592 (layer) |
| 67P arrival | 3/3 | 1,180–1,240 | 683–691 | 1,870–1,932 | 2,467–2,560 | 1,315–1,383 | 130–133 | **2,597–2,693** | 5,838–6,000 (mesh) |
| Arrokoth arrival | 3/3 | 1,176–1,212 | 684–703 | 1,866–1,914 | 2,494–2,528 | 1,348–1,371 | 124–141 | **2,635–2,653** | 3,972–4,134 (mesh) |
| 67P late departure | 3/3 | 1,129–1,183 | 672–721 | 1,831–1,855 | 2,462–2,574 | 1,327–1,388 | 126–136 | **2,588–2,708** | 5,803–5,969 (mesh) |
| Five lens-layer arrivals (Horseshoe uses an image) | 6/6 | 1,064–1,127 | 546–837 | 1,616–1,951 | 2,414–2,496 | 1,337–1,395 | 100–116 | **2,516–2,606** | 2,481–2,506 (layer) |
| Cygnus X-1 departure (V404) | 5/5 | 1,114–1,191 | 924–946 | 2,045–2,137 | 1,409–2,168 | 334–1,078 | 108–120 | **1,527–2,288** | n/a (subject reached later) |
| 67P 40 s approach | 2/2 | 1,189–1,247 | 2,508–2,534 | 3,723–3,755 | 2,506–2,534 | 1,325–1,336 | 171–172 | **2,676–2,706** | n/a |
| Six lens outbound | 6/6 | 1,051–1,227 | 559–1,327 | 1,649–2,413 | 2,417–2,519 | 1,347–1,394 | 98–106 | **2,524–2,617** | n/a |

**What this shows** (observed):
- **First-frame duration** falls from 0.55–2.5 s to 0.10–0.17 s. The first frame is
  no longer frozen by synchronous links, and steady cadence starts at once.
- **Total time to the first completed frame is not reduced in most cases.** It
  rises by about 0.5–0.9 s for the encounter and irregular-body restores and the
  lens cases. That is the cost of the 1.3–1.4 s preparation wait, which exceeds the
  stall it removes.
- **Faster to the first completed frame:** A0620 arrival (about 0.35 s sooner,
  preparation wait only 0.4–0.5 s) and the 67P approach (about 1.0 s sooner).
  Cygnus X-1 overlaps the baseline.
- **Owner acceptance.** The added latency is spent behind the loader (single
  display) or the pre-first-frame background (panorama) rather than in a frozen
  first frame. Whether that trade is acceptable is an owner visual and production
  judgment, and a Stage 06 item. Reducing the wait (for example, preparing only
  programs needed by the first frame) is a possible later refinement, not attempted
  in closeout.

### 6.1 BlackHolePass (§3): repeated cold trials

| Case | Trials | Measure | Baseline | Candidate |
| --- | ---: | --- | --- | --- |
| Cygnus X-1 from V404 (`cygx1-from-v404-rep5`) | 5 cold + warm | First-frame duration | 924–946 | **108–120** (startup latency: section 6.0) |
| | | Steady cruise max | 52–81 (one frame > 50 ms in every trial) | **34.8–35.5 (0 frames > 50 ms)** |
| | | Warm reload first-frame duration | 66–67 | 71–73 |
| A0620 40 s approach (`a0620-approach-40s-rep3`) | 3 cold | Cruise max | 271–276 (lensing link 269 ms at +22.6 s; corona 117 ms at +10 s) | **34.9–39.0 (0 frames > 50 ms)** |
| | | First-frame duration | 786–808 | 682–951 (harness seek exception, see below) |

- The Stage 3B Cygnus X-1 stalls (200.1 and 211.2 ms) do not recur in any candidate
  trial.
- The lensing program was requested about 6 s before cruise and ready long before
  eligibility (+22 s), with 0 deferred frames.
- Warm reloads are equivalent: the program cache is already populated.
- **A0620 harness seek exception (observed, code finding).** The harness seeks to the
  cruise boundary while the bounded startup wait is still running. The seek moves the
  voyage into the A0620 system, so the star program (fragment 14,696) links at the
  first frame (563–817 ms) in competition with the lensing compile. A production
  restore does not seek. The arrival restores below, which do not seek, show 0.13 s
  first frames. Recommendation: let the harness wait for the first frame before
  seeking.

### 6.2 Cold restores: three cold trials per build, final candidate

| Case | Baseline first-frame duration | Candidate first-frame duration | Baseline steady max | Candidate steady max |
| --- | --- | --- | --- | --- |
| A0620 arrival | 965–968 | **132–137** | 55–87 (1 frame > 50 per trial) | **33.6–35.2** |
| 67P arrival | 683–691 | **130–133** | 33.7–38.8 | 33.6–39.0 |
| 67P late departure | 672–721 | **127–136** | 33.7–34.8 | 33.5–39.1 |
| Arrokoth arrival | 684–703 | **124–141** | 33.8–35.2 | 33.5–35.0 |
| Africa Nebula arrival | 966–1,024 | **133–147** | 58–150 (1–3 frames > 50) | **35.0–35.1** |
| Africa, 2560×1440 (2 trials) | 988–993 | **145–151** | 59.6–59.7 | **35.3** |
| 67P 40 s approach (2 trials) | 2,508–2,534 | **171–172** | 207–210 (4 frames > 50; lit-planet links of 98–133 ms) | **35.3–39.0 (0 > 50)** |

First-frame duration excludes the candidate's preparation wait, which runs before
the first frame; startup latency including it is in section 6.0. The candidate's
worst `getProgramInfoLog` is 5–16 ms; the baseline's is 270–323 ms.

### 6.3 Shared lensing encounters (§4): one cold run per case and build (`lens-*-dev7`)

| Encounter (token) | Path | Baseline first-frame duration | Candidate first-frame duration | Baseline steady max | Candidate steady max |
| --- | --- | --- | --- | --- | --- |
| Einstein Cross (169) | out / in / arrival | 587 / 792 / 795 | 101 / 103 / 107 | 35.3 / 35.2 / **74.7** | 35.5 / 45.8 / 33.5 |
| Dragon Arc (223) | out / in / arrival | 829 / 801 / 802 | 102 / 108 / 103 | **53.6** / 35.3 / **83.1** | 35.1 / 39.3 / 34.2 |
| Sunburst (172) | out / in / arrival | 798 / 781 / 788 | 104 / 95 / 107 | 35.3 / 35.2 / 33.5 | 35.1 / 35.5 / 33.9 |
| Zigzag (224) | out / in / arrival | 791 / 1,322 / 837 | 107 / 103 / 100 | 35.2 / **103.9** / **78.0** | 35.3 / 35.6 / 35.3 |
| Refsdal (171) | out / in / arrival | 559 / 828 / 800 | 104 / 101 / 116 | 35.1 / **53.6** / 34.9 | 35.7 / 35.5 / 33.8 |
| Cosmic Horseshoe (`galaxy:g57`, 116) | out / in / arrival | 1,327 / 776 / 546 | 98 / 112 / 102 | **108.9** / 35.4 / 34.3 | 35.3 / 35.4 / 34.0 |

- The baseline had 7 post-start hitches of 53–109 ms. The candidate has none: its
  worst steady frame is 45.8 ms (Einstein Cross inbound), which is not a program
  link.
- **Release** (observed). After departure, GPU buffers drop by 3 in both builds;
  the Zigzag and Horseshoe image textures drop 19 → 18.
- Single cold runs. These cases were not repeated, because §6.1 and §6.2 establish
  the trial-to-trial spread of the same mechanism.

### 6.4 Targeted arrival cases (§7)

| Case | Measure | Baseline | Candidate | Disposition |
| --- | --- | --- | --- | --- |
| Radio Arc inbound 110 s (`dev5`) | All-frame max | 993 | 133 | Readiness fixed; framing delay is camera geometry (section 7) |
| Radcliffe Wave approach (`dev7`) | Callback p99 / max; intervals > 40 ms | 37 / 49; present | **15.5 / 25; 0** | Fixed (ProcStars cache) |
| Milky Way exterior 37 s (`dev7`) | Intervals > 40 ms; p99; max | 58; 61; 155 | **15; 42.8; 55.8** | Improved with remaining limitations |
| Africa observation GPU, 720p (`final`, 3 trials each) | mean / p95 / max | 9.2–9.4 / 13.6–14.0 / 22–26 | 9.4–9.6 / 13.1–14.3 / 23–24 | Equivalent; headroom ample |
| Africa observation GPU, 1440p (2 trials each) | mean / p95 | 11.3–11.5 / 14.0–14.1 | 11.4–11.6 / 14.0–14.1 | Equivalent |
| Africa pre-existing CPU callback (`africa-profile-final`) | Largest observation callback | 63 ms at +13.3 s | 31 ms at +14.6 s | Single profiled run each |

- **Africa.** In the CPU profile, `generateTier`, `refreshLabels` and
  `updateGalaxyScale` dominate in both builds. The remaining 31–63 ms callback was
  not isolated further; it is inside the 66.7 ms two-frame envelope, and the
  candidate's interval maximum stayed at 35.1 ms.
- **Milky Way exterior.** The remaining hitch is bulge-density procedural
  generation of newly entered slabs, up to 100,000 stars per tier.

### 6.5 Repeated entry and residency (`repeated-entry-dev8`)

The run makes 12 cycles of departure → cruise → arrival seeks at token 70, sampling
live GL resources (create minus delete) after each cycle.

| Measure | Baseline | Candidate |
| --- | --- | --- |
| Textures | 18 at every sample | 18 at every sample |
| GPU buffers (range across cycles) | 63–102 | 63–102 |
| Programs (range) | 18–21 | 21–24 |
| Uploaded MB | 16 | 16 |
| JS heap (MB, after each cycle) | 216–282, no trend | 226–355 (first sample), then 226–304, no trend |
| Steady p99 / max / frames > 50 ms | 38.9 / 58.6 / 2 | 33.5 / 50.3 / 1 |
| Worst frame overall | 977 | 149.8 |

- Buffers and programs follow the visited system and return to the same values when
  the same stop recurs.
- Neither build accumulates resources. The candidate holds 3 more programs
  throughout: the deliberately retained stellar and lensing programs.

### 6.6 Profiles (§14 coverage): A0620 departure → cruise → arrival seeks

| Profile | Baseline worst after the first frame | Candidate | Candidate lensing eligible → first-visible |
| --- | --- | --- | --- |
| A (shorter historical) | 130 ms (`uAmbient` star) + 289 ms (lensing link) at cruise start | **0 slow calls** | 0 ms; ready 5.0 s before eligibility |
| `game-example` (game mode) | 121 + 277 ms | **0 slow calls** | 0 ms; ready 5.6 s before eligibility |

Phase durations reported by the resolver are the profile values (for example, game
departure 5 s, cruise 30 s). They are unchanged between builds, except for the
seeded dwell draw, which varies per launch by design.

## 7. Readiness milestone comparisons

Milestones come from `RenderReadiness`; times are ms relative to the named anchor.
**Recognizable** is set only from measured screen geometry (lensing ring extent
≥ 12 px; layer bounds at the authored framing; mesh projected extent). It is never
inferred from a load, a draw or opacity.

| Subject | requested | program-ready | eligible | first-visible | recognizable | stable | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Lensing, A0620 (panorama primary, 40 s cruise) | 0 | +302 | +29,963 | +32,330 | +38,930 | +47,366 | 0 deferred frames |
| Lensing, A0620 (profile A, seek) | −2,275 before cruise | −1,976 | +3,047 | +3,047 | +3,047 | +3,047 | The seek lands inside the visible range |
| Stellar programs (per page) | departure | +58 to +143 | n/a | n/a | n/a | n/a | One request per page |
| Startup programs (primary) | page load | +1,314 | n/a | n/a | n/a | n/a | Bounded wait 2.5 s; reason `ready` |
| Einstein Cross layer (outbound) | +0.7 s into departure | +0.96 s | +26.9 s | at eligibility | per framing | per framing | Ready about 26 s before eligibility |
| All six lensing encounters | departure | before eligibility in every case | | | | | 0 adoption waits |
| Radio Arc inbound layer (harness seek into cruise) | cruise | +251 | at request | +258 | +56.7 s | | Adoption waited ≈ 250 ms for a ready program; off-axis 48–57° through the first half of the cruise |
| Africa layer, follower cold restore (simulated panorama) | n/a (not prepared) | n/a | ≈ +63 after follower startup completed | ≈ +65 | ≈ +65 | | Adopted unprepared; its links took ≤ 21 ms (shared GPU-process program cache) |
| Milky Way exterior layer | | | arrival +5.3 s | arrival +9.5 s | not reached in 16 s | | Exterior gate at 0.94 galaxy radii |
| 67P (cold restore, 3 trials) | −485 to −705 (before first frame) | +3,953 to +3,995 | | | | | Worker generation 3.76–3.80 s dominates |
| Arrokoth (cold restore, 3 trials) | −448 to −540 | +2,191 to +2,260 | | | | | Worker generation 1.99–2.06 s |

The baseline has no instrumentation, so its readiness is shown by stalls in section
6: its lensing first use always linked synchronously on the first eligible frame.

**Radio Arc and the harness seek** (reconciles sections 4, 5, 13 and 14):
- In production the inbound Radio Arc layer is requested from the departure stage.
- The `radioarc-inbound` run seeks straight from load into cruise, so the request,
  the eligibility and the adoption happen in the same moment.
- The bounded adoption wait was therefore exercised once in an ordinary (non-fault)
  run: about 250 ms, ending with a ready program, not a synchronous link.
- Its 1,000 ms fallback was reached only under fault injection (section 14.1).
- Like the A0620 first-frame case (section 6.1), this is a harness-seek condition,
  not the production sequence.

**Interpretation** (observed; inference where stated):
- **Lensing and point layers** are ready seconds to tens of seconds before they are
  eligible, so first-visible coincides with geometric visibility.
- **Radio Arc and Milky Way exterior.** Their late recognizability is driven by
  camera framing (off-axis angle, exterior gate), not readiness. Correcting it means
  changing authored cameras or gates, which is excluded from Stage 02 (§16) and
  handed to Stage 04/05.
- **Irregular bodies.** Readiness is bounded by worker mesh generation (2–4 s). On a
  cold restore the mesh appears that long after the first frame; on an ordinary
  approach it is ready long before arrival. Shortening generation would need a
  different mesh pipeline or precomputed meshes, which are new assets (§16), so it
  is deferred. Clocks and mileage are unchanged; the `r04s02-test-reach-journey` and
  `-cinematic` regressions pass (section 14).

## 8. Primary/follower evidence

**Simulated, not physical.** Nothing in this section is evidence from physical
displays or from the WebView2 host. `panorama-perf.mjs` opens one primary and two
follower pages in separate headless windows of one Edge process and profile (1280×720 each; the
host likewise shares one WebView2 environment across displays). It runs the A0620 40 s
approach on one GPU. This is simulated multi-page evidence. Physical three-monitor
evidence needs the owner-authorized native session (Stage 06).

| Measure (observed) | Baseline | Candidate |
| --- | --- | --- |
| Slow program links (> 50 ms) after load, primary | 5: 299, 88, 247, 115 (corona, system entry), 268 (lensing) ms | **0** |
| Same, follower 0 / follower 2 | corona 113 / 111 ms; lensing 267 / 269 ms | **0 / 0** |
| Lensing program ready (per page, ms after request) | not prepared | 302 / 189 / 131 |
| Stellar programs ready | not prepared | 143 / 83 / 58 |
| Lensing `eligible`, wall-clock offset of each follower from the primary | n/a | +5 ms / +5 ms |
| `first-visible`, `recognizable`, `stable` offsets | n/a | +5 / +5 / +3 ms on both followers |
| Deferred lensing frames | n/a | 0 on every page |
| Shared-state sequence at the end (primary / followers) | 1695 / 1696 / 1696 | 1670 / 1670 / 1670 |
| Frame intervals after the first second, primary / F0 / F2 (`dev9` re-run): mean | 33.52 / 33.52 / 33.54 | **33.33 / 33.33 / 33.33** |
| p99 | 42.3 / 38.9 / 38.8 | **33.5 / 33.5 / 33.5** |
| max | 288.4 / 283.7 / 283.7 | **41.1 / 55.5 / 42.5** |
| Intervals > 50 ms | 8 / 3 / 2 | **0 / 1 / 0** |

- **Interval runs.** The interval rows come from a re-run (`dev9`) after fixing the
  tool's interval statistics; the other rows are from `dev8`. The re-run reproduced
  the `dev8` readiness and stall pattern.
- **The single 55.5 ms candidate interval** on follower 0 has no GL call over 20 ms
  after load, so it is not a program link. It is probably contention between three
  windows sharing one GPU process (inference).
- **Shared state.** Followers prepare from the shared voyage state (`destinationId`,
  `phase`), not from their own clock. They reach eligibility at the same wall-clock
  moment as the primary (±5 ms is the page sampling granularity) and need no
  additional authority.
- **Startup.** On followers the startup preparation is short: the follower scene is
  empty until the first shared frame arrives.
- **Follower cold restore beside an authored encounter** (closeout, simulated:
  `panorama-perf.mjs africa-arrival`, one primary and two followers):
  - **Code finding.** A follower does not get the restored-layer startup
    preparation, because its target is unknown until the first shared frame.
  - **Observed.** Both followers adopted the Africa layer **unprepared**
    (material note `unprepared`, attached about 63 ms after each follower's startup
    completed).
    Their links took ≤ 21 ms, because the primary had already compiled the same
    programs in the shared GPU process.
  - **Other frames.** One follower frame of 73.8 ms has no GL call over 20 ms;
    the primary and the other follower stayed at or below 35.3 ms.
  - **Not covered.** In this simulation the followers load after the primary. In
    the physical host all displays start together, so a cold shared program cache
    and simultaneous links cannot be excluded. That is a Stage 06 gate (section
    16).
- **Memory per page** (private bytes summed over the Edge process tree; matched runs):

  | Sample | Baseline total / renderer / GPU process (MB) | Candidate |
  | --- | --- | --- |
  | Browser idle | 460 / 226 / 127 | 447 / 209 / 127 |
  | 1 page loaded | 1,309 / 706 / 461 | 1,361 / 747 / 469 |
  | 2 pages | 2,022 / 1,203 / 670 | 2,070 / 1,239 / 681 |
  | 3 pages | 2,783 / 1,708 / 904 | 2,761 / 1,679 / 911 |
  | Arrival (3 pages, idle spare renderers exited) | 2,131 / 1,221 / 760 | 2,190 / 1,266 / 773 |
  | Followers closed | 1,093 / 452 / 495 | 1,014 / 464 / 398 |
  | All closed | 574 / 70 / 357 | 574 / 65 / 363 |

  Each additional display page costs about 480–540 MB of renderer private memory and
  210–240 MB of GPU-process memory. The two builds are within run-to-run variation
  (±60 MB); preparation adds no measurable residency. Memory is released when pages
  close.
- **Disposition: Fixed and verified (simulated).** Physical three-monitor readiness
  is **Unverified due to testing restrictions** (Stage 06 gate).

## 9. Ephemeris allocation and memory analysis

**Allocation map** (code finding, confirmed by heap snapshot):
- `boot()` runs `ReachKernelEphemeris.load` on every page of the D-H pilot build,
  because `VITE_REACH_LONG_EPHEMERIS` is required by D-H and the vite config refuses
  D-H without it.
  1. It fetches `reach-kernel/positions.bin` (83,733,696 bytes) as an `ArrayBuffer`.
  2. It verifies the SHA-256 with `crypto.subtle.digest`, which by specification
     digests a copy of the bytes. That is a transient second copy during load
     (inference from the specification; not separately measured).
  3. It keeps the buffer behind a `DataView` in a module-level `ReachSolarEphemeris`
     for the life of the page.
- **Owner:** the page's `solarEphemeris`. There are no other copies in JavaScript.
  The network response also passes through the browser's network process and HTTP
  cache.
- **Largest tracks:** Phobos 16.8 MB, Deimos 8.4 MB, Mars 8.4 MB, Mimas 5.6 MB and
  Enceladus 4.6 MB, out of 48 tracks over 2020–2050.

**Measured** (`buffer-census.mjs`, heap snapshot per page, three-page panorama, candidate):

| Page | Kernel fetched | `JSArrayBufferData` of 83,733,696 bytes | Snapshot self total |
| --- | --- | --- | --- |
| Primary | 83,733,696 bytes, 156 ms | **1** | 222 MB |
| Follower 1 | 83,733,696 bytes, 153 ms | **1** | 216 MB |
| Follower 2 | 83,733,696 bytes, 161 ms | **1** | 210 MB |

- **One copy per display page; not shared.** Three displays keep 251 MB of identical
  coefficients, about 38–40% of each page's heap. The panorama run (section 8)
  places this inside about 500 MB of renderer private memory per page.
- **What followers need.** A follower renders the Solar System bodies itself: it
  computes positions locally from the shared Julian date, and only the camera and
  phase are shared. So it needs ephemeris evaluation whenever a kernel-covered body
  is drawn. It does not need the 2020–2050 table outside the Solar System, which is
  most of the route.

**Options, not implemented:**
1. **Host shared buffer.** The host creates one shared buffer and posts it to each
   page; WebView2 supports shared buffers posted to script. One copy for all
   displays. This changes the host/web contract and the integrity check, so it needs
   both repositories and native validation.
2. **Lazy follower load.** Followers fetch the kernel when the voyage heads into a
   kernel-covered system, prepared ahead the same way as programs. This saves about
   167 MB on three displays outside the Solar System, at the cost of a bounded
   preparation (fetch about 150 ms plus hash) before Solar System arrivals.
3. **Epoch-windowed chunks** with per-chunk hashes. This changes the packaged data
   format.

**Disposition: Deferred with explicit justification.**
- Each option changes a shared host/web or data contract, the integrity verification
  or Solar System readiness. None can be validated safely without the native session
  and ordinary-workload measurement.
- Recommendation: option 2 as the smallest safe step (web-only; checkpoint and timing
  contracts untouched), gated by a Stage 06 ordinary-workload memory measurement.
  Option 1 is the long-term choice if the owner wants single-copy residency.

## 10. Pulsar optimization result

The 64 cone meshes became one `InstancedMesh` drawn with one instanced call. Draws per
frame for the averaged-pulsar scene went from **80 to 17**. Vela's instantaneous beam
is untouched, at 18 draws in both builds.

The harness renders through the production pass chain. Frame time is GPU-synchronized
(render plus a 1-pixel readback), over 300 frames after 60 warm-up frames. Values are
mean ms, baseline → candidate, single run each (observed).

| Case (line-of-sight angle, distance in radii) | 2560×1440 total | 1280×720 total | CPU submission (2560) |
| --- | --- | --- | --- |
| Crab 20°, 40 r | 1.36 → 1.23 | 0.82 → 0.70 | 0.169 → 0.120 |
| Crab 55°, 40 r | 1.46 → 1.40 | 0.80 → 0.72 | 0.175 → 0.121 |
| Crab 85°, 40 r | 1.28 → 1.20 | 0.76 → 0.69 | 0.171 → 0.121 |
| Crab 55°, 15 r | 1.66 → 1.56 | 0.94 → 0.85 | 0.178 → 0.121 |
| Crab 55°, 120 r | 0.98 → 0.90 | 0.79 → 0.71 | 0.167 → 0.120 |
| Crab 55°, 400 r | 0.74 → 0.65 | 0.70 → 0.64 | 0.175 → 0.119 |
| Hulse–Taylor 20/55/85° | 1.21/1.35/1.29 → 1.08/1.40/1.19 | 0.73/0.77/0.75 → 0.66/0.69/0.66 | ≈0.19 → 0.13 |
| Lich 20/55/85° | 1.64/1.84/1.76 → 1.57/1.76/1.67 | 0.79/0.82/0.79 → 0.70/0.74/0.72 | ≈0.19 → 0.13 |
| J0437 20/55/85° | 1.89/1.66/1.50 → 1.54/1.58/1.44 | 0.85/0.86/0.83 → 0.76/0.78/0.75 | ≈0.19 → 0.12 |
| J1748 20/55/85° | 1.47/1.61/1.86 → 1.38/1.57/1.77 | 0.79*/0.83/0.89 → 0.93*/0.79/0.81 | ≈0.18 → 0.13 |
| Vela (control) 20/55/85° | 0.60/0.60/0.66 → 0.60/0.60/0.65 | 0.53/0.50/0.60 → 0.50/0.54/0.60 | ≈0.12 → 0.12 |

\* The one slower reading, J1748 at 20° and 720p, also showed higher CPU time in the
same run (0.169 ms). It is unrepeated, and no other case or size is slower.

- **Images.** All 21 cases were rendered at 960×540, three frames each. The mean
  absolute difference was at most 0.009 per channel, the maximum 1 LSB (float
  summation order), and identical (0) for Vela.
- **Kept:** rotation-averaged representation, gain 8, line-of-sight averaging, all
  five averaged pulsars, depth, angle and distance fades, and Vela's instantaneous
  beam.
- **Result:** draw calls −63, CPU submission about −0.05 ms, GPU-synchronized total
  −0.05 to −0.35 ms at 1440p. Most of the Stage 01 +0.98 ms remains: it is additive
  fragment fill over the envelope, which instancing does not reduce. **The full
  0.98 ms is not removed.**
- **Disposition: Improved with remaining limitations.** Kept because it is faster or
  equal in 41 of 42 readings and the images match. A cheaper envelope would change
  the representation, which needs owner and Aster review (handoff).

## 11. Ambient blend-window measurements

Harness `ambient-multi`: 1, 2 or 4 bodies (Sun, Jupiter, Neptune, Earth) side by side
through the production chain, inside and outside the blend window. Values are
GPU-synchronized total ms, mean / p99, single run (observed). The ambient code is
identical in both builds (Stage 01).

| Bodies | 2560×1440 outside | 2560×1440 inside | 1280×720 outside | 1280×720 inside | Draws |
| --- | --- | --- | --- | --- | --- |
| 1 | 1.55 / 2.0 | 2.62 / 3.3 | 0.84 / 1.2 | 1.26 / 1.8 | 16 |
| 2 | 1.57 / 2.0 | 2.49 / 3.0 | 0.70 / 1.0 | 0.99 / 1.7 | 17 |
| 4 | 1.84 / 2.4 | 2.47 / 3.2 | 1.03 / 1.5 | 1.40 / 2.1 | 23 |

(Baseline values shown; the candidate is within ±0.05 ms mean, except one 720p
4-body p99 outlier, 3.4 ms.)

- The blend window adds about 0.6–1.1 ms at 1440p and 0.3–0.4 ms at 720p. The cost
  scales with covered pixels, not with body count: four smaller bodies cost no more
  than one large one. There is no per-body branching cost (one program per material
  family).
- **In the app:** observation GPU p95 stays at or below 14.3 ms in the heaviest
  repeated case (Africa, 720p) and 14.1 ms at 1440p, with no build difference
  (section 6.4). The panorama follower run (section 8) shows
  no follower-specific difference.
- **Disposition: Investigated and retained unchanged.** The worst case uses about 3% of
  a 33.33 ms frame. No hard resets were introduced, and there is nothing to fix within
  Stage 02. Ordinary-workload and physical-display cost remain Stage 06 gates.

## 12. Red Rectangle disposition

Purpose: verify the Stage 01 M13 gate (catalogue HIP 30089, index 27752) at approach
ranges, and check whether the original duplicate can be reproduced.

**Builds** (all headless, matched 40 s approach legs in both directions, shots at cruise
+2, 12, 22, 32, 38 s, then hold +3 and +18 s):
- the candidate;
- `prem13`: Universe `2f0a713`, before the Stage 01 gate;
- `nosupp`: a test-only copy of the candidate with only the gate expression disabled,
  built under `artifacts/` and never in the repository.

**Suppression uniforms.** `uniform-trace.js` logged every upload of the StarPoints
duplicate-suppression uniforms (observed):
- **Candidate.** `uReachSecondIndex` = 27752 with `uReachSecondOpacity` = 0 from the
  start of cruise through the hold, in both directions. No other index is ever set.
- **prem13 and nosupp.** −1 / 1 throughout: no suppression.
- **Target path.** `uReachTargetIndex` stays −1, so the star is not drawn as the
  camera-target point.

**Pixels** (observed):
- Candidate versus nosupp, which differ only in the gate. The hold frames are
  identical: mean absolute difference 0.012 and 0.000. The only differing peaks are
  two threshold-edge sparkles of the animated layer (92 versus 89).
- The cruise frames differ across the whole field in both directions, because the
  camera sits at slightly different positions at shot time. Peak matching with a
  6 px tolerance finds a symmetric set of unmatched points in each build. No point
  appears consistently in nosupp only, and nothing appears at the binary's waist.
  Zoomed waist crops show no duplicate in any build (visual judgment).

**Conclusions:**
- The candidate suppresses HIP 30089 at every sampled encounter stage, in both
  directions, from cruise start through the hold (observed).
- **The original duplicate could not be reproduced** at the sampled ranges with the
  gate disabled. The star's point is not drawn there anyway. From `stars.vert`, the
  likely reason is that its apparent magnitude in the encounter's sky-radius frame
  stays above the magnitude limit (inference; mechanism not isolated). This matches
  the Stage 01 arrival observation. At these ranges the gate is redundant but
  harmless.
- **No unintended suppression.** The gate touches exactly one catalogue index. Hold
  frames are identical, and bright-peak counts match within motion noise (2,305 vs
  2,305 at the late hold).

**Disposition: Investigated and retained unchanged.** The gate stays as defensive
suppression. Ranges where the point could become visible, such as a much closer
approach or another camera recipe, are not on the current route; any Stage 04/05
camera change should repeat this check.

## 13. Visual integrity and scientific limitations

- **Appearance:**
  - Lensing, layers and stellar surfaces use the same materials, uniforms and
    programs; preparation only links them earlier.
  - The bounded deferrals mean a subject's first visible frame can come up to one
    preparation later than eligibility (lensing ≤ 1.5 s, layers ≤ 1.0 s).
  - **Measured in ordinary runs:**
    - Lensing was ready before eligibility in every cruise (0 deferred frames).
    - Restores were covered by the startup wait.
    - The layer adoption wait occurred once, about 250 ms in the Radio Arc
      harness-seek case (section 7).
  - **Implemented but reached only under fault injection** (section 14.1):
    - the 1,500 ms lensing fallback;
    - the 1,000 ms layer fallback;
    - the 2,500 ms startup timeout;
    - the unsupported (no parallel compile) path.
  - **Inference, not visually reviewed.** A deferred subject appears without a pop
    of the rest of the scene and is not faded in, so a deferral would show as a
    short-latency appearance.
- **Panorama projection:**
  - The BlackHolePass is unchanged; preparation uses its own material.
  - `test-blackhole-panorama-projection` passes (section 14).
  - The cylindrical developer mode reports lensing as `unsupported` and keeps its
    previous behavior.
- **Stage 01 clocks:** unchanged. The continuous BlackHolePass animation and the
  averaged pulsar envelope were verified pixel-matched (section 10).
- **Startup:**
  - The first frame is now requested only after parallel program compilation: a
    preparation wait of 0.33–1.40 s measured, and at most 2.5 s.
  - The first frame itself takes 0.10–0.17 s instead of 0.55–2.5 s. The time to the
    first completed frame is nevertheless 0.5–0.9 s longer in most restore cases
    (section 6.0).
  - With a single display the loader covers the wait. The panorama shows its
    pre-first-frame background for that time, instead of a frozen first frame.
  - Owner visual acceptance of this start behavior, and of the added latency, is a
    Stage 06 item.
- **Procedural stars:** bit-identical output. Each star id still derives from its
  cell, so selection, information and determinism are unchanged.
- **Readiness thresholds:**
  - `first-visible` and `recognizable` are geometric thresholds, not visual judgment:
    lensing ring ≥ 1 px; disc ≥ 12 px; a layer on screen with opacity > 0.05 and
    ≥ 2 px; recognizable at opacity > 0.9, off-axis < 0.5 half-FOV and radius ≥ 0.15
    half-height.
  - They never infer recognition from a loaded resource, a draw or opacity alone.
- **Design principle:** observational reconstruction and navigation anchors are
  untouched. No evolution, drift or aging was introduced.

## 14. Regression results

Logs are in [`remediation04-stage02/regression/`](remediation04-stage02/regression/).
They are verbatim console output, except that trailing spaces were removed from
two lines (`r04s02-test-reach-journey.txt`, `universe-production-build.txt`) at
closeout to pass the whitespace check.
Runner: `DeveloperTools/remediation04-stage02/regression.sh`. It ran once, after the
final performance batch, against the final candidate source.

| Check (§14 item) | Command | Result |
| --- | --- | --- |
| Typecheck | `npx tsc --noEmit -p .` (Universe) | Pass, exit 0 |
| Isolated production build | `npx vite build --outDir artifacts/.../production-build-check` | Pass, exit 0; output stayed in `artifacts/` |
| Async preparation, readiness, deferral, startup bound | Headless scenarios, sections 6–8; lifecycle checks, section 14.1 | Pass, with two documented exceptions. (1) Harness seeks issued during the startup wait: the A0620 star program linked at the first frame (section 6.1). (2) The simulated follower restore adopted its layer unprepared (section 8). Bounded waits never exceeded their limits. |
| Black-hole and lensing panorama projection | `test-blackhole-panorama-projection` | PASS |
| Lensing panorama readiness | `panorama-perf.mjs`, section 8 | Pass, simulated |
| Irregular bodies | Cold-restore trials (section 6.2); `test-reach-journey` | Pass |
| Stage 01 clocks | `test-stellar-seeds`, `test-woh-g64`, `test-reach-cinematic` | PASS (identical output to Stage 01 for cinematic) |
| Pulsar averaging, gain 8, Vela beam | Matched images (section 10) | Pass, ≤ 1 LSB; Vela identical |
| Primary/follower | `test-reach-timing-headless` (follower section); `panorama-perf.mjs` | PASS |
| Journey restore, navigation persistence | `test-reach-journey`, `test-reach-navigation-persistence` | PASS (24 captures, both directions) |
| Timing resolver and config | `DeveloperTools/test-reach-timing.mjs` | Pass, exit 0 |
| Exact phase-boundary restore | `test-reach-timing-boundaries.mjs`; `test-reach-timing-headless.mjs` on the candidate D-H bundle | Pass: boundaries byte-identical to Stage 01; headless PASS (startup, live reload, seek, follower, isolation, last-known-valid restart) |
| Route identities and budgets | `inspect-reach-timing.mjs --route --profile screensaver-power`; leg fixture | **498 legs, 250 destinations.** Low / Mid / High = 666,006.79 / 685,194.79 / 704,382.79 s, which round to **666,007 / 685,195 / 704,383**; identical to Stage 01 |
| Checkpoint namespaces | `test-reach-navigation-persistence`, `test-reach-timing-headless` (isolation) | Pass; no checkpoint code changed |
| Shorter historical profile (A) and `game-example` | `a0620-profileA`, `a0620-game` scenarios (section 6.6) | Pass; profile durations resolved as configured |
| Other renderer suites | `test-reach-sgra`, `-interstellar`, `-landmark`, `test-reach-solar-ephemeris` | PASS / PASS / PASS / exit 0 (the ephemeris test prints nothing on success) |
| `test-reach-lens-pilot` | `node scripts/test-reach-lens-pilot.mjs` | **Not run: outstanding certification item.** It needs the accepted V17 replay and gallery fixtures (`--baseline`, `--gallery`), which are not in either repository; the log records that assertion (exit 1). Stage 01 did not run it either. No replacement fixtures were created and the obligation is not removed (section 16). |

**Differences from the Stage 01 logs** (observed, explained):
- **`test-reach-timing`.** The synthetic dwell fixtures draw a new production
  sample each launch. The test asserts `dwell = budget − demonstration`, and that
  holds. `arrivalGeometry` differs only around the 13th significant digit.
- **`test-reach-journey`.** Only trailing whitespace in the console rendering
  differs.
- **`test-reach-interstellar`.** Only logged event timestamps (129 versus 146 ms)
  differ.

The Audit 03 matrix was not reopened and no real-time route traversal was run (§15).
Successful suites were run once.

### 14.1 Lifecycle verification (closeout)

Two kinds of evidence (observed unless labelled):
- **Deterministic checks.** `DeveloperTools/remediation04-stage02/lifecycle-test.mjs`
  runs 24 checks against the real `Engine` and `ReachDeveloperEncounterView`, built
  from the candidate sources, in headless Edge. **24 / 24 pass**:
  [`numeric/lifecycle-results.json`](remediation04-stage02/numeric/lifecycle-results.json).
  - Programs are held pending on demand by `fault.js`, which makes the driver's
    completion query report "not ready". The link itself still completes, so the
    fallback stall sizes in these runs are not representative.
- **Full-app fault runs.** The same probe drives the full app through `app-perf.mjs`
  scenarios `fault-*`, one cold run each.

| Behavior | Evidence | Result |
| --- | --- | --- |
| GPU context loss and restoration | Deterministic; full app `fault-context` in both builds | **Tested, pass.** On loss, lensing returns to idle and a pending layer attempt is cancelled and disposed. Frames during the loss neither wait nor throw. After restore, both lensing and layers prepare again to ready. Full app: both builds survive (0 errors, voyage continues). After restore the baseline linked lensing synchronously at eligibility (274 ms); the candidate had no such stall. |
| Stale completion after generation invalidation | Deterministic | **Tested, pass.** A pre-loss lensing compile that completes after restore leaves the state idle. A superseded layer compile does not replace the current attempt. |
| Destination change while pending | Deterministic | **Tested, pass.** The pending attempt is cancelled and its material disposed; the new destination's attempt proceeds to ready. Two full-app seek attempts did not isolate this case: the seeks landed before the first frame or before the request. |
| Disposal while pending | Deterministic | **Tested, pass.** View disposal cancels and disposes; a late completion is harmless. Engine disposal raises no error. Observed detail: the disposed engine's state still becomes `ready` when the old compile finishes. Nothing uses a disposed engine, so this is harmless (code finding). |
| Lensing timeout fallback | Deterministic; full app `fault-hold` | **Tested, pass.** Deferred at 0, 1,000 and 1,500 ms; drawn at 1,501 ms. Full app: 46 deferred frames (1,532 ms), then the pass drew with no error. |
| Encounter-layer timeout fallback | Deterministic; full app `fault-layer-hold` | **Tested, pass.** A pending attempt is cancelled at 2,012–2,018 ms. Full app: an eligible layer waited 1,009 ms, then adopted the pending material (`prepared-pending`). |
| Startup preparation timeout | Full app `fault-hold`, `fault-layer-hold` | **Tested, pass.** The first frame started at the 2,500 ms bound (`reason: timeout`, 2,503–2,517 ms). |
| Parallel shader compilation unavailable | Deterministic; full app `fault-noparallel` in both builds | **Tested (emulated by hiding the extension), pass.** Startup does not wait; lensing is `unsupported` and never defers; no layer preparation. Stalls match the baseline (worst 854 vs 852 ms; the lensing link at eligibility is 270 and 280 ms). A real GPU without the extension was not available. |
| Follower cold restore beside an authored encounter | Simulated panorama `africa-arrival` | **Tested (simulated):** unprepared adoption with ≤ 21 ms links (section 8). Simultaneous physical startup is not covered. |
| Journey clock during preparation | Full app `fault-hold`, `fault-layer-hold`, `fault-noparallel` (once-per-second inspects); code finding | **Tested, pass.** Cruise elapsed advanced 1.00 s per wall second throughout the 1.5 s lensing deferral and the 1.0 s layer wait. No voyage time accrues before the first frame. This matches the baseline: the clock advances by a frame `dt` clamped to 0.1 s on the primary, so the baseline's frozen first frame also added at most 0.1 s. Followers take time from the shared state. |

**Not verified (hardware-dependent; Stage 06):**
- driver-initiated context loss (device reset, TDR) in the WebView2 host;
- a physical GPU without `KHR_parallel_shader_compile`;
- simultaneous cold startup of three physical displays;
- fallback stall sizes on real hardware.

## 15. Protected-state verification

`DeveloperTools/remediation04-stage02/protected-state.py` is read-only. It was run
against the Stage 01 owner close-out baseline
(`artifacts/v17-remediation04-stage01/protected/owner-closeout.json`). Result:
[`remediation04-stage02/protected-state.json`](remediation04-stage02/protected-state.json).

| Check | Result |
| --- | --- |
| Installed V17 manifest | **105 / 105** files match |
| Installed or rollback files changed | **0** |
| Windows screensaver selection | **Matches the baseline** |
| Development markers in owner data | **0** |
| Unreadable files | 0 |
| Owner files compared | 11,986 baseline, 11,988 now |
| Changed paths | 43, all under the installed production WebView2 profile (`TheReachScreensaver/WebView2Prototype/EBWebView`: Local Storage, `shared_proto_db`, GPU and shader caches, session and metrics files), first written 10:08 UTC today |

- **The 43 profile changes.** These are the production screensaver's own browser
  profile updating while it runs. This is consistent with ordinary Windows
  screensaver activation on the owner's desktop (inference).
  - Stage 02 never started the installed host, and never used that profile or any
    owner journey.
  - Every Stage 02 browser run used a disposable `--user-data-dir` under
    `artifacts/v17-remediation04-stage02/`, deleted on exit, and the
    `reach-astronomy.example` origin.
- **Protected contracts** (code finding, `git diff`):
  - No changes to route, order, token, timing, catalogue, checkpoint, journey or
    packaging files in either repository.
  - The seven modified Universe files are renderer modules plus `main.ts`
    orchestration. No timing, phase or camera computation changed.
- **Approved-endpoint registry.** Still empty: no endpoint or recipe files touched.
- **Remote actions.** None: no push, install, Windows selection change, backup
  removal or native fullscreen run.
- **Owner workload.** No owner application, background process or cache was
  touched, closed or cleared.
- **Closeout re-check** (15:46 UTC, same baseline):
  - Every result in the table above is identical (105 / 105, selection matches, 0
    installed or rollback changes, 0 development markers). No owner file was
    written after 14:31 UTC.
  - Route: 498 legs, 250 destinations; screensaver-power totals 666,006.79 /
    685,194.79 / 704,382.79 s.
  - No route, order, timing, journey or checkpoint file differs from `9819c91`.
  - **Fingerprints.** The 8 Universe files equal the accepted candidate. The
    accepted receipt's per-file hashes matched for 7 files. `src/core/Engine.ts`
    was missing from that receipt because of a path-parsing defect in `curate.py`,
    fixed at closeout. Its last modification (11:41 UTC) precedes the final
    candidate build (12:38 UTC) and the accepted receipt (15:23 UTC). The
    regenerated receipt lists all 8 files. Receipt hashes are of the working-tree
    bytes (CRLF). The Universe commit stores the same content with LF endings
    (`core.autocrlf=true`); this was verified file by file after the commit.
  - No disposable Edge process, profile or directory junction remains.
- **Temporary links.** The directory junctions created for the baseline,
  `prem13` and `nosupp` source copies were removed (link only; the Universe
  `public/` and `node_modules/` targets were verified intact).

## 16. Remaining issues and production gates

**Production gates (Stage 06, native session with owner authorization):**
1. **Native fullscreen, one monitor.** Cold start, a Cygnus X-1 or A0620 approach,
   and one lens arrival, confirming no first-use stall in the real WebView2 host.
2. **Physical three-monitor panorama.**
   - Per-display readiness, primary/follower synchronization and the follower
     restore case (section 8 limitation).
   - Confirm the 1,000 ms adoption fallback is never reached on followers.
3. **Ordinary-workload memory acceptance** (AGENTS.md procedure): per-display
   ephemeris residency, GPU-process growth with three displays, and memory pressure
   on the owner's normal desktop.
4. **Owner visual acceptance** of the unchanged encounters, and of the startup
   behavior: a shorter first frame, but a 0.5–0.9 s longer time to the first
   completed frame in most restores (section 6.0). Automated image matches are not
   owner acceptance.
5. **`test-reach-lens-pilot` certification.** Run it with the accepted V17 replay
   and gallery fixtures once the owner supplies or locates them. Replacement
   fixtures must not be fabricated.
6. **Hardware lifecycle cases** (section 14.1):
   - driver-initiated context loss in the WebView2 host;
   - a GPU without parallel compilation;
   - simultaneous cold start of all physical displays, including a follower beside
     an authored encounter.

**Remaining issues** (each carries a disposition in the summary table below):
- **Ephemeris single copy** (section 9). Deferred; recommended follower lazy load.
- **Irregular-body generation.** 2–4 s of worker time; on a cold restore the body
  appears that long after the first frame. Deferred: it needs a mesh pipeline
  change or precomputed assets (§16 excludes new assets).
- **Milky Way exterior.** Remaining bulge generation hitch (55.8 ms max, 15 frames
  over 40 ms in 37.5 s). Late recognizability is a camera and gate issue for
  Stage 04/05.
- **Radio Arc inbound.** Recognizable only at +56.7 s because of off-axis framing.
  A camera issue for Stage 04/05.
- **Africa.** A 31–63 ms CPU callback in the observation, present in both builds and
  not isolated.
- **Pulsar.** Most of the 0.98 ms remains, because it is fragment fill. One 720p
  J1748 20° case measured slower once (0.79 → 0.93 ms, unrepeated).
- **A0620 harness first frame.** The harness seeks during the startup wait. This is
  a tooling limitation, not a production path.
- **No parallel-compile extension.** On GPUs without `KHR_parallel_shader_compile`
  the state is `unsupported`. Preparation still compiles earlier than first use,
  but synchronously, so stalls move into preparation frames rather than
  disappearing. This was not measured: no such GPU was available (inference from
  code).

**Accepted deferrals and retained decisions** (Aster closeout disposition):
- **Ephemeris residency** stays unchanged pending the Stage 06 ordinary-workload
  memory measurements. Lazy follower loading is a candidate, not an approved
  implementation.
- **Pulsar** instancing and the accepted rotation-averaged representation are
  retained. No further fragment-fill optimization is authorized.
- **Ambient blending** is retained unchanged.
- **The Red Rectangle** defensive suppression gate is retained.
- **Irregular-body generation** optimization is deferred. Precomputed meshes for
  fixed authored bodies may be considered in a future bounded assignment.
- **Milky Way.** The residual bulge CPU hitch (procedural generation) is tracked
  separately from its camera-driven visibility limitation.
- **Radio Arc and Milky Way exterior framing** remain assigned to Stage 04/05.
- **Africa.** The residual CPU callback (31–63 ms, both builds) stays tracked and
  is not a Stage 02 blocker.

**Item dispositions:**

| Item | Disposition |
| --- | --- |
| §3 BlackHolePass first-use preparation | **Fixed and verified** (headless; native gate 1) |
| §4 Shared lensing preparation (6 encounters) | **Fixed and verified** (headless, single cold run per case) |
| §5 Irregular bodies | **Improved with remaining limitations** (restore stall removed; generation time deferred) |
| §6 Readiness instrumentation | **Fixed and verified** (10 milestones; development-only) |
| §7 Radcliffe Wave hitch | **Fixed and verified** |
| §7 Africa GPU headroom | **Investigated and retained unchanged** (no shortfall) |
| §7 Africa cold-arrival stall | **Fixed and verified** |
| §7 Milky Way exterior | **Improved with remaining limitations** |
| §7 Radio Arc inbound | **Improved with remaining limitations** (readiness fixed; framing to Stage 04/05) |
| §7 Compact targets | **Fixed and verified** for the shared program; per-target native check in gate 1 |
| §8 Primary/follower | **Fixed and verified (simulated)**; physical: **Unverified due to testing restrictions** |
| §9 Ephemeris memory | **Deferred with explicit justification** |
| §10 Pulsar | **Improved with remaining limitations** |
| §11 Ambient blend window | **Investigated and retained unchanged** |
| §12 Red Rectangle | **Investigated and retained unchanged** |
| Native fullscreen, ordinary-workload memory | **Unverified due to testing restrictions** |

**Stage 03 handoff: renderer dependencies Stage 03 inherits.**
- **New authored-sequence content.** Prepare it through
  `Engine.compileProgramsAsync` or `prepareEncounterProgram`, request it from the
  departure stage, and adopt it through a bounded wait. Never use a first-draw link.
- **New black-hole or lensing presentation.** Reuse the single BlackHolePass program
  and the `prepareLensing` state machine; do not add a second lensing program.
- **New readiness milestones.** Add them through `renderReadiness` (development
  only). Recognizable must be set from measured screen geometry.
- **Open renderer items that Stage 03 must not assume are solved:**
  - per-display ephemeris residency (section 9);
  - irregular-body generation latency;
  - the Milky Way bulge procedural hitch;
  - camera-driven late recognizability (Radio Arc, Milky Way exterior), which
    belongs to Stage 04/05.
- **Native validation.** Gates 1–6 are still outstanding. Stage 03 changes that
  affect startup or arrival should join the same consolidated native batch.

## 17. Exact proposed commit inventories

Proposed in Stage 02 and committed locally at closeout under Aster's authorization
(REACH-V17-REMEDIATION-04-STAGE-02-CLOSEOUT). The commits are not pushed. Commit
hashes are reported in the closeout return and in `git log`; a file cannot record
its own commit hash.

**Universe** (`dev/2026-11-15-rendering-checkpoint`, parent `9819c91`). One commit:
`perf(reach): prepare renderer programs ahead of first use (Remediation 04 Stage 02)`

| File | Status | Lines (+/−) |
| --- | --- | --- |
| `src/core/Engine.ts` | modified | +115 / −8 |
| `src/galaxy/ProcStars.ts` | modified | +73 / −19 |
| `src/main.ts` | modified | +105 / −10 |
| `src/reach/ReachStage1View.ts` | modified | +53 / −3 |
| `src/render/BodyRenderer.ts` | modified | +104 / −29 |
| `src/render/irregular/IrregularBody.ts` | modified | +17 / −3 |
| `src/render/shaders/beam.vert` | modified | +9 / −2 |
| `src/render/RenderReadiness.ts` | **new** | +91 |

Total for the modified files: 476 insertions, 74 deletions. These are unchanged at
closeout: no Universe source was edited. SHA-256 of each file:
`remediation04-stage02/stage02-receipt.json` → `universe.changedSinceStage01`
(working-tree SHA-256 and Git blob id), which matches the accepted candidate and the
Universe commit (section 15).

**Screensaver** (`dev/2026-11-15-host-checkpoint`, parent `fb285a6`). One commit:
`docs(reach): Remediation 04 Stage 02 report, evidence and tooling`

| Path | Status |
| --- | --- |
| `development/REACH-V17-REMEDIATION-04-STAGE-02.md` | new (this report) |
| `development/REACH-DEVELOPMENT-ROADMAP.md` | modified (Stage 02 entry) |
| `development/remediation04-stage02/` | new: README, receipt, protected-state, regression logs, performance, panorama and numeric summaries, boards |
| `DeveloperTools/remediation04-stage02/` | new: `app-perf.mjs`, `panorama-perf.mjs`, `buffer-census.mjs`, `scenarios.mjs`, `probe.js`, `uniform-trace.js`, `build-app-bundle.mjs`, `build-harness.mjs`, `capture.mjs`, `plans.mjs`, `harness/`, `summarize.py`, `trials.py`, `lens-table.py`, `curate.py`, `protected-state.py`, `regression.sh`; closeout additions `fault.js`, `lifecycle/` (`index.html`, `main.ts`), `lifecycle-test.mjs` |

**Not proposed for commit.** `artifacts/v17-remediation04-stage02/` (gitignored).
It holds the disposable builds, the test-only `nosupp` build, raw traces, CPU
profiles and frame captures.
