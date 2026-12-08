# Reach V17 Remediation 01 - Stage 3B

December 8, 2026. Aster accepted the Stage 3 development pilot, including the five scientific records, split coordinate use, native persistence, panorama synchronization and V17 regression evidence. Stage 3B investigates the remaining Cygnus X-1 cold-arrival finding.

The original 77.7 ms calibrated penalty did not repeat systematically. Ten fresh-profile pairs put the calibrated-minus-V17 median at 5.6 ms. The common cold cost includes synchronous first use of the black-hole lensing program. The card correction uses light-years first for Cygnus X-1 and removes its duplicate legacy distance fact from the calibrated card.

Local evidence is identified by its filename or relative path within the retained stage evidence folders. These artifacts are held outside Git.

## Controlled native reproduction

The original Stage 3 repeat measured 194.5 ms in V17 and 272.2 ms calibrated. It used one fresh profile per metric, ran V17 first and took screenshots during its cold approach run. The three same-process reloads in each metric were 111.1 to 116.7 ms. The original pair cannot estimate repeatability or control for execution order. Original Stage 3 samples (`native-results-cold-repeat.jsonl`).

The baseline uses the archived Stage 3 host and JavaScript bundle in a writable copy. Both metrics use the same native executable, bundle and outbound SN 1006 to Cygnus checkpoint. WebView2 was 158.0.4370.61. The viewport was 1280 x 720 at DPR 1 and the native rendering defaults were held fixed. The two seeds share camera, simulation and phase fields, with their respective metric and odometer data. Direct playback retains the normal observation-duration draw after the restored approach. The screenshot review compares composition and card content at nearby observation times. A harness-only bootstrap waits for the benchmark navigation so the default Earth opening cannot compile scene programs before measurement. The baseline exposes the app instance solely to label frame phase and frame system. Each independent profile starts a new host process. Each reload repeats the same checkpoint in that process. Each fresh-process control reopens that already exercised profile. Pair order alternates by trial. The native probes issued no captures during the measurements.

The direct cold metric is each trial's largest interval between draw-bearing animation-frame callbacks in its first 91 submissions. Warm cadence starts at submission 91. Observation-only intervals have two observation endpoints. Boot time is document time origin to first submission. Native startup is process spawn to reachable local WebView2 target. This separates the two elapsed-time domains from gaps between submitted frames. These measurements observe CPU-side WebGL submission, with no scanout or elapsed GPU execution measurement. The tables use median and nearest-rank percentiles. At 10 samples p95 equals the maximum.

### Direct approach checkpoint

| Session | Metric | Independent samples | Cold median ms | Cold p95 ms | Cold worst ms | Warm FPS | Warm p95 / p99 / worst ms | Observation p99 ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| fresh-profile | V17 | 10 | 291.7 | 400.1 | 400.1 | 29.90 | 33.4 / 33.5 / 77.8 | 38.9 |
| fresh-profile | Calibrated | 10 | 300.0 | 333.3 | 333.3 | 30.00 | 33.4 / 33.5 / 33.5 | 33.5 |
| fresh-process | V17 | 10 | 110.9 | 188.7 | 188.7 | 30.00 | 33.4 / 33.5 / 33.8 | 33.5 |
| fresh-process | Calibrated | 10 | 111.0 | 188.7 | 188.7 | 29.95 | 33.4 / 38.9 / 88.9 | 38.9 |
| warm-reload | V17 | 10 | 111.1 | 116.7 | 116.7 | 30.00 | 33.4 / 38.9 / 39.0 | 38.9 |
| warm-reload | Calibrated | 10 | 111.0 | 116.6 | 116.6 | 30.00 | 33.4 / 33.6 / 39.0 | 33.5 |

| Paired sample | Calibrated minus V17 median | p95 / worst calibrated increase | Largest V17 increase |
| --- | ---: | ---: | ---: |
| fresh-profile | 5.6 ms | 44.4 ms | 100.2 ms |
| fresh-process | 5.6 ms | 77.6 ms | 77.7 ms |
| warm-reload | -2.8 ms | 5.8 ms | 5.6 ms |

Before the card edits, the independent fresh-profile maxima, in pair order:

- V17 [ms] 288.9, 305.5, 283.4, 300.0, 294.4, 288.9, 266.6, 400.1, 272.2, 294.5.
- Calibrated [ms] 283.3, 288.9, 300.1, 300.1, 305.5, 333.3, 305.5, 299.9, 300.0, 272.3.
- Paired calibrated minus V17 [ms] -5.6, -16.6, 16.7, 0.1, 11.1, 44.4, 38.9, -100.2, 27.8, -22.2.

Median process-to-debugger time before the first document was 347 ms in V17 and 344 ms calibrated. Median document-to-first-submission time was 1,488.4 ms in V17 and 1,476.3 ms calibrated. Warm reload observation p99 was 38.9 ms in V17 and 33.5 ms calibrated. The worst observation-only calibrated interval was 88.9 ms in the fresh-process cohort. Its p99 was 38.9 ms, with the remaining cohorts at 33.5 ms. Checkpoint dispatch and synchronous storage took at most 0.4 ms across the baseline rows. Browser persistence flush is outside that measurement.

### After the final card change

| Session | Metric | Independent samples | Cold median ms | Cold p95 ms | Cold worst ms | Warm FPS | Warm p95 / p99 / worst ms | Observation p99 ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| fresh-profile | V17 | 10 | 269.5 | 300.0 | 300.0 | 30.00 | 33.4 / 33.5 / 33.7 | 33.7 |
| fresh-profile | Calibrated | 10 | 272.3 | 294.4 | 294.4 | 30.00 | 33.4 / 33.5 / 33.5 | 33.5 |
| warm-reload | V17 | 10 | 111.1 | 116.7 | 116.7 | 30.00 | 33.4 / 38.9 / 39.0 | 38.9 |
| warm-reload | Calibrated | 10 | 111.1 | 122.7 | 122.7 | 30.00 | 33.4 / 33.5 / 33.5 | 33.5 |

Final fresh-profile paired calibrated-minus-V17 maxima [ms] were 0.0, -16.7, 22.2, 5.6, -0.1, 5.7, -27.7, 0.0, 0.0, 22.3. Each final sampled calibrated card had one navigation row and omitted the superseded legacy distance fact. V17 retained its original distance rows. These runs use a rebuilt offline bundle, with the same binary and bundle for both metrics within the run. They check parity and frame cadence after the card correction. Final raw frame and card samples (`native-card-final-direct-card-final.jsonl`).

### Continuing adjacent-leg arrival

Each trial restored the real late SN 1006 departure and let the director enter the Cygnus system, cruise, and reach observation without reloading the document. The repeated fixture sets only this leg's duration to eight seconds in the isolated diagnostic bundle. The ordinary-duration control uses the production timing table with its random draw fixed to the lower endpoint. Both timing controls are confined to the harness.

| Cohort | Metric | n | Largest cruise interval median / p95 / worst ms | Frame handoff worst ms | Observation-entry worst ms | Observation p99 ms | Cruise length observed s |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 8-second fixture | V17 | 10 | 202.8 / 211.2 / 211.2 | 100.0 | 72.3 | 33.7 | 8.0, 8.0 |
| 8-second fixture | Calibrated | 10 | 200.0 / 205.5 / 205.5 | 100.0 | 66.7 | 39.0 | 8.0, 8.0 |
| Production duration | V17 | 1 | 200.1 / 200.1 / 200.1 | 94.4 | 33.4 | 33.5 | 240.0, 240.0 |
| Production duration | Calibrated | 1 | 211.2 / 211.2 / 211.2 | 94.4 | 61.1 | 33.5 | 240.0, 240.0 |

The opening five complete baseline pairs overlapped a CPU-only V17 replay, and pair 6 straddled its completion. The last four cold pairs ran after the replay and had a 2.8 ms median calibrated-minus-V17 gap. The final card matrix ran separately from the replay. Background activity was not a controlled experimental variable in the original Stage 3 result.

In the ordinary-duration pair, the largest gap occurred 131.84 seconds into V17 cruise and 131.85 seconds into calibrated cruise. The cruise interval covers the transition from departure into cruise and ends with the first observation frames. Local-frame handoff samples cover three adjacent submit intervals on either side of the first Cygnus-system submission. Observation entry uses roughly half a second before and after the phase boundary. The ordinary-duration comparison has one pair. Repeated adjacent-leg raw samples (`native-diagnostic-natural-short.jsonl`). Ordinary-duration raw samples (`native-diagnostic-natural-production-duration.jsonl`).

Individual before and after samples as CSV (`cold-gaps-by-trial.csv`).

Native baseline raw frames (`native-baseline-direct-matched.jsonl`). Native harness (`cold-matrix.mjs`). Summary method (`summarize-cold.py`).

## Attribution

**Proven by code.** In Universe, `ReachPilotAstronomy.ts` resolves scientific anchors and builds card distance rows once per module instance. Both metrics import the module in the matched bundle. Separate panorama documents each evaluate their own module once. Only the primary creates a journey store and director. `ReachVoyageDirector.makeLeg` uses `anchorFor` at departure and `JourneyState.parseReachJourney` uses it when validating an active saved chord at its recorded JD. Neither is the per-frame camera or odometer interpolation path. `reachUncalibratedV17Anchors` reuses fixed landmark and galaxy waypoints. Its bounded body evaluators re-evaluate at changed epochs when needed. A restored outbound Cygnus leg resolves the fixed SN 1006 landmark and a precomputed calibrated barycentre. The visible Cygnus system still evaluates its local ephemeris normally.

**Proven by code.** Cygnus X-1 is an ordinary V17 body destination in system `c89466`. It does not supply a `developerEncounter` to `ReachDeveloperEncounterView.prepareUpcoming`. The existing V15 asynchronous preparation path targets authored encounter programs. Its single-attempt gate and program reuse remain intact for eligible encounters. Cygnus never enters that path in either metric. Its binary renderables and lensing follow the common body renderer and engine path. The historical V15 correction established the value of early preparation for its measured point programs. It does not establish the same intervention for this body scene. [V15 audit](REACH-V15-COLD-ENTRY-AUDIT.md) and [V15 implementation and performance](REACH-V15-COLD-ENTRY-FIX-RESULTS.md).

The additional probe is confined to an isolated Vite build. It records bounded wall-clock samples for catalogue and distance resolution, fixed legacy anchor evaluation and isolated ephemeris calls, chord calculation, checkpoint parsing and director reconstruction, system lookup, body-renderable setup, V15 dispatch, card work, render submission and slow WebGL program, buffer and texture calls. The harness also records page long tasks, heap at the sample endpoint, checkpoint dispatch, and native process-to-debugger time. Timing spans can nest and should not be added together. Diagnostic transform (`stage3b-vite.mts`).

**Measured shared render cost.** In three paired traces per metric, the longest render calls before first submission reached 615.0 ms V17 and 609.4 ms calibrated. A WebGL `getProgramInfoLog` call inside each largest post-submission gap blocked for 176.7, 179.8, 175.0 ms in V17 and 228.5, 227.4, 221.9 ms calibrated. These are CPU wall times at a synchronous API boundary and include underlying driver/browser waiting. The itemized frames and spans show work outside that single call as well. The longest initial program-info waits reached 300.4 ms V17 and 293.3 ms calibrated before first submission. Warm reload program-info waits stayed at or below 6.7 ms. This identifies the common first-use render bottleneck. The bundled Three.js `WebGLProgram.onFirstUse` queries program diagnostics following `linkProgram`. The evidence also shows that reopening an already used profile retains much of the warm benefit, consistent with Chromium/ANGLE or driver caching. The responsible cache layer was not isolated.

| Fresh-profile diagnostics, 3 trials per metric | V17 | Calibrated |
| --- | ---: | ---: |
| Catalogue anchors per page | 0.6-0.8 ms | 0.6-0.7 ms |
| One distance resolution or endpoint calculation | 0.0-0.3 ms | 0.0-0.3 ms |
| Cached card-row construction, including first-use number formatting | 6.3-7.5 ms | 5.9-6.0 ms |
| Active leg legacy anchor / scientific chord | V17 geometry path | 0.1 ms / below 0.1 ms |
| Checkpoint parsing and validation | 1.4-1.5 ms | 1.5-2.0 ms |
| Director reconstruction | 3.9-5.0 ms | 3.8-4.4 ms |
| Binary system lookup / body renderables | below 0.1 ms / 0.5-0.7 ms | 0.0-0.1 ms / 0.4-0.5 ms |
| WebGL engine construction | 10.6-41.5 ms | 13.9-17.4 ms |
| Whole app construction | 717.8-763.1 ms | 709.4-730.7 ms |
| Largest measured buffer upload | 0.9 ms | 0.9 ms |
| Card rendering and layout update, worst logged | 0.9 ms | 0.7 ms |

No wrapped texture upload reported at least 0.5 ms in the three fresh direct traces. The startup and handoff probes do not quantify all texture decoding, GPU allocation, IPC or OS scheduling. The long-task timestamps place the substantial cold tasks around app initialization and render submission. Heap snapshots ranged from 123 to 212 MiB across the diagnostic direct samples. They do not establish GC pause timing, separate GPU memory, or total WebView2 process-tree memory.

In the fingerprint follow-up, V17 had largest post-submission gaps of 272.2, 261.1, 261.1, 272.3, 266.7 ms. The overlapping program queries cost 221.2, 217.0, 213.2, 222.6, 219.0 ms. The observed program labels and source fingerprints were `unspecified:1643:8d50ae9d; BlackHolePass:16822:208adc35 [uDiskTemp,uDiskBright,uRegionAngle,uTime,uSeed,uQuality]`.

In the fingerprint follow-up, the calibrated pilot had largest post-submission gaps of 261.2, 272.2, 266.6, 277.6, 261.2 ms. The overlapping program queries cost 218.1, 223.4, 223.2, 231.1, 214.9 ms. The observed program labels and source fingerprints were `unspecified:1643:8d50ae9d; BlackHolePass:16822:208adc35 [uDiskTemp,uDiskBright,uRegionAngle,uTime,uSeed,uQuality]`.

All 20 short continuing-voyage trials encountered a long query against the same vertex and fragment program fingerprints (`8d50ae9d` and `208adc35`). Each trial logged one such first-use query. It took 169.9-184.2 ms in V17 and 170.6-176.7 ms calibrated. The first local binary frame and the observation phase transition had smaller gaps. The follow-up identifies the fragment as `BlackHolePass` from the matching source fingerprint and its lensing uniforms. `App.updateLensing` enables that shared post-processing program when the hole is large enough in the local view. This locates a shared shader first-use stall inside cruise, separate from first-page startup and the calibrated chord.

The single original 77.7 ms difference cannot be assigned a retrospective cause. The matched data place most of the absolute delay in shared first-use rendering. The measured scientific path does not consume time on the scale of the original difference. The evidence does not support caching additional dynamic anchors or preparing a new class of shader during cruise for this pilot. No renderer or cruise preparation change was made. Raw attribution spans and WebGL calls (`native-diagnostic-direct-attribution.jsonl`). Program-source follow-up (`native-diagnostic-direct-program-fingerprints.jsonl`).

## Information-card regression

Universe's `ReachPilotAstronomy.reachPilotDistanceRows` now exposes a read-only outer array and read-only row tuples. `UI.reachDistanceRows` copies each pair into writable renderer-owned rows and is shared by the body, image and authored card paths. The Cygnus card presents about 7,241 light-years, retains 2.22 kpc as a secondary value and keeps the original parallax interval. The position, distance measurement, uncertainty and layout use the accepted Stage 3 inputs and rules.

`scripts/test-reach-info-card.mjs` calls the real `UI.updateReachInfo` rendering entry point with small document-field fixtures. It alternates 300 calibrated and 300 legacy refreshes for each of Cygnus and the Horseshoe. It checks stable rows and labels, shared catalogue and distance-row integrity, scientific precedence over the Horseshoe image metadata, suppression of the duplicate legacy Cygnus distance fact only in calibrated mode, the V17 legacy distance and image rows, the existing caption and the unchanged Cygnus physical-data rows. The original 250-destination distance and layout suite passes alongside it.

## Pilot, persistence and panorama

The targeted Node checks were `test-reach-astronomical-distance.mjs`, `test-reach-navigation-persistence.mjs`, `test-reach-journey.mjs` and the Stage 3 pilot fixture. Stage 1 passed 55 independent cosmology comparisons and 49 unit pairs. Stage 2 passed 24 paired reconstruct-and-continue cases, extreme coordinate and split-distance checks, exact 1 km increments and 100,000 trips. The Stage 3 pilot rerun covered 48 paired camera states across five destinations and both directions, plus the preceding SN 1006 departure fixture. There were zero parser rejections, equal V17 and pilot camera poses at restore and through four continuation steps, and passing Cygnus binary movement and Horseshoe lens/arc independence checks. The frozen epoch comparison reproduced 20 mixed edges and 478 legacy edges, exactly 2.0363692228687987e24 km for V17 and 2.860426774044717e24 km for the calibrated pilot. Anchor and card evidence (`pilot-fixtures/catalogue.json`). Pose evidence (`pilot-fixtures/precision.json`). Mileage evidence (`pilot-fixtures/shadow.json`).

The complete V17 replay matched the accepted receipt. It retained Earth first, Hercules A at jump token 176, 250 unique destinations, 498 directed legs, 2,573 checkpoint restorations, 1,876 spatial restores, 14 high-total cases and 10,000 accumulated round trips. The replay checked versioned storage, accepted odometer fields and the unchanged 290,084-second midpoint timing.

- Route SHA-256 `e55c24836eb2e7638265959c0e03d06ddc210f9185ec3cb611cda0dc322f7e42`.
- Jump SHA-256 `f53333bd8f493fcf8bd46768a006104404a51371e159613f95ea26c6be81f265`.

Stage 3B complete V17 replay receipt (`v17-replay/cycle-result.json`).

Universe typecheck, the 250-stop card suite and both card negative controls passed their expected outcomes. The negative controls reintroduced the former shared-array mutation and the raw black-hole distance fact separately, and each triggered an assertion. The offline build succeeded with the existing large-chunk warning. The native checkpoint, temporary WebView2 reset, and 1-4 display layout self-tests all exited 0. The reset fixture retained the J0313-1806 pilot payload while resetting only its V17 fixture. The browser journey tests passed the 1-4 display panorama fixtures, including primary-only publication and follower synchronization. The 12 native restores and 48 synchronized three-monitor snapshot sets from Stage 3 remain the physical reference. Stage 3B used windowed native and automated panorama coverage under the repository's fullscreen policy. Native fixture results (`native-self-tests.txt`). Mutation negative control (`card-negative-aliased-rows.log`). Legacy distance negative control (`card-negative-old-distance.log`).

The native windowed runner independently isolated V17 and calibrated storage per case, restored Cygnus and checked all four other calibrated card paths. Their anchor and pose results equal the accepted pilot, and the four unmodified scientific card records also match it. Windowed capture inspection confirmed the expected nebula, transient jet, lens arc and quasar shell presentations with readable cards. Final calibrated Cygnus card (`card-final-calibrated.jpg`). V17 Cygnus card (`card-final-saved.jpg`). Slug Nebula (`pilot-l-v17-slug-calibrated.jpg`) (raw window samples (`native-card-direct-pilot-l-v17-slug.jsonl`)), AT2022cmc (`pilot-l-v15-at2022cmc-calibrated.jpg`) (raw window samples (`native-card-direct-pilot-l-v15-at2022cmc.jsonl`)), Cosmic Horseshoe (`pilot-galaxy-g57-calibrated.jpg`) (raw window samples (`native-card-direct-pilot-galaxy-g57.jsonl`)), J0313-1806 (`pilot-l-v14-j0313-calibrated.jpg`) (raw window samples (`native-card-direct-pilot-l-v14-j0313.jsonl`)).

## Protected state

The pre/post read-only comparison matched 11,984 owner files by SHA-256, with no unreadable files and identical screensaver selection, activation, timeout and security settings. All 105 installed V17 manifest entries matched. Both V16 rollback copies passed all 105 recovery entries, and both V15 copies passed all 102 recovery entries. The owner data inventory includes the V15/V16 rollback copies, settings, WebView2 journey files and imagery caches. The separate archived V16 checkpoint JSON and raw LevelDB value matched the Stage 3 receipt hashes. Both `AGENTS.md` files matched their starting hashes. The three prior stage reports were preserved. All native launches used staging payloads and disposable profiles. Git inspection found the existing working-tree changes plus the Stage 3B inventory below. No commit, stage operation, push, installation, or production history change was made. Before fingerprint (`owner-before.json`). After fingerprint (`owner-after.json`). Installed and rollback manifest verification (`installed-and-rollback-manifests.json`).

## Changed files

| Repository | File | Stage 3B change |
| --- | --- | --- |
| Universe | `src/reach/ReachPilotAstronomy.ts` | Read-only scientific rows and Cygnus light-year presentation |
| Universe | `src/ui/UI.ts` | Renderer-owned distance rows and calibrated black-hole distance precedence |
| Universe | `scripts/test-reach-info-card.mjs` | Repeat-render regression for both metrics |
| Screensaver | `development/REACH-V17-REMEDIATION-01-STAGE-3B.md` | Investigation, validation and review record |
| Screensaver | `development/REACH-DEVELOPMENT-ROADMAP.md` | Stage 3 acceptance and Stage 3B status |

Additional probes, builds, fixtures and receipts live in the Stage 3B evidence folder.

## Review recommendation

Close the calibrated-only penalty finding for this isolated pilot after owner and Aster review. Keep the shared renderer cold cost visible as a distinct performance finding for both metrics. Use this matched continuation and direct-restore protocol when reviewing a later migration batch. Retain the production migration and physical visual acceptance gates.

Stop for owner and Aster review.
