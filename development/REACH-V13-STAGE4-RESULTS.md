# Reach V13 Stage 4 results

November 28, 2026. Isolated review for the owner and Aster.

The cumulative review route contains **164 unique destinations and 326 directed round-trip legs**. It retains the fifteen earlier V13 destinations, the 144 V12 identities and every V12 numeric jump token. M87* remains the turnaround. Earlier camera corrections remain in the fixture. M49 remains open for owner visual review. [Isolated jump launcher](../artifacts/v13-stage4/Jump-V13Stage4.ps1)

## SMC X-1 photosphere

The owner photographs show a porous blue disc with orange material visibly cut away at the limb. The broad pattern of blue knots comes from the original 10,100 donor surface samples. Still photographs cannot assign a depth to individual bright points. The Stage 3 shader was drawing all donor samples additively with depth writes disabled. Its ray/sphere test acted on the orbiting source and disc samples only, so the donor could eclipse the orange source without blocking unrelated star sprites.

The standard BodyRenderer stellar model is a km-space celestial body with solar granulation, separate corona and body LOD. SMC X-1 draws its subparsec shot on the far sky sphere. Reusing the standard body would require a new astronomical body, display-depth plumbing and a more expensive surface shader. The local correction adds one limb-darkened opaque mesh at the original 0.40-radius silhouette. It shares the camera-relative projection and depth transform with the binary points. The donor points now contribute only subdued near-side surface mottling. The original orbit, warped disc, optically thin extension and analytic eclipse taper remain in place. Catalogue and generated star sprites can use their measured radial order through the binary layer during this encounter. Their ordinary sky depth still applies elsewhere.

Layer isolation at the same Stage 3 pose changed 37,679 interior pixels when donor points were hidden. Hiding the catalogue and generated-star layers then changed another 57 pixels above the 18-level threshold. Those counts describe the controlled frame. Individual points in the photographs have unknown depth. In a second test, the real stellar-sprite shader drew probes at known depths. The in-silhouette background probe went from a 231-level green-channel gain to zero. The foreground probe and a background probe outside the limb stayed visible. The timed native pass and paired browser frames covered ingress, conjunction, egress, warp and departure. At conjunction the blue photosphere stayed solid while orange material outside the limb remained visible. [Depth probes and layer isolation](../artifacts/v13-stage4/evidence/smc-depth-diagnostics.jpg) / [Probe measurements](../artifacts/v13-stage4/evidence/smc-depth-pixels.json) / [Orbital comparison](../artifacts/v13-stage4/evidence/smc-orbital-comparison.jpg)

## Stage 4 encounter verdicts

| Destination | Review verdict |
| --- | --- |
| FRB 20200120E | **Recommend acceptance.** The host cluster reads first. An open astrometric marker draws the eye to the off-centre burst position. Two gradual, low-intensity pulses replay radio detections without a global flash. G1 and M31's recurrent nova provide the controls. |
| Circinus water masers | **Recommend acceptance.** An oblique, dusty disc gives way to groups of red and blue maser spots. The oppositely shifted sides mark disc rotation. The more dispersed spots trace the wider outflow above and below the warp. |
| Boomerang Nebula | **Recommend acceptance.** A narrow warm optical waist stays registered inside a broad, cooler molecular envelope. A direct Eta Carinae comparison separates this nested optical and CO read from the paired Homunculus lobes. |
| Fermi Bubbles | **Recommend acceptance.** Two subdued gamma-ray lobes emerge along Galactic north and south on either side of a warm stellar plane. M82 and Fornax A form external jet/outflow controls. The added field is a single point draw, 7,500 lobe samples, no full-screen pass and no extra texture. |
| NGC 4550 | **Recommend acceptance.** The two color-coded stellar populations share the same disc volume. Moving markers on common radii show their opposite directions. The card identifies both the spectral colors and accelerated motion as illustrative. Needle provides an ordinary edge-on control. [Timed counterrotation capture](../artifacts/v13-stage4/evidence/ngc4550-counterrotation.gif) |

[Comparison board](../artifacts/v13-stage4/evidence/stage4-comparisons.jpg) / [Both directions](../artifacts/v13-stage4/evidence/outbound-and-return.jpg) / [Native presentation refinements](../artifacts/v13-stage4/evidence/stage4-refinements.jpg)

## Adopted positions and route placement

| Stop and alias | ICRS RA, Dec in degrees | Adopted distance | Outbound neighbors | Approximate leg lengths in / out | Hold |
| --- | --- | --- | --- | --- | ---: |
| Boomerang Nebula, IRAS 12419-5414 | 191.19205, -54.52037 | 1.53 kpc | Ring Nebula / A0620-00 | 6.58 / 6.21 kly | 37 s |
| Fermi Bubbles | 266.40510, -28.93618 | 8.25 kpc to the Galactic centre | Sagittarius A* / Sagittarius tidal stream | 0.18 / 60.22 kly | 39 s |
| FRB 20200120E, host [PR95] 30244 | 149.47791, +68.81690 | 3.60 Mpc | M81 / NGC 4449 | 66.87 kly / 6.58 Mly | 38 s |
| Circinus nucleus, ESO 97-G13 | 213.29146, -65.33922 | 4.20 Mpc | NGC 5253 / Black Eye Galaxy (M64) | 7.68 / 21.73 Mly | 39 s |
| NGC 4550, VCC 1630, UGC 7757 | 188.87746, +12.22081 | 16.50 Mpc | M60-UCD1 / Virgo A | 1.97 / 1.13 Mly | 40 s |

These lengths are route-model estimates from rounded adopted distances. The nominal midpoint for the twenty affected directed legs is 570 seconds within the 240-900 second production cruise band. The Fermi stop uses the Galactic centre as its scene origin. Its short leg from Sagittarius A* reflects the two adopted model distances for the same Galactic region. [Placement and timing data](../artifacts/v13-stage4/evidence/checkpoints.json)

## Playback, continuity and compatibility

The compact fixture verified all 12 legs and reconstructed 90 checkpoints during arrival, observation and departure in both directions. The cumulative fixture traversed 326 legs and preserved the entire Stage 3 route as an ordered subsequence. A separate Stage 3 replay passed 316 legs and 90 checkpoint reconstructions. The cumulative test independently compared the 144 production identities and tokens against the accepted registry, rejected cross-stage tokens, and checked that production cannot load the review checkpoints. [Route test](../artifacts/v13-stage4/tools/test-stage4.mjs) / [Results](../artifacts/v13-stage4/evidence/stage4-regression.log) / [Stage 3 replay](../artifacts/v13-stage4/evidence/stage3-replay.log)

All 80 scripted and all 80 live rendered arrival boundaries passed across twenty encounters, two directions and two clocks. The review clock used 8-second legs and the production-clock checks used the 570-second nominal cruise. The scripted test compared the exact end of flight to observation progress zero and measured consecutive 30 Hz samples. The worst exact-end rotation was under 0.000003 degrees. In the live browser the largest one-frame target shift was 0.130 px at 2560 x 1440, orientation changed by at most 0.010 degrees and target scale by 0.111%. Field of view stayed at 50 degrees. The resident encounter draw, point count, opacity, cloud slots and geometry count held across each boundary. [Regression source](../artifacts/v13-stage4/tools/test-transitions.mjs) / [Scripted measurements](../artifacts/v13-stage4/evidence/transition-after.json) / [Rendered measurements](../artifacts/v13-stage4/evidence/rendered-boundaries-after.json)

The browser captured 60 Stage 4 views across arrival, observation and departure in both directions, plus eight existing comparison controls. Forty observation frames verified fixed card bounds and scale within a 0.25 px tolerance. The test profiles made no external page requests and held no owner journey data. [Browser captures](../artifacts/v13-stage4/evidence/browser-captures.json) / [Card measurements](../artifacts/v13-stage4/evidence/info-card-layout.json)

The V12 integration regression passed 144 stops, 286 directed legs, 1,142 checkpoint reconstructions and 24 Fireworks cases. Destination Jump passed all 144 numeric indices, 15 V12 direct and return queues and retained earlier trips. Journey, information-card and interstellar regressions passed. TypeScript, offline Vite and native Release builds passed. The build logs contain the large-chunk advisory, a local NuGet audit warning on the initial restore, and existing WindowsBase and DPI warnings. [V12 replay](../artifacts/v13-stage4/evidence/v12-regression.log) / [Jump checks](../artifacts/v13-stage4/evidence/destination-jump-regression.log) / [Journey checks](../artifacts/v13-stage4/evidence/journey-regression.log) / [Native build](../artifacts/v13-stage4/evidence/native-build.log)

## Native three-monitor performance

Six isolated native WebView2 visits ran on 3840 x 2160, 2560 x 1440 and 1920 x 1080 displays with one shared panorama clock and a single primary. The harness uses the same non-activating fullscreen review mode and frame cap as earlier stages. Native measurements cover outbound visits. Browser and route fixtures cover both directions. Screenshots were collected during these runs.

| Encounter | FPS range | Worst p95 / p99 / max | Cold entry (first pass / refined where repeated) | Points / point buffer bytes per view | Private MiB active / released | Adapter MiB before / active / released |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [FRB 20200120E](../artifacts/v13-stage4/evidence/native-frb20200120e.json) | 29.83-29.90 | 33.4 / 39.0 / 161.1 ms | 188.9 / 161.1 ms | 15,830 / 569,880 | 3,026 / 3,051 | 5,208 / 7,000 / 7,009 |
| [Circinus masers](../artifacts/v13-stage4/evidence/native-circinusmasers.json) | 29.88-29.90 | 33.5 / 34.3 / 139.1 ms | 139.1 ms | 10,204 / 367,344 | 2,980 / 2,974 | 4,990 / 6,906 / 6,750 |
| [Boomerang Nebula](../artifacts/v13-stage4/evidence/native-boomerang.json) | 29.85-29.92 | 33.4 / 33.5 / 155.6 ms | 150.0 / 155.6 ms | 20,590 / 741,240 | 3,226 / 3,153 | 5,260 / 7,071 / 7,063 |
| [Fermi Bubbles](../artifacts/v13-stage4/evidence/native-fermi.json) | 29.86-29.94 | 33.4 / 39.0 / 155.6 ms | 161.2 / 155.6 ms | 16,200 / 583,200 | 3,264 / 3,117 | 5,228 / 7,063 / 7,065 |
| [NGC 4550](../artifacts/v13-stage4/evidence/native-ngc4550.json) | 29.86-29.93 | 33.4 / 33.5 / 144.5 ms | 144.5 ms | 18,880 / 679,680 | 3,236 / 3,185 | 5,315 / 7,181 / 7,185 |
| [SMC X-1](../artifacts/v13-stage4/evidence/native-smcx1.json) | 29.82-29.92 | 33.4 / 33.5 / 138.9 ms | 138.9 ms | 19,190 / 690,840 | 3,245 / 3,145 | 5,340 / 7,040 / 7,047 |

Across the 18 native views, mean cadence was 29.82-29.94 FPS. The final 161.1 ms cold-entry maximum compares with 72.3 ms in Stage 1, 111.2 ms in Stage 2 and 127.8 ms in Stage 3. Cold entry is the longer interval immediately leading into or following the first active render. [Stage 3 benchmark](REACH-V13-STAGE3-RESULTS.md#native-three-monitor-validation)

The larger native spikes line up with first use of the encounter draw in fresh WebView2 processes. The browser repeated all five encounter layers three times in a single context. Its initial maximum adjacent interval was 111.0 ms. The second and third passes peaked at 33.4 ms. The repeat check recorded CPU submission time as a separate measure. This shows the behavior of the warm test context. Native timing does not isolate shader compilation, buffer upload, driver work or combined display scheduling. [Repeated entries and residency](../artifacts/v13-stage4/evidence/repeat-residency.json)

All 18 native point layers detached and disposed their geometry and material. The SMC X-1 surface adds 155,072 vertex and index bytes per view and also detached and disposed on all three displays. Scoped bytes returned to zero at release. Repeated browser visits returned to the same settled geometry count by encounter (43). GPU readings include the whole adapter, including the desktop and driver pools. Private MiB covers the native host and its WebView2 descendants. The three-screen captures and per-target records include the observed card and context checks. These short visits establish observed cadence and disposal. Sustained native playback of the full itinerary and the owner's room-light review remain outside these measurements. [Three-monitor captures](../artifacts/v13-stage4/evidence/native-panorama-review.jpg)

## Independent sources and licensing

The new fields are original, seeded procedural geometry. The SMC X-1 mesh is original and uses no new imaging or texture. The 50 existing offline data and asset files matched the internal Stage 3 package byte for byte. Historical licensing and package attribution remain in place. Attribution appears here and in the package documentation. [Source scope](../artifacts/v13-stage4/evidence/source-scope.json) / [Assets](../artifacts/v13-stage4/evidence/offline-assets.json) / [Attribution](../artifacts/v13-stage4/host/ATTRIBUTION.md)

- FRB 20200120E uses the interferometric source position in M81's old cluster. The delay, color and localization circles are illustrative. [Discovery and localization](https://www.nature.com/articles/s41586-021-04354-w) / [Precise coordinates](https://pmc.ncbi.nlm.nih.gov/articles/PMC11757153/)
- Circinus follows the radio position of the maser centre and the distinction between the warped 0.11-0.40 pc disc and the roughly 1 pc outflow. The displayed velocity groups are illustrative. [VLBI study](https://arxiv.org/abs/astro-ph/0302533) / [ALMA position and host context](https://doi.org/10.1051/0004-6361/202243535)
- The Boomerang Nebula follows the visible hourglass and the extended ultracold CO structure. [SIMBAD position](https://simbad.u-strasbg.fr/simbad/sim-id?Ident=IRAS+12419-5414) / [ALMA observations](https://arxiv.org/abs/1703.06929)
- Fermi Bubbles adopts the Galactic centre anchor and lobe scale. The volume is an interpretation of a projected gamma-ray map. [Fermi-LAT discovery](https://arxiv.org/abs/1005.5480) / [NASA scale reference](https://www.nasa.gov/universe/nasas-fermi-telescope-finds-giant-structure-in-our-galaxy/)
- NGC 4550 uses the catalogue centre and observed overlap of the two counterstreaming discs. Its distance is a rounded Virgo estimate. [Position](https://simbad.cds.unistra.fr/simbad/sim-id?Ident=NGC+4550) / [Spectroscopic study](https://ntrs.nasa.gov/citations/19930032141)

Installed V12 still matched all 100 package entries. Both rollback copies matched their full 100-entry manifests. Archive, Windows screensaver selection, installed settings and live journey fingerprints matched before and after the tests. The review host and browser used separate profiles and state roots. Stage 4 remains isolated. [Owner integrity before](../artifacts/v13-stage4/evidence/owner-integrity-before.json) / [Owner integrity after](../artifacts/v13-stage4/evidence/owner-integrity-after.json)

**Stop for owner and Aster review.**
