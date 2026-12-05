# Reach V17 integration results

**ASTER-REACH-V17-INTEGRATION-01 | December 5, 2026 | Staged production candidate for owner and Aster review**

V17 is integrated and staged in `artifacts/v17-integration/`. It is not installed. Installed V16, its journey, the owner's settings, the Windows screensaver selection and the rollback archives are unchanged. Both canonical repositories are unchanged at Screensaver 897b866 and Universe 98af9e6. Nothing was committed or pushed.

[Staged package](../artifacts/v17-integration/stage) / [Gallery](../artifacts/v17-integration/REACH-V17-GALLERY.html) / [Integration plan](REACH-V17-INTEGRATION-PLAN.md)

## Summary

| Check | Result |
| --- | --- |
| Route | 250 unique destinations, 498 directed legs. Route and token checksums equal the approved plan |
| Tokens | 0-229 unchanged. 230-249 exactly as planned. Hercules A is token 176, with Hoag's Object before it |
| Full replay | One 498-leg round trip. 2,573 restorations and 1,876 spatial restorations, as predicted |
| Duration | 133,591 s minimum, 290,084 s midpoint (3 d 8 h 34 min 44 s), 446,577 s maximum, equal to the plan |
| Tests | Typecheck and 25 of 26 focused Universe suites pass. mars-surface fails identically in canonical 98af9e6 |
| Host | Display fixtures, checkpoint validation and WebView2 reset rehearsal pass with V16 retention. All 250 jump tokens pass |
| Native playback | 30 FPS rendered on all three displays. Clean exit, checkpoint and resume |
| Cold restoration | Arrokoth and 67P restore through the production key in disposable profiles. Both shapes appear within 2.6 to 4.9 s; one earlier 67P late-departure run showed sky only, as accepted at consolidation |
| Africa and Slug | 30 FPS rendered on all three displays, both directions |
| Radcliffe Wave | Arrives from both neighbours at production cruise length. Brief dip to 28.5-29.7 FPS just after arrival |
| Package | 105 files. Manifest re-verified independently. EXE and SCR identical |
| Gallery | 250 of 250 destinations, from the staged build |

## Integration source

The integration starts from the accepted consolidation source (`artifacts/v17-consolidation/Universe`), copied and checked file for file before editing. The host starts from a `git archive` of Screensaver 897b866. The consolidation host changes were evidence-capture hooks only and were left out. All five earlier V17 artifact folders are unchanged: 15,283 files hashed before and after.

**Universe changes on top of the consolidation** ([patch against the consolidation](../artifacts/v17-integration/evidence/universe-integration.patch), [complete patch against 98af9e6](../artifacts/v17-integration/evidence/universe-from-98af9e6.patch)):

- `ReachVoyageDirector.ts`. Adds `REACH_V16_ROUTE`, inserts the 20 stops at their planned places and allocates tokens 230-249 once, in V17 outbound order. The scoped `v17-stage1` to `v17-stage4` previews remain.
- `JourneyState.ts`. Itinerary version 17, key `the-reach:journey:v17`, and `REACH_V16_JOURNEY_KEY` for retention.
- `solarSystem.ts`. Permanent catalogue records for Arrokoth and 67P with pole and shape. `ReachV17Stage3.ts` now reads them, and `main.ts` no longer adds them at runtime.
- `UI.ts`. The card subtitle reads "Illustrative encounter" instead of "Developer preview".
- Tests: `reach-production-release.json`, `test-reach-production-cycle.mjs` (V17 landmark modules, V16 retained), `test-reach-info-card.mjs`, `test-reach-interstellar.mjs`, `test-reach-landmark.mjs`.
- `README.md` and `NOTICE.md` describe V17.

The odometer correction from 98af9e6 is kept. The saved distance limit scales with the number of stops.

**Host changes** ([patch against 897b866](../artifacts/v17-integration/evidence/host-integration.patch)):

- `JourneyReset.cs`: version 17, key `the-reach:journey:v17`, marker `pending-journey-reset-v17.txt`.
- `JourneyResetSelfTest.cs`: V17 fixture. A V16 checkpoint and marker are added to the retained set alongside V9 to V15.
- `DeveloperTools`: `test-destination-jumps.mjs` covers 250 tokens and the populated V17 stage previews. `test-native.mjs` defaults to the V17 key. README describes tokens 230-249.
- `README.md` and `packaging/ATTRIBUTION.md` describe V17. `INSTALL.md` and `BUILD_FROM_SOURCE.md` contain no version text and are unchanged.

## Roster and route

`tools/verify-route.mjs` checked the bundled route against the approved plan without changing any expected value. [Route verification](../artifacts/v17-integration/evidence/route-verification.json)

- Route SHA-256 `e55c24836eb2e7638265959c0e03d06ddc210f9185ec3cb611cda0dc322f7e42` and token SHA-256 `f53333bd8f493fcf8bd46768a006104404a51371e159613f95ea26c6be81f265` equal the plan.
- Every planned id and token matches. Tokens 0-229 equal the installed V16 registry.
- V16's relative order is preserved. Each addition has its planned neighbours. No two additions are adjacent.
- Tokens 230-249: Comet 67P, Arrokoth, Luhman 16, HR 8799, GW Orionis, Barnard 68, PDS 70, WASP-121 b, HH 211, Radcliffe Wave, Epsilon Aurigae, WR 140, Pa 30, LL Pegasi, SS 433 and W50, Galactic Centre Radio Arc, Africa Nebula, 3C 75, Slug Nebula, SDSS J1531+3414.
- Fresh V17 journeys start at Earth with zero distance and zero round trips. V13 to V16 journeys do not parse as V17 and stay byte-identical in storage (replay).

**Catalogue records.** Arrokoth and 67P each have one authoritative record in `SOLAR_SYSTEM`. The irregular shape stays optional: `catalogueBody()` requires the pole and shape only for the two encounters. In the gallery, Mars, Phobos, Vesta, Ceres and Halley match V16 within a mean grey-level difference of 0.2, so the permanent records add no orbit lines, points or labels there.

## Validation

| Validation | Result |
| --- | --- |
| `tsc --noEmit` | Pass |
| 25 of 26 focused Universe suites | Pass, including info card, interstellar, landmark, journey, v4, v9, v12 and v13 integration |
| `test-reach-mars-surface.mjs` | Fails on a source pattern in `main.ts`. Fails identically in canonical 98af9e6, so not a V17 regression |
| `test-reach-production-cycle.mjs`, once | Pass in 652 s. [Receipt](../artifacts/v17-integration/evidence/replay/cycle-result.json) |
| `test-destination-jumps.mjs` | Pass. All 250 production indices, 121 V12 to V17 direct and return queues, 22 V16 and 20 V17 stage previews |
| Card distances and units | Pass for all 250 cards. [Inventory](../artifacts/v17-integration/evidence/source-card-inventory.json) |
| Host display fixtures | Pass for one, two, three and four displays and failed enumeration |
| Host checkpoint validation | Pass |
| WebView2 reset rehearsal on the staged `dist` | Pass (exit 0). V9 to V16 checkpoints and markers retained byte for byte |
| Production bundle scan | No `stageReview`, `reach-test:checkpoint`, `reachGallery` or capture switches. The scoped preview registry strings are present but gated, as in V16 |

**Cards.** The Arrokoth and 67P cards measure the simulated distance from Earth in AU at runtime, for example "About 43.7 AU (simulated position)". The other V17 cards keep their accepted qualifiers. The evidence, reconstruction, scale and time rows are intact. No card says "Developer preview".

## Duration

| Model | Round trip |
| --- | ---: |
| Minimum | 133,591 s (1 d 13 h 6 min 31 s) |
| Midpoint | 290,084 s (3 d 8 h 34 min 44 s) |
| Maximum | 446,577 s (5 d 4 h 2 min 57 s) |

These are measured from the replay and equal the plan's projection. V16's midpoint was 3 d 1 h 34 min 20 s, so V17 adds about 7 hours.

## Native production checks

Every native session used the staged EXE with `/s`, a disposable WebView2 profile and the production checkpoint key. Each launch waited until the desktop had been idle for 2 minutes with the installed screensaver inactive. All three displays were active: 3840 x 2160, 2560 x 1440 (primary) and 1920 x 1080. Frame rates count rendered frames, not browser callbacks. Production caps the primary at 30 FPS. [Results](../artifacts/v17-integration/evidence/native/results.jsonl)

| Check | Result |
| --- | --- |
| Fresh playback | Earth, 0 km, version 17, only the V17 key. 30.0 to 30.1 FPS on each display, longest frame 34 ms |
| Clean exit and resume | Graceful exit. Relaunch resumed the same phase from 23.8 s to 25.1 s with the same distance |
| Africa Nebula, both directions | 30 FPS on each display, longest frame 34 ms. GPU 50 to 93 % |
| Slug Nebula, both directions | 30 FPS on each display, longest frame 39 ms. GPU 30 to 39 % |
| Radcliffe Wave arrival, outbound from star c92866 and inbound from Spaghetti | Arrives in both directions. The 8 s fade holds 30 FPS. The 6 s after arrival average 28.5 to 29.7 FPS, with 8 to 15 frames over 50 ms (longest 78 ms) |
| Cold restoration, Arrokoth and 67P | All four cases restore the saved phase. Shapes appear after 2.6 to 4.9 s. 30 FPS afterwards |
| Staged jumps 230, 231, 239, 246, 248, 249, 176 | Correct card. No journey key created |
| Single-display smoke test | Not run. It would need the owner's display configuration changed. The one-display layout passed the host fixture |

**Africa and Slug.** Both hold the 30 FPS cap with headroom on this RTX 4080 SUPER. No shader optimisation was made.

**Radcliffe timing.** Replay checkpoints use compressed 3 s cruises. The arrival check restored a 570 s cruise, the midpoint of the 240-900 s production range, 24 s before arrival. Production timing then ran through the 8 s fade into the observation.

## Cold restoration

Each case seeded a checkpoint into a disposable profile, let production restore and save it, closed the host gracefully, and started a new process. That process restored through the production key.

| Case | Restored | Shape attached | Rendered FPS afterwards |
| --- | --- | ---: | --- |
| Arrokoth, outbound observation | Same phase, 9.8 s to 10.9 s | 2.9 s | 30 on each display |
| Arrokoth, inbound departure | Same phase | 2.6 s | 30 on each display |
| 67P, outbound observation | Same phase | 4.9 s | 30 on each display |
| 67P, inbound departure | Same phase | 4.9 s | 30 on each display |

An earlier pass of the same 67P departure case showed only sky. The departure ended before the shape loaded, which took 5.2 s that time. The other three cases also passed in that run.

The 67P late-departure result is the limitation accepted at consolidation: "the visit ends before the shape is ready, so only sky is shown." Arrokoth's shape arrives in time in the same case.

## Manifest and package

- 105 files. `PAYLOAD-SHA256.json` re-hashed independently: none unlisted, none missing, none mismatched.
- EXE = SCR, SHA-256 `161C5D689BC795CDDE6DBD0A99BCDBB1A77730D6C6066BC0DC5D922437239EB5`. Manifest SHA-256 `254D92D7C824E0B4E07ACFCFA6D112F83BE4FA1902BC1E2C6EA9EA6DE4F37BD9`.
- Same layout as the V16 stage. The Inno Setup script is left out, as in V16.
- License copies are checked against their sources. Basis and Draco come from the V16 stage.
- `README.md`, `RELEASE-NOTES.md`, `RELEASE-METADATA.txt`, `ATTRIBUTION.md` and `licenses/Universe-NOTICE.md` describe V17. The remaining V16 mentions are historical V16 sections.
- `DESTINATION-JUMPS.json`: version 17, 250 production entries and 72 development entries. Tokens 0-229 keep V16's display names. The generator would otherwise produce "Iss", "Hubble" and similar.
- Web build: `REACH_PACKAGE=1`, `BUILD_ID=reach-v17-production-candidate`, `VITE_REACH_DEV_TEST` unset. Host: Release, win-x64, self-contained, single file.

## Gallery

[REACH-V17-GALLERY.html](../artifacts/v17-integration/REACH-V17-GALLERY.html) has buttons for route order, by family, V17 additions and missing captures. Each tile shows the permanent token and name.

- **250 of 250 captured. None missing.** Images: `artifacts/v17-integration/gallery-images/`. Receipts: [captures](../artifacts/v17-integration/evidence/gallery-captures.jsonl).
- **Method.** The full route was replayed once without playback to record a state for every destination (2,573 states). The staged EXE then ran on three displays with the staged web bundle plus the V16 gallery seek hook, in a separate `gallery-host`. Only the entry script differs from the staged `dist`. Each image is the primary 2560 x 1440 view at the checkpoint nearest mid-observation. Nothing played in real time.
- **Families** are distance bands: Solar System 49, nearby stars and planetary systems 27, Milky Way 38, Local Group and Magellanic Clouds 39, galaxies and clusters 76, distant universe 21.
- **Recaptured.** Arrokoth and 67P were first captured before their shapes loaded, because a seek pauses the clock. They were recaptured with the clock running for 9 s. The first images are in `evidence/gallery-superseded/`.
- **Flybys.** The 21 flyby moons have no card, by design.
- **Against V16.** All 20 frames before the first insertion are unchanged. After it, 56 of 210 retained frames differ. Each differing frame inspected had the same subject and card, with a new approach direction and a longer odometer. [Pixel screen](../artifacts/v17-integration/evidence/v16-pixel-screen.json)

The gallery is evidence only. No destination was modernised and no documented limitation was repaired.

## Issues and known limitations

- **67P late-departure restart.** Shows sky while the shape is still loading. Accepted at consolidation.
- **Frames after Radcliffe arrival.** In the 6 s after arrival, 8 to 15 frames per display took more than 50 ms (longest 78 ms), while the fade itself stayed at the cap. The 6 s window averaged 28.5 to 29.7 FPS on the displays, slightly under the cap. It is short and happens once per visit. It is reported for Aster's judgement, and no optimisation was made. Rendering cost during the fade and in Radcliffe's other frames stayed at the cap.
- **Stale miles fallback.** The Arrokoth and 67P card definitions keep a "miles" fallback distance. Production always shows the AU value. Remove it at canonical promotion or later maintenance.
- **Turkish label.** "Denge sıcaklığı" is still on Solar System body cards (`src/ui/UI.ts:866`), retained for later maintenance.
- **mars-surface test.** Fails on a stale source pattern in canonical 98af9e6 as well.
- **Owner log file.** The staged native sessions added one diagnostic log, `%LOCALAPPDATA%\TheReachScreensaver\logs\reach-20261205.log`, with entries only from the staged sessions (no installed-package entries). The host resolves this folder through Windows, so the harness's `LOCALAPPDATA` override does not reach it. No other owner file changed: the owner's 499-file WebView2 profile, settings, journey and rollback files are byte-identical. The file was left in place for the owner to keep or delete.
- **Future investigation, not implemented.** Scalable volumetric quality: resolution and sampling budgets for the ray-traced V17 scenes, behaviour on weaker GPUs, and power use during long unattended playback. Africa's 50-93 % GPU use at the 30 FPS cap is the reference point. No automatic quality reduction or new setting was added.

## Deviations from the plan

1. **Body record placement.** The plan put the Arrokoth and 67P records beside Halley. They were appended after the spacecraft, where the accepted previews placed them. Body order, and every existing index, is unchanged.
2. **Card test for the bodies.** The info-card test checks the runtime AU path for Arrokoth and 67P instead of their unused "miles" fallback. It asserts that `UI.ts` uses that path.
3. **Gallery hook.** The gallery used a separate build with the V16 seek hook, so 250 destinations could be shown without 80 hours of playback. The staged `dist` has no hook.
4. **Radcliffe cruise length.** Restored at production length, as described above, rather than replayed from the previous stop.

## Proposed installation and rollback

Proposed for owner execution after review. Nothing here has been run.

1. **Before.** Close Reach. Archive the live V16 checkpoint as decoded JSON and as the raw LevelDB value, as in the V16 installation. Record the owner fingerprint and the Windows selection.
2. **Install.** From `artifacts/v17-integration/stage`, review `windows\Prepare-ReachUpgrade.ps1 -Backup`, then follow the V16 procedure: verified copy backup to `DeploymentBackups`, staged copy, manifest check, directory swap, then `windows\Complete-ReachUpgrade.ps1 -Commit`.
3. **Verify.** All 105 installed files match `PAYLOAD-SHA256.json`, and the selected SCR resolves to the installed V17 binary. Ordinary `/s` starts a fresh V17 journey at Earth. The V16 checkpoint and V9 to V15 journeys stay byte-identical. Escape, relaunch and resume work, and so do Destination Jump and Reset Trip.
4. **Rollback.** Close Reach and run `windows\Complete-ReachUpgrade.ps1 -Recover -BackupPath <verified V16 backup>`. This restores the exact V16 package. The V16 journey is untouched by V17, so it resumes where it stopped. The V17 key remains as an unused record.

## Status

Isolated integration and staging are complete. STOP for owner and Aster review of the staged production candidate before canonical source promotion or installation.
