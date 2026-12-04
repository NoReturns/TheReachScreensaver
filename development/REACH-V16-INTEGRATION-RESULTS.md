# Reach V16 integration results

**ASTER-REACH-V16-INTEGRATION-01 | December 4, 2026 | Owner and Aster review**

The staged package now includes the Milky Way Earth locator and subtle motion for the Sombrero and Needle observation holds. [Final review fixes and current staging verification](REACH-V16-FINAL-REVIEW-FIXES-RESULTS.md)

## Candidate and review

The isolated V16 staging candidate contains 230 unique destinations and 458 directed legs. It retains all 207 V15 destination IDs and numeric tokens in their existing relative outbound order. Tokens 207-229 were allocated to the 23 additions in their V16 outbound order. Hercules A remains the permanent turnaround at token 176. The dedicated Milky Way exterior is token 217, between Sagittarius Dwarf and Tidal Stream (120) and R136a1 (82). [Staged registry](../artifacts/v16-integration/stage/DESTINATION-JUMPS.json) / [Staging payload](../artifacts/v16-integration/stage/PAYLOAD-SHA256.json)

The review gallery follows the outbound route. Each destination has a fresh 2560 x 1440 primary image. Additional frames show representative phase changes, return observations and the corrected legacy encounters. The gallery runs locally and supports sequential review, token or name search, direct token links and click-to-enlarge. Existing images are used for historical comparisons and labeled accordingly. [Open the local gallery](REACH-V16-VISUAL-REVIEW.html) / [Visual review manifest](REACH-V16-VISUAL-REVIEW-MANIFEST.md)

The staging source comes from the latest isolated maintenance candidate. Geometry, shaders, catalogue and public assets retain byte parity outside the integration entry points. This includes the LMC X-1 and X-3 camera motions, AR Scorpii and M33 X-7 opaque surfaces, Haumea ring and framing, scoped R Aquarii and Mirach suppression, the Fleming 1 card, SMC X-1 and VFTS 352 positive controls, and the six maintenance treatments. [Source retention comparison](../artifacts/v16-integration/evidence/source-retention.json) / [Maintenance visual evidence](REACH-V16-PREINTEGRATION-MAINTENANCE-RESULTS.md)

## Route, timing and restoration

The accelerated production round trip traversed all 458 expected source/destination pairs and returned to Earth outbound with one completed trip. It reconstructed 2,333 checkpoints and compared the next simulation step, including 1,636 authored-encounter samples. The receipts cover approach, observation, departure and return. For production phase timings, the modeled midpoint is 264,860 seconds (3 days, 1:34:20), including 237,135 seconds of travel, 23,271 seconds of observation and 4,454 seconds of departure. The configured endpoints are 121,567 to 408,153 seconds (1 day, 9:46:07 to 4 days, 17:22:33). The six directed legs with coincident modeled anchors match V15 (Crab Nebula/Crab Pulsar, Centaurus A/Centaurus A*, and M87/M87* in both directions). They retain their camera travel phases. The accelerated fixture uses shorter travel intervals to exercise the same route, so its wall-clock runtime is separate from the production model. [Round-trip receipt](../artifacts/v16-integration/evidence/cycle-result.json) / [Checkpoint samples](../artifacts/v16-integration/evidence/checkpoints.json)

The staged numeric jump registry matched the production route objects for every token. The staged native launcher exercised token 217 (Milky Way) and token 229 (3C 236) across the three displays with disposable profiles. Its preview did not write a journey checkpoint. [Milky Way jump](../artifacts/v16-integration/evidence/native-jump-217.json) / [3C 236 jump](../artifacts/v16-integration/evidence/native-jump-229.json)

The replay found that the authored 3C 236 departure reaches 2.292e21 km from its reference point. The generic saved point-envelope cap rejected those valid checkpoints. V16 gives this destination a 3e21 km cap. The native gallery also exposed the side displays freezing at M31*. The panorama receiver now accepts its existing `m31star` frame identity and follows the primary camera there. [JourneyState.ts](../artifacts/v16-integration/Universe/src/reach/JourneyState.ts) / [ReachPanorama.ts](../artifacts/v16-integration/Universe/src/reach/ReachPanorama.ts)

## Milky Way continuity

The accelerated integrated route crossed each of the four directional legs with the expected source and destination. The native fixture restored the late cruise state and followed it into observation on all three displays for Sagittarius stream to Milky Way, Milky Way to R136a1, R136a1 to Milky Way, and Milky Way to Sagittarius stream. The exterior keeps its authored Galactic-centre distance and separate camera standoff. [Four native transition receipts](../artifacts/v16-integration/evidence/milky-way-transitions.json) / [Milky Way principal and phase captures](REACH-V16-VISUAL-REVIEW.html#jump-217) / [Exterior reconstruction and research](REACH-V16-STAGE1R-RESULTS.md)

## Observation cards and distances

All 230 destinations have valid Earth-distance metadata. The native captures exposed 209 observation cards, and each supplied an Earth-distance row. The 21 moon flybys retain the existing card-free presentation. Moving solar-system distances are evaluated at the capture epoch. The fixed scientific distance labels agree with the staged source inventory, including light-travel conventions and qualified lens, Galactic-centre and host distance values. The journey odometer uses modeled travel geometry. [Source inventory](../artifacts/v16-integration/evidence/source-card-inventory.json) / [Integrated card audit](../artifacts/v16-integration/evidence/distance-card-audit.json)

## LMC X-1 depth verification

At the approved close composition, the outbound and inbound frames rejected the green background probe over the donor, retained the red foreground probe and showed the amber off-limb control. The measured peak 8-bit changes were 0 / 196 / 143 outbound and 0 / 195 / 142 inbound, in background / foreground / off-limb order. The lens displaces the visible controls from their pre-lens projection, so the comparison registers the rendered colour footprints. The diagnostic meshes exist only in the capture fixture. The production composition retains the close arc and dolly. [Depth results](../artifacts/v16-integration/evidence/x1-depth-results.json) / [Outbound probe frame](../artifacts/v16-integration/evidence/x1-outbound-probes.png) / [Inbound probe frame](../artifacts/v16-integration/evidence/x1-inbound-probes.png)

## Three-monitor performance and controls

The 1920 x 1080, 2560 x 1440 and 3840 x 2160 native displays sustained 29.52-30.00 FPS across the timed windows for LMC X-1, LMC X-3, the Milky Way, Penguin and Egg, and 3C 236. Sampled in-target p95 frame intervals were 33.4 ms. The Milky Way's asynchronous program preparation completed in approximately 269-298 ms on first use and 23-25 ms on repeat. Eighteen observed point-layer releases detached the layer and disposed its geometry and material. The production staging bundle excludes capture and measurement hooks. [Performance summary](../artifacts/v16-integration/evidence/native-performance-summary.json) / [Full native telemetry](../artifacts/v16-integration/evidence/native-performance.json)

The staged executable passed the native display-layout fixture, checkpoint validator and WebView2 reset rehearsal. Reset used a disposable profile and preserved its seeded V15 checkpoint and marker. The existing settings and input paths are retained. [Host fixture receipts](../artifacts/v16-integration/evidence/host-fixtures.json)

## Staging and rollback

The production V16 payload was assembled separately. The packaging reader accepted its layout, and all 104 files matched their manifest. The EXE and SCR are byte-identical. A separate rollback copy matched all 101 manifest-listed installed V15 files. The private V15 checkpoint archive was checked against its exact stored value and replayed against the retained V15 route. V16 uses its own `the-reach:journey:v16` checkpoint and V16 reset marker. [Package validation](../artifacts/v16-integration/evidence/package-validation.json) / [V15 archive digest](../artifacts/v16-integration/evidence/rollback-checkpoint.json) / [V15 rollback replay](../artifacts/v16-integration/evidence/rollback-validation.log)

The installed V15 payload, observed live checkpoint files, settings, reset-marker inventory and Windows screensaver selection matched preflight. The staged web package also matched an independent rebuild across all 71 output files. [Preflight fingerprint](../artifacts/v16-integration/evidence/owner-before.json) / [Closeout fingerprint](../artifacts/v16-integration/evidence/owner-after.json) / [Rebuild parity](../artifacts/v16-integration/evidence/bundle-parity.json)

## Outstanding visual review

Earlier audit verdicts still distinguish confirmed visual limitations from missing coverage. The Whirlpool and Needle retain their faint outer-edge boundaries. WOH G64 retains its explicitly historical photosphere portrait because the approved treatment does not reconstruct the observed asymmetric dust. The gallery records the earlier visual verdicts and provides fresh integrated frames for the owner and Aster to review. [Visual integrity audit](REACH-V16-VISUAL-INTEGRITY-AUDIT.md)

Staged for owner and Aster review before production installation.
