# REACH-V9-IMPLEMENTATION-03

## Stage 3 results - CONDITIONAL

November 16, 2026. All 16 approved whole-galaxy destinations are registered in an isolated development route and functionally verified. All 16 received their intended near cloud and are visibly present in actual browser captures. Typecheck, isolated build, Stage 1/2 regressions and 64 fresh checkpoint reconstructions pass.

The condition is presentation acceptance. Existing procedural representations have conspicuous sampling boundaries and several lack the signature features implied by their names. Brief measurements also show allocation-transition intervals up to 50 ms, despite steady browser RAF cadence near its ceiling. These findings are recorded for owner review, not hidden by renderer changes.

No per-destination framing override was needed to make a target core visible. The accepted Stage 2 contract, framing, lifecycle and cloud allocator are unchanged. No Stage 4 implementation or production V9 registration occurred.

## Registered development set

Canonical IDs were resolved by inspecting the current `src/galaxy/galaxies.ts` catalogue and verified against GalaxyIndex/GalaxyModel at runtime. They were not inferred from this task's approximate-distance list. The existing catalogue order, positions, morphology and model dimensions are unchanged.

| Order | Destination | Route identity / existing model | Type | Radius pc | Centre distance Mpc |
| --- | --- | --- | --- | --- | --- |
| 1 | Large Magellanic Cloud | `galaxy:g3` / `g3` | Irr | 4,950 | 0.050 |
| 2 | Small Magellanic Cloud | `galaxy:g4` / `g4` | Irr | 2,900 | 0.061 |
| 3 | M32 | `galaxy:g5` / `g5` | E | 1,250 | 0.760 |
| 4 | Andromeda (M31) | `galaxy:g1` / `g1` | S | 23,000 | 0.780 |
| 5 | M110 | `galaxy:g6` / `g6` | E | 2,600 | 0.820 |
| 6 | Triangulum (M33) | `galaxy:g2` / `g2` | S | 9,000 | 0.840 |
| 7 | NGC 300 | `galaxy:g16` / `g16` | S | 10,000 | 1.900 |
| 8 | Sculptor Galaxy (NGC 253) | `galaxy:g14` / `g14` | SB | 13,500 | 3.500 |
| 9 | Cigar Galaxy (M82) | `galaxy:g20` / `g20` | Irr | 5,500 | 3.500 |
| 10 | Bode's Galaxy (M81) | `galaxy:g19` / `g19` | S | 13,500 | 3.600 |
| 11 | Centaurus A | `galaxy:g17` / `g17` | S0 | 12,500 | 3.800 |
| 12 | Pinwheel Galaxy (M101) | `galaxy:g22` / `g22` | S | 26,000 | 6.400 |
| 13 | M106 | `galaxy:g36` / `g36` | SB | 20,000 | 7.200 |
| 14 | Whirlpool Galaxy (M51) | `galaxy:g23` / `g23` | S | 11,500 | 8.600 |
| 15 | Sombrero Galaxy (M104) | `galaxy:g24` / `g24` | S0 | 14,500 | 9.600 |
| 16 | Virgo A (M87) | `galaxy:g25` / `g25` | E | 20,000 | 16.400 |

The route is `preview:v9-stage3`, fixture version 1, with Earth as the existing source, then the 16 galaxies above, then Earth for loop/departure verification. It is a 17-stop development fixture, not the 112-stop V9 itinerary. The 13 new registrations plus the accepted SMC/M31/M87 complete exactly the approved 16-galaxy set. The NGC 253/M82 distance tie is intentional; tiny Float32 differences do not change that catalogue tie.

Each presentation uses the existing `galaxy:gN` identity and local model. Indexed identities require preserving catalogue order. Existing Stage 1 identities, including `star:l23`, remain unchanged.

## Exact changed files

| File | Reason |
| --- | --- |
| `C:\Storage\Universe\src\reach\ReachVoyageDirector.ts` | Adds `REACH_V9_STAGE3_STOPS` and the explicit `v9-stage3` preview branch only |
| `C:\Storage\Universe\scripts\test-reach-v9-stage3.mjs` | New deterministic all-galaxy lifecycle, position, framing, reconstruction, allocation, invalid-reference and isolation checks |
| `C:\Storage\Screensaver\development\REACH-V9-STAGE3-RESULTS.md` | This report |
| `C:\Storage\Screensaver\development\v9-stage3-evidence\` | Baseline/diff evidence, test outputs, identities, browser fixture/server, clean captures, measurements, contact/review sheets and isolated build output |

There are no changes to ReachDestinations, JourneyState, ReachGalaxyEncounter, ReachTiming, main.ts, UI.ts, galaxy models/catalogues, GalaxyCloud, shaders, photographs, native host, reset handler or existing Stage 1/2 tests. The exact protected-file hashes are recorded before the task and checked again at closeout. Pre-existing dirty work is preserved.

The task-only [source diff](C:/Storage/Screensaver/development/v9-stage3-evidence/stage3-source.diff) is against the pre-task dirty director source. Evidence files and build output are development artifacts, not a prepared installation or release.

## Functional and isolation verification

Proven by deterministic fixtures:

- Sixteen canonical references and unique `galaxy:gN` route IDs; expected types, physical radii, finite centres, model distances and normalized orientation bases.
- All encounters automatically progress through approach, observation and departure, with the intended point target/reference/anchor. Every final approach lies inside the accepted near-cloud range and frames the centre in front of the camera.
- Four fresh reconstructions per galaxy: early travel, late approach, observation and departure. All 64 retain phase state, target/anchor, camera trajectory and odometer continuity.
- Centre-to-centre geometric leg accounting, exactly-once arrival accumulation, correct next destination, and departure/return from the final galaxy.
- Priority allocation for every target in its catalogue neighborhood, including full-slot cases. Maximum three clouds, no duplicated slots, and unchanged non-galaxy ordering.
- Malformed/missing/out-of-range/procedural galaxy references, mismatched identities and altered checkpoint targets fail explicitly.
- Stage 1 and Stage 2 definitions still resolve identically. Production remains V8, 86 unique stops, 170 round-trip legs. The ordered ID checksum remains `610c3064f5faac9f788a1dc44234a84dca961559da9caec4a1fcd921242facfd` over JSON.stringify(V8_STOP_IDS).
- Historical V1-V8 inventories and production/preview gates are unchanged; version 9 remains unregistered. Development checkpoints are rejected against the production route.

Tests use 0.1-second deterministic steps, 4-second simulated travel, 2-second observation and 1-second departure. They do not play a real-time full voyage. Actual model/identity output is saved in [identities.json](C:/Storage/Screensaver/development/v9-stage3-evidence/identities.json).

| Executed command from Universe | Result |
| --- | --- |
| `node scripts/test-reach-v9-stage3.mjs` | PASS, exit 0; 16 lifecycles and 64 fresh reconstructions |
| `node scripts/test-reach-v9-stage1.mjs` | PASS, exit 0; all three earlier targets, nine reconstructions, unchanged assets/identities |
| `node scripts/test-reach-v9-stage2.mjs` | PASS, exit 0; accepted three-galaxy foundation, 12 reconstructions and cloud priority |
| `npm run typecheck` | PASS, exit 0 |
| `npm run build -- --outDir C:/Storage/Screensaver/development/v9-stage3-evidence/build` | PASS, exit 0; tsc/Vite, 152 modules |
| `git diff --check` | PASS at closeout; existing line-ending notices only |

The build used `REACH_PACKAGE=1` and `BUILD_ID=reach-v9-stage3-development-20261116`. It wrote only to the isolated evidence build directory. Vite emitted the outDir-not-emptied and large-chunk advisories. No native build, installer or deployment was performed. Universe/dist and installed V8 were not output targets.

Test outputs are retained as `stage3-test-output.txt`, `stage1-regression.txt` and `stage2-regression.txt` under the evidence directory. Existing historical inventories were verified by unchanged source hashes and the pinned V8 ID checksum; no new full-voyage cinematic certification is claimed.

## Browser capture method

All clean frames use the same 1280 x 720 viewport and observation elapsed time of 5.0 simulated seconds. The evidence-only loopback fixture advances the normal director/camera/time mechanisms rapidly through observation, departure and travel to the next encounter, then pauses simulation. It does not teleport to a synthetic camera pose or substitute astronomy photographs.

For each view, the browser renders a one-second settling/allocation window followed by a two-second steady RAF sample. The clean screenshot is then saved. The fixture's diagnostic panel stays hidden in clean captures. Raw diagnostics are stored separately in [browser-measurements.json](C:/Storage/Screensaver/development/v9-stage3-evidence/browser-measurements.json). These instrumentation changes are served only by the evidence Vite server; main.ts and production timing are unchanged.

All 16 diagnostics report the intended target cloud visible and at most three live clouds. Actual captured frames were visually inspected. The browser console error query returned none. The fixture uses a separate loopback origin, its preview has no journey store, and no owner save/profile was used. The review server was stopped after captures.

## Contact sheet and per-destination review

The sheet consists only of resized actual browser captures with labels outside each frame. No generated/replacement visual or reference photograph is included. Full-resolution originals are in the [captures directory](C:/Storage/Screensaver/development/v9-stage3-evidence/captures).

![Sixteen actual galaxy encounters](C:/Storage/Screensaver/development/v9-stage3-evidence/contact-sheet.jpg)

Findings below distinguish visibility from visual distinctiveness. Every target is allocated, in front of the camera and visible. No target bright core is clipped by the viewport or hidden by its card. Some diffuse outskirts extend behind cards; the large M31 background around M32 also extends beyond the viewport. No framing/model changes were made to conceal those facts.

| Galaxy | Captured presentation / framing | Distinctive enough for an encounter? |
| --- | --- | --- |
| LMC | Faint irregular distribution; strong circular boundary; target/card clear | Conditional. Host context is useful; generic irregular appearance |
| SMC | Very faint diffuse cloud; hard outer arc; main body clear of card | Conditional/weak. Less visual separation from LMC; contrast remains limited |
| M32 | Compact bright elliptical foreground against a much larger M31 spiral; foreground core clear | Yes as contextual companion view. Parent can dominate and clips at viewport edges |
| M31 | Clear stylized spiral; outer ring; card near low-brightness outskirts | Yes under existing procedural-model standard |
| M110 | Elongated elliptical, with M31 context; part of diffuse edge approaches/overlaps card | Conditional. Shape differs from M32, but remains a generic ellipsoid |
| M33 | Recognizable open spiral structure; outer circular boundary; core/card clear | Yes under procedural standard; still not a measured galaxy image |
| NGC 300 | Faint small bright spiral core inside much larger diffuse ring | Conditional. Visible but generic and low contrast; useful scale context |
| NGC 253 | Strong bar and bent arms; card overlaps some diffuse outskirts, not bar/core | Yes as a barred model; not the familiar edge-on/starburst depiction |
| M82 | Bright round irregular cloud and sampling rim, rather than a cigar/outflow form | Weak visual identity. Named history/card adds context; no outflows are implemented |
| M81 | Clear multi-arm spiral; rim; core clear of card | Yes under procedural standard, although similar to other spirals |
| Centaurus A | Large bright bulge with abrupt boundary inside a faint disc/rim | Weak signature identity. No characteristic dust lane/radio lobes; closely resembles Sombrero model |
| M101 | Clear multi-arm spiral with conspicuous perimeter; card clear of core | Conditional. Useful scale/story, but resembles M31/M81 at normalized framing |
| M106 | Strong barred structure and curved arms; sampling ring | Yes as a barred model, though similar to NGC 253 |
| M51 | Bright regular spiral; card near the outer field; no companion | Conditional. Attractive spiral, but Whirlpool's distinctive interacting pair is absent |
| M104 | Bright circular bulge/disc with hard internal and outer boundaries | Weak signature identity. Not a classic edge-on Sombrero/dust-lane view; close to Centaurus A |
| M87 | Large round/elliptical cloud and bright core; neighbors visible; core/card clear | Yes as an elliptical/crowded-region finale; no jet or black-hole close-up is implied |

These are engineering presentation judgments for owner review, not owner acceptance or changes to the approved destination list. No destination was removed or silently replaced. No per-galaxy exception was necessary to meet basic target visibility; the known appearance limitations remain explicit.

## Bounded performance observations

| Representative view | Clouds | Target / total allocated points | Steady RAF p95 ms | Transition max ms | Used JS heap MiB |
| --- | --- | --- | --- | --- | --- |
| Small Magellanic Cloud | 3 | 57,400 / 387,100 | 5.6 | 5.7 | 147.0 |
| M32 | 2 | 47,500 / 207,500 | 5.7 | 38.9 | 142.1 |
| Andromeda (M31) | 1 | 160,000 / 160,000 | 5.7 | 5.9 | 142.7 |
| Cigar Galaxy (M82) | 2 | 73,000 / 194,000 | 5.7 | 38.8 | 144.9 |
| Virgo A (M87) | 3 | 160,000 / 480,000 | 5.6 | 50.0 | 154.5 |

Every galaxy has a full raw record, including before/after cloud IDs, phase transitions, target point allocation, RAF intervals, renderer object counts and available JS heap values. The representative table includes small irregular, large spiral, elliptical, crowded-neighborhood and active-allocation-change cases.

Important measurement limits:

- RAF cadence is browser callback timing, not a GPU timer or certified display-present rate. Most steady samples sit near the browser's 180 Hz ceiling; that does not establish spare GPU headroom or equivalent rendering cost.
- Transition maxima reach about 38.9 ms for M32, 38.8 ms for M82 and 50.0 ms for M87. These are meaningful short stalls to flag. Their cause is not isolated; cloud generation/uploads, garbage collection and scheduling were not profiled. No broad optimization work was started.
- The transition window follows accelerated fixture progression and renderer allocation changes. It is not a measurement of normal production-speed camera travel or its full crossfade sequence.
- Live point totals vary from 100,000 to 480,000 in these views, despite a three-cloud cap. M87 has three 160,000-point clouds; LMC/SMC retain a 260,000-point Milky Way cloud plus local neighbors. Cloud counts alone cannot establish performance equivalence.
- Available used JS heap varied about 139.9-155.3 MiB. These are short snapshots of JS heap, not GPU bytes or a leak test. Geometry/texture fields are object counts, not memory sizes.
- Raw renderer.info render counts reflect the final postprocessing pass, so the observed one triangle/one call must not be reported as whole-scene draw cost.
- No sustained RAF-cadence outlier appeared in the two-second steady windows. There is no matched pre-change GPU/native-player baseline, so neither a production performance regression nor equivalence is established.

## Scope, licensing and remaining defects

The current MIT source, original Berk Comba / BigBrains notices and applicable third-party licenses are preserved. No upstream implementation, shader, astronomical catalogue, model or image was downloaded/imported. No renderer refactor, morphology reconstruction, B1/panoramic investigation or black-hole work occurred.

Remaining visual defects are faint irregular galaxies, hard sampling boundaries/rings, stylized repetitive spiral structure, abrupt lenticular bulges, missing object-specific dust/outflow/interaction features, and diffuse halo/card overlap in some compositions. They are not new scientific claims. The Stage 2 allocator and three-cloud cap remain unchanged.

V8's 86 stops/170 legs, four LMC internal encounters, Stage 1 trio, Stage 2 route, native reset behavior and historical saved journey handling remain intact. The full 112-stop route, V9 history/migration and native reset recognition are not registered. No installed binary, Windows selection, owner journey, commit, push, deployment or installer was changed.

## Remaining seven internal targets - recommended next stage only

After owner authorization, the remaining approved internal set is:

| Proposed batch | Targets | Work to authorize |
| --- | --- | --- |
| Existing procedural landmarks | Mayall II / G1; NGC 206 | Existing landmark identities, deliberate framing, host/child coordinate checks, departure and restart fixtures |
| LMC binary black holes | LMC X-1; LMC X-3 | Resolve existing body/system IDs, mass-dependent standoff and companion geometry; isolated automatic lifecycle tests |
| Galaxy-core black holes | M31*; Centaurus A*; M87* | Target-specific framing and existing lens/body contracts; do not assume one observation distance suits all |

That is seven internal targets, complementing the Stage 1 three and the 16 galaxies: the approved 26 additions remain unchanged. This is a plan, not implementation. Review the contact sheet's weak-identity cases before treating every destination as visually accepted. Keep NGC 604's attribution issue as a separate packaging prerequisite.

Full production V9 integration, route ordering/history/migration, paired native reset recognition, installer and release work require later authorization. Stop here for owner review; Stage 4 has not begun.
