# Reach V13 production integration results

November 28, 2026. Production candidate for owner and Aster review.

**Ready for owner and Aster review before installation.** The integrated development sources retain all twenty V13 destinations. The candidate route has **164 unique destinations and 326 directed round-trip legs** and turns around at **M87***. M49 remains open for owner visual review. [Production staging folder](../artifacts/v13-integration/stage/)

## Integration and route

- The production sequence exactly matches the accepted Stage 4 placement fixture. All 144 V12 identities and their relative order are preserved. Tokens 0-143 retain their V12 meanings. Tokens 144-163 select the twenty V13 additions in their production order. The Destination Jump inventory shows 164 production targets and 52 retained developer selections. [Production registry](../artifacts/v13-integration/evidence/registry.json) / [Accepted V13 ordering](../artifacts/v13-integration/evidence/accepted-stage4-order.json) / [Jump test](../artifacts/v13-integration/evidence/destination-jumps.log)
- Universe retains a separate V12 route definition for compatibility tests. V13 uses the same accepted scene geometry, shaders and observation poses. The existing camera controller now carries the authored aim through arrival and reconstructs it from the destination and direction. V13 card placement uses the accepted stable frame. Continuity probes and the Stage 1-4 review routes are confined to the validation artifacts. [Changed Universe source](../artifacts/v13-integration/evidence/universe-sync-files.json)
- V13 writes to the-reach:journey:v13 and uses pending-journey-reset-v13.txt. It starts at Earth for an absent checkpoint. A malformed, prior-version or isolated review checkpoint in the V13 slot causes a fresh in-memory Earth voyage, with the rejected bytes held for recovery until an explicit reset. Native confirmation removes the V13 marker only after observing a verified zero-distance V13 Earth checkpoint. [Web journey state](../../Universe/src/reach/JourneyState.ts) / [Host reset](../Persistence/JourneyReset.cs)
- The production web build omits the developer test flag. The developer launcher and its existing aliases remain available through the development build. The package retains all 50 covered offline image, model and catalogue files byte for byte. V13 geometry is original. Historical licenses stay bundled, with scientific attribution in documentation. [Offline asset inventory](../artifacts/v13-integration/evidence/offline-assets.json) / [Bundle identity and diagnostic exclusion](../artifacts/v13-integration/evidence/web-payload-identity.json) / [Attribution](../packaging/ATTRIBUTION.md)

## Voyage statistics

| Metric | Modeled value |
| --- | ---: |
| Unique destinations | 164 |
| Directed legs | 326, 163 each way |
| Round-trip distance | 2.303778 x 10^23 km, about 24.351 billion light-years |
| Active round-trip duration, midpoint | 50 h 42 min 31 s |
| Configured minimum and maximum | 23 h 00 min 48 s to 78 h 24 min 14 s |
| Midpoint cruise, observation, departure | 161,895 s / 17,522 s / 3,134 s |

The existing legs on either side of the Cosmic Horseshoe account for most of the modeled distance.

The timing estimate enumerates every production leg, departure and observation from Earth outbound through M87* and back. The model uses the minimum, midpoint or maximum configured draw for each timing range, including the authored observation holds. The distance is the sum of the modeled leg distances from the replay. [Route and timing arithmetic](../artifacts/v13-integration/evidence/cycle-result.json)

## Regression results

| Check | Result |
| --- | --- |
| Complete round trip | **Pass.** 326 exact directed legs, 1,518 checkpoint reconstructions including 830 spatial samples, with restored poses and following states matched. The odometer equaled the sum of the legs. |
| Fireworks | **Pass.** All 24 scripted restores and the corresponding native cue and information-card checks on three displays. [Native restores](../artifacts/v13-integration/evidence/native-fireworks.json) |
| Destination Jump | **Pass.** All 164 production tokens, 35 V12/V13 direct and return queues, and retained V9-V11 selections. The former isolated V13 test token is rejected in the integrated source. |
| Arrival continuity | **Pass.** All 80 scripted and rendered production-route arrivals. Relative position, orientation, projection, scale and renderer activation were sampled on both sides of each transition. [Scripted cases](../artifacts/v13-integration/evidence/transition-production.json) / [Rendered cases](../artifacts/v13-integration/evidence/rendered-boundaries-after.json) |
| Reset Trip | **Pass.** The native fixture invokes the Settings confirmation handler with No and Yes. Declining leaves no marker. Confirming produces a validated zero-distance Earth checkpoint and preserves prior keys in an isolated WebView2 profile. The first run selected a stale sibling bundle through the fixture fallback. The staged Release passed after explicitly pointing the fixture at its V13 dist. [Packaged Reset Trip fixture](../artifacts/v13-integration/evidence/native-reset-final-errors.log) |
| Ordinary offline playback and card stability | **Pass.** 50 ordinary single-display observations with network access blocked, including repeated card size samples and an isolated restore of the archived V12 checkpoint. The isolated review checkpoint was rejected under the production key. [Offline fixture](../artifacts/v13-integration/evidence/single-display.json) |
| SMC X-1 | **Pass.** The background probe behind the opaque donor was occluded. Foreground and off-limb probes remained visible. The native panorama reproduced the accepted donor and extended accretion material. [Depth samples](../artifacts/v13-integration/evidence/smc-depth-pixels.json) |
| Builds and retained routes | **Pass.** Typecheck, production web, native Release, journey, card, interstellar and the V12 regression. Retained V12 replay passed 1,142 checkpoint reconstructions and 24 scripted Fireworks cases. |

[Production cycle](../artifacts/v13-integration/evidence/production-cycle.log) / [V12 regression](../artifacts/v13-integration/evidence/v12-regression.log) / [Typecheck](../artifacts/v13-integration/evidence/typecheck.log) / [Offline build](../artifacts/v13-integration/evidence/web-build.log) / [Native Release](../artifacts/v13-integration/evidence/native-release.log)

## Sustained native three-monitor voyage

The soak uses the exact production web payload in a separate native test host with non-activating physical fullscreen windows and a private root and profile. The release executable omits the soak host changes. The reported run begins with 50 seconds of ordinary progression. The remaining run uses accelerated saved cruise entries and advances the production observation and departure clocks at 3.4x while the three displays keep their shared 30 FPS rendering cadence. One process stays open throughout the reported run. The earlier attempt exposed a test assumption at NGC 247. The outgoing layer released, and the adjacent NGC 404 layer was already resident. The harness now follows each resource by object ID. The two attempts have separate traces. The measured run covers all twenty V13 encounters and nine retained controls, then repeats ten visits in the same context for warm-entry comparison. The controls include Fireworks, high point counts, offline encounter textures, Jupiter and the M87* turnaround. A separate earlier trace covers all twenty V13 encounters outbound. The final harness reads elapsed observation time for ordinary body and textured galaxy stops, which lack a spatial encounter progress value. [Runner](../artifacts/v13-integration/tools/native-soak.mjs) / [Exact web payload comparison](../artifacts/v13-integration/evidence/web-payload-identity.json) / [Initial harness trace](../artifacts/v13-integration/evidence/native-soak-first-pass.jsonl) / [Complete outbound V13 trace](../artifacts/v13-integration/evidence/native-soak-outbound.jsonl)

12 min 13 s, 39 completed visits. Each continued through the production exit path. All three displays shared one panorama session. The sequence spread stayed within one frame across 116 sampled reads. CDP reads each view separately. No WebGL context loss was recorded. [Raw trace](../artifacts/v13-integration/evidence/native-soak.jsonl) / [Measurement summary](../artifacts/v13-integration/evidence/native-soak-summary.json)

| Display | Mean FPS | Frame p95 / p99 (ms) | Early / late FPS | Early / late p99 (ms) | First V13 p95 / max (ms) | Repeat V13 p95 / max (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2560 x 1440 (primary) | 29.95 | 34.9 / 37.8 | 29.93 / 29.99 | 38.5 / 37.8 | 75.9 / 87.1 | 38.1 / 38.1 |
| 1920 x 1080 | 29.92 | 34.4 / 38.0 | 29.89 / 29.97 | 38.8 / 37.7 | 74.4 / 101.2 | 38.4 / 38.4 |
| 3840 x 2160 | 29.92 | 34.4 / 38.1 | 29.89 / 29.97 | 38.8 / 38.0 | 58.1 / 78.0 | 38.5 / 38.5 |

The first active V13 entry peaked at 101.2 ms and repeated V13 entries peaked at 38.5 ms. The same-target comparison covers 24 display and encounter pairs. Earlier Stage 1-4 maxima were 72.3, 111.2, 127.8 and 161.1 ms in separate fresh native visits. The tests use different scene order and startup conditions. In the sustained run the first and following rendered intervals bracket entry. The largest full-run interval was 502.1 ms in the early sample spanning the M87* to Jupiter fixture seek. Its attribution to any specific renderer or driver operation is unverified. Sporadic long intervals remained, but all three displays had flat or improved late cadence and p99, with shorter repeated V13 entry intervals. The observed pattern supports a first-use cost and gives no evidence of progressive frame degradation in this run. [Entry samples and early/late comparison](../artifacts/v13-integration/evidence/native-soak-summary.json)

Median process private memory was 3,430 MiB early and 3,387 MiB late, with 14 samples in total. Whole-adapter GPU memory medians were 7,185 and 7,104 MiB. Driver pools and other desktop programs contribute to the adapter measurements. Point allocation, geometry disposal, material disposal and detachment counts matched per view (36/36/36). Donor geometry and material disposal matched (2/2/2). Encounter texture allocations and disposals matched (5/5/5). The final ordinary cruise contained zero scoped encounter geometry, donor meshes and loaded encounter textures. [Memory trend](../artifacts/v13-integration/evidence/native-soak-memory.png) / [Visit captures](../artifacts/v13-integration/evidence/native-integrated-views.jpg) / [Panorama captures](../artifacts/v13-integration/evidence/native-panorama.jpg)

## Package and rollback readiness

| Staged payload | Verified value |
| --- | --- |
| Windows build | Release win-x64, self-contained single-file executable and matching SCR |
| Staging folder | [V13 production package](../artifacts/v13-integration/stage/) |
| Size including manifest | 320,374,509 bytes (305.53 MiB) |
| Manifest | [100 SHA-256 payload entries](../artifacts/v13-integration/stage/PAYLOAD-SHA256.json) |
| Manifest SHA-256 | `63AF9674A2C50A305BB28A6B5C097220A559A7BF3F1EC2BFFC976E232024C2B5` |
| EXE and SCR SHA-256 | `7F25AD5329C8099ACAFCE71AD7734403D3ED069A7A90448E1EEF5A1BA5139D86` |

[Package verification receipt](../artifacts/v13-integration/evidence/stage-integrity.json) / [Build metadata](../artifacts/v13-integration/stage/RELEASE-METADATA.txt)

The unchanged installed V12 payload was copied to a private rollback fixture and checked against its 100-entry manifest. The V12 checkpoint was archived by a read-only LevelDB scan. The original value round-tripped byte for byte and the source LevelDB fingerprints held across extraction. The separately staged backup, upgrade swap and recovery were rehearsed under a workspace-only LocalDataRoot. The live Windows screensaver selection and existing rollback copies remained outside that rehearsal. [Upgrade and recovery receipt](../artifacts/v13-integration/evidence/install-rehearsal.json) / [Read-only checkpoint archive tool](../artifacts/v13-integration/tools/checkpoint-archive.py)

For a future authorized installation, finish the following with the screensaver and Settings closed.

1. Recheck the installed V12 and V13 staging manifests and record the live Windows selection. If V12 has advanced, create and verify a fresh, separate archive of its current checkpoint under the original key and origin. Keep the earlier archives.
2. Use the existing Prepare-ReachUpgrade backup and Complete-ReachUpgrade commit procedures. Preserve both the manifest-verified backup and the moved V12 original. Keep the selected SCR path and compare file identity if Windows reports a short path. [Installation and recovery procedure](../packaging/INSTALL.md)
3. Validate ordinary V13 startup, resume, native exit, the fullscreen displays, Settings, preview and automatic idle activation after owner approval. Confirm fresh V13 storage and preserved V12 history.
4. For rollback, close Reach, recover the recorded V12 payload, and verify its manifest and Windows selection. V12 resumes from its original storage key. If that key is unavailable, use the designated private archive at the original WebView2 origin and verify the readback before relaunching. Keep V13 history available to its matching version.

The installed V12 payload, live journey files, settings, Windows selection, archive and both existing rollback manifests matched the pre-run fingerprints. Installation, automatic idle activation of the staged version and M49 owner visual acceptance remain separate review items. [Owner state verification](../artifacts/v13-integration/evidence/owner-integrity-after.json)

**Stop for owner and Aster review before installation.**
