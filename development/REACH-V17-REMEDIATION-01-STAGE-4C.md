# Reach V17 Remediation 01, Stage 4C

December 8, 2026. Aster accepted Stage 4C for continued isolated development, covering all new and unresolved stellar decisions, preservation of the 118 earlier anchors, sampled visual continuity and the reported validation. Stage 4B-R was checkpointed at Universe `e6f5078a24ba` and Screensaver `c5bbb1c1c432`. Both canonical trees started clean. Installed V17 remains the production baseline.

## Classification and scientific decisions

The 250-stop inventory found 46 Stage 4C candidates. Twenty-seven received calibrated anchors and 16 received provisional anchors. Three retain the explicitly unresolved classification and use V17 compatibility navigation. The combined catalogue has 128 calibrated anchors and 33 provisional anchors. The 89 remaining compatibility endpoints include 86 deferred legacy destinations and three unresolved candidates.

The selection covers individual stars, binary or multiple systems, planet host stars, compact pulsars and the central stellar source of a composite scene where it supplies a reproducible pointing. SN 1006, Simeis 147 and Cassiopeia A have documented representative remnant fields. Other extended nebulae and cluster encounters stay in their own work packages. The extragalactic star and binary destinations that depend on host-member depth, including WOH G64, VFTS 352 and M33 X-7, retain their present compatibility anchors. The Crab Nebula centre and the transition from that centre to the Crab Pulsar remain part of the D07 extended-structure decision.

D03 now has a measured optical direction and a provisional distance. D08 and S11 are addressed for the eligible stellar set, with the competing measurements and three unresolved radii carried forward. Proper-motion inputs are included only where the displacement is material to the chosen pointing. Each record distinguishes formal bounds from limits attributable to the distance method, source identification or component ambiguity.

R Aquarii uses the ICRS optical-system pointing near RA 355.956098 degrees at the source epoch and the provisional 218 pc VERA maser distance. The prior model RA differs by about 37.6 arcmin. The maser traces one component of the binary. The Gaia and nebular estimates represent distinct methods and stay in the competing-measurement register. [VERA measurement](https://doi.org/10.1093/pasj/psu003) / [Nebular analysis and comparison](https://doi.org/10.1051/0004-6361/202141002).

For Alpha Centauri AB, the systemic ALMA parallax supplies the radius and a published A-component direction supplies the representative pointing. The record explicitly treats the pointing as provisional for the system barycentre. Luhman 16 uses the measured system parallax with an unresolved infrared pointing. The Polaris target uses the bright star direction with a separate distance proxy from wide companion Polaris B. [Alpha Centauri astrometry](https://doi.org/10.3847/1538-3881/abfaff) / [Luhman 16 astrometry](https://doi.org/10.1051/0004-6361/201833626) / [Polaris orbit analysis](https://arxiv.org/abs/2407.09641).

Deneb uses the 802 pc association-conditioned spectroscopy scale provisionally. The competing revised Hipparcos scale is about 433 pc. Betelgeuse uses the 222 pc combined radio and Hipparcos solution provisionally, with formal and method-dependent uncertainty retained. Epsilon Aurigae and CK Vulpeculae remain unresolved because the methods yield materially different scales. LL Pegasi remains unresolved because the observed spiral does not independently fix the adopted scale. [Deneb spectroscopy](https://doi.org/10.1051/0004-6361:20078597) / [Betelgeuse astrometry](https://arxiv.org/abs/1706.06020) / [Epsilon Aurigae](https://academic.oup.com/mnras/article/479/2/2161/5038379) / [CK Vul](https://www.aanda.org/articles/aa/pdf/2021/02/aa39634-20.pdf).

[Complete destination classification](../artifacts/v17-remediation-stage4c/destination-classification.csv) / [Scientific waypoint and source inventory](../artifacts/v17-remediation-stage4c/scientific-waypoints.md) / [Competing distances](../artifacts/v17-remediation-stage4c/competing-stellar-distances.md).

## Implementation

The isolated Universe copy uses the accepted typed scientific anchor and chord paths. ICRS directions are expressed on J2000 axes. The inputs include the source position epoch and published tangential motion where material. The existing equatorial-to-scene transformation projects that motion once at JD 2461378.0. The resulting anchor is fixed across playback. This first-order local approximation omits perspective acceleration and resolved orbital phase. Such component and photocentre limitations are recorded where relevant.

The development journey advances to version 5. The v2 and v4 fixture routes remain addressable. Production V17 retains its key and route. The information cards reuse the scientific row path, present a unitized adopted value, uncertainty where available and the selected waypoint, and use the existing layout. Star cards use scientific navigation rows in place of the old Sun-distance row when the scientific card is present.

## Frozen-epoch shadow voyage

The frozen reference is JD 2461378.0. The round trip remains provisional because it includes provisional catalogue and legacy compatibility endpoints. Earth remains first and Hercules A remains the permanent turnaround at token 176. All 250 identities, 498 directed edges, jump mappings and timings carry forward.

| Metric | Value |
|---|---:|
| One direction, outbound or inbound | 1.4562552860759184e24 km |
| Stage 4C round trip | 2.912510572151837e24 km |
| Production V17 reference | 2.0363692228687987e24 km |
| Change from V17 | +8.761413492830381e23 km (+43.02468037%) |
| Stage 4B-R reference | 2.9125105000415837e24 km |
| Change from Stage 4B-R | +7.211025302133146e16 km (+0.00000247588%) |
| Catalogue-to-catalogue edges | 278 |
| Catalogue-to-legacy edges | 86 |
| Legacy-to-legacy edges | 134 |
| Fully calibrated edges, with two non-provisional catalogue endpoints | 194 |
| Edges touching a provisional catalogue anchor | 114 |

The largest increases against Stage 4B-R were HH 211 to Deneb (+9.777620e15 km) and Deneb to the Radcliffe Wave (+8.281451e15 km). The largest decreases were Cygnus X-1 to WR 140 (-3.970109e15 km) and WR 140 to CK Vulpeculae (-3.887858e15 km). Each also applies on the reverse frozen chord. Against V17, the largest increase was J0313-1806 to the Bullet Cluster (+1.476126e23 km) and the largest decrease was AT2022cmc to 3C 279 (-5.314879e21 km). Those two pairs carry earlier-stage changes.

An independent Python calculation reconstructed the 43 new vectors from the recorded angles, distances and proper motions. It checked all 114 changed-anchor chords, the two directed traversals and the complete shadow sum. Maximum relative differences were 1.94e-9 for the vector, 2.22e-16 for the radial scale and 2.69e-9 for the affected chord.

[Complete 498-edge inventory](../artifacts/v17-remediation-stage4c/shadow-498-edges.csv) / [Independent numerical receipt](../artifacts/v17-remediation-stage4c/independent-numeric.json).

## Regression and protected state

The canonical V17 replay matched the accepted JSON receipt for all 250 identities, 498 directed legs and 2,573 restorations. It preserved the route and jump hashes, 290,084-second modeled midpoint, production mileage and persistence behavior. Typecheck and the astronomy, distance, card, navigation-persistence and journey tests passed in the candidate. The card checks covered stellar-row immutability, distinct displayed interval endpoints and 300 updates per metric for R Aquarii. All 118 prior anchor records, positions and card rows matched the accepted snapshot exactly. [Canonical replay receipt](../artifacts/v17-remediation-stage4c/canonical-v17-replay/cycle-result.json) / [Focused regression receipts](../artifacts/v17-remediation-stage4c/focused-regression.json).

The consolidated version 5 run restored 1,000 matched checkpoints (502 outbound and 498 inbound). All accepted fixtures continued with matching camera state. The validator rejected earlier development versions, the legacy metric and corrupted active-leg mileage. It verified both route identity hashes against V17 and Stage 4B-R. [Replay and checkpoint verification](../artifacts/v17-remediation-stage4c/replay-and-restoration-verification.json).

The native WebView2 gallery contains 43 observation pairs and six transition pairs for Barnard's Star, R Aquarii and WR 140. The comparison uses the saved-model checkpoint in the isolated evidence build. Every pair matched camera state, simulation Julian date and time within the phase. The observations include Alpha Centauri's A-component shot. Two independent windowed profiles reopened the inbound Barnard's Star observation and outbound R Aquarii cruise, advanced the checkpoint and preserved the v1 through v4 fixture keys. These tests exercise direct restoration. The accelerated and ordinary full-duration performance results remain those of Stage 4B-R. Stage 4C used windowed native validation. [Matched observation gallery](../artifacts/v17-remediation-stage4c/captures/index.md) / [Native restart receipt](../artifacts/v17-remediation-stage4c/native-resume.json).

The sampled captures retain the authored framing. At 1280 by 720, the maximum card height was 608 px in both variants. The Alpha Centauri card grew from about 457 to 596 px, the largest increase in the sample. The card review should also include Luhman 16 and WR 140, where a longer card covers more of the fixed scene. Some authored descriptions retain historical approximate scales. The navigation rows carry the adopted values. Stage 4B-R card review remains pending alongside review of the new Stage 4C card content. [Capture verification receipt](../artifacts/v17-remediation-stage4c/captures/verification.json).

The installed V17 payload matched all 105 manifest entries. The four V15 and V16 rollback copies matched all 414 entries. The nine historical production journey keys, owner settings, Windows activation configuration and both guidance files retained their fingerprints. V17 advanced from checkpoint 36,142 to 36,512 during ordinary production use. Its log recorded two normal Windows activations at the production origin. The 44 changed runtime files were confined to that production profile and its log. Stage 4C used the development origin and its own profiles.

Stage 4A and Stage 4B-R profile fingerprints matched before and after. The Stage 4B profile verification used path isolation and file last-write metadata. All 2,918 files had last-write times earlier than preflight. The native v5 tests also verified that the v1 through v4 sentinel keys in the test profile retained their values. [Protected-state receipt](../artifacts/v17-remediation-stage4c/protected-state-verification.json).

## Changed files

Universe, isolated source:

- `scripts/test-reach-info-card.mjs`
- `scripts/test-reach-lens-pilot.mjs`
- `src/main.ts`
- `src/reach/ReachAstronomicalDistance.ts`
- `src/reach/ReachPilotRoute.ts`
- `src/reach/ReachStellarCatalogue.ts`
- `src/reach/ReachStellarWaypoints.ts`
- `src/ui/UI.ts`

Screensaver documentation:

- `development/REACH-V17-REMEDIATION-01-STAGE-4C.md`
- `development/REACH-DEVELOPMENT-ROADMAP.md`

[SHA-256 changed-file inventory](../artifacts/v17-remediation-stage4c/changed-files.json) / [Isolated implementation patch](../artifacts/v17-remediation-stage4c/stage-4c-universe.patch).

The eight accepted Stage 4C source files were promoted to canonical Universe in local commit `790be2413079853ddd474d762224f64bf78af71b`. The canonical Screensaver delta consists of the two reports. The local evidence directory holds the original review bundle, profiles, diagnostic outputs and captures.

## Deferred information-card consolidation

Final owner and Aster acceptance of Stage 4B-R and Stage 4C card presentation is pending. The consolidation pass should address card height and scene obstruction for Alpha Centauri AB, Luhman 16 and WR 140. Reconcile historical distance descriptions with the adopted navigation distances. Review redundant fields, including the apparent duplicate orbital-period entries on A0620-00. Standardize units, precision, terminology and uncertainty across destination classes. A general redesign is outside Stage 4D.

## Proposed next astronomical work package

Galaxy-member depth and component identification (S03, D04 and D16). Start with Mayall II's independently identified sightline, WOH G64 and an LMC field or X-ray binary fixture. Catalogue each proxy and distinguish host distance from member depth. Demonstrate that changing the artist's disc orientation leaves scientific vectors and adjacent legs invariant. Keep Solar System ephemerides and extended-structure cases in their separate packages.
