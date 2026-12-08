# Reach V17 Remediation 01 - Stage 3

Directive ASTER-REACH-V17-REMEDIATION-01. December 8, 2026.
Development pilot for owner and Aster review. Production adoption is outside this stage.

Local evidence is identified by its filename or relative path within the retained stage evidence folders. These artifacts are held outside Git.

## Protected state

Initial HEADs were Universe `17e46162ed85c23447ac59ea3ffe9a57dc7692b2` and Screensaver `0e854fc103cddd8e667457f534af3b863c5d030a`. Both indexes were empty. The initial working trees included the owner's guidance changes and the accepted Stage 1 and 2 work. The Stage 3 edits extend those files in place where shown in the inventory. The two `AGENTS.md` files and previous stage reports retain their starting hashes. Starting source inventory (`stage3-working-before.json`).

Before editing, the installed V17 payload matched all 105 manifest entries. Both 105-file V16 and both 102-file V15 rollback copies matched their manifests. The Windows selection, activation, timeout and secure settings matched the installation receipt. The archive hashes match the accepted V16 checkpoint. The separate pre-native owner-data check covered the installed payload, settings, rollback directories, live profile files and imagery caches. Production journey files were included by digest only. The fixture inputs came from the archived V17 test replay and gallery rather than owner history. Initial protection receipt (`stage3-protected-before.json`).

The read-only owner-data comparison found zero differences among 11,984 files and all four recorded Windows registry values, with zero unreadable files. Before (`owner-before.json`) / After (`owner-after.json`).

## Scientific catalogue and coordinate frames

The five scientific records have fixed ICRF/J2000 sightlines. The scientific frame uses the existing J2000 ecliptic orientation with Y up. The common kilometre coordinates use a Solar System origin approximation. The barycentric VLBI and Earth-observed cosmological origins are identified at their sources. Identifying the Sun, Solar System barycentre and the observer as coincident at these distances ignores an offset of order 1 AU. Even for Cygnus X-1, 1 AU is about 2.2e-9 of its radius and far below the parallax error. No moving observer displacement is added to the fixed extragalactic waypoints. The Cygnus binary barycentre is the scientific waypoint. Its star and compact object retain their independent, system-local orbital displacements.

Redshift-derived navigation uses the accepted flat matter-plus-Lambda model with H0 = 70 km/s/Mpc and Omega matter = 0.30. Light travel is c times lookback time, using the same model. The tables report radii rather than leg lengths.

| Encounter | V17 RA, Dec and model radius | Pilot RA, Dec and navigation radius | Light travel or measurement interval |
|---|---|---|---|
| Cygnus X-1, token 75 | 299.590314, +35.201605 degrees. 1,941.4 ly. | 299.5902990804, +35.2015848603 degrees. 2.22 kpc, about 7,241 ly. | 2.05 to 2.40 kpc. |
| Slug Nebula, token 248 | 13.010000, +1.024700 degrees. 10.633 Gly. | 13.010083, +1.024816 degrees. 5,562.874 Mpc. | 3,261.835 Mpc. UM 287 field proxy. |
| AT2022cmc, token 196 | 203.680000, +33.216850 degrees. 12.296 Gly. | 203.6800096667, +33.2168490278 degrees. 3,748.755 Mpc. | 2,578.074 Mpc. |
| Cosmic Horseshoe, token 116 | 177.138125, +19.500970 degrees. 4.6282 Gly. | Lens at 177.138125, +19.5009722222 degrees. 1,702.296 Mpc. | Foreground light travel 1,418.855 Mpc. The tangential arc's background redshift gives a separate 18.55 Gly comoving estimate. |
| J0313-1806, token 178 | 48.432667, -18.110111 degrees. 12.799 Gly. | 48.4326666667, -18.1101111111 degrees. 8,836.603 Mpc. | 3,923.943 Mpc. Host [C II] distance proxy. |

| Encounter | V17 scene XYZ, km | Pilot scientific XYZ, km |
|---|---|---|
| Cygnus X-1 | (7.41108e15, 1.49056e16, 7.76243e15) | (2.76402e16, 5.55915e16, 2.89506e16) |
| Slug Nebula | (9.79960e22, -7.35602e21, -2.14894e22) | (1.67219e23, -1.25520e22, -3.66696e22) |
| AT2022cmc | (-8.91285e22, 7.40167e22, 1.05129e22) | (-8.86256e22, 7.35990e22, 1.04536e22) |
| Cosmic Horseshoe lens | (-4.12229e22, 1.25909e22, -7.70494e21) | (-4.94524e22, 1.51045e22, -9.24312e21) |
| J0313-1806 | (7.63586e22, -6.87821e22, -6.40270e22) | (1.71953e23, -1.54892e23, -1.44184e23) |

### Source evidence and differences from Stage 1

- **Cygnus X-1.** Miller-Jones et al. measure 2.22 kpc with asymmetric bounds. Table S3 supplies the 1-D fit's reference position at MJD 56198.0. Stage 1 used donor catalogue astrometry. The difference is below an arcsecond and the parallax radius is the same. The fixed waypoint carries the radio-solution epoch. [Miller-Jones et al. and supplementary material](https://espace.curtin.edu.au/bitstream/20.500.11937/91524/3/91348.pdf).
- **Slug Nebula.** Chen et al. Table 1 identifies UM 287 at (13.010083, +1.024816) and identifies the companion quasar separately. The pilot adopts CO(4-3) z = 2.2825 +/- 0.0001. The Stage 1 Decarli CO(3-2) value of 2.2824 +/- 0.0003 agrees. The verified waypoint is displaced about 6.6 arcseconds from the Stage 1 fixture and grows by roughly 0.13 Mpc in the reference model. The Ly-alpha span is about 460 physical kpc projected on the sky. The 11.98 arcsecond UM 287 to Slug-DSFG separation corresponds to about 98 projected kpc. The emission's line-of-sight depth is unresolved. [Chen et al. Table 1](https://doi.org/10.3847/1538-4357/ac2b9d) / [Decarli et al.](https://doi.org/10.1051/0004-6361/202039814) / [Cantalupo et al.](https://doi.org/10.1038/nature12898).
- **AT2022cmc.** The discovery publication gives the VLBI position 13h34m43.20232s, +33d13m00.6565s with 0.01 arcsecond astrometric uncertainty and spectroscopy z = 1.19325 +/- 0.00024. The radio position replaces the Stage 1 optical catalogue coordinates. The measured redshift and computed radius agree with the Stage 1 fixture. Playback depicts the observed 2022 event. [Andreoni et al.](https://www.nature.com/articles/s41586-022-05465-8).
- **Cosmic Horseshoe.** The foreground position is the lens centroid from the discovery paper. The tangential arc field pointing (177.1380833333, +19.5008888889 degrees) and H-alpha redshift z = 2.3813 come from Hainline et al. Stage 1 used a shared sightline and z = 2.379. The follow-up pointing identifies the observed lensed field. A unique unlensed source position requires a lens model. The field record supplies background distance on the card and the foreground remains the route waypoint. This pilot does not model the separate radial source at z = 1.961. [Belokurov et al.](https://arxiv.org/abs/0706.2326) / [Hainline et al., Table 1](https://arxiv.org/abs/0906.2197) / [Schuldt et al.](https://www.aanda.org/articles/aa/pdf/2019/11/aa35042-19.pdf).
- **J0313-1806.** Wang et al. Table 1 gives 03h13m43.84s, -18d06m36.4s and z = 7.6423 +/- 0.0013 from [C II]. The difference from the fixture is rounding of the angle. Using the host line provides the quasar navigation distance while leaving the Earth-observed scene and Balmer-shell presentation intact. [Wang et al.](https://arxiv.org/abs/2101.03179).

## Integration, camera precision, and cards

`ReachPilotAstronomy` links a stable destination ID to a typed measurement and component record. It precomputes the authoritative scientific point and card distance rows through Stage 1. `reachAstronomicalPilotRoute` reuses the same V17 stop objects and timing configuration under a development itinerary ID. The stage's explicit `reachUncalibratedV17Anchors` evaluates the other 245 V17 model positions. Its short-lived orbital evaluators use the existing body definitions and own their mutable positions, so parsing a saved chord at its recorded JD cannot move visible body state. No source or renderer data was migrated for those stops.

`ReachVoyageDirector.makeLeg` reads authoritative endpoints through Stage 2. `parseReachJourney` verifies any active leg against the resolved endpoints at the saved JD. Native testing found a small cross-runtime rounding difference that prevented a genuine Cygnus departure checkpoint from restoring. The Node value was 23,660,587,207,367,772 km and WebView2 accepted the adjacent lower representable value, about 4 km lower. The development parser now permits a bound of four machine epsilons relative and replaces the saved active chord with the recomputed value. Route, metric, version, endpoint and envelope validation are required first. A materially altered chord is still rejected. Native rounding reproduction (`native-results-debug.jsonl`).

**Proven by code and controlled replay.** The five scientific anchors feed leg length without entering the camera frame, scene buffers, raster projection or presentation timing. Cygnus is already rendered in its binary's local system frame. The production-equivalent midpoint hold had a 2,504 km camera standoff in a frame about 24.4 million km from the system centre. The J0313 scientific anchor has radius 2.727e23 km. Its measured midpoint presentation standoff was 1.714e17 km at a V17 rendering coordinate radius of about 1.211e23 km. The latter's individual double-coordinate rounding is orders of magnitude below the authored camera movement. No camera adapter was warranted for the five pilot paths. At a cosmological scale, adding metre- or kilometre-scale relative motion directly to a global double position would still lose precision. A future remote close-up with that requirement needs a relative camera representation.

Across 48 paired outbound and inbound development states, the Node replay matched V17's camera position and quaternion exactly on reconstruction and for four subsequent 0.5-second simulation steps. The cases span cruise, observation and departure, with multiple authored progress points for the spatial scenes. Each calibrated state used the actual scientific route, enlarged parser envelope and split odometer. Metric and version mismatches failed parsing. The test confirms equivalent camera state, which is distinct from WebView2 visual evidence. Paired fixtures and precision measurements (`fixtures`).

The Cygnus binary components moved between two sampled JDs and reproduced the exact V17 system-local coordinates at each epoch. The scientific barycentre stayed fixed. An independent mutation of the Horseshoe background redshift and sightline left the selected lens anchor identical. Perturbing a saved active chord by one machine epsilon resolved back to the authoritative chord. Perturbing it by 16 machine epsilons failed validation. Extended pilot fixtures (`fixtures-verified`).

Cards retain their existing placement and layout. Cygnus shows 2.22 kpc with a 2.05 to 2.40 kpc interval. Slug shows 18.14 billion ly navigation, 10.64 billion ly light travel, the representative UM 287 quasar field, and about 460 kpc projected span. AT2022cmc shows 12.23 and 8.41 billion ly. The Horseshoe shows 5.55 billion ly foreground navigation, 4.63 billion ly foreground light travel and 18.55 billion ly to the background arc in comoving units. J0313 shows 28.82 and 12.80 billion ly, with the host [C II] proxy identified. The underlying measurements retain spectroscopic uncertainties even where their propagated distance error rounds below the chosen display resolution.

## Mileage and timing

The frozen-epoch comparison uses JD 2461378.0. The 250 original route IDs and all numeric jump identities retain their order. Earth is first and Hercules A turns the voyage at token 176. There are 498 directed edges: 20 mixed edges, 478 unchanged legacy edges, and zero fully calibrated edges because no two of the five pilots are adjacent. The provisional round trip is **2.860426774044717e24 km**, approximately 302.35 billion ly. V17's original sum is **2.0363692228687987e24 km**. The 40.47% increase is a five-anchor shadow result. Its remaining endpoints still mix legacy distance conventions.

An independent Python integral in log(1+z), direct axis rotation, and Euclidean distance checked all affected edges in both directions, agreeing with the pilot by at most 4.94e-12 relative. The large differences are in J0313-1806 and Slug. The fixed-epoch opposite directions match within floating-point rounding. The baseline values are preserved exactly on untouched edges. Ordered 498-edge CSV (`stage3-498-edge-shadow.csv`) / Independent calculation (`compare-edges.py`).

| Outbound leg | V17 km | Pilot km |
|---|---:|---:|
| SN 1006 to Cygnus X-1 | 7.34641e16 | 1.05884e17 |
| Cygnus X-1 to WR 140 | 2.88972e16 | 2.36606e16 |
| Dragon Arc to Slug | 6.37806e22 | 1.33031e23 |
| Slug to RBH-1 | 4.99178e22 | 9.73427e22 |
| RBH-1 to J0313-1806 | 3.22477e22 | 1.76961e23 |
| J0313-1806 to Bullet Cluster | 1.06716e23 | 2.56299e23 |
| Infinity Galaxy to AT2022cmc | 1.12270e23 | 1.11929e23 |
| AT2022cmc to 3C 279 | 8.44135e22 | 8.38071e22 |
| Refsdal to Cosmic Horseshoe | 7.22620e21 | 3.24777e21 |
| Cosmic Horseshoe to SDSS J1531+3414 | 3.49878e22 | 4.09693e22 |

The scientific leg function has no camera inputs. Four-frame continuation matched both views while the odometer operated on the respective metric. The Stage 3 selector starts on the appropriate pre-existing adjacent leg at its normal timing. The observation tables, individual travel and departure timing profiles, and midpoint duration **290,084 seconds** are the V17 values.

## Native workflow and validation

The local native selector is `--reach-dev-astronomy /w` or `/s`, with an optional numeric pilot token and direction. The PowerShell `DeveloperTools/Launch-DestinationJump.ps1` workflow accepts the local unpackaged pilot executable through `-AstronomicalPilotHost` and an absolute dedicated `-AstronomicalPilotRoot`. Use `-StagedToken` with a fresh profile for an adjacent-leg preview, `-Inbound` for the reverse leg, or omit the token to resume that profile. The pilot bundle is built with `VITE_REACH_ASTRONOMICAL_PILOT=1`. Web playback also requires the native pilot origin and explicit URL selector. For example:

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -AstronomicalPilotHost $builtExe `
  -AstronomicalPilotRoot $freshProfile -StagedToken 178 -Inbound
```

The host uses a dedicated `WebView2AstronomicalPilot` folder, `https://reach-astronomy.example` and a development metric key. It rejects a WebView2 profile override for pilot launches. The staged window is outside the native production reset path. The isolated V17 WebView2 reset test passed with an actual J0313-1806 pilot payload seeded under the Stage 3 key next to the V17 fixture key. After reset and WebView2 restart, the V17 checkpoint restarted at Earth and the calibrated bytes were retained. Installed state was outside this fixture.

A single-window J0313-1806 smoke confirmed ordinary close, reopen, process termination after a checkpoint write, and a further reopen at the same observation. It persisted only the pilot key. Native smoke receipt (`native-results-smoke.jsonl`).

The final host selected token 178 inbound, recorded the normal Bullet Cluster to J0313-1806 departure and resolved its 2.563e23 km active leg. The native mismatch fixture rejected separate metric and version substitutions and preserved both input records. Numeric token checkpoint (`native-results-token.jsonl`) / Mismatch results (`native-results-mismatch.jsonl`).

### Single-window capture and performance

The native 1280 x 720 WebView2 batch completed 30 matched cases per mode. It covered all five objects in both directions, with one approach, one observation and one departure seed per direction. Captures use archived V17 phase seeds translated to the development metric by the test harness. They include motion during the holds and are taken at comparable times rather than precisely synchronized animation frames. The paired index includes the existing binary/accretion, Ly-alpha, transient, lensing and quasar scenes. The test harness compares V17 and the calibrated metric on the same local host and bundle. Capture comparison (`stage3-capture-comparison.html`).

Capture inspection exposed repeated mutation of the cached Cygnus distance rows by the existing body-card renderer. The growing card eventually scaled down to a sliver. The renderer now gets its own row array on each update. The calibrated Horseshoe card also drops the superseded image metadata distance and redshift rows while preserving its caption and image path. The eight follow-up native hold checks passed in both directions and both metrics. All eight averaged 30 FPS warm; Cygnus retained one navigation row and a readable card, and the calibrated Horseshoe omitted the superseded values. The gallery uses the refreshed observation images. Card and composition recheck (`native-results-card-recheck.jsonl`).

| Native sample | V17 | Calibrated |
|---|---:|---:|
| Warm FPS across all matched cases | 30.00 | 30.00 |
| Warm p95 / p99 / worst submitted-frame gap | 33.4 / 33.5 / 38.9 ms | 33.4 / 33.5 / 39.0 ms |
| Cold FPS across all matched cases | 29.61 | 29.59 |
| Cold p95 / p99 / worst submitted-frame gap | 33.4 / 100.0 / 194.5 ms | 33.4 / 105.5 / 266.6 ms |
| Observed JavaScript heap | 112.4 to 517.5 MiB | 112.5 to 440.3 MiB |
| Local-storage write p95 / worst | 0.1 / 0.1 ms | 0.1 / 0.2 ms |
| Sampled GPU-wide utilization, RTX 4080 SUPER | 3% to 45% | 3% to 48% |

Each mode supplied about 117 seconds of warm submitted-frame intervals, including about 96 seconds in observations, and about 91 seconds of cold intervals. The calibrated observation-only warm p99 was 38.8 ms, compared with 33.5 ms in V17. The host process sample was 56.7 MiB working set and 17.6 MiB private memory, excluding WebView2 children. The largest cold gap in each mode was the outbound Cygnus approach sample. The test measures WebGL submission cadence and sampled GPU utilization. GPU execution time, persistence flush time and total process-tree memory were not measured. Native aggregate (`stage3-native-summary.json`) / Raw matched measurements (`native-results-final-matched.jsonl`).

The cold Cygnus outlier repeated on the first approach in a fresh profile: 194.5 ms in V17 and 272.2 ms calibrated. Three reloads in each process returned to 111.1 to 116.7 ms. Synchronous pagehide dispatch through checkpoint serialization and storage took at most 0.3 ms in this follow-up. That measurement does not capture shader preparation, first-time resource initialization or disk flush time, so the source of the additional first-arrival gap is still open. Cold repeat and checkpoint overhead (`native-results-cold-repeat.jsonl`).

### Physical panorama

The first authorized native batch opened 1920 x 1080, 2560 x 1440 and 3840 x 2160 render surfaces. Native diagnostics recorded all three advancing under one panorama session with a primary and two followers. That run stopped before per-destination validation because the harness compared the primary's human-readable destination label to the followers' phase enum. Its native close delivered the checkpoint event and closed all three windows. First panorama topology (`panorama-results.jsonl`).

The corrected, separately authorized batch completed 12 restorations under one native host session. It covered all five observation states in both directions, an outbound J0313-1806 cruise and an inbound J0313 departure. All 48 snapshot sets agreed on target, countdown phase and destination across the three displays. The largest concurrently sampled sequence spread was one frame. The gallery contains three monitor captures for each restored state. Panorama captures (`stage3-capture-comparison.html`) / Raw panorama evidence (`panorama-results-corrected.jsonl`).

| Render surface | Submitted FPS | P95 | P99 | Worst |
| --- | ---: | ---: | ---: | ---: |
| 1920 x 1080 follower | 30.07 | 33.4 ms | 38.9 ms | 77.8 ms |
| 2560 x 1440 primary | 30.06 | 33.4 ms | 33.4 ms | 33.5 ms |
| 3840 x 2160 follower | 30.07 | 33.4 ms | 33.6 ms | 77.9 ms |

Each surface had about 58 seconds of post-attachment intervals. GPU-wide utilization samples were 8% to 46%. This is the calibrated native panorama result. Matched V17 measurements in this stage use the single-window run. The reference physical panorama from V17 integration targeted 30 FPS with different encounter and timing samples. The calibrated batch checks sampled synchronization and phase consistency across a physical topology. It does not measure display scanout, GPU execution duration, or weaken the 30 FPS target. Panorama aggregate (`stage3-panorama-summary.json`) / [V17 integration](REACH-V17-INTEGRATION-RESULTS.md).

## V17 regression

- Full accelerated replay matched the accepted receipt. Coverage was 250 unique destinations, 498 directed legs, 2,573 restorations, 1,876 spatial restorations, 14 high-total cases, 10,000 accumulated round trips, and versioned storage isolation. Its route SHA-256 is `e55c24836eb2e7638265959c0e03d06ddc210f9185ec3cb611cda0dc322f7e42`. The jump SHA-256 is `f53333bd8f493fcf8bd46768a006104404a51371e159613f95ea26c6be81f265`. The accepted timing and final odometer fields matched. Replay receipt (`stage3-final-replay/cycle-result.json`).
- Stage 1 passed 55 independently tabulated cosmology comparisons, 49 unit pairs, invalid inputs and the original five fixtures. Stage 2 passed its 24 restore/continue cases, extreme-coordinate and split-distance checks, exact 1 km increments, and 100,000 repeated voyages. Universe typecheck and the existing 250-stop information card suite passed.
- The Release host build passed with the known WindowsBase and WinForms DPI warnings. The offline Vite build passed with the existing large chunk warning. The PowerShell launcher parsed and located the development assembly flag. The default sandbox prevented Vite's path-discovery child process. Building in the authorized evidence output folder succeeded with escalation.

## Proposed wider migration batches

1. Resolve lens and source-plane identity for the remaining lensed encounters and extend the same component/card data path.
2. Resolve redshift-based fixed anchors and field/host choices for the remaining deep scenes, including other extended structures where the navigation waypoint and footprint differ.
3. Adopt source-vetted direct stellar and binary distances, then resolve galaxy-member depth and nearby host proxies before changing visual galaxy orientation.
4. Treat Solar System ephemerides as their own work package. After the catalogue is accepted, recompute the complete route with one approved metric and review any production lifecycle separately.

## Stage 3 source inventory

| Repository | Files |
|---|---|
| Universe, added | `src/reach/ReachPilotAstronomy.ts`, `src/reach/ReachPilotRoute.ts` |
| Universe, modified | `src/main.ts`, `src/ui/UI.ts`, `src/reach/JourneyState.ts`, `src/reach/ReachDestinations.ts`, `src/reach/ReachVoyageDirector.ts` |
| Screensaver, modified | `Program.cs`, `Application/ReachWebApplication.cs`, `DeveloperTools/Launch-DestinationJump.ps1`, `Persistence/JourneyResetSelfTest.cs`, `development/REACH-DEVELOPMENT-ROADMAP.md` |
| Screensaver, added | `development/REACH-V17-REMEDIATION-01-STAGE-3.md` |

Owner and Aster review is required before any wider migration or Git commit.
