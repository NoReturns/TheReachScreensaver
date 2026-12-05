# Reach V17 consolidation results

Date: 2026-12-04. Authorised by directive ASTER-REACH-V17-CONSOLIDATION-01.

**Status: complete and waiting for owner and Aster review.** All 20 accepted destinations run from one isolated build. Nothing was installed, committed, pushed or added to the production route.

- **Sky angle corrected** in HH 211, SS 433 / W50 and Epsilon Aurigae. This changes how the three scenes look on screen, so they need another look.
- **Cold restoration had a real fault, now fixed.** Reopening Reach inside Arrokoth or 67P froze every display for 2.4 to 4.8 seconds. The freeze is gone.
- **GPU headroom is now measured on the owner's computer.** The Africa Nebula holds 30 FPS but uses about 90% of the graphics card at its closest. The Slug Nebula uses about 80%.
- The [production integration plan](REACH-V17-INTEGRATION-PLAN.md) is ready and has not been applied.

All source, builds and evidence are in the ignored folder `artifacts/v17-consolidation/`. Its starting point is the final Stage 4 source. Base revisions are Screensaver 897b866 and Universe 98af9e6, and neither source tree changed. Aster accepted Stage 4 in the same directive.

## Run a preview

One launcher now opens any of the 20 scenes. Any mouse movement or key press exits.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\artifacts\v17-consolidation\Jump-V17Consolidated.ps1 HH211
```

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\artifacts\v17-consolidation\Jump-V17Consolidated.ps1 SS433
```

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\artifacts\v17-consolidation\Jump-V17Consolidated.ps1 EpsilonAurigae
```

The other names are Barnard68, LLPegasi, WR140, Pa30, RadioArc, Luhman16, HR8799, WASP121b, PDS70, GWOrionis, Arrokoth, Comet67P, RadcliffeWave, 3C75, J1531, AfricaNebula and SlugNebula. Each run uses a new disposable profile and does not read or write the owner's journey.

## Final V17 roster

| Stage | Destinations |
| --- | --- |
| 1 | Barnard 68, LL Pegasi, WR 140, Pa 30 / SN 1181, Galactic Centre Radio Arc |
| 2 | Luhman 16, HR 8799, WASP-121 b, PDS 70, GW Orionis |
| 3 | Arrokoth, Comet 67P, HH 211, SS 433 / W50, Epsilon Aurigae |
| 4 | Radcliffe Wave, 3C 75, SDSS J1531+3414, Africa Nebula / Circinus X-1, Slug Nebula |

The Africa Nebula replaces the Bullseye Galaxy. The Bullseye, PKS 2014-55 and GD-1 stay in reserve. Planned tokens 230 to 249 are in the integration plan.

## Visual evidence

Start with these in `artifacts/v17-consolidation/evidence/`:

| File | Shows |
| --- | --- |
| `orientation-on-sky.jpg` | Before and after with north up, against the published angle |
| `orientation-hh211.jpg`, `orientation-ss433.jpg`, `orientation-epsaur.jpg` | The accepted captures beside the corrected ones, at the same moments |
| `native-panoramas.jpg` | The three corrected scenes and both bodies across three displays |
| `restoration-native.jpg` | Both bodies after reopening Reach in the middle of a visit |
| `roster-20.jpg` | All 20 scenes from the one build |

The `roster-20.jpg` frames come from a headless browser. The other captures come from the native host on the three physical displays, except the sky-angle drawings, which are measurement renders.

## Sky orientation

**Cause.** The Stage 3 shapes were authored in the camera's rotated frame but drawn in an unrotated one. One rule in `reachDeveloperAxes` now gives Stage 3 scenes the same axes as their camera, as Stage 4 already had. I did not change cameras, geometry, materials, timing or animation.

**Measurement.** I drew each scene from Earth's direction, with north taken from the function that places the star catalogue. I then measured the angle from the drawn pixels. The measurement does not use the scene's own axes or rotation, which is how the Stage 3 test missed the error.

Angles are in degrees east of north.

| Feature | Published | Before | After | Remaining error |
| --- | ---: | ---: | ---: | ---: |
| HH 211 jet | 116.1 | 89.0 | 115.6 | −0.5 |
| SS 433 corkscrew | 98.2 | 89.3 | 97.5 | −0.7 |
| W50 shell | 98.2 | 90.2 | 98.4 | +0.2 |
| Epsilon Aurigae, disc plane | 117 | 88.4 | 115.4 | −1.6 |
| Epsilon Aurigae, direction the disc moves | 297 | 269.5 | 296.5 | −0.5 |

**Epsilon Aurigae's error was confirmed before I changed it.** It was about 28°.

**Framing.** The subjects now lie level across the view, as they were designed.

- HH 211's jets run across the primary display and onto the side displays. The information card covers part of the left-hand shock.
- SS 433's corkscrew and W50 are level and stay in frame.
- Epsilon Aurigae's disc crosses the star horizontally. In the late hold the disc sits higher and nearer the centre than before.

**Other V17 scenes.** The same error can occur only where a scene has a rotated camera. Radio Arc, HR 8799, PDS 70, GW Orionis and J1531 all measure within 1° of the published angle, except GW Orionis at 2.8°, whose nearly round ring is hard to measure. Their results are identical before and after. 3C 75, the Africa Nebula and the Slug use the Stage 4 axes, which were checked then. Arrokoth and 67P use their own spin axes. I did not audit any older destination.

## Cold restoration into Arrokoth and 67P

**What was wrong.** Their shapes are normally prepared in the background during the cruise. When Reach reopened with the body already in view, the code abandoned that work and built the shape in the drawing loop, so every display froze.

**What I changed.** Reach now waits for the background work. The sky keeps moving, then the body lights up over 1.2 seconds. If the background work has not finished after 20 seconds, the old direct build still runs as a last resort. This touches `BodyRenderer.ts` and `IrregularBody.ts` only.

I reopened Reach at six points in each direction: approach, late approach, arrival, observation, late observation and departure. That is 24 cases, with synthetic checkpoints and disposable profiles.

| Three displays | Longest pause, primary | Longest pause, sides | Body appears after | Displays differ by |
| --- | ---: | ---: | ---: | ---: |
| Before, Arrokoth | 3.0 to 3.7 s | 2.4 to 2.9 s | At the end of the freeze | 1.1 to 1.2 s |
| Before, 67P | 4.5 to 4.8 s | 3.8 to 4.2 s | At the end of the freeze | 1.0 to 1.1 s |
| After, Arrokoth | up to 1.0 s | 0.2 to 0.4 s | 2.6 to 4.2 s | 0.2 to 0.5 s |
| After, 67P | up to 1.1 s | 0.2 to 0.4 s | 4.8 to 6.5 s | 0.1 to 0.5 s |
| Comparison: HH 211, which has no shape to prepare | 1.0 s | 0.2 to 0.3 s | | |
| **Native, after, Arrokoth** (4 cases) | 0.8 s | 0.1 to 0.2 s | 2.2 to 3.2 s | 0.2 to 0.3 s |
| **Native, after, 67P** (4 cases) | 0.8 to 0.9 s | 0.1 to 0.2 s | 3.7 to 4.9 s | 0.2 to 0.3 s |

- **The remaining pause** of up to about one second matches HH 211, so it is ordinary start-up and not the shape.
- **Checkpoint and distance** were kept in all 32 cases. Each page held only the test key.
- **Departure.** The visit ends before the shape is ready, so only sky is shown.
- **Slow preparation.** With 6 extra seconds of delay, the picture kept running. The body appeared after 9 to 12 seconds, about 1.1 to 1.2 seconds apart across the displays.
- **Preparation more than 20 seconds late.** The last resort ran and froze the picture once for about 2.2 seconds.
- **Normal cruises** are unchanged. The shape is ready long before the body is large enough to see.

Except for the native rows, these figures come from a headless browser. The "before" run had leftover test browsers using the GPU, so its times may be slightly high. The "after" run was clean.

## One build, 20 encounters

| Check | Result |
| --- | --- |
| Source against Stage 4 | Only the three files named above differ. Assets and scripts are identical. |
| All 20 in one build | Each passed approach, observation and departure in both directions on three displays |
| Display sync | The displays were never more than one update apart |
| Information cards | All 20 show the right name and kind, and a distance from Earth in light-years, or in AU for the two Solar System bodies. Conventions are unchanged. |
| Time and scale labels | Present on every scene that changes over time or alters scale |
| Deterministic replay | 90 of 90 for each stage, 360 in total |
| Shader and mesh preparation | Every scene reported its programs ready. Both bodies built in the background. |
| Resource release | Every sweep and native run released the scene on every display |
| Existing round bodies | Ceres, Phobos, CK Vulpeculae and the Double Pulsar have no differing pixels, Vesta differs in 2 and Halley in 15. The unchanged bundle differs from itself by up to 27. |
| Preview isolation | Owner previews write no journey key. The test-only checkpoint hook is absent from the owner build. |
| Production neighbours | Each new stop, placed between its planned neighbours in both travel orders at production timing: 50,340 saved states, none rejected |
| Stage folders 1 to 4 | 12,210 files, no differences |
| Owner launcher | 8 of the 20 names were run under Windows PowerShell 5.1 and closed normally. The other 12 were checked against the scene list only. |

**Ceres needed a second look.** The first comparison showed 20,778 differing pixels. They were all in the information card, caught part-way through fading in. The body and sky matched, and a repeat had no differences.

**Not run.** The full production replay is reserved for integration, as directed.

## Performance and GPU headroom

Native host, three displays (3840x2160, 2560x1440, 1920x1080), RTX 4080 SUPER, capped at 30 FPS. The load columns average the heaviest 10 seconds of the visit.

| Scene | FPS | p99 ms | Worst ms | GPU load | GPU power (limit 320 W) |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Africa Nebula** | 30.0 | 38.9 | 66.7 | **90%**, peaks to 100% | 308 W |
| **Slug Nebula** | 30.0 | 33.5 | 55.6 | **78%**, peaks to 94% | 284 W |
| HH 211 | 30.0 | 33.5 | 55.5 | 55% | 211 W |
| SS 433 / W50 | 30.0 | 33.5 | 83.3 | 40%, with a short peak to 100% | 123 W |
| Epsilon Aurigae | 30.0 | 33.5 | 55.6 | 36% | 99 W |
| 67P | 30.0 | 38.9 | 55.6 | Light | 38 W |
| Arrokoth | 30.0 | 38.9 | 55.6 | Light | 35 W |

- **The Africa Nebula has little room left.** It was above 85% load for about 13 seconds of each visit. Anything else using the graphics card then could cost frames.
- **The Slug Nebula has more room,** but not a great deal.
- **A slower graphics card would drop below 30 FPS** in the Africa Nebula on these three displays. This is inferred from the load, not tested. Reach has no automatic quality reduction. One display needs far fewer pixels.
- The load is for the whole graphics card, read twice a second. It is not a per-scene GPU timing. I did not record load for the other 13 scenes.
- I did no further optimisation, because both scenes meet the target.

## Accepted visual limitations

These were listed at each stage review and stay on record. The stage reports have the details.

- **Barnard 68** is deliberately quiet. **WR 140** can show faint dots on distant shell edges. The **Radio Arc's** depth has no observational basis.
- **Stage 2 surfaces** still look somewhat artificial. Luhman 16's two globes look alike. PDS 70 and GW Orionis have smooth areas close up.
- **67P** follows published sizes but is not a survey of the real terrain. **Arrokoth** looks smooth close up. Planet orbit lines cross the sky at 67P.
- **SS 433** shows little but faint gas on the primary display for a few seconds as the view widens.
- **Epsilon Aurigae's** disc is dim during the eclipse.
- **The Africa Nebula** shows a faint woven pattern close up. **J1531** crops the top of its chain. **The Radcliffe Wave** appears only in the last seconds of the cruise.
- **3C 75 and the Slug** use assumed depth and brightness. 3C 75's jet speed is also assumed.

New in this stage: the body lights up a few seconds late after a cold start, and the card covers part of HH 211's left-hand shock.

## Outstanding for integration

1. Everything in the [integration plan](REACH-V17-INTEGRATION-PLAN.md): route, tokens, key, reset constants, catalogue records, tests and package.
2. V17 cards still say "Developer preview".
3. The 250-destination replay and native checks on the staged package.
4. Not tested: long unattended runs, other graphics hardware, and a native run on one display.

Keep all five V17 folders, `artifacts/v17-stage1/` to `v17-stage4/` and `v17-consolidation/`, until the scenes are integrated.

## Items for the 250-destination visual review

Nothing here was changed.

- Rotation, orbital motion and time-dependent structure where the science supports it, with labels that state accelerated time
- Better gas, dust and star surfaces, including the Stage 2 note
- Irregular shapes for Phobos, Deimos, Vesta and Halley
- **New:** Solar System body cards such as Ceres show one label in Turkish, "Denge sıcaklığı" (equilibrium temperature). It comes from existing code at `src/ui/UI.ts:854`, not from V17.

## Native sessions and the owner's desktop

I ran the desktop check immediately before every native session. It stopped the series once, because someone had used the computer two seconds earlier. I waited until the desktop had been idle for two minutes before continuing.

**The installed screensaver ran by itself during this stage**, between 17:52 and 18:19:58, and mouse movement closed it. My first native session was at 19:00:58.

- It changed 41 of its own profile, cache and log files, as a normal run does, including its saved journey. All of these changes fall inside that period.
- Nothing else in the owner fingerprint changed. The installed package matches all 104 manifest entries, and the Windows screensaver selection is the same.
- I was running headless tests during this stage. They may have shared the graphics card with it.
