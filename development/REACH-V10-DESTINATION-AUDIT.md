# Reach V10 destination expansion audit

November 24, 2026. Read-only review for the owner.

**Recommendation.** Run two small local galaxy previews first, then prioritize an LMC double cluster, the Black Eye Galaxy and the Cartwheel Galaxy. This yields **117 destinations and 232 round-trip legs** if all five pass review. A later group and gravitational-lens batch would take the route to **119 destinations and 236 legs**. The verified V9 baseline is 112 destinations and 222 legs.

## Baseline and evidence

- Universe HEAD `5ed84187c16930517ea3c07261cd4c330e2b41c5`. Screensaver HEAD `6e32e74b45f13e5158b9f2e9f2f2dc44f1d970bd`. Both working trees were clean at entry.
- Universe `src/main.ts` selects `REACH_PRODUCTION_ROUTE` for ordinary Reach. `src/reach/ReachVoyageDirector.ts` resolves the stop definitions in `V9_STOP_IDS` order from `src/reach/JourneyState.ts`. There are 86 V8-prefix stops and 26 V9 additions, with 30 extragalactic stops total. Earth is index zero and M87* is the turnaround. The outbound leg sequence reverses on return.
- Ordered-ID SHA-256 over UTF-8 `JSON.stringify(ids)` is `8f7e34c137bd6d935894087b603b2a6d4d9a19f4ae0219e48941f20bb46238e0`. This matches the owner-accepted installed V9 evidence for build `reach-v9-live-20261116-05`. The current installation and owner checkpoint were left untouched. [V9 integration and installed validation](REACH-V9-LIVE-INTEGRATION-RESULTS.md)
- **Proven by source and fixture** applies to the route, catalogue mappings, capacity and storage contracts below. **Estimated** applies to integration complexity, visual promise and resource impact. V10 visuals and performance require isolated runtime review.

## Existing rendering and asset inventory

| Path | Reusable for V10 | Constraints |
| --- | --- | --- |
| Universe `src/galaxy/galaxies.ts`, `GalaxyModel.ts`, `src/render/GalaxySprites.ts`, `GalaxyCloud.ts` | Named catalogue of 54 extragalactic galaxies. Five procedural morphology classes, deterministic points, inclination and position angle, sprite-to-near-cloud transition. Use for a thin edge-on silhouette or a clear bar. | Sixteen named galaxies already have stops. A catalogue inclination alone does not give the intended encounter view. `reachGalaxyVantage()` blends a non-elliptical approach 55% toward the disc normal. A narrow target-specific pose override would let NGC 4565 read edge-on without changing the shared renderer. Current classes alone do not give signature dust lanes, tidal tails, collision rings or jets. |
| Universe `src/reach/ReachGalaxyEncounter.ts` and `src/main.ts` `updateGalaxyScale()` | Canonical galaxy lookup, FOV-aware observation distance and target-priority allocation already work for named galaxy stops. | Keep IDs stable. Close clouds are wanted within 18 radii and limited to three per view. Each non-Milky Way cloud can contain up to 160,000 points. The cloud's position/color/weight arrays alone total about 4.27 MiB at that cap, before GPU copies, other buffers and fill cost. |
| Universe `src/data/landmarks.ts`, `landmarkImages.ts`, `src/render/LandmarkSprites.ts`, `NebulaClouds.ts`, `NebulaImages.ts` | Existing host-relative landmark path, photo sprite, and procedural-depth point cloud. Fifteen registered JPEGs under `public/nebulae`. Extragalactic source assets already in use are `30dor.jpg`, `sn1987a.jpg`, `ngc346.jpg` and `ngc604.jpg`. | One spare slot in the 4 x 4 atlas of 512 px squares. Each photo also builds a 24,000-point cloud at startup from a 160 x 160 sampling grid. Atlas and cloud share the image request/decode only within a view. `NebulaClouds` uses filled cluster, remnant shell or nebular depth, plus additive blending and a feather. Keep the 4 x 4 atlas for one pilot. A second global photo needs explicit resource planning. |
| Universe `src/data/blackholes.ts`, `src/reach/ReachBlackHoleEncounter.ts`, `src/render/BlackHolePass.ts` | Existing body/system/host and disc/lens path for the four unused extragalactic holes. M33 X-7 is the strongest alternate if a compact-object stop is wanted. | Camera framing needs per-object tuning and the lens is a per-view screen-space pass. The existing lens targets a compact body. A galaxy-scale lens should use an observational image first. No lens renderer work is proposed. |
| Universe `src/galaxy/FarUniverse.ts` | Synthetic background aggregates add depth to distant encounters. A real group can use a separate, named observation anchor. | The MIT background has synthetic aggregate tiers and supplies no real group membership or observed structures. Assigning a scientific name to one of its random knots would misidentify it. |
| Screensaver `Application/ReachWebApplication.cs` and Universe `src/reach/ReachPanorama.ts` | Native WebView2 windows each render their monitor slice. Reach shares a primary camera pose and composition across followers. Embedded preview has its own profile. | Budget per WebGL view and check aggregate cost across the desktop. For image-backed targets use one world-space anchor and shared observation pose. Check fit, edges and credit legibility across mixed-size slices. |
| Packaging and local extras | The package already supports offline Reach images and source-specific notices. V9 evidence contains review captures and intermediate JPGs, including M31, M87 and SMC screenshots. | Captures are evidence. The Universe package also omits upstream tours and tour media. Production offline asset candidates below use official archive sources and a recorded license. [Build procedure](../BUILD_FROM_SOURCE.md) and [package attribution](../packaging/ATTRIBUTION.md) |

Image costs for planning. The current 2048 x 2048 RGBA8 atlas is 16 MiB at base level and about 21.3 MiB with a complete mip chain per WebGL context. One 512 px source decodes to about 1 MiB at RGBA8, and a 1024 px one to about 4 MiB. For image-led galaxy or group stops, prefer an encounter-scoped, aspect-preserving world-space image, with a stable facing at either approach, an initial 1024 px long-edge budget and a single active texture. A square 1024 px mipmapped RGBA8 texture is about 5.3 MiB per view at that ceiling. Verify loading, disposal and transition cost before adding more. A source TIFF or JPEG file size does not measure resident memory. Existing V9 captures recorded ~39-50 ms maximum RAF intervals for some galaxy transitions and ~83-117 ms in selected first-window black-hole samples. These are historical browser fixture intervals with unknown cause. [Stage 3 measurements](REACH-V9-STAGE3-RESULTS.md) and [Stage 4 measurements](REACH-V9-STAGE4-RESULTS.md)

## Evaluated candidates

Complexity is relative to the V9 production paths. **Local** means the current MIT-renderer/catalogue path with existing package notices. **Image** means the official file and CC BY 4.0 terms verified in the imagery table, with download and derivative work still pending. Each suggested placement preserves existing stop identity and relative order. M87* remains the proposed turnaround.

| Candidate and availability | Distinctiveness and duplication | Complexity and GPU/memory | Panorama and placement | Decision |
| --- | --- | --- | --- | --- |
| NGC 4565, Needle Galaxy (`g48`, local) | Long, thin edge-on disc contrasts with the bulge-dominated Sombrero. A signature dark lane is beyond current generic morphology. | Low/moderate. Existing spiral cloud and a stop-specific viewing angle. No texture or new pass. Near-cloud allocation can hit the current cap. | Keep both tips legible and out of card area, with enough room for the full spindle on one display. Place after Sombrero and before the distant detour/finale. | Batch 1, conditional on clearly distinct silhouette. |
| NGC 1300 (`g49`, local, image available) | Strong face-on bar with hooked arms. Overlaps M106 and NGC 253 if the procedural bar reads as the same shape. | Low. Reuse barred model and pose. Existing point budget, no additional textures on the first pass. | Keep both bar ends visible, compare directly to M106. Place between Sombrero and the Needle as a bridge to the distant detour. | Batch 1, conditional on visible contrast. |
| NGC 1850 (`l-ngc1850`, local plus image) | A compact double cluster and surrounding filaments. Visually separates from G1 and NGC 206 if the photo retains both cluster cores. | Low/moderate. Host anchor and spare atlas slot. One additional decoded 512 px photo and 24,000 startup points per view. Generic local cluster alone is a low-variety fallback. | Preserve the companion in the crop and keep credit clear on primary. Place with LMC stops, after LMC X-3 and before SMC. | Batch 2, first photo. |
| Black Eye Galaxy, M64 (`g33`, local plus image) | Dust band silhouetted against the bright nucleus is distinct from the razor-thin Needle and Sombrero. Existing generic spiral does not express it. | Moderate when sharing the scoped image path. Use model for approach and a credited image-led view of the central region. Keep at most one image resident per encounter and avoid adding a second concurrent point cloud solely for the photo. | Center the dark band on the primary and avoid crushing it in low contrast. Place between Centaurus A* and M101, with a standalone M64 stop. | Batch 2, approve only with recognizable dust band. |
| Cartwheel (ESO 350-40, image, no local authored record) | Two rings and spokes with nearby companions. Strong signature independent of a new morphology shader. Hoag's Object would repeat ring imagery in the same batch. | Moderate. New stable name/anchor and a bounded observational view using the same image path as M64. Keep the original aspect, center on the Cartwheel, and keep useful companion context. | Ring readable on single-monitor and centered across panoramic slices. Treat as a short far-galaxy detour before returning to the M87 pair. | Batch 2, flagship. |
| Stephan's Quintet (HCG 92, image, no local authored record) | Interacting group, tidal debris and shock structures. One foreground galaxy is a projected member of the five seen in the image. A group encounter adds more than another group of spiral stops. | Moderate. One anchor and one downscaled, feathered image. Full mosaic storage and decoded memory are excessive for this use. Member-by-member navigation would be high complexity. | Allow a wider composition that keeps all five visible together on the primary. Place on the distant detour, before or near Cartwheel within the presentation sequence. | Batch 3, one stop. |
| Cosmic Horseshoe (LRG 3-757 and its lensed background galaxy, image, no local authored record) | A blue gravitational arc around a foreground galaxy. Contrast with collision rings by distinguishing lens and source in the caption and separating the stops. | Moderate as a single observational field. High for dynamic galaxy lensing, which this proposal does not depend on. Same one-texture budget. | Near-frontal shared view, small enough to keep the complete arc clear of seams and the card. Place at the end of the distant detour, before rejoining V9 at M87. Use an explicit distance convention in the odometer and label the observed redshift separately. | Batch 3, stretch. |
| NGC 602 (`l-ngc602`, local plus image) | Dense dust ridges around a young SMC cluster. Strong image, but would sit beside NGC 346 and compete with NGC 1850 for the spare atlas slot. | Low/moderate for a one-for-one pilot substitution. A second global photo needs an atlas or residency decision. | Fit ridges and cluster together on the primary. Place after NGC 346 if pursued instead of NGC 1850. | Reserve, excluded from counts. |
| S Andromedae / SN 1885A (`l-sandr`, local) | Distinct historical remnant, weak with generic shell, and easy to confuse with Andromeda's nucleus or the existing remnant class. | Low for registration, moderate for identifiable imaging and nucleus separation. No exact image cleared here. | Would sit within the already dense M31 group. Needs a stable host-relative anchor and a close view that distinguishes it from M31*. | Defer. |
| M33 X-7 (`m33x7`, local) | Adds an eclipsing compact binary in M33. Close framing would have to distinguish it from both existing LMC binaries. | Moderate. Existing binary and lens. Per-view lens overhead, cold transition and two-body framing require measurement. | Frame both bodies in a common safe area during outbound and return. Place after NGC 604. | Compact-object reserve. |
| M81*, M106* and M104* (`m81star`, `m106star`, `m104star`, local) | Three available nucleus visits; each repeats a V9 galaxy host and overlaps existing disc/lens portraits. | Moderate per stop. Existing pass, no new texture needed. Additional system switching, lens frames and nearby cloud load. | Place directly after its own galaxy only if a distinctive encounter is established, with separate anchor restoration and a leg that may have zero catalogue distance. | Defer all three. |
| Antennae (`g54`, local) | Distinct pairing and long tidal tails, absent from generic irregular rendering. Similar encounter class to the Quintet. | Low for registering the generic body, moderate for a verified wide-field photograph, high for an original dual-body and tails model. Two live near-clouds would compete with normal slot priority. | Preserve both nuclei and full tails on one display, then check panorama overlap. Outer local-galaxy group as a future alternative to Quintet. | One combined stop if revisited. A matching wide-field image has not been cleared in this audit. |
| Hoag's Object (image, no local authored record) | Detached blue ring around a yellow core. Strong alternate to Cartwheel, with less structural overlap if used in its place. | Moderate. Same image path and one texture, or high effort for original geometry with independently verified references. | Center the whole opening and core, retain the ring across slices. Same distant-detour placement as Cartwheel. | Reserve as a substitution. |
| NGC 1365 (`g52`, local plus image) and Fornax A (`g51`, local plus image) | Bar and glowing filaments for NGC 1365, complex merger dust for Fornax A. Both overlap shortlisted motifs. The Fornax A image records optical dust, with radio lobes requiring a different asset. | Low as procedural stops, moderate as image-led targets. Same texture ceiling, near-cloud cap and cold transition checks. | In the late local-galaxy section, pick at most one as an alternate to NGC 1300 or M64. Keep the central structure clear of the card and seam. | Reserves. |

### Remaining unregistered named galaxies

Besides the six named galaxy entries in the table (`g33`, `g48`, `g49`, `g51`, `g52`, `g54`), these 32 entries complete the gap between 54 named extragalactic catalogue objects and 16 production galaxy stops. Grouped rows apply the same recommendation and resource assumptions to each listed member. All use local catalogue/material, with no external asset assumed.

| Local IDs and names | Why they rank lower | Complexity, cost, panorama and placement |
| --- | --- | --- |
| `g7` Barnard's Galaxy, `g8` IC 1613, `g9` WLM | Three nearby dwarf irregulars repeat the faint Magellanic visual class. | Low route work. Standard cloud budget, likely faint on side displays. Could appear after the Magellanic section or around M31/M33. Defer unless an individual silhouette holds up. |
| `g10` Sculptor Dwarf, `g11` Fornax Dwarf, `g12` Leo I, `g13` Sagittarius Dwarf | Diffuse dwarf spheroidals overlap the M32/M110 visual role. The local generic Sagittarius Dwarf has no disruption stream as a signature. Sculptor Dwarf is a different object from V9's Sculptor Galaxy. | Low route work, moderate composition if low surface brightness. Close Milky Way surroundings can still retain a large cloud in each view. Fit after the Milky Way exit. Defer. |
| `g15` NGC 55, `g47` NGC 891, `g41` NGC 3628, `g45` M108, `g50` NGC 7331 | Inclined profiles compete with Needle/Sombrero; NGC 55 is represented as an irregular, NGC 3628 lacks its tidal signature in the generic model. | Low/moderate, same pose and cloud budget as Needle. Compare edge-on silhouettes one at a time. NGC 55 fits by NGC 300, NGC 3628 with the Leo Triplet, the others in the nearby galaxy section. Defer. |
| `g18` M83, `g21` NGC 2403, `g34` M63, `g35` M94, `g37` M74, `g38` M77, `g39` M65, `g40` M66, `g42` M95, `g43` M96, `g46` M109 | Standard spirals and bars repeat M31/M33/M81/M101/M106. An M94 starburst ring, M77 active core or a Leo Triplet composition could supply identity in a future asset-backed pass. | Low as individual stops, moderate to high for identifiable multi-object views. Standard three-cloud budget and single shared camera. Nearby galaxy section. Defer individual registrations. |
| `g26` M49, `g27` M60, `g28` M86, `g29` M84, `g30` M100, `g31` M99, `g32` M61, `g44` M105, `g53` M58 | Repeated elliptical, lenticular and spiral encounters add limited variety. M84/M86 and neighbors might work together as a Markarian's Chain view. M105 belongs with the Leo grouping if ever selected. | Low for a single object. Moderate/high for an authored group due to shared framing and only three near-cloud slots per view. Most fit near Virgo A; M105 fits earlier. Defer, retaining contextual neighbors. |

Other local sources. `l-m31v1`, `l-r136a1` and `l-wohg64` already resolve via `star:l23`, `star:l15` and `star:l17`. Their landmark IDs are aliases for counting purposes. NGC 1850, NGC 602 and SN 1885A are the three unused extragalactic authored landmarks. The other four unused extragalactic black holes are listed above. Milky Way `g0` and Galactic landmarks are outside the candidate scope. The catalogue's synthetic galaxies and synthetic far-tier aggregates are context.

## Upstream and the MIT cutoff

**No new upstream imports qualify.** The verified final MIT snapshot is `e52056897364e060fbd6d00951628f163b57d7a1` (October 22). Its direct child `cdbf6c29d0872ba8c81c57a6d9bf02206744ea43` (October 24) switched to AGPL-3.0-or-later. The prior immutable-tree comparison against common ancestor `b495164671520f6ca20e587c39d15a60eaa76d46` found zero new extragalactic catalogue/landmark/black-hole definitions before that cutoff. The current public upstream page still declares AGPL with separate content terms. The pinned GitHub history/API endpoints were unavailable in this session. The destination-level delta below uses the prior November 16 local audit at upstream `c9e6668240bb70b1a4bf24b865da73176b81b6d5`, so it does not establish an exhaustive post-November 16 history. Any later mainline additions are outside the verified MIT boundary. [MIT cutoff evidence](REACH-UPSTREAM-MIT-CUTOFF-01.md), [prior extragalactic audit](<../../V9-ExtraGalactic.md>), [upstream public repository](https://github.com/berkcomba/youreyesinspace)

| Reported upstream additions after cutoff | Disposition for V10 |
| --- | --- |
| November 15 peculiar-galaxy batch `0056e120b340567931151fdf28545a717d4f1253`. Ring family: Hoag, Cartwheel, Lindsay-Shapley Ring (AM 0644-741), Arp 147 ring and companion, NGC 922, NGC 4650A, NGC 660. | Varied ring structures, with substantial overlap among collisional examples. Exclude upstream renderers, catalogue expression and assets. Use only independent Cartwheel or Hoag imagery and facts for the audited V10 path. The other examples would compete for the same far-route and image budget. An original 3D ring family has high complexity and would require independent references and panoramic cost review. |
| Same batch. Interactions/warps: both Mice (NGC 4676 A/B), NGC 4039 with a revised NGC 4038, Tadpole (UGC 10214), both Arp 273 members (UGC 1810/1813), NGC 2207 and IC 2163, Penguin and Egg (NGC 2936/2937), Atoms for Peace (NGC 7252), Integral Sign (UGC 3697). | Twenty appended rows across both families, including companions and a split of the existing Antennae entry. Count systems once when scouting. Tails/warps can add variety, but textured observations need individual redistribution verification, and original spatial versions need distinctive geometry, seam checks and measured budgets. Defer this family beyond the independently sourced Quintet pilot. No imported post-cutoff material. |
| October 28 volumes and resolvable procedural far clusters, November 4 UNGC/2MRS integration and November 5 far-cluster fix. | Excluded. The historical 44,234 survey input rows are coverage, with duplication and separate data permissions unresolved for Reach. Procedural clusters add context without supplying observed cluster membership. No sweep of hundreds of similar new route stops and no AGPL compatibility fixes. |

Keep the existing Berk Comba / BigBrains MIT source grant and third-party notices. Preserve HYG CC BY-SA 4.0 and individual artwork terms. Retain dates, immutable provenance and license for any future MIT recovery. Exclude upstream branding, tours, narration, private/generated site assets and any post-cutoff code, shader or asset. Independently published astronomical facts and properly licensed image derivatives can support an original Reach encounter.

## External image permissions checked

Each exact archive page below identifies the image, supplies a credit and links to the publisher's reuse terms. Checked November 24, 2026. The pages showed no asset-specific restriction. [ESA/Hubble usage terms](https://esahubble.org/copyright/), [ESA/Webb usage terms](https://esawebb.org/copyright/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

| Image / official credit | Proposed offline preparation |
| --- | --- |
| NGC 1850, 2210 x 1546. ESA, NASA and Martino Romaniello (European Southern Observatory, Germany). [heic0108a](https://esahubble.org/images/heic0108a/) | Preserve the smaller companion and filament context with padding or a careful crop. Pilot the spare landmark slot. |
| M64, 897 x 1065. NASA/ESA and The Hubble Heritage Team (AURA/STScI). [opo0404a](https://esahubble.org/images/opo0404a/) | Preserve the full dust band and label the central-galaxy view. The native source fits the proposed budget with a small downscale. |
| Cartwheel, 4685 x 4312. NASA, ESA, CSA, STScI. [weic2211a](https://esawebb.org/images/weic2211a/) | Use the unannotated composite. Preserve rings/spokes and keep the significant companions in frame. Note the infrared mapping. |
| Stephan's Quintet, 12654 x 12132. NASA, ESA, CSA, and STScI. [weic2208a](https://esawebb.org/images/weic2208a/) | Downscale tightly for offline use while preserving the five visible galaxies and shock structure. Record handling of background field and color. |
| Cosmic Horseshoe, 3235 x 2572. ESA/Hubble & NASA. [potw1151a](https://esahubble.org/images/potw1151a/) | Crop and feather enough to retain the lens and whole arc. Avoid mirroring or creating synthetic arcs. |
| NGC 602, 8588 x 5617. ESA/Webb, NASA & CSA, P. Zeidler, E. Sabbi, A. Nota, M. Zamani (ESA/Webb). [weic2425a](https://esawebb.org/images/weic2425a/) | Reserve. Preserve the cluster and dust ridges. Compare against NGC 346 and crop carefully before considering the landmark slot. |
| NGC 1300, 6637 x 3787. NASA, ESA, and The Hubble Heritage Team (STScI/AURA). [opo0501a](https://esahubble.org/images/opo0501a/) | Reserve as an image treatment for the same stop if the procedural comparison fails. Keep the bar and both arms. |
| Hoag's Object, 1521 x 1489. NASA/ESA and The Hubble Heritage Team (STScI/AURA). [opo0221a](https://esahubble.org/images/opo0221a/) | Reserve. Near-square composition can preserve the clean gap and ring. The small background ring should be described separately if visible. |
| NGC 1365, 2026 x 1343. NASA, ESA, CSA, and J. Lee (NOIRLab), A. Pagan (STScI). [weic2306e](https://esawebb.org/images/weic2306e/) | Reserve. Infrared view favors the central region and filamentary dust. |
| Fornax A, 3228 x 3280. NASA, ESA, and The Hubble Heritage Team (STScI/AURA). [opo0511a](https://esahubble.org/images/opo0511a/) | Reserve. Feature the observed optical dust, with close-view framing. |

For an approved asset, keep the complete credit visibly associated with the encounter. Include source URL, CC BY 4.0 link and modifications in the offline notice and retain full resolution, derivative resolution and SHA-256 identifiers in the package inventory. Record crop, rotation, feather, color adjustments and image-derived point sampling as applicable. Observed image colors and any added depth should be described as presentation choices. No images were downloaded for this audit.

## Stages and owner review

| Stage | Additions | Projected destinations | Round-trip legs |
| --- | --- | ---: | ---: |
| Installed V9 baseline | 86-stop V8 prefix plus 26 V9 additions | 112 | 222 |
| 1. Local silhouette and bar | NGC 4565 and NGC 1300 using the existing galaxy renderer and authored framing | 114 | 226 |
| 2. Image-backed identity | NGC 1850, M64 and Cartwheel. Scope the image-led galaxy path to one loaded presentation at a time. | 117 | 232 |
| 3. Distant structures | Stephan's Quintet and Cosmic Horseshoe, through the same image path | 119 | 236 |

These totals count additional stop IDs, with `2 * (N - 1)` round-trip legs for V9-style reversal. Each candidate that fails its visual or resource gate reduces the projection by one destination and two legs. Existing-destination enhancements add zero. Examples for a later independent visual pass are M82 outflows, the Whirlpool's companion, Centaurus A's dust, and M87's jet. Keep those out of expansion counts and scope their assets separately.

Future owner-approved validation should begin with dev-only destination jumps and isolated saves. Compare NGC 4565 directly with Sombrero, and NGC 1300 with M106 and NGC 253. For each photo candidate, check cold-entry decode/upload, steady frame time, repeated entry/exit and memory after release. Inspect one monitor and mixed-size three-monitor fullscreen, including panorama seams, cropping, credit readability and preview isolation. Use the same hardware and V9 scenes as a comparison for GPU and memory measurements. Review whether inserted stops preserve good outbound and inbound rhythms. Use approximate distances and chosen presentation scale deliberately, and distinguish route distance, projected alignment and observational redshift where relevant.

Any later production V10 route change needs explicit owner approval of its save policy. Source check shows that `JourneyState.ts` validates version, route index, destination ID and phase/leg consistency, and V9 writes `the-reach:journey:v9`. The host's `JourneyReset.IsFreshCheckpoint()` validates the V9 Earth checkpoint and its separate reset marker. A V10 rollout could use a separate versioned key and marker to retain a resumable V9 checkpoint and rollback. Starting fresh at Earth or carrying progress into V10 is an owner decision. If carry-forward is chosen, design a copy-based conversion using stable destination IDs, both directions and explicit behavior for interrupted legs spanning inserted stops. Exercise that in isolated fixtures and check the native reset confirmation, odometer and reverse traversal.

## Verification

Ran the existing V9 integration assertions in memory with the evidence-file write section removed. The fixture completed 112 unique stops, 222 ordered legs, 159 checkpoint reconstructions, return/odometer checks and V8 storage isolation. The ordered IDs matched the recorded V9 checksum. Read the catalogue, render paths and host journey/reset code, and checked primary archive image pages and publisher terms. No V10 implementation, runtime imagery preview, GPU benchmark or current installation recheck was performed.

The audit document is the sole workspace change. Rendering, packaging, Windows selection, installation and owner data were outside the execution scope. Implementation awaits owner review.

## Appendix. Complete V9 outbound inventory

The return traverses these same stops in reverse. Numbers below are one-based display order. IDs and runtime profiles come from the production route. The Scope column identifies the 30 extragalactic stops.

| No. | Destination | Production ID | Runtime profile | Scope |
| ---: | --- | --- | --- | --- |
| 1 | Earth | `earth` | planet | Solar System |
| 2 | International Space Station | `iss` | probe | Solar System |
| 3 | Moon | `moon` | moon | Solar System |
| 4 | Hubble Space Telescope | `hubble` | probe | Solar System |
| 5 | James Webb Space Telescope | `jwst` | probe | Solar System |
| 6 | Mars | `mars` | planet | Solar System |
| 7 | Sun | `sun` | sun | Solar System |
| 8 | Parker Solar Probe | `parker` | probe | Solar System |
| 9 | Mercury | `mercury` | planet | Solar System |
| 10 | Venus | `venus` | planet | Solar System |
| 11 | Phobos | `phobos` | moon | Solar System |
| 12 | Deimos | `deimos` | moon | Solar System |
| 13 | Vesta | `vesta` | small | Solar System |
| 14 | Ceres | `ceres` | planet | Solar System |
| 15 | Jupiter | `jupiter` | planet | Solar System |
| 16 | Juno | `juno` | probe | Solar System |
| 17 | Io | `io` | moon | Solar System |
| 18 | Europa | `europa` | moon | Solar System |
| 19 | Ganymede | `ganymede` | moon | Solar System |
| 20 | Callisto | `callisto` | moon | Solar System |
| 21 | Saturn | `saturn` | planet | Solar System |
| 22 | Mimas | `mimas` | moon | Solar System |
| 23 | Enceladus | `enceladus` | moon | Solar System |
| 24 | Tethys | `tethys` | moon | Solar System |
| 25 | Dione | `dione` | moon | Solar System |
| 26 | Rhea | `rhea` | moon | Solar System |
| 27 | Titan | `titan` | moon | Solar System |
| 28 | Iapetus | `iapetus` | moon | Solar System |
| 29 | Halley's Comet | `halley` | small | Solar System |
| 30 | Uranus | `uranus` | planet | Solar System |
| 31 | Miranda | `miranda` | moon | Solar System |
| 32 | Ariel | `ariel` | moon | Solar System |
| 33 | Umbriel | `umbriel` | moon | Solar System |
| 34 | Titania | `titania` | moon | Solar System |
| 35 | Oberon | `oberon` | moon | Solar System |
| 36 | Neptune | `neptune` | planet | Solar System |
| 37 | Triton | `triton` | moon | Solar System |
| 38 | Pluto | `pluto` | planet | Solar System |
| 39 | Charon | `charon` | moon | Solar System |
| 40 | Haumea | `haumea` | planet | Solar System |
| 41 | Makemake | `makemake` | planet | Solar System |
| 42 | New Horizons | `newhorizons` | probe | Solar System |
| 43 | Eris | `eris` | planet | Solar System |
| 44 | Pioneer 11 | `pioneer11` | probe | Solar System |
| 45 | Pioneer 10 | `pioneer10` | probe | Solar System |
| 46 | Voyager 2 | `voyager2` | probe | Solar System |
| 47 | Voyager 1 | `voyager1` | probe | Solar System |
| 48 | Proxima Centauri | `star:c64548` | star | Milky Way |
| 49 | Alpha Centauri A/B | `alpha-centauri-ab` | star | Milky Way |
| 50 | Barnard's Star | `star:c80155` | star | Milky Way |
| 51 | Wolf 359 | `star:c108500` | star | Milky Way |
| 52 | Lalande 21185 | `star:c49269` | star | Milky Way |
| 53 | Sirius A | `star:c29786` | star | Milky Way |
| 54 | Ross 248 | `star:c109365` | star | Milky Way |
| 55 | Epsilon Eridani | `star:c15247` | star | Milky Way |
| 56 | Tau Ceti | `star:c7458` | star | Milky Way |
| 57 | Vega | `star:c83130` | star | Milky Way |
| 58 | Aldebaran | `star:c19796` | star | Milky Way |
| 59 | Polaris | `star:c10818` | star | Milky Way |
| 60 | Pleiades (M45) | `l-pleiades` | landmark | Milky Way |
| 61 | Betelgeuse | `star:c25822` | star | Milky Way |
| 62 | Antares | `star:c73646` | star | Milky Way |
| 63 | Helix Nebula (NGC 7293) | `l-helix` | landmark | Milky Way |
| 64 | Vela Pulsar | `l-vela` | star | Milky Way |
| 65 | Dumbbell Nebula (M27) | `l-m27` | landmark | Milky Way |
| 66 | Rigel | `star:c22577` | star | Milky Way |
| 67 | Orion Nebula (M42) | `l-m42` | landmark | Milky Way |
| 68 | Deneb | `star:c92866` | star | Milky Way |
| 69 | Lich (PSR B1257+12) | `l-lich` | star | Milky Way |
| 70 | Ring Nebula (M57) | `l-m57` | landmark | Milky Way |
| 71 | A0620-00 | `a0620` | star | Milky Way |
| 72 | Lagoon Nebula (M8) | `l-m8` | landmark | Milky Way |
| 73 | Eagle Nebula (M16) | `l-m16` | landmark | Milky Way |
| 74 | Crab Nebula (M1) | `l-m1` | landmark | Milky Way |
| 75 | Crab Pulsar | `l-crabpsr` | star | Milky Way |
| 76 | Cygnus X-1 | `cygx1` | star | Milky Way |
| 77 | Eta Carinae | `star:l3` | star | Milky Way |
| 78 | V404 Cygni | `v404` | star | Milky Way |
| 79 | Carina Nebula (NGC 3372) | `l-carina` | landmark | Milky Way |
| 80 | Cassiopeia A | `l-casa` | landmark | Milky Way |
| 81 | Omega Centauri | `l-omegacen` | landmark | Milky Way |
| 82 | Sagittarius A* | `sgra` | star | Milky Way |
| 83 | R136a1 | `star:l15` | star | Extragalactic |
| 84 | Tarantula Nebula (30 Doradus) | `l-30dor` | landmark | Extragalactic |
| 85 | SN 1987A | `l-sn1987a` | landmark | Extragalactic |
| 86 | WOH G64 | `star:l17` | star | Extragalactic |
| 87 | Large Magellanic Cloud | `galaxy:g3` | galaxy | Extragalactic |
| 88 | LMC X-1 | `lmcx1` | star | Extragalactic |
| 89 | LMC X-3 | `lmcx3` | star | Extragalactic |
| 90 | Small Magellanic Cloud | `galaxy:g4` | galaxy | Extragalactic |
| 91 | NGC 346 | `l-ngc346` | landmark | Extragalactic |
| 92 | M32 | `galaxy:g5` | galaxy | Extragalactic |
| 93 | Andromeda (M31) | `galaxy:g1` | galaxy | Extragalactic |
| 94 | Mayall II / G1 | `l-g1` | landmark | Extragalactic |
| 95 | NGC 206 | `l-ngc206` | landmark | Extragalactic |
| 96 | Hubble's V1 Cepheid | `star:l23` | star | Extragalactic |
| 97 | M31* | `m31star` | star | Extragalactic |
| 98 | M110 | `galaxy:g6` | galaxy | Extragalactic |
| 99 | Triangulum (M33) | `galaxy:g2` | galaxy | Extragalactic |
| 100 | NGC 604 | `l-ngc604` | landmark | Extragalactic |
| 101 | NGC 300 | `galaxy:g16` | galaxy | Extragalactic |
| 102 | Sculptor Galaxy (NGC 253) | `galaxy:g14` | galaxy | Extragalactic |
| 103 | Cigar Galaxy (M82) | `galaxy:g20` | galaxy | Extragalactic |
| 104 | Bode's Galaxy (M81) | `galaxy:g19` | galaxy | Extragalactic |
| 105 | Centaurus A | `galaxy:g17` | galaxy | Extragalactic |
| 106 | Centaurus A* | `cenastar` | star | Extragalactic |
| 107 | Pinwheel Galaxy (M101) | `galaxy:g22` | galaxy | Extragalactic |
| 108 | M106 | `galaxy:g36` | galaxy | Extragalactic |
| 109 | Whirlpool Galaxy (M51) | `galaxy:g23` | galaxy | Extragalactic |
| 110 | Sombrero Galaxy (M104) | `galaxy:g24` | galaxy | Extragalactic |
| 111 | Virgo A (M87) | `galaxy:g25` | galaxy | Extragalactic |
| 112 | M87* | `m87star` | star | Extragalactic |
