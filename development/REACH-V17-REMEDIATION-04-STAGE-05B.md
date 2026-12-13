# Stage 05B | Ordinary Solar System assessment

2026-12-12. S1 only. Stop for owner/Aster review. [49 decisions](remediation04-stage05b/destinations.csv) | [Numerical evidence](remediation04-stage05b/solar.json) | [Acceptance register](remediation04-stage04d/acceptance.csv)

Recommend review of three scientific corrections covering seven bodies and one conditional attribution correction covering eight maps. Retain 18 presentations and investigate 16. The 15 "correct" rows identify proposals only. No motion, asset, timing or journey change. No evidence here warrants a general increase in visible motion.

## Evidence and scope

Screensaver 79075ea with Universe 28fa0b4754bf5bea58a46157796fa4aadc38fc89. Reconciled the [Solar assessment](REACH-V17-AUDIT-04-SOLAR-SYSTEM.md), [animation inventory](REACH-V17-AUDIT-04-DESTINATION-INVENTORY.md) and [timing inventory](REACH-V17-AUDIT-03-DESTINATION-TIMING-INVENTORY.md) by numeric jump token and ID. All 49 agree on identity. REACH_DESTINATION_JUMP_STOPS tokens 0-46, 230 and 231 differ from one-based order. ReachPilotRoute.audit02Stops remaps by ID. In D-H Mars is tenth after Venus, still token 5. Jupiter's map and expanded ordinary holds qualify the earlier animation descriptions.

Run `node DeveloperTools/assess-reach-solar-05b.mjs` from Screensaver with the existing local consolidation kernel. Uses reach-timing-fixture.mjs directorFixture, fixed 2026-12-03 12 UTC, 1x, D-H screensaver defaults, accepted recipe channel. The JSON records kernel revision, current catalogue, one-minute StarSystem changes, card probes and 29 independent startAstronomicalApproach legs. Each begins at the adjacent source's development pose, advances departure and cruise in steps up to one second and samples arrival. Moon targets also get 11 s of flyby. This isolates actual director and camera math. It omits the preceding full hold, real-time frame pacing, pixels, resources and native synchronization. Fresh random timing seeds initially varied the 11 s parent angles through flyby radius. The fixture pins the approach timing seed to stage05b before departure. Two final runs produced identical JSON bytes. No route replay or renders. The local kernel is development evidence only.

Register key and limits

- A04 preserves the audit class at its original window. DHorder is current outbound order. O tracks an ordinary globe, V a vehicle, M a moon flyby, D a demonstration. J uses simulation date, P visit progress and L local emergence or cloud settling. All resources can arrive asynchronously. The pole column gives catalogue RA/Dec degrees, derived tilt or vehicle rule. Orbit i is catalogue inclination in degrees, JD the element epoch where specified. JPL entries use mean elements with rates. The Sun is the origin.
- modelDegPerMinute is signed incremental quaternion rotation projected on the model pole at this sample, before presentation overrides. No vehicle spin inferred from attitude. For sync rows local +X follows the parent. The 21 instantaneous errors were at most 0.000001 deg. Alignment alone cannot validate orbit sense, prime meridian, libration or image geography. The scienceSource column refers to development range data only.
- ReachTimingCatalogue.json control ranges are distinct from ReachTimingDefaults.json screensaver-power and expedition rules. ReachExpeditionTiming.resolve gives Earth 420-600 s, ISS 360-540, other probes 300-480, planet category 360-540, Sun and ordinary small category 300-600. Moons keep 12-30 s and 7 s departure. Other departures take 10 s. Directed local exceptions precede the 600-2700 s power curve. Game, legacy tables, owner overrides and pinned saves are separate.
- ReachVoyageDirector.capture/restore retain phase, flight, simulation and camera state. Preserve drawn durations, saved flyby offset/orientation/up and recipe pins. Main advances the primary JD before Universe.update. Followers consume shared JD and pose. Restore geometry can be ready before GLBs, tiles, clouds or worker meshes. Preserve first-use evidence and check each display independently.
- ReachRecipeRevisions and ReachV17Stage3.turnReachV17Body separate encounter turns from the underlying orbit. The accepted channel uses authored 52/24/48 s for 67P/Halley/Arrokoth with no approved endpoint extension. Isolated review can continue 67P @3 at nominal 2.2715 deg/s with ramps and tracking, Halley @2 with moving anti-solar tails and Arrokoth @2 with the eight-hour turn and retained exit orientation. Keep the 2014-15 jets, 1986 coma and reconstructed Arrokoth phase distinct from simulated positions. Preserve the historical camera convention, meshes and executables. No new 05A tests.

## Representative handoffs

ReachVoyageDirector.sunlitArrivalDirection evaluates SOLAR_SYSTEM once ahead using flight seconds times effective rate. It accepts dot >= .2 or aims at .6. Moon corrections try alternate sides using moonArrivalClear (33 samples, 1.1 parent radii), then may revert. The early pass skips that search. CameraController also constrains parent clearance. Haumea can subsequently open the ring view to absolute pole dot .34. Sun and probes bypass daylight selection. No unconditional illumination or parent visibility guarantee follows.

The fixture compares CameraController.goToVantage dir1 against the predicted Sun and the actual camera offset against the arriving Sun. At six decimals the largest dot difference was .000001 and Sun-direction error .000001 deg. All 25 non-probe samples cleared .2. This checks consistency within the simulated world, independent of real ephemeris accuracy. A dot is a phase proxy and excludes occlusion, exposure and material effects.

- Earth starts at four radii toward the Sun with a .25 pole bias. ISS to Earth took 72.5 s and returned at .901. Earth to ISS took 50 s at .961, Moon to ISS 600 s at -.854. Earth center/radius angles were 39.68/69.78 and 120.99/69.84 deg respectively. The first puts Earth behind the target and the second clears its disc. Check recognition against both backgrounds. A 540 s ISS hold spans about 35 deg of proxy orbit even with a fixed mesh.
- Venus to Mars took 609.73 s at .967, Phobos return 75 s at .697. Mars and Deimos to Phobos both took 60 s at .684. Mars center was .78 deg away with 21.03 deg radius. After 11 s outbound, separation reached 15.52 deg while view and body turned 15.76 and .143 deg. Deimos from Phobos and Vesta took 55 and 614.51 s at .854 with Mars separation .18 and 2.02 deg.
- Ceres and Juno to Jupiter gave .888 and .600. Jupiter to Juno gave .313, Io to Juno .065. Juno and Europa to Io both took 72.5 s at .600. Jupiter center lay 44.78 and 46.86 deg off target with radius 9.43 deg. Outbound Io turned .026 deg in the same 15.76 deg camera sweep. Europa arrivals put Jupiter about 65-67 deg away, Ganymede .35 deg. At 50 deg vertical FOV these are different framing cases. Roll, horizontal extent, occlusion by the subject and panel boundaries decide visibility.
- Sampled ring-opening and retrograde controls include Haumea (.464/.600), Triton (.910 both ways), Charon (.600 both ways) and Miranda (.600 both ways). Repeat around adverse epochs, direct restores and true preceding exits in Stage 06. Low probe dots and lost parent backdrops are artistic questions until viewed. Do not transplant the globe daylight rule onto vehicles.

## Corrections proposed for review

Scientific findings use the right-handed ICRF to ecliptic to scene mapping (x,z,-y), math/frames.ts basisFromPole and core/CelestialBody.ts update. Positive rotation around local +Y moves +X toward -Z. Compare the same pole before comparing period signs. [JPL NAIF orientation constants](https://naif.jpl.nasa.gov/pub/naif/generic_kernels/pck/pck00011.tpc) provide the reference. All file paths below are relative to Universe/src unless specified.

1. **F1 Pluto, confirmed sign error.** data/solarSystem.ts uses 132.99/-6.16 with -153.2928 h. BODY999 uses essentially that pole and positive 56.3625225 deg/day. The measured -.039141 deg/min opposes Charon's +.039156. The model pole already encodes retrograde geometry. A new presentation revision should use positive period about this pole. Expect corrected surface direction, only .35 deg travel over 540 s, potentially large changes to absolute texture phase. Preserve old saves and check +X, day/night and sub-Charon drift over a full modeled orbit. Sign alone cannot establish correct absolute longitude.
2. **F2 Miranda through Oberon, confirmed reversed orbital motion.** data/solarSystem.ts moonOrbit uses small inclinations about Uranus's stored positive pole. Projection of normalized r(t) cross r(t+60s) on that pole is +.997133 to +1 in the scene and -1 to -.997046 from parent-relative ura111l.bsp offsets via ReachSolarEphemeris.point at the corresponding TDB epoch. All five disagree. The other 16 moons agree in sign, including Triton (-.920 vs -.919) and Charon (+1). BODY701-705 have negative prime-meridian rates about near-parallel poles. Keep Uranus itself negative like BODY799 and Venus negative like BODY299. Re-express only the five presentation orbits in a correctly oriented parent frame, preserving a reference phase and checking node, inclination and handedness together. Do not negate sync spin independently. Test multiple epochs, relative velocity, parent-facing lock, texture north, ring crossings, corrected arrivalSystem parity and both approaches. Largest regression risk is changed moon position on restore or a changed compatibility chord. Require revision isolation first.
3. **F3 Conditional fallback attribution, proven by code.** reach/ReachVisualAssets.ts reachImagery binds enhanced credit before loading. render/TileGlobe.ts retries fallbackUrl on the same slot. BodyRenderer.update reads the original imagery.credit even after local success. For Tethys this can label Voyager imagery with Cassini credit. Eight overlapping maps have differing credit strings in Screensaver VisualAssets/reach-assets.manifest.json and BUNDLED. Earth shares credit. Carry the successfully loaded provider's credit through the root texture to the existing credit consumer. Test enhanced success, forced local retry, both failed, cache reuse and panel disagreement. Benefit is accurate attribution. Avoid changing texture selection or cached bytes. Native credit visibility and actual failure incidence unverified.
4. **F4 Eris, confirmed outdated rate.** The 25.9 h entry yields .23166 deg/min. [Independent photometry](https://www.ornl.gov/publication/synchronous-rotation-136199-eris-dysnomia-system) gives 15.771 +/- .008 days consistent with Dysnomia synchronism. Adopt a documented period near 15.78 days in a separately versioned data/solarSystem.ts record. A 540 s hold would turn about .143 instead of 2.085 deg. Check multi-day phase, linked period text and restore continuity. Retain uncertain pole and avoid inventing a satellite animation.

F1, F2 and F4 affect shared catalogue inputs. Before any edit trace legacy positions, saved frames, route distance fallback and prediction clones. Reject a silent global swap. Keep scientific providers and timing untouched. F3 is independent. No additional runtime failure demonstrated.

## Motion, layers and missing verification

ReachVoyageDirector sets ordinary orbit .012 rad/s and vehicle orbit .006. updateFlyby uses .025 rad/s and increases radius by 45 percent. During 540 s at 1x Mercury turns .038 deg, Venus -.009, Mars 2.19, Jupiter 5.44 and Haumea 13.79. During 600 s Earth turns 2.51 and the Sun .099. Retain quiet motion. The Sun uses granulation and camera-facing corona, without differential rotation. Ceres, Vesta and Makemake retain simple elements and approximate axes. Makemake's 22.83 h is compatible with [long-term photometry](https://www.aanda.org/articles/aa/pdf/2019/05/aa35274-19.pdf#page=5). These checks do not certify all poles or epoch longitudes.

- Earth and Mars have explicit prime offsets. Other unsupplied phases default to zero. TileGlobe.surfacePoint maps east toward -Z and north toward +Y, full maps center zero longitude. Confirm asymmetric landmarks and seams at basic, enhanced and fallback resolution. No absolute cartographic registration claim. The Iapetus laplace tag takes the parent-equator branch in CelestialBody.updateOrbitBasis. Investigate the intended element frame before changing it. The lunar orbit-normal pole omits the measured axis history.
- BodyRenderer.update copies rotation, supplies camera-relative Sun and up to four occluders with shadows enabled. Saturn, Uranus, Neptune and Haumea carry equatorial rings (local X turn -pi/2), without independent particle motion. Verify shadows, thin edge crossings and atmospheric limb transitions. Jupiter has no rendered ring. Haumea remains oblate. No new shapes, weather, clouds or plumes.
- main.ts supplies simulation hours. AnimationClock separates bounded ambient and cyclic phases. Cloud noise uses .01 per hour, gas .02 and storm .004 with local cloud opacity settling over about 2.5 real seconds. Jupiter's PIA07782 map takes the gasgiant.frag cylindrical branch when loaded outside procedural mode, bypassing procedural drift. Its U wraps at -X, V follows latitude. Check the seam and pole against the photo, especially after cold load. Io's loaded atlas similarly hides procedural lava. Titan's optional infrared surface under haze needs native review.
- ReachVisualAssets defaults to basic on invalid contract. Enhanced selection uses supplied host assets, then a bundled full map where available. TileGlobe waits for ready roots before hiding the procedural surface. Jupiter uses its own texture loader. Source presence was checked for all 14 BUNDLED paths and Jupiter. No owner cache assumptions or offline package certification.

## Spacecraft

All ten use data/spacecraft.ts. Source GLB JSON inspection found zero animation clips in each of eight files including the fallback. Mesh counts below establish file structure only. BodyRenderer.requestModel centers a bounding sphere and fits radius. Request threshold .2 apparent pixels, group visibility above .35, approach at 4.5 radii. BodyRenderer uses a camera-relative directional Sun for spacecraft. No telemetry, articulation or guarantee the physical antenna follows model +Y. ISS warms on each Reach display via initializeSpacecraftModelLoader. The others depend on demand loading. A final rejection remains cached and modelRequested prevents a fresh attempt in that view. Exercise failed decode, cold restoration and follower adoption before considering retry changes.

ID | GLB stem and meshes | Presentation epoch and attitude | Review
--- | --- | --- | ---
iss | iss-vtad-uastc-joined 15, iss 1 | J2000 simple Earth orbit, fixed orbital basis | Verify fallback silhouette and both light cases
hubble | hubble 1 | J2000 simple Earth orbit, fixed basis | Verify panel clearance and stale TLE labeling
jwst | jwst 1600 | No independent epoch, fixed 1.5 million km Earth offset, +Y sunward | Check shield side and load cost, no halo solution
parker | parker 14 | JD 2460668.5 eccentric 88 d proxy, fixed basis | Shield orientation unverified, preserve historical label
juno | juno 10 | JD 2460000.5 polar Jupiter proxy, fixed basis | Check array contrast, no operational spin
newhorizons | pioneer 11 | JD 2460676.5 linear, +Y velocity | Explicit representative flag. Resolve identity disclosure separately from range or pointing
pioneer10 | pioneer 11 | Same linear epoch, own vector | Historical forecast, no dish tracking
pioneer11 | pioneer 11 | Same linear epoch, own vector | Review reversed approach independently
voyager2 | voyager 1 | Same linear epoch, own vector | No scan articulation, check outline
voyager1 | voyager 1 | Same linear epoch, own vector | Separate track despite shared mesh

ISS primary requires KTX2/Basis, the other seven files require Draco. vite.config.ts copies Basis and Reach excludes Dawn and Galileo. Installed dependency DRACOLoader resolves module-relative decoder URLs. Verify packaged offline decoding on all displays later. No asset replacement proposed.

ReachPilotRoute.snapshotLeg freezes scientific chords separately from visible Kepler, linear and L2 proxies. ReachSolarEphemeris.point requires coverage and the relevant center chain. For unavailable long-route endpoints snapshotLeg uses tagged compatibility reference points for both ends. Card ranges use their own epoch. The fixture probed JD TDB 2461386.5 and 2461407.5 (December 12 and January 2), independent of simulation holds.

- ISS and Hubble TLE predictions end December 11, 2026. Both explicitly returned unavailable plus archived range at both probes.
- JWST, New Horizons and Voyagers use provisional reconstruction/prediction, Juno a planning prediction, Pioneers historical predictions. All seven end January 1, 2027 and returned archived results January 2. This tests bundled forecasts, without asserting current mission operations.
- Parker lacks a current track. It returned unavailable plus the September 24, 2026 SPDF reconstruction and compatibility waypoint. No trajectory inference from the model. Keep checks for leap-offset labels, center residuals, expiry edges, refresh and historical routes in I02.

## Acceptance and protection

Only disposition cells change from 79075ea. Shared gate classifications, priorities, evidence requirements, endpoint rows and all other entries stay intact.

ID | Before | After
--- | --- | ---
I02 | Open | Add F1/F2/F4 scientific decisions and retain provider validation
I11 | Open | Add conditional F3 attribution check to offline obligations
A02 | Open | Distinguish mapped Jupiter from animated fallback and cloud settling
A03 | S2 accepted, S1 pending | S1 assessed, native lighting, handoffs and mission identity pending

Keep all Stage 06 gates including I08 separate topology decisions and 46-component classification, normal preparation, direct cold restores, physical follower readiness, one and panoramic displays, camera assertion gaps, ordinary workload performance and semantic journey verification. Optional Phobos, Vesta and conditional Deimos remain deferred. Owner-native acceptance pending. Zero production endpoint approvals. No Stage 05C work.

[Inherited protection evidence](remediation04-stage05a/protected-state.json) accepted for isolated development only. Both repositories clean immediately after the nine-path checkpoint. This assessment used source, in-memory simulation and the local scientific fixture. No host or browser launch, production profile, configuration, selection, installation, backup or remote operation. No repeated protected-path scan. The prior 10,672 selected matches and four settings comparisons exclude mutable content and cannot establish current identity. Carry the 31 unreadable paths and unresolved semantic journey continuity.

Exact Screensaver review inventory

- DeveloperTools/assess-reach-solar-05b.mjs
- development/REACH-DEVELOPMENT-ROADMAP.md
- development/REACH-V17-REMEDIATION-04-STAGE-05B.md
- development/remediation04-stage04d/acceptance.csv
- development/remediation04-stage05b/destinations.csv
- development/remediation04-stage05b/solar.json

Universe unchanged. No implementation or further checkpoint authorized by this report.
