# Reach development roadmap

## Independent development policy

Effective November 28, 2026, Reach develops independently. Use independent astronomical research and original implementations. End upstream audits, comparisons, synchronization and imports of code, shaders, assets, catalogue entries, designs or other content. Preserve historical licensing obligations, attribution and repository ancestry. Historical records remain provenance evidence.

## Current production and owner checks

The owner and Aster accepted the V16 production installation on December 4,
2026. Production has **230 unique destinations**, **458 directed legs** and
Hercules A as the permanent turnaround at jump token **176**. The modeled
midpoint round trip is **3 days, 1 hour, 34 minutes, 20 seconds**. **20 curated
destinations remain** before the 250-destination milestone.

The installed payload matched **104/104** manifest hashes. Ordinary playback
measured **29.92-29.99 FPS** across all three physical displays. Escape saved the
V16 journey and relaunch continued it from its checkpoint. V16 began fresh at
Earth. The exact V15 checkpoint was archived, and both rollback copies were
verified. The five-minute idle timeout and the existing resume-security choice
were preserved. The installation run used direct fullscreen playback.
[Installation results](REACH-V16-INSTALLATION-RESULTS.md).

## Visual acceptance for destination reviews

Resolved physical bodies must have coherent, appropriately opaque surfaces
and correct depth behavior. Point-based rendering remains appropriate for
unresolved sources, diffuse emission, stellar populations, gas, dust and
other structures where the observing scale and band support it.

For each new or materially revised destination, record the astronomical
classification, observing band, important physical constituents, renderer
choices and reconstruction assumptions. Use observational references to
check the defining geometry, scale and behavior. Each review must verify:

- Renderer selection appropriate to the subject, scale and observing band.
- Correct opacity and depth ordering, with background, foreground and off-limb probes for resolved opaque bodies.
- Absence of unintended duplicate sources.
- Visibility of the constituents needed to understand the encounter.
- Agreement between the observation card and the rendered scene.
- Consistency with scientific references, with uncertainty and unresolved detail stated on the card where relevant.
- A verdict that distinguishes a visible defect from missing verification.

Performance and deterministic playback are separate acceptance checks.
They do not substitute for visual integrity.

## V17 in development

V17 completes the initial 250-destination milestone with 20 new destinations,
498 directed legs and Hercules A as the permanent turnaround. It is planned as
four stages of five, with owner acceptance between stages. V16 remains the
installed production version.

The accepted foundation ties the saved-distance limit to counted round trips
and route length, moves the production replay, native harness and package
manifest tools into version control, and prepares empty V17 preview stages.
Installed V16 keeps the former 1e25 km limit, reached after about 16.7 days of
cumulative playback. The correction ships with V17. Distance conventions,
checkpoint coordinate limits, stage registry restructuring, Magellanic Stream
visuals and historical gallery remediation are deferred. The paired Universe
commit is `98af9e6867244a8721dff1bb9bb42cc27d27b69d`.
[Foundation results](REACH-V17-FOUNDATION-RESULTS.md).

## Version history

### V16 curated encounters, visual integrity and native closeout

The accepted Universe implementation was committed locally as `d9df93caf4bca0e082433bc9707d814bf2491e09`.

Tokens 207-229 add these 23 destinations in outbound order. All 207 prior
numeric tokens and the relative order of retained destinations are preserved.

| Jump token | Destination |
| ---: | --- |
| 207 | AR Scorpii |
| 208 | Mira and its ultraviolet wake |
| 209 | Red Rectangle |
| 210 | Double Pulsar |
| 211 | R Aquarii |
| 212 | Spaghetti Nebula |
| 213 | Guitar Nebula |
| 214 | Fleming 1 |
| 215 | SN 1006 |
| 216 | CK Vulpeculae |
| 217 | Milky Way |
| 218 | SNR 0509-67.5 |
| 219 | Magellanic Stream |
| 220 | Virgo H-alpha Bridge |
| 221 | NGC 4622 |
| 222 | 3C 321 |
| 223 | Dragon Arc |
| 224 | Einstein Zigzag |
| 225 | 3C 279 |
| 226 | Taffy Galaxies |
| 227 | Penguin and Egg |
| 228 | AT 2019qiz |
| 229 | 3C 236 |

The dedicated Milky Way exterior follows Sagittarius Dwarf and Tidal Stream
and precedes R136a1. Its primary observation card shares its fade with a red
23 px **Earth** locator at the projected, approximate Solar System position.
The marker only appears during the Milky Way hold while the point is in frame.
[Milky Way science and placement](REACH-V16-STAGE1R-RESULTS.md) /
[Final review fixes](REACH-V16-FINAL-REVIEW-FIXES-RESULTS.md).

The visual integrity audit identified perforated photospheres in AR Scorpii and
M33 X-7. Both received coherent opaque surfaces, and M33 X-7 retains its donor
eclipse. Haumea gained its narrow ring and revised framing. Target-scoped
catalogue suppression removed duplicate cues for R Aquarii and Mirach. The
Fleming 1 card identifies its unresolved central binary. SMC X-1 and VFTS 352
retained their opaque positive-control behavior. The audit retains unverified
entries and distinguishes missing evidence from observed defects.
[Visual integrity audit](REACH-V16-VISUAL-INTEGRITY-AUDIT.md) /
[Correction results](REACH-V16-VISUAL-INTEGRITY-02-RESULTS.md).

Legacy maintenance centres the compact source of LMC X-1 in front of its
opaque O-type donor and of LMC X-3 in front of the Milky Way. Both holds have a
slow arc and dolly. LMC X-1 passed background, foreground and off-limb probes
in both directions. Whirlpool distinguishes NGC 5195 from M51. Sombrero uses a
warm bulge, broad disc, dark lane and diffuse halo. Needle retains its thin
edge-on disc and dark lane. Sombrero and Needle now move gently during the hold.
WOH G64 retains a clearly labeled historical photosphere portrait.
[Legacy maintenance](REACH-V16-PREINTEGRATION-MAINTENANCE-RESULTS.md).

M31* now accepts its existing frame identity on the side displays, preventing
those views from freezing while the primary continues. The 3C 236 checkpoint
validator accepts the authored departure envelope. Destination Jump presents
alphabetical lists, limits FROM to supported sources, defaults to Earth and
Moon, and groups only distinct DEV-only destinations after route entries. The
picker uses the manifest-matched installed payload and isolates each test.

Integration replayed 458 legs and reconstructed 2,333 checkpoints, including
1,636 authored-encounter samples. Native checks covered both directions through
the Milky Way placement, depth, shader preparation and resource disposal. The
offline [owner review gallery](REACH-V16-VISUAL-REVIEW.html) and
[manifest](REACH-V16-VISUAL-REVIEW-MANIFEST.md) contain 230 principal images,
378 phase images, before/after comparisons, references and audit verdicts.
The gallery media, private profiles, raw checkpoints and diagnostics remain
local under the ignored artifacts directory.
[Integration results](REACH-V16-INTEGRATION-RESULTS.md) /
[Installation results](REACH-V16-INSTALLATION-RESULTS.md).

Accepted limitations include faint outer edges in Whirlpool and Needle, the
historical WOH G64 portrait without modeled asymmetric dust, and documented
reconstruction choices for Milky Way spiral structure and other subjects.
Historical audit entries with incomplete coverage stay open.

### V15 curated encounters and point shader preparation

The accepted V15 implementation was committed locally in Screensaver
`8ad1afb2724769d3bc1778a3a82bfc52c2712a18` and Universe
`b1ce21b4172a7eac699a290bdb7ae84d56f44066` on December 2, 2026.

V15 adds 22 curated encounters at numeric tokens 185-206 and retains every
token from V14. The production voyage has 207 unique stops and 412 directed
legs. Hercules A is the permanent turnaround at token 176. The modeled
midpoint round trip is 65 h 36 min 44 s. The closeout audited all Earth
distances and documented the separate light-travel and route conventions.

Asynchronous point shader preparation reduced cold entry stalls when the
full approach supplied enough lead time. The owner accepted the 38.7 ms
full-approach activation p95, the isolated 56.1 ms desktop preparation gap,
and the insufficient-preparation fallback for near-entry checkpoint restores.
[Integration results](REACH-V15-INTEGRATION-RESULTS.md).
[Distance audit](REACH-V15-DISTANCE-CARD-AUDIT.md).

### V14 curated destination expansion

Aster accepted the V14 installation on November 29, 2026. Its voyage had
185 destinations and 368 directed legs. M87* followed Virgo A outbound and
Hercules A remained the turnaround at token 176. V14 began a fresh voyage at
Earth and retained the V13 history. [Installation results](REACH-V14-INSTALLATION-RESULTS.md).

The 490.6-second V14 native soak measured 29.99-30.02 FPS across the three
displays during observation. Entry intervals reached 202.1 ms for AT2022tsd
and 181.9 ms for VFTS 352. Hercules A measured 35.2 ms and 35.1 ms on its two
integration passes. [V14 native performance](REACH-V14-INTEGRATION-RESULTS.md#native-three-monitor-soak).

| Accepted stage | Encounters and final presentations |
| --- | --- |
| [Stage 1](REACH-V14-STAGE1-RESULTS.md) | **Bullet Cluster** reveals the bow shock and displaced lensing mass. **Quipu** pulls back from a chain of cluster knots into an observationally informed schematic network. **Hanny's Voorwerp** reveals the detached oxygen-emission cloud beside IC 2497. **VFTS 352** shows two hot stellar lobes sharing a contact surface. |
| [Stage 2](REACH-V14-STAGE2-RESULTS.md) | **Supernova Refsdal** shows delayed appearances of one supernova. **Einstein Cross** preserves four compact quasar images. **Sunburst Arc** resolves bright arc segments and repeated knots. **Abell 3376** shows opposing radio relics. **Abell 1367 orphan cloud** isolates the multiphase gas cloud. |
| [Stage 3](REACH-V14-STAGE3-RESULTS.md) | **Boötes Void** moves from the surrounding population into the underdensity. **Sloan Great Wall** presents a flattened sheet. **Hercules A** exposes rings within its radio lobes. **3C 273** follows glare suppression with the resolved optical jet. **J0313-1806** presents the early-universe quasar and H-beta shell. **NGC 1275** resolves individual ionized filaments. |
| [Stage 3R](REACH-V14-STAGE3R-RESULTS.md) | **J0313-1806** uses the corrected astrometric anchor, revised aim and a slightly wider closest view. A localized reduction in the inherited galaxy background keeps the unresolved nucleus and the H-beta shell distinct in the native primary view. |
| [Stage 4](REACH-V14-STAGE4-RESULTS.md) | **NGC 6240** shows two active nuclei in a dusty merger. **AT2022tsd (Tasmanian Devil)** shows recurring optical flares with quiet intervals. **AT2017gfo / GW170817** evolves from blue to red and fades beside NGC 4993. **Integral Sign Galaxy (UGC 3697)** has a clearly warped disc. **NGC 5291** emphasizes detached tidal condensations. **NGC 1052-DF2** shows a diffuse host with prominent globular clusters. |
| [Stage 4R](REACH-V14-STAGE4R-RESULTS.md) and [Stage 4R2](REACH-V14-STAGE4R2-RESULTS.md) | The two transients became the primary subjects. The accepted close, oblique paths retain the wide establishing views, bring the host behind and around each point source with parallax, preserve the flare and spectral sequences, and pull back on departure. |
| [Final integration](REACH-V14-INTEGRATION-RESULTS.md) | Hercules A superseded the provisional Sunburst Arc turnaround. Sunburst Arc, Quipu, J0313-1806, 3C 273 and NGC 1275 remain ordinary production encounters. Artwork remains original and scientific attribution stays in documentation. |

### V13 curated destinations

V13 expanded the autonomous voyage to 164 unique destinations and 326 directed round-trip legs, with M87* as the turnaround. The V12 sequence and its numeric jump tokens were preserved. The owner accepted the local V13 installation on November 28, 2026. The V13 closeout recorded idle activation and M49 shell visibility under ordinary room lighting as non-blocking owner checks. [Integration results](REACH-V13-INTEGRATION-RESULTS.md) and [installation results](REACH-V13-INSTALLATION-RESULTS.md).

## Long-term direction

The Reach screensaver will supply the astronomical environment and rendering foundation for a future first-person idle and incremental space exploration game. After the curated expansion, research observed galaxy groups and clusters, local and neighbouring superclusters including Laniakea, cosmic filaments, walls and voids, and large-scale cosmic web populations. Deep-universe observations and the cosmic microwave background follow as a separate presentation area.

This work needs a separately designed hierarchical spatial and rendering architecture. It will have its own design and review.
