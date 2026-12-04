# Reach V16 final review fixes

**ASTER-REACH-V16-FINAL-REVIEW-FIXES-01 | December 4, 2026 | Owner and Aster review**

## Milky Way Earth locator

The primary display now marks the approximate Solar System position with a small dot, tick and the label **Earth**. The locator projects the existing Sun-relative catalogue origin through the same camera as the galaxy. The observation card identifies the exterior as a scientifically informed reconstruction and explains what the marker represents. The Milky Way camera path and framing are retained.

The locator inherits the card's opacity. It also fades as the projected point crosses the edge of the primary display. That point starts outside the primary frame on the outbound hold, so the label enters shortly after the card begins its fade. Both directions show the label during the hold and fade it out with the card. The locator was absent in the sampled approach and departure, on the panoramic followers, at R136a1 and during the Sombrero and Needle observations. [Milky Way gallery entry](REACH-V16-VISUAL-REVIEW.html#jump-217) / [Full-resolution observation](../artifacts/v16-integration/review-fixes-evidence/217-outbound-middle-primary.jpg) / [Visibility and fade measurements](../artifacts/v16-integration/review-fixes-evidence/marker-scope.json)

## Sombrero and Needle observation motion

Both cameras arc slowly around the galaxy and ease about 4.5% closer near mid-hold before easing back to the initial standoff. The arc reverses on the inbound pass. The Sombrero retains the warm bulge, broad disc and dark dust lane. The Needle retains its thin edge-on disc, central bulge and dust lane. Native poses turned 3.14 degrees for Sombrero and 2.17 degrees for Needle between the early and late captures in each direction. The camera applies only the change implied by elapsed observation time, using the existing saved camera and phase fields. [Sombrero gallery entry](REACH-V16-VISUAL-REVIEW.html#jump-111) / [Needle gallery entry](REACH-V16-VISUAL-REVIEW.html#jump-113) / [Early, middle and late comparison](../artifacts/v16-integration/review-fixes-evidence/observation-sequences.jpg)

## Validation

- Replayed all 458 directed legs, verified all 230 destination identities and the numeric jump registry, and retained Hercules A at token 176. The focused fixture restored 46 approach, observation and departure states and compared the next step. Modeled timing matches the integrated baseline. [Restoration receipt](../artifacts/v16-integration/review-fixes-evidence/restoration.json)
- Captured 72 full-resolution native frames across the three displays, including early, middle, late and departure in each direction for the three affected encounters. Observed averages were 29.89-30.02 FPS. [Native captures](../artifacts/v16-integration/review-fixes-evidence/native-captures.json) / [Performance and camera measurements](../artifacts/v16-integration/review-fixes-evidence/validation.json)
- Updated only tokens 111, 113 and 217 in the offline gallery and manifest. The gallery still has 230 principal screenshots, with 378 additional phase captures. Offline navigation, search, direct links and full-resolution enlargement passed in Edge. [Gallery](REACH-V16-VISUAL-REVIEW.html) / [Manifest](REACH-V16-VISUAL-REVIEW-MANIFEST.md)
- Verified all 104 files in the staged payload manifest. The host, jump registry and other packaged files outside the web bundle are byte-identical to the integrated stage. The launcher validated all 230 staged destinations. Installed V15, its observed live checkpoint files and Windows settings matched the preflight fingerprint. All 101 V15 rollback payload files and the archived checkpoint hash were checked. [Updated staged manifest](../artifacts/v16-integration/stage/PAYLOAD-SHA256.json) / [Web bundle comparison](../artifacts/v16-integration/review-fixes-evidence/web-changes.json) / [Isolation evidence](../artifacts/v16-integration/review-fixes-evidence/owner-after.json)

V16 remains staged for owner and Aster review before installation.
