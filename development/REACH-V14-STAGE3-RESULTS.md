# Reach V14 Stage 3 results

November 29, 2026. Isolated development build for owner and Aster review.

Stage 3 adds Boötes Void, Sloan Great Wall, Hercules A, 3C 273, J0313-1806 and NGC 1275 to the review build. The cumulative fixture contains **179 destinations and 356 directed legs**. Sunburst Arc is its provisional turnaround, and M87* remains a permanent destination. The nine accepted V14 encounters are retained, and all 164 V13 destination identities and numeric jump mappings match the accepted registry. [Destination audit](REACH-V14-DESTINATION-AUDIT.md) / [Stage 2 results](REACH-V14-STAGE2-RESULTS.md)

Pass `Bootes`, `Sloan`, `HerculesA`, `3C273`, `J0313` or `NGC1275` to the isolated jump launcher. Use `TurnSunburst`, `TurnQuipu` or `TurnJ0313` to compare the endings. Each comparison runs straight from Earth to the selected endpoint and reverses there. The launcher uses an eight-second approach by default, full authored observation holds and review departures. Escape dismisses the review host. Its profile, settings and fullscreen mutex are separate from installed V13. [Stage 3 launcher](../artifacts/v14-stage3/Jump-V14Stage3.ps1)

## Encounter treatments

| Encounter | Presentation | Hold |
| --- | --- | ---: |
| Bootes Void | Approach through a populated rim, cross into a broad underdensity, and retain sparse galaxy tracers against the distant far wall. The two boundaries and interior use the same procedural population. The survey is schematic. | 46 s |
| Sloan Great Wall | Start nearly edge-on to a long ridge and rise over it to show the breadth of the sheet. Galaxy groups populate the sheet and taper at its finite edges. Quipu remains a chain with separated branches. | 46 s |
| Hercules A | Follow the radio axis from the optical host toward the tilted internal rings, then widen to show both lobes. The ridges and subdued lobe envelopes share a false-color radio view. | 45 s |
| 3C 273 | Start on a glare-dominated quasar. A simulated coronagraphic transition reveals the diffuse host and the bright knots beyond the fainter inner jet. The camera then follows the one-sided optical structure. | 47 s |
| J0313-1806 | Establish the pointlike nucleus and early epoch, reveal the offset H-beta shell in false color, then pull back around the whole field before departure. This supplies the alternative deep turnaround. | 49 s |
| NGC 1275 | Move across warm ionized threads around the Perseus A host. Individual curved bundles separate in depth and remain visible in the wide field. | 44 s |

## Route and verification

| Encounter | Adopted route anchor | Outbound neighbors in the cumulative fixture |
| --- | --- | --- |
| Bootes Void | 222.945833, +45.795556 deg, 215 Mpc | Quipu / Abell 3376 |
| Sloan Great Wall | Representative survey anchor, 174.0, -1.5 deg, 310 Mpc | Abell 3376 / Hoag |
| Hercules A | 252.783917, +4.992589 deg, 615 Mpc | Einstein Cross / NGC 4522 |
| 3C 273 | 187.277875, +2.052389 deg, 628 Mpc | Stephan's Quintet / Cartwheel |
| J0313-1806 | 48.432667, -18.110111 deg, 3,924 Mpc | Supernova Refsdal / Tadpole |
| NGC 1275 | 49.950667, +41.511697 deg, 71 Mpc | Abell 1367 orphan cloud / NGC 4532 |

For J0313-1806 the card gives about 13.1 billion years of light travel, while the route uses 12.8 Gly under the legacy Horseshoe convention. This coordinate is a scene distance for the odometer. The 1,170 pc framing scale is local to the encounter. Bootes and Sloan use compressed 24 Mpc framing radii for their schematic views. Final placement is open for deeper-route review. [Route fixture](../artifacts/v14-stage3/evidence/checkpoints.json)

- The compact route completed **14** directed legs. **120** sampled cruise, observation and departure checkpoints restored and continued with matching pose, phase and odometer in both directions. The five Stage 2 scenes, four Stage 1 scenes and complete 164-stop V13 subsequence retained their mappings. [Stage 3 replay](../artifacts/v14-stage3/evidence/reconstruction.log)
- All three turnaround routes reversed direction and ran two directed legs back to Earth. Each candidate restored and advanced its cruise, observation and departure, for **nine additional restores**. A deep preview bound accommodates J0313-1806 and its incoming and outgoing flight positions. [Turnaround replay evidence](../artifacts/v14-stage3/evidence/checkpoints.json)
- The alternate ending uses the same passage through the observation pose at the instant direction reverses. The return label changes while the authored camera continues across the scene. J0313-1806 adds a very long modeled leg even though cruise time uses the same interstellar timing band as the other two choices. Sunburst remains the provisional endpoint in the cumulative fixture. [Review route and camera](../artifacts/v14-stage3/Universe/src/reach/ReachVoyageDirector.ts)
- The arrival fixture passed **24 handoffs** across both directions at the eight-second review clock and ordinary voyage timing. At the boundary, the same point object remained active with unchanged opacity and field of view. The largest consecutive target displacement was **0.061 px** at 2560 x 1440 and the apparent scale changed by at most **0.057%**. The final approach pose and first authored observation pose matched within floating-point tolerance. [Arrival samples](../artifacts/v14-stage3/evidence/arrival-continuity.json)
- The retained Stage 2 fixture passed **100 restores and 344 directed legs**. The cumulative Stage 3 fixture also confirmed the accepted Stage 1 and Stage 2 stop objects survive the insertions in sequence. [Stage 2 replay](../artifacts/v14-stage3/evidence/retained-stage2.log)
- The V13 integration regression passed for **164 destinations and 326 directed legs**, including 1,518 reconstruction samples and the 830 spatial reconstruction samples reported by the fixture. [V13 regression](../artifacts/v14-stage3/evidence/v13-regression.log)

The turnaround choices end on three different beats. Sunburst Arc closes on repeated images in the lens arc. Quipu uses the scale of the pullback and its branching chains. J0313-1806 builds from a single early-universe nucleus to the emission-line shell, then uses the wider shot as the lead-in to the return cruise. [Turnaround launcher](../artifacts/v14-stage3/Jump-V14Stage3.ps1)

## Single-display review

The isolated 2560 x 1440 browser run produced **64 captures** across approach, observation and departure in both directions, plus four comparison controls. Each information card stayed within bounds and retained its size and position throughout the sampled hold. The H-beta shell was checked using checkpoints regenerated after the astrometric correction. An earlier checkpoint had retained the old center and aimed outside the shell's frame. [Single-display board](../artifacts/v14-stage3/evidence/single-display-review.jpg) / [Card dimensions](../artifacts/v14-stage3/evidence/info-card-layout.json) / [Capture metadata](../artifacts/v14-stage3/evidence/browser-captures.json)

The Bootes density change reads across the sequence. The far wall is faint in the interior view. Sloan resolves from a narrow ridge into a broad sheet. Hercules A's internal rings and NGC 1275's thinnest filaments are easier to read at full capture size. The 3C 273 jet and J0313-1806 shell are visibly distinct after their respective glare and emission reveals. The deep quasar uses the inherited procedural background, which is denser than the set of directly observed structures around the object.

## Native panoramic review

The isolated Windows host used the physical 3840 x 2160, 2560 x 1440 and 1920 x 1080 displays. The panorama board places the captured WebView2 surfaces at their real relative offsets on an 8320 x 2160 virtual desktop. The single-display board gives larger views of the features that occupy the middle display. [Native panorama board](../artifacts/v14-stage3/evidence/native-panorama-review.jpg)

[Bootes Void](../artifacts/v14-stage3/evidence/bootes-review.jpg) / [Sloan Great Wall](../artifacts/v14-stage3/evidence/sloan-review.jpg) / [Hercules A](../artifacts/v14-stage3/evidence/herculesa-review.jpg) / [3C 273](../artifacts/v14-stage3/evidence/3c273-review.jpg) / [J0313-1806](../artifacts/v14-stage3/evidence/j0313-review.jpg) / [NGC 1275](../artifacts/v14-stage3/evidence/ngc1275-review.jpg)

The review saved **75 native captures** from cruise, observation and departure. All three displays reported the same shared frame sequence at every observation sample. Information cards were confined to the primary display. Outer displays mostly supply context. Some upper NGC 1275 threads reach the physical edge of the primary display in the wide shot. J0313-1806 completed the shell reveal and pullback, departed, and began the inbound cruise to Earth. [J0313-1806 turnaround run](../artifacts/v14-stage3/evidence/native-turnaround.log)

### Frame cadence

The capture host used an RTX 4080 SUPER with WebView2's D3D11 renderer, non-activating fullscreen windows and the established review flags for background throttling. The interval sample runs from first appearance of the point layer through release, including capture overhead. The largest cold-entry interval is the larger adjacent interval at creation on any display.

| Encounter | Mean FPS across displays | Worst p95 / p99 interval | Largest cold-entry interval | Points per display |
| --- | ---: | ---: | ---: | ---: |
| [Boötes Void](../artifacts/v14-stage3/evidence/native-bootes.json) | 29.87-29.89 | 33.4 / 38.9 ms | 216.7 ms | 13,902 |
| [Sloan Great Wall](../artifacts/v14-stage3/evidence/native-sloan.json) | 29.88-29.90 | 33.4 / 33.5 ms | 166.7 ms | 8,691 |
| [Hercules A](../artifacts/v14-stage3/evidence/native-herculesa.json) | 29.64-29.79 | 33.5 / 61.1 ms | 200.1 ms | 12,525 |
| [3C 273](../artifacts/v14-stage3/evidence/native-3c273.json) | 29.86-29.90 | 33.4 / 33.5 ms | 166.7 ms | 10,796 |
| [J0313-1806](../artifacts/v14-stage3/evidence/native-j0313.json) | 29.90-29.92 | 33.4 / 38.9 ms | 161.2 ms | 11,002 |
| [NGC 1275](../artifacts/v14-stage3/evidence/native-ngc1275.json) | 29.89-29.93 | 33.4 / 33.5 ms | 161.1 ms | 15,080 |

The visits averaged near the 30 FPS target. The longest cold-entry interval was 216.7 ms during the Boötes run, whose hold overlapped the single-display capture. Hercules A had the highest sustained interval tail. Cold-entry intervals for those two visits exceeded the 172.3 ms peak in the comparable Stage 2 runs. The review captured complete visits with full holds. Continuous cumulative voyage cadence remains unmeasured. [Stage 2 baseline](REACH-V14-STAGE2-RESULTS.md#physical-three-monitor-performance)

Every scoped point layer detached and disposed its geometry and material after departure. WebGL contexts stayed live, the test journey stores remained empty, and the observation samples recorded zero external resource URLs. TypeScript, the offline bundle and the isolated native Release build passed. Vite's chunk size advisory, the WindowsBase reference warning and the WinForms DPI warning remain. [Typecheck](../artifacts/v14-stage3/evidence/typecheck.log) / [Web build](../artifacts/v14-stage3/evidence/web-build.log) / [Native build](../artifacts/v14-stage3/evidence/native-build.log)

## Source and attribution

- [ReachV14Stage3.ts](../artifacts/v14-stage3/Universe/src/reach/ReachV14Stage3.ts) defines the scene anchors, cards, observation paths and holds. [ReachV14Stage3Samples.ts](../artifacts/v14-stage3/Universe/src/reach/ReachV14Stage3Samples.ts) generates the six original seeded point scenes. [ReachStage1View.ts](../artifacts/v14-stage3/Universe/src/reach/ReachStage1View.ts) reuses the existing point renderer and adds the radio, glare and line-emission fades.
- [ReachStage1.ts](../artifacts/v14-stage3/Universe/src/reach/ReachStage1.ts), [ReachVoyageDirector.ts](../artifacts/v14-stage3/Universe/src/reach/ReachVoyageDirector.ts), [JourneyState.ts](../artifacts/v14-stage3/Universe/src/reach/JourneyState.ts) and [main.ts](../artifacts/v14-stage3/Universe/src/main.ts) connect the scoped routes, camera and reconstruction and keep the fixed card and panorama phase behavior. [Native review entry point](../artifacts/v14-stage3/Screensaver/Program.cs)
- Bootes uses the survey center and underdensity described by Kirshner and collaborators. Sloan uses the long, limited equatorial survey region described by Gott, Juric and collaborators and the SDSS coverage. Both scenes use authored tracers and schematic geometry. [Bootes survey](https://articles.adsabs.harvard.edu/pdf/1987ApJ...314..493K) / [ICRS position](https://simbad.idia.ac.za/simbad/sim-id?Ident=%403559437) / [Sloan survey and maps](https://www.astro.princeton.edu/universe/) / [SDSS DR6 wall analysis](https://academic.oup.com/mnras/article/400/1/183/1068572)
- Hercules A uses the Hubble/VLA host-to-lobe proportions and asymmetric radio rings. Credit NASA, ESA, STScI and NRAO. The internal depths and radio palette are illustrative. [Hubble/VLA morphology](https://science.nasa.gov/asset/hubble/a-multi-wavelength-view-of-radio-galaxy-hercules-a/) / [Host position](https://science.nasa.gov/asset/hubble/compass-and-scale-image-of-hercules-a/)
- 3C 273 uses the host recovery demonstrated with Hubble/STIS and the resolved optical jet beginning around 12 arcseconds from the nucleus. Its one-sided geometry and large-scale axis are informed by those observations. Credit NASA, ESA, STScI and the STIS and optical jet teams. [Coronagraph study](https://arxiv.org/abs/2402.09505) / [Optical knot observations](https://www.nature.com/articles/365133a0) / [Jet angle and extent](https://ned.ipac.caltech.edu/level5/March02/Courvoisier/Cour6.html) / [Astrometry](https://simbad.u-strasbg.fr/simbad/sim-id?Ident=3c+273)
- J0313-1806 uses the discovery position and redshift measured by Wang and collaborators and Wolf and collaborators' JWST/NIRSpec H-beta detection on roughly 1.8 kpc scales. The volume has original clumpy geometry and no resolved accretion disc. The scene makes no claim about the shell's origin. [Discovery](https://arxiv.org/abs/2101.03179) / [H-beta shell study](https://arxiv.org/abs/2512.15881)
- NGC 1275 uses the optical structure reported by Fabian and collaborators. Credit NASA, ESA and the Hubble teams. Filament bundle positions and line-of-sight separations are authored. [Optical filament study](https://www.nature.com/articles/nature07169) / [Observational field](https://esahubble.org/images/heic0817a/) / [Astrometry](https://simbad.idia.ac.za/simbad/sim-ref?bibcode=1983Natur.306...41D&simbo=on)

The six new encounters use original procedural artwork. The offline public asset inventory matches Stage 2. Credits and references belong to the documentation. [Review package attribution](../artifacts/v14-stage3/host/ATTRIBUTION.md) / [Source and asset scope](../artifacts/v14-stage3/evidence/source-scope.json)

## Owner data preservation

The before and after checks matched for the installed V13 payload, sampled journey and settings fingerprints, reset markers, Windows screensaver selection and the rollback checkpoint archive. Each rollback copy matched the saved 101-file recovery manifest. The source and review host for this stage are in `artifacts/v14-stage3`. [Integrity results](../artifacts/v14-stage3/evidence/owner-integrity.log)

**STOP FOR OWNER/ASTER REVIEW.**
