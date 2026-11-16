# REACH-UPSTREAM-MIT-CUTOFF-01

## Pre-AGPL Feature Recovery Audit

Audit date: November 16, 2026. Status: discovery complete; implementation awaits owner review.

Recommendation: retain the V9 proposal of 26 new destinations. Build its galaxy encounter path from capabilities already present locally. No additional extragalactic destinations or improved galaxy/black-hole rendering implementations were introduced in the verified post-divergence MIT window. Recover the small tile-horizon correction first if a separate rendering maintenance batch is wanted. Ring illumination is the next small optional recovery; stellar and ring-particle effects belong in later adaptation batches.

The Reach remains MIT. Personal use and lack of commercial objectives do not replace a component's license. No post-cutoff implementation is recommended for incorporation.

## 1. Scope and evidence

Inspected both repository-local AGENTS.md files, Screensaver BUILD_FROM_SOURCE.md, packaging/ATTRIBUTION.md, CREDITS.txt, Universe LICENSE/NOTICE.md, relevant runtime source and Git history, and C:\Storage\V9-ExtraGalactic.md. The V9 document is a prior audit, not independent proof of current installation state.

| Repository | HEAD inspected | Working tree |
| --- | --- | --- |
| Universe | `291b9fa608efc727df8a24e42201fe749ca7fa0e` | Dirty; current voyage, journey and preview edits included in source inspection |
| Screensaver | `f614d42b470f851e319c7617069cedfa2ed3e0c5` | Dirty; reset source, README and development evidence already present |

Confidence labels used throughout:

- Proven by code/history: inspected source, immutable tree contents, commit metadata or actual diff.
- Plausible but assumption-based: integration benefit, difficulty or performance implication.
- Unverified: runtime presentation, performance, legal status not established by inspected evidence, or owner acceptance.

Upstream was read through public GitHub HTTPS API/raw endpoints. No fetch, clone, remote Git command, Git-object import or branch operation was used. Temporary copies contain MIT-pinned text and metadata. No AGPL renderer was examined or used as an implementation template. The transition API response was processed only for licensing declarations and metadata. Later capabilities below are exclusions identified using the existing V9 audit, not implementation templates.

## 2. Exact licensing boundary

| Boundary | Immutable commit | Author timestamp (UTC) | Evidence |
| --- | --- | --- | --- |
| Last MIT snapshot on history leading to switch | `e52056897364e060fbd6d00951628f163b57d7a1` | 2026-10-22 17:40:12 | Direct parent; LICENSE is MIT; package.json declares MIT; NOTICE describes MIT source |
| First AGPL commit on that history | `cdbf6c29d0872ba8c81c57a6d9bf02206744ea43` | 2026-10-24 12:53:33 | Replaces MIT LICENSE with AGPL grant/text; updates package/NOTICE/README; adds LICENSE-CONTENT.md |
| Shared divergence baseline | `b495164671520f6ca20e587c39d15a60eaa76d46` | 2026-10-10 02:21:24 | Exact merge base reported by compare against final MIT; also exists in local history |
| Initial public MIT release | `5f23915d1d9dbe8bf101a59394ae45454dfe92e1` | 2026-09-29 18:02:49 | Root release and original LICENSE addition |

**Proven by history, not dates alone:** LICENSE path history returned the root addition and transition replacement. The transition has one parent, the exact MIT SHA above. Its LICENSE diff removes the MIT grant and inserts AGPL-3.0-or-later. This establishes the boundary for the examined lineage, not unexamined private branches.

Pinned evidence:

- [License history API](https://api.github.com/repos/berkcomba/youreyesinspace/commits?path=LICENSE&per_page=100).
- [Transition commit and parent](https://github.com/berkcomba/youreyesinspace/commit/cdbf6c29d0872ba8c81c57a6d9bf02206744ea43).
- [Final MIT LICENSE](https://github.com/berkcomba/youreyesinspace/blob/e52056897364e060fbd6d00951628f163b57d7a1/LICENSE), [NOTICE.md](https://github.com/berkcomba/youreyesinspace/blob/e52056897364e060fbd6d00951628f163b57d7a1/NOTICE.md), [package.json](https://github.com/berkcomba/youreyesinspace/blob/e52056897364e060fbd6d00951628f163b57d7a1/package.json).
- [Transition LICENSE](https://github.com/berkcomba/youreyesinspace/blob/cdbf6c29d0872ba8c81c57a6d9bf02206744ea43/LICENSE), [NOTICE.md](https://github.com/berkcomba/youreyesinspace/blob/cdbf6c29d0872ba8c81c57a6d9bf02206744ea43/NOTICE.md), [LICENSE-CONTENT.md](https://github.com/berkcomba/youreyesinspace/blob/cdbf6c29d0872ba8c81c57a6d9bf02206744ea43/LICENSE-CONTENT.md).

At final MIT, LICENSE and NOTICE.md are the only license/notice-named files in the recursive tracked tree. LICENSE-CONTENT.md is absent; its raw endpoint returned 404. Copyright is `Copyright (c) 2026 BigBrains (https://bigbrains.com.tr)`. The MIT source license expressly excludes the upstream name/logos and third-party public/ assets.

The transition README refers to `mit-final`, but the exact tag-reference API returned 404. The public tags listing returned only `v0.6`, pointing at the AGPL transition itself. Neither label is a verified MIT reference. Use the full immutable MIT SHA and pinned license contents. Tags are movable even when present. [Public tags API](https://api.github.com/repos/berkcomba/youreyesinspace/tags?per_page=100).

The transition content file reserves tour/lesson/event/narration content and requires permission for inclusion in another product. Its absence in the MIT tree is not blanket clearance for earlier audio, photographs or separately owned assets. These are unnecessary for the recommended recovery and excluded rather than resolving ambiguous historic grants here.

## 3. Comparison and completeness

The [upstream compare](https://api.github.com/repos/berkcomba/youreyesinspace/compare/b495164671520f6ca20e587c39d15a60eaa76d46...e52056897364e060fbd6d00951628f163b57d7a1) reports 39 commits after divergence. None of those exact commit IDs is in local HEAD ancestry. This does not imply every behavior is missing: local equivalents were checked separately.

Compare responses can truncate file lists, so discovery used both complete recursive Git trees: 704 entries at divergence, 1,128 at final MIT, both `truncated: false`. Blob comparison found 399 added/changed files, no deletions, and 38 added/changed src/ files. Most new material is Academy lessons, narration and presentation. Appendix A records the complete 39-commit window.

**Proven by tree comparison:** no post-divergence changes to `src/galaxy/galaxies.ts`, `GalaxyModel.ts`, `FarUniverse.ts`, `ProcStars.ts`, `src/data/landmarks.ts`, `landmarkImages.ts`, `blackholes.ts`, `src/render/GalaxyCloud.ts`, `NebulaClouds.ts`, `BlackHolePass.ts`, or their existing galaxy/nebula/black-hole shader implementations. GalaxySprites/LandmarkSprites changed, but the MIT-window changes are visibility/picking/distance-label plumbing, not new morphology or improved cloud LOD.

Final MIT galaxies.ts, GalaxyModel, FarUniverse, ProcStars and landmarkImages match current local source after line-ending normalization. Other files contain local adaptations and must not be replaced wholesale:

- GalaxyCloud adds adaptive point shader defines.
- NebulaClouds shares image loading locally and uses a circular feather.
- BlackHolePass uses projection matrices instead of the old aspect/FOV reconstruction.
- BodyRenderer/star.frag have local Betelgeuse/WOH G64 convection and dust treatment.
- TileGlobe has local sector-camera frustum handling; its horizon test retains the old latitude-clamp calculation.

These are compatibility findings, not a B1 investigation or a recommendation to change panoramic rendering.

## 4. Action table

Difficulty is an engineering estimate. Ready means suitable for a scoped integration proposal, not compiled, runtime-tested or authorized now. Candidate IDs map to the provenance records below.

| Feature | MIT provenance | Already local? | Benefit | Difficulty | Recommendation |
| --- | --- | --- | --- | --- | --- |
| C1 Tile nearest-point horizon correction | `5eff8b0`, Oct 20 | No equivalent correction | Avoid overly aggressive tile rejection near limb | Low | Ready to incorporate; first actual recovery |
| C2 Ring grazing-light floor | `e8161b4`, Oct 20 | No; old formula remains | Low-illumination ring readability | Low | Ready to incorporate; optional visual slice |
| C3 Animated photosphere/chromosphere | `690bfda`, Oct 20 | Partial local equivalent; different design | General stellar animation/detail | Moderate/high | Worth adapting later; preserve local treatments |
| C4 Ring boulders and far specks | `320e93d` and MIT follow-ups | No RingParticles | Close ring-flight interest | Moderate/high | Worth adapting; outside V9 priority |
| C5 Procedural population visibility gate | `1905c9c`, `a2ca1ae`, Oct 18 | No corresponding gate | Optional population control; possible savings | Moderate | Worth adapting only if encounter needs justify it |
| C6 Generated-label tracking/hysteresis | `c06ec6b`, Oct 18 | No equivalent trackLabels | Smoother optional labels | Moderate | Exclude from minimal V9; low value |
| C7 Near-light setting | `bf0c435`, Oct 20 | Fill infrastructure exists; toggle absent | Free-flight close-up visibility | Low/moderate | Exclude from recovery priority; overlaps local lighting |
| C8 Galaxy models, clouds and far tiers | `5f23915`, Sep 29 | Yes | 54 named extragalactic galaxies and procedural context | No import; significant encounter integration | Already present; use for V9 |
| C9 Galaxy LOD arm/orientation consistency | `418e1bb`, Oct 7 | Yes | Sprite/cloud continuity | No import | Already present; retain local variants |
| C10 Landmarks, stellar systems and photo clouds | `bfe133c`, Oct 1; `0f1a0ba`/`794fe46`, Oct 9 | Yes | Internal V9 targets without new downloads | Easy/moderate per target | Already present; route integration first |
| C11 Black-hole bodies/lensing/targeting | `4493412`, Oct 1; `418e1bb`, Oct 7 | Yes | Nine extragalactic systems | Moderate per encounter | Already present; target-specific framing |
| C12 Sedna/Gonggong/Quaoar/Orcus | `50f17ca`, Oct 15 | Corresponding IDs absent | Non-extragalactic breadth | Low/moderate | Exclude from V9 scope |
| Peculiar galaxies, surveys, later volumes/fixes | First introduced after switch, per V9 history | No equivalent | Potential future value | Significant | Exclude upstream implementations |
| Academy, narration, branding/UI/website | Various MIT-window commits | Mostly absent | No practical autonomous voyage gain | Unnecessary | Exclude; content rights also separate |

## 5. Candidate provenance and dependencies

Paths below are relative to C:\Storage\Universe. For C1-C7/C12 the relevant implementation and wiring exist in final MIT source; no AGPL gap filling is needed. Complete means source-complete, not executed by this audit.

### C1. Tile horizon correction - ready

Original: `5eff8b0cdb5d530f316a398c27ee101850ce188b`, 2026-10-20 13:36:11 UTC. Only file: `src/render/TileGlobe.ts`, `TileGlobe.update()` and its `visit()` closure.

Uses local ellipsoid radius for the horizon estimate, computes a meridian geodesic foot instead of always clamping camera latitude, and checks edge endpoints. Local code still uses Re and direct latitude clamping. The commit calls this exact nearest-point culling; this audit does not certify it as an exact ellipsoid horizon solution.

Dependencies: existing Re/Rp, DEG and angularDistance; no new package/asset. MIT notice only. Port only the horizon/nearest-point hunks, retaining local multi-frustum logic. Benefit is plausible from the rejection geometry; no visible defect was reproduced. Future checks: dateline/poles, oblate bodies, limb refinement and existing display paths.

### C2. Ring illumination - ready

Original: `e8161b4c4e4c572915d10a45e642a5cd6874c52a`, 2026-10-20 12:47:02 UTC. File: `src/render/shaders/rings.frag`, main lighting expression.

A shader approximation to multiple scattering, not a physical scattering solver. Local code retains abs(NdotL) and the old darker transmission expression. The isolated illumination hunk uses existing inputs: no boulders, textures or new uniforms. Do not copy final MIT rings.frag wholesale: it also includes C4's uLocalFade contract. MIT notice only. Low integration difficulty; changed brightness needs owner visual review. No measured appearance/performance claim.

### C3. Stellar animation - worth adapting

Original: `690bfda9ff73a402f206540f4705772494863ac1`, 2026-10-20 11:33:37 UTC. Files: `src/render/BodyRenderer.ts` (`BodyView` construction/update), `src/render/shaders/star.frag`, `corona.frag`.

Complete MIT wiring includes uRealTime, rim colors, seed and prominence controls. Photosphere adds animated cellular noise, pixel-footprint detail fading, spots/faculae and temperature-based shading; corona adds chromosphere/spicule/prominence approximations. Wall-clock animation avoids coupling all detail to accelerated simulation time. Dependencies: existing shader noise/color helpers and BodyView uniforms; no external asset/package.

Local stars already have convection phases and WOH G64 dust. Wholesale replacement would change those contracts. Preserve local seeds, defines and color decisions; assess only useful MIT routines. Each of three cellular octaves can evaluate a 27-cell neighborhood; lower GPU cost is unproven. MIT notice only; moderate/high visual and integration risk. Not a V9 prerequisite.

### C4. Ring particles - worth adapting later

Introduced: `320e93df4a7189593fc5a6d10d600bf73d513c29`, 2026-10-20 12:42:08 UTC. Follow-ups: `5470e4bc572687f3c0e589ce66dd7f02a6e1c7d6` (12:53:06), `1cf8824c50b28d26819a0fc9eb2d86f2632e7cbe` (13:04:26), `3c16b8ec536fb32421ca722d7ddf9c3fd1c384b2` (13:06:43), all October 20 UTC.

Files: new `src/render/RingParticles.ts` (constructor/update/dispose), ringrock.vert/.frag, ringdust.vert/.frag, shader index; BodyView ownership/update/disposal and sheet uLocalFade; main.ts render-settings plumbing; Settings/UI/translations for the option. Later MIT follow-ups add 600 km range/power-law boulders, gentle fading and sparse points within 400,000 km. The base commit also changes branding/CSS: exclude those hunks.

Complete at cutoff. Dependencies: Three.js instancing/points, body ring data, lighting/shadow uniforms, synchronized sheet/particle fades. No model/photo download. Roughly 100,000 instances and extra point work mean cost is unmeasured. Local code lacks RingParticles/uLocalFade. Port with lifecycle/uniform ownership if approved, not disconnected shader pieces. MIT plus existing Three.js notice. Ring fly-through route design is separate scope.

### C5. Procedural visibility - optional adaptation

Original `1905c9c82dd773a6bfcac56ee1c01ed7f400fe5a`, 2026-10-18 11:15:36 UTC; final defaults changed by `a2ca1ae2f0f66513b444053dfc5cb10977e264c4`, 11:26:23 UTC. Files: main.ts settings/updateGalaxyScale, GalaxySprites.setProcedural()/pick(), Settings/UI/locale dictionaries; label options also affect main/Overlay.

Complete MIT gate; initial off default was superseded by on. Restricts procedural sprite drawing, far tiers/stars and near-cloud creation. No equivalent broad setting locally. MIT notice; no new asset/package. Savings are assumption-based while disabled. A blanket screensaver disable removes useful procedural context/fly-through stars too. Adapt only if a measured need justifies it; do not import explorer UI or change V9 scenery defaults automatically.

### C6-C7. Low-priority adjacent changes

C6: `c06ec6b4354273b3b1fe582b5b4ba13c11a8b22f`, 2026-10-18 11:05:57 UTC; ProcStarPoints.update()/refreshLabels()/trackLabels() and Overlay retention. Complete MIT source, no local equivalent tracking path. Depends on label IDs/references and surrounding StarPoints/main/Overlay label contracts. MIT notice, no asset; moderate integration. Useful only if generated labels are deliberately shown, not new geometry/encounter support.

C7: `bf0c435b8495130c83f8af495623d0d4275e9ae5`, 2026-10-20 13:26:33 UTC; main fill-light logic, Settings/UI/translations. Complete MIT option; local tour/work-light infrastructure already exists. Dependencies: current target/reference, distance gating, fill interpolation. MIT notice, no asset. Overlap and lighting taste make recovery low priority.

October 18 distance-label, hit-test and auto-orbit-input changes serve explorer interaction. Black-hole label picking is not new lensing or autonomous targeting. Native screensaver input exit remains host-owned.

### C8-C11. Inherited capability, not missing upstream work

| Capability | Original full SHA and date | Files / ownership | Complete MIT capability and local status |
| --- | --- | --- | --- |
| C8 Named/procedural galaxies and distant aggregate tiers | `5f23915d1d9dbe8bf101a59394ae45454dfe92e1`, Sep 29 | galaxy/galaxies.ts, GalaxyModel.ts, FarUniverse.ts, ProcStars.ts; render/GalaxySprites.ts, GalaxyCloud.ts; galaxy/point shaders; main.updateGalaxyScale | Complete procedural explorer rendering inherited; 54 extragalactic named records plus Milky Way |
| Galaxy point approach/orbit | `23ed5653fc809dcdcbcb03ac0488902482fd625f`, Oct 7 | main.App.goToGalaxy()/centerGalaxy(); camera/CameraController.goToPoint() | Already local; orientation-aware approach and point anchor simplify original V9 work; autonomous lifecycle incomplete |
| C9 LOD consistency/binary corrections | `418e1bb55d555d870d4cd902042266cc770ea237`, Oct 7 | galaxies arm/pitch arrays; GalaxySprites constructor; galaxy.vert/.frag; GalaxyModel; astro/binary.ts, Universe, black-hole data | Inherited common arm/pitch and sprite orientation correction; barycentric binaries |
| C10 Nearby-galaxy landmarks/stars | `bfe133c43cf34cfa5a069f90d2e42b735a4c806a`, Oct 1 | data/landmarks.ts; Universe.galaxyPlanePoint()/landmark systems; LandmarkSprites | Complete generic authored representations; local classification changes do not add missing targets |
| C10 Photo sprites | `0f1a0baa36cfdb5aa2a2e609de25bba9ca7b6d8f`, Oct 9 | data/landmarkImages.ts; public/nebulae/*.jpg; scripts/fetch-nebulae.mjs; LandmarkSprites | Already local; asset permission separate from code |
| C10 Image-derived near clouds | `794fe46ca18132e8989cd374e34b4a17c40ee921`, Oct 9 | render/NebulaClouds.ts; shaders/nebulacloud.vert and point shaders; main | Already local; image-derived procedural depth, not measured 3D structure |
| C11 Black holes/lensing | `44934125d810f114c37c7063b7392a22ffec99f7`, Oct 1 | data/blackholes.ts, Universe.blackHole()/system resolution, BlackHolePass.target(), blackhole.frag; main.goToBlackHole()/centerBlackHole()/updateBlackHole | Complete inherited explorer capability; local projection changes retained; autonomous framing target-specific |

Dates above are in 2026. Dependencies: C8/C9 need GalaxyIndex/Model, frames, deterministic RNG, shaders and Three.js; C10 needs landmark resolution and licensed offline JPEGs only for photographic targets; C11 needs system/frame switching, bodies, binary data where applicable and existing lens postprocessing. These are local. No survey catalogue, peculiar model or AGPL fix is required. Source-code MIT/Three.js notices apply; photo/data requirements are separate in section 6.

GalaxyCloud.update() crossfades over 8-18 radii; main creates clouds within 18 radii, at most three alive. FarUniverse has 260,000 cluster aggregates and 160,000 supercluster-scale aggregates with distance fades. These are synthetic statistical structures, not real mapped cluster encounters or individually resolvable member galaxies. V9 transition quality and cost are unmeasured.

The nine extragalactic black-hole systems are M87*, LMC X-1, LMC X-3, M33 X-7, M31*, Centaurus A*, M104*, M106* and M81*. V9 selects five. Existing lens/body support does not establish one suitable viewing distance for all. The old lens is not the November animated-disc upgrade, which is excluded. No import is needed for C8-C11; encounter integration ranges from easy/moderate for existing target types to significant for the shared galaxy lifecycle. Main risks are frame/units, saved anchors, LOD framing and local shader contracts.

### C12. Non-extragalactic catalogue additions

Original: `50f17ca6ce48e5cb7a165918242e946bd5dc02ed`, October 15, 2026. Files: data/solarSystem.ts and data translations. Complete procedural body entries for Sedna, Gonggong, Quaoar and Orcus exist at final MIT; those IDs are absent locally. Existing body generation/orbit helpers suffice, without new photos. MIT applies to code; facts should be independently verified and editorial text distinguished. Low/moderate integration; check local content before proposing any later batch. Exclude from V9 because these do not further the extragalactic objective.

## 6. License categories and required notices

| Category | Evidence / requirement | Disposition |
| --- | --- | --- |
| Source and shaders | Final MIT LICENSE, BigBrains copyright; original creator Berk Comba | Only pinned MIT source; retain full grant/disclaimer/copyright and creator attribution |
| Three.js/tools | Final MIT package/lock unchanged from divergence; NOTICE identifies Three.js MIT, TypeScript Apache-2.0, Vite/Node MIT | No dependency upgrade needed; preserve shipped dependency notices |
| Astronomical numbers | Final NOTICE identifies NED/SIMBAD/literature galaxy/landmark/black-hole facts | Distinguish facts from protected expression, compilations and photos; not blanket survey clearance |
| HYG-derived catalogue | NOTICE: CC BY-SA 4.0, David Nash/Astronexus | Separate data license, attribution and applicable share-alike requirements; never relabel data MIT |
| Landmark photographs | landmarkImages has object credits; fetch-nebulae records Commons titles and square-crop/resize pipeline | Not source MIT; preserve source links, exact licenses, credits and modification history |
| Image-derived nebula clouds | Depend on corresponding photo | Code MIT does not erase image obligations; preserve the asset provenance chain |
| NASA models/planetary imagery | Final NOTICE lists NASA models/streamed imagery separately; fork adds assets/notices | No new import; retain source-specific terms and non-endorsement requirements |
| Brand files | LICENSE excludes name/logos | No branding import or upstream marks as Reach identity |
| Lessons/tours/audio and newer content | MIT file is source-oriented; transition adds reserved content terms | Exclude; age/presence alone does not clear assets |

For code-only recovery, retain Universe LICENSE/relevant NOTICE and package copies `licenses/Universe-LICENSE.txt`, `licenses/Universe-NOTICE.md`, `licenses/Three-LICENSE.txt`; retain host CREDITS.txt attribution to Berk Comba / BigBrains. Record recovered feature SHAs in integration documentation. Do not replace the fork's MIT declarations with current upstream licensing.

NGC 346's local record credits ESA/Hubble & NASA, A. Nota, P. Massey, E. Sabbi, C. Murray and M. Zamani, declaring CC BY 4.0. Fetch title: `Stellar sculptors in NGC 346 (heic2502a).jpg`. NGC 604 is credited to NASA / Hubble Space Telescope; title `NGC 604.jpg`. Tarantula: TRAPPIST / E. Jehin / ESO (CC BY 4.0); SN 1987A: ESA/Hubble & NASA (CC BY 4.0). These establish intended attribution, not fresh asset-level legal verification.

The inspected CREDITS.txt and Universe NOTICE.md do not enumerate nebula photographs. Runtime main calls LandmarkSprites.photoCredit() and sets an image credit, but this can prioritize planetary credits and does not itself supply complete source/license/change records. A future V9 package should carry an explicit offline photo attribution inventory, including existing images. No notice edits or V8 reinstall/reset are authorized here.

[CC BY 4.0 terms](https://creativecommons.org/licenses/by/4.0/) require attribution, license linkage and indication of modifications. Official NGC 346 image/copyright pages and the attempted NASA NGC 604 page were not retrievable in this session; exact image clearance is not independently certified. Do not assume every NASA/ESA-associated photograph is public domain. No new image download or broad asset clearance is recommended.

## 7. V9 reconciliation

1. **Overlooked MIT-era destinations:** none after divergence. The 54-galaxy catalogue and relevant landmark/black-hole data do not change in the MIT window. More generic galaxies already exist locally; none is a newly recovered distinctive MIT representation justifying another stop.
2. **Better old rendering:** final MIT galaxy models/clouds/LOD are inherited. Wholesale rollback would discard local adaptations. C1/C2 are small unrelated maintenance gains; C3/C4 optional broader visuals, not extragalactic upgrades.
3. **Encounter simplification:** App.goToGalaxy() computes a radius-scaled approach blended toward disc normal and calls CameraController.goToPoint(). Reuse that geometry/point-anchor concept in an original Reach lifecycle. The helper alone is not a persistent autonomous encounter.
4. **Unused capabilities:** near clouds, analytic parameters, point orbit, photo clouds, galaxyRelative()/frame conversion and black-hole systems form a sufficient local foundation. They do not establish observation/departure, restart, migration or native reset acceptance.
5. **Proposal change:** retain 26 additions; do not inflate the list. Revise the prior audit's later peculiar-galaxy follow-up to mean original future development from independently researched facts, not a later upstream renderer port.

Retained groups: Magellanic Clouds (5), Andromeda neighborhood (7), Triangulum (2), nearby galaxies (6), farther highlights (4), Virgo finale (2). This is 16 galaxies and 10 internal targets. Based on the prior audit's 86-stop V8 baseline: 112 destinations / 222 round-trip legs / 30 extragalactic stops. These are arithmetic using the prior audit; installation counts were not re-decoded or re-hashed here.

Current source confirms ReachDestinationRef supports body/star/landmark and has no galaxy variant. ReachVoyageDirector.point() resolves landmarks; destination() resolves bodies/systems. Galaxy integration must cover approach, observation, departure, saved anchor reconstruction and distance accounting. Preserve inbound-cycle behavior/V8 continuity. Native JourneyReset verification accepts versions 4-8; future V9 needs paired host recognition and isolated fixtures.

Generic models do not implement M82 outflows, Centaurus A radio lobes, M87's jet, the Whirlpool companion or Antennae tidal tails. Virgo's generic cluster context is not a curated cluster destination. These distinctive claims remain incomplete. Do not complete them with AGPL code.

## 8. Explicit exclusions

Resolved public commit metadata for exclusions is below. Capability descriptions follow the existing V9 audit and commit subjects; implementation patches were not examined. These entries are not partially approved candidates. For each: no complete MIT implementation of the listed newer capability was established, integration dependencies were not investigated, and recommendation is exclude regardless of possible benefit.

| Excluded capability | Original upstream commit | UTC date | Reason / local relationship |
| --- | --- | --- | --- |
| Transition-only features including automatic resolution governor | `cdbf6c29d0872ba8c81c57a6d9bf02206744ea43` | 2026-10-24 | First AGPL release itself is outside cutoff; not a MIT optimization recovery |
| New volumetric galaxy/nebula rendering and resolvable far clusters | `61eebf92a9f480f0ce3fd7b5b6487195d75880fa` | 2026-10-28 | Post-AGPL; existing MIT image point clouds/aggregate tiers are different capabilities |
| UNGC/2MRS survey integration | `a592f98cc1344024c485ffcafea3f759944a89af` | 2026-11-04 | Post-AGPL integration; independent catalogue/data permissions would also need review |
| Far-cluster member disappearance fix | `41fde3e704af925eb7e90b9799983711c7b6efb3` | 2026-11-05 | Post-AGPL fix to a newer system; not a missing local MIT dependency |
| Windows/ANGLE landmark interpolation/hash changes | `7c90e0a0a4615f0dad4b4aeaec29d3168126be84` | 2026-11-06 | Compatibility value does not override post-AGPL provenance |
| Revised near/far nebula and cluster rendering | `42e49d2ec6660e1dd7f058c0f9c5ebc9e88d3e63` | 2026-11-11 | Excluded newer implementation, not an improvement recovered in MIT window |
| Animated/revised black-hole discs | `87e57f74afba96c978d74305bae30a76d0ea0c27` | 2026-11-11 | Existing local MIT lensing does not authorize this later upgrade |
| Selected cluster member cloud continuity | `82ab90eb0ca7ee0f1bd06a94e22d4e98b08cd6e6` | 2026-11-13 | Later renderer fix; no dependency port investigation |
| Authored peculiar galaxies/rings/tails/warps | `0056e120b340567931151fdf28545a717d4f1253` | 2026-11-15 | Hoag/Cartwheel and related implementations excluded; future original work only |

Metadata can be reproduced with the [commit API](https://api.github.com/repos/berkcomba/youreyesinspace/commits/0056e120b340567931151fdf28545a717d4f1253), substituting each full SHA. No later code or assets are authorized by this registry.

- Every implementation first introduced at the transition itself is excluded, even if developed privately earlier. The parent is the allowlist boundary; the transition adds functionality as well as licensing.
- The prior V9 history identifies October 28 galaxy/nebula volumetrics and FarCluster members; November survey integration, cluster continuity fixes, Windows/ANGLE interpolation fixes, revised nebula volumes, animated black-hole discs and peculiar galaxies. All those upstream implementations are excluded. No code inspection/templating from them occurred here.
- UNGC/2MRS integration, newer volume infrastructure, peculiar.ts, ring/tidal/warped galaxy implementations and related shaders are not recovery candidates.
- Hoag's Object, Cartwheel and similar objects may be future original projects from independent factual research and cleared assets. A catalogue row or generic model does not implement distinctive morphology.
- A partial MIT precursor cannot become a ready candidate through an AGPL fix. No mixed-era assembly is recommended. Resolvable far-cluster member galaxies, peculiar morphology and a finished autonomous galaxy lifecycle are absent/incomplete at cutoff for the intended use.
- No lesson/narration import, logo reuse, website functionality or unrelated UI work.

## 9. Smallest useful batches after authorization

1. **V9 existing-path slice:** NGC 346, NGC 604 and Hubble's V1 using current encounter types. Preserve photo attribution/document exact offline assets. No upstream code recovery needed.
2. **V9 galaxy foundation:** original persistent galaxy encounter path around local GalaxyIndex/Model and point-camera geometry. Prove SMC, M31 and M87. Pair route history/migration and native reset recognition; disposable fixtures only.
3. **V9 completion:** remaining approved targets, target-specific black-hole framing/companions. Check both directions, departure, restart and migration. Brief normal display acceptance checks do not require a B1 investigation.
4. **First actual MIT recovery:** isolated C1 horizon hunks, preserving local frustum handling. Optional C2 illumination hunk next if wanted. Neither is an extragalactic prerequisite.
5. **Later adaptation:** C3 stellar detail, then C4 particles only for deliberately scoped encounters. C5 only for a measured need. No AGPL gap filling.

## 10. Validation, limitations and changes

Performed: read-only local status/log/show/diff/source checks; HTTPS commit/license/tag queries; complete upstream tree comparison; relevant final-MIT-vs-divergence diffs; selected working-source blob comparisons with normalized line endings; dependency/route/reset tracing; V9 reconciliation.

Not performed: builds, typecheck, runtime tests, deployments, installations, production bundle inspection, owner journey/checkpoint access or writes, B1 investigation, Git writes or remote Git commands. Benefits/difficulty estimates need future validation. The cutoff is proven by repository history/declarations; this is not asset-by-asset legal clearance.

Changed file: only `C:\Storage\Screensaver\development\REACH-UPSTREAM-MIT-CUTOFF-01.md`. Production methods/assets were inspected, not modified. Existing dirty work is preserved. Temporary audit evidence is outside production source.

Stop for owner review. Use existing local V9 capabilities first; recover C1 separately next; preserve MIT/BigBrains/creator and applicable image/data/dependency notices. All later upstream implementations remain excluded.

## Appendix A. Complete post-divergence MIT commit ledger

UTC author timestamps. Inclusion establishes chronology, not permission to import a whole commit or asset. Findings rely on source/tree comparison as well as metadata.

| Commit | UTC timestamp | Subject |
| --- | --- | --- |
| [`7cb9a3c5fd5931327e43978e70cfa0a18b040d02`](https://github.com/berkcomba/youreyesinspace/commit/7cb9a3c5fd5931327e43978e70cfa0a18b040d02) | 2026-10-13T16:29:43Z | Academy: chapter-by-chapter lessons with MathML formulas, interactive widgets, scene cues and a TTS lecturer (Chapter 1: The Celestial Sphere) |
| [`dcba11c838b0ecb3a493fbf020f59e50ab58a30c`](https://github.com/berkcomba/youreyesinspace/commit/dcba11c838b0ecb3a493fbf020f59e50ab58a30c) | 2026-10-13T17:29:53Z | Academy: Chapter 2 - Celestial Mechanics (elliptical orbits, Newtonian mechanics, Kepler's laws derived, virial theorem) with six new interactive widgets and lecturer narration |
| [`910655bd15dba3cec83538bb10d41b8c264b4287`](https://github.com/berkcomba/youreyesinspace/commit/910655bd15dba3cec83538bb10d41b8c264b4287) | 2026-10-13T18:21:20Z | Academy: Chapter 3 - The Continuous Spectrum of Light (parallax, magnitudes, wave nature of light, blackbody radiation, quantization, colour index) with nine new interactive widgets and lecturer narration |
| [`4b15fb10634090d59dc98291e06856c885ae4e9f`](https://github.com/berkcomba/youreyesinspace/commit/4b15fb10634090d59dc98291e06856c885ae4e9f) | 2026-10-13T18:58:54Z | v 0.4 badge |
| [`06bbc0c8c019cc385d22680b67bfd10afde060b5`](https://github.com/berkcomba/youreyesinspace/commit/06bbc0c8c019cc385d22680b67bfd10afde060b5) | 2026-10-14T10:43:08Z | Academy: Chapter 4 - The Theory of Special Relativity (4 sections, 21 steps, 7 widgets, narration) |
| [`2805ca2b03b822dd49050f0aff18a9682665c66f`](https://github.com/berkcomba/youreyesinspace/commit/2805ca2b03b822dd49050f0aff18a9682665c66f) | 2026-10-15T08:20:50Z | Academy: Chapter 5 - The Interaction of Light and Matter (4 sections, 21 steps, 16 widgets, partial narration) |
| [`f038a21ffaa2bf434c30de6e8961b9763c9c5bb6`](https://github.com/berkcomba/youreyesinspace/commit/f038a21ffaa2bf434c30de6e8961b9763c9c5bb6) | 2026-10-15T08:32:02Z | Academy: Chapter 5 - remaining 9 narration clips |
| [`50f17ca6ce48e5cb7a165918242e946bd5dc02ed`](https://github.com/berkcomba/youreyesinspace/commit/50f17ca6ce48e5cb7a165918242e946bd5dc02ed) | 2026-10-15T15:45:16Z | Solar system: add Sedna, Gonggong, Quaoar and Orcus (dwarf planets) + translations; translate equilibrium-temperature label |
| [`d8ca80e9bc5ee1049eb2a3e4d0c664551c76728d`](https://github.com/berkcomba/youreyesinspace/commit/d8ca80e9bc5ee1049eb2a3e4d0c664551c76728d) | 2026-10-15T17:14:33Z | Enhance ancient sky visualization: add 'ancientsky' widget type, update lesson content with interactive elements, and introduce star data for constellations and planets. |
| [`0d8017c20590155284548aa52a2fdb49577afa00`](https://github.com/berkcomba/youreyesinspace/commit/0d8017c20590155284548aa52a2fdb49577afa00) | 2026-10-17T19:48:11Z | Academy: Chapter 6 - Telescopes (5 sections, 25 steps, 21 widgets, narration) |
| [`4542900adf9685e31d6755f2924aece0b19b6f56`](https://github.com/berkcomba/youreyesinspace/commit/4542900adf9685e31d6755f2924aece0b19b6f56) | 2026-10-18T09:56:29Z | Sun marker with distance + off-screen compass, neighbourhood star markers, honest labels for procedural objects |
| [`fd3bcfc82c6bf6ce36b73b47066b23bb4aba8eed`](https://github.com/berkcomba/youreyesinspace/commit/fd3bcfc82c6bf6ce36b73b47066b23bb4aba8eed) | 2026-10-18T10:28:11Z | Distance in labels for all bodies/landmarks/galaxies/black holes; stop opening auto-orbit on any input; lesson close-ups get tour work light |
| [`96b482e1b543e63ea82ff920d0e9a1b7271b3979`](https://github.com/berkcomba/youreyesinspace/commit/96b482e1b543e63ea82ff920d0e9a1b7271b3979) | 2026-10-18T10:40:09Z | Distance suffix on every catalogue star label and on the selected star/galaxy/landmark reticle |
| [`a6c972a9bccc7151a21e44c78776e4500f4d2a2d`](https://github.com/berkcomba/youreyesinspace/commit/a6c972a9bccc7151a21e44c78776e4500f4d2a2d) | 2026-10-18T10:50:47Z | Pointer cursor over any clickable star/landmark/galaxy; honest toast when clicking an unresolved galaxy cloud; distances on generated-star labels |
| [`0e2babaa26ad8618e62fcc50e6773a81dcbb1b8e`](https://github.com/berkcomba/youreyesinspace/commit/0e2babaa26ad8618e62fcc50e6773a81dcbb1b8e) | 2026-10-18T10:58:18Z | Clicking a label selects its object: star, generated star, galaxy, landmark, black hole and body names are hit-testable |
| [`c06ec6b4354273b3b1fe582b5b4ba13c11a8b22f`](https://github.com/berkcomba/youreyesinspace/commit/c06ec6b4354273b3b1fe582b5b4ba13c11a8b22f) | 2026-10-18T11:05:57Z | Generated-star labels glide: track positions every frame, hysteresis on the label set and on declutter priority |
| [`1905c9c82dd773a6bfcac56ee1c01ed7f400fe5a`](https://github.com/berkcomba/youreyesinspace/commit/1905c9c82dd773a6bfcac56ee1c01ed7f400fe5a) | 2026-10-18T11:15:36Z | Setting 'Procedural objects' (default off): hides generated stars, procedural galaxies/clouds and far cosmic-web tiers |
| [`832fc34f6a2d24a08e2bc0b7288c2c8114b5cb9e`](https://github.com/berkcomba/youreyesinspace/commit/832fc34f6a2d24a08e2bc0b7288c2c8114b5cb9e) | 2026-10-18T11:18:02Z | Setting 'Distances in labels' (default off) gates the distance suffix on all sky and body labels |
| [`a2ca1ae2f0f66513b444053dfc5cb10977e264c4`](https://github.com/berkcomba/youreyesinspace/commit/a2ca1ae2f0f66513b444053dfc5cb10977e264c4) | 2026-10-18T11:26:23Z | Procedural content on by default, green highlight on by default; new 'Procedural star names' toggle (default off) |
| [`1fe42f59224d6b339ba8f52df33de5c9ddf2fa8b`](https://github.com/berkcomba/youreyesinspace/commit/1fe42f59224d6b339ba8f52df33de5c9ddf2fa8b) | 2026-10-18T13:05:01Z | Procedural star names draw independently of the catalogue star-name setting |
| [`6d8d9ede747399fed93881dd880ccc5b154d7395`](https://github.com/berkcomba/youreyesinspace/commit/6d8d9ede747399fed93881dd880ccc5b154d7395) | 2026-10-18T15:00:02Z | Academy: Chapter 7 - Binary Systems and Stellar Parameters |
| [`370f368792e1e9b82454004d67fbd02cca5e0fa9`](https://github.com/berkcomba/youreyesinspace/commit/370f368792e1e9b82454004d67fbd02cca5e0fa9) | 2026-10-18T16:58:11Z | Academy: Chapter 8 - The Classification of Stellar Spectra |
| [`37c42d650b89992470e164547c8560e4f197ab31`](https://github.com/berkcomba/youreyesinspace/commit/37c42d650b89992470e164547c8560e4f197ab31) | 2026-10-20T08:23:23Z | Academy: Chapter 9 Stellar Atmospheres (5 sections, 27 steps, 21 widgets, narration) |
| [`d28f0a96937d6b1ebde09151998d8bd35f13e178`](https://github.com/berkcomba/youreyesinspace/commit/d28f0a96937d6b1ebde09151998d8bd35f13e178) | 2026-10-20T11:33:37Z | Academy: Chapter 10 The Interiors of Stars (6 sections, 25 steps, 19 widgets, narration) |
| [`690bfda9ff73a402f206540f4705772494863ac1`](https://github.com/berkcomba/youreyesinspace/commit/690bfda9ff73a402f206540f4705772494863ac1) | 2026-10-20T11:33:37Z | Stars: animated photosphere (real-time granulation, spots, limb darkening) and chromosphere/prominence corona |
| [`7b6bf7a8acca183ecd7e17122a6fbccc8923905c`](https://github.com/berkcomba/youreyesinspace/commit/7b6bf7a8acca183ecd7e17122a6fbccc8923905c) | 2026-10-20T12:10:28Z | v 0.5 badge |
| [`320e93df4a7189593fc5a6d10d600bf73d513c29`](https://github.com/berkcomba/youreyesinspace/commit/320e93df4a7189593fc5a6d10d600bf73d513c29) | 2026-10-20T12:42:08Z | Rings: procedural boulder layer when flying through ring systems (sliding Kepler window, ~100k instances), local sheet fade; centre brand logo/title |
| [`e8161b4c4e4c572915d10a45e642a5cd6874c52a`](https://github.com/berkcomba/youreyesinspace/commit/e8161b4c4e4c572915d10a45e642a5cd6874c52a) | 2026-10-20T12:47:02Z | Rings: multiple-scattering floor so the sheet stays visible at grazing solar elevation (Saturn near equinox) |
| [`5470e4bc572687f3c0e589ce66dd7f02a6e1c7d6`](https://github.com/berkcomba/youreyesinspace/commit/5470e4bc572687f3c0e589ce66dd7f02a6e1c7d6) | 2026-10-20T12:53:06Z | Rings: 600 km boulder range, gentle fade-in, power-law sizes |
| [`1cf8824c50b28d26819a0fc9eb2d86f2632e7cbe`](https://github.com/berkcomba/youreyesinspace/commit/1cf8824c50b28d26819a0fc9eb2d86f2632e7cbe) | 2026-10-20T13:04:26Z | Rings: sparse far speck layer (GL points) visible from outside |
| [`3c16b8ec536fb32421ca722d7ddf9c3fd1c384b2`](https://github.com/berkcomba/youreyesinspace/commit/3c16b8ec536fb32421ca722d7ddf9c3fd1c384b2) | 2026-10-20T13:06:43Z | Rings: far specks visible within 400k km of the body |
| [`bf0c435b8495130c83f8af495623d0d4275e9ae5`](https://github.com/berkcomba/youreyesinspace/commit/bf0c435b8495130c83f8af495623d0d4275e9ae5) | 2026-10-20T13:26:33Z | Settings: near-light option (fade in the tour work light when close to a body) |
| [`5eff8b0cdb5d530f316a398c27ee101850ce188b`](https://github.com/berkcomba/youreyesinspace/commit/5eff8b0cdb5d530f316a398c27ee101850ce188b) | 2026-10-20T13:36:11Z | TileGlobe: exact nearest-point horizon cull (fixes missing tiles near the limb) |
| [`d7bf0bf5ccb9920f29585dfa79b65285c7c2dccf`](https://github.com/berkcomba/youreyesinspace/commit/d7bf0bf5ccb9920f29585dfa79b65285c7c2dccf) | 2026-10-20T19:27:04Z | Chapter 11: The Sun - interior, atmosphere, cycle (22 steps, 19 widgets, narration) |
| [`e25803851c7797ff3f1eb4059f30bcdb49e819f8`](https://github.com/berkcomba/youreyesinspace/commit/e25803851c7797ff3f1eb4059f30bcdb49e819f8) | 2026-10-21T15:35:22Z | Chapter 12: The Interstellar Medium and Star Formation (18 steps, 15 widgets, narration); ignore PDFs |
| [`11d43f0ac2d224e69b96671e90d5e27101427d23`](https://github.com/berkcomba/youreyesinspace/commit/11d43f0ac2d224e69b96671e90d5e27101427d23) | 2026-10-22T08:30:41Z | Chapter 13: main-sequence and post-main-sequence evolution (3 sections, 14 widgets, narration) |
| [`ac3b28545026fb15d9234dc464f8186e1dcfd171`](https://github.com/berkcomba/youreyesinspace/commit/ac3b28545026fb15d9234dc464f8186e1dcfd171) | 2026-10-22T16:57:15Z | About: author, feedback e-mail and collaboration note - help panel section, corner link and logo-triggered card (5 locales) |
| [`06f1ed23020242d697f2f5020ae0d2fc7dac4c78`](https://github.com/berkcomba/youreyesinspace/commit/06f1ed23020242d697f2f5020ae0d2fc7dac4c78) | 2026-10-22T17:06:01Z | About: mission statement (free forever, public outreach), custom editions for partners, author name fix |
| [`e52056897364e060fbd6d00951628f163b57d7a1`](https://github.com/berkcomba/youreyesinspace/commit/e52056897364e060fbd6d00951628f163b57d7a1) | 2026-10-22T17:40:12Z | About card: drop the catalogue sentence, open with the mission statement |

## Appendix B. Selected unchanged upstream blob identities

These blobs match at divergence and final MIT. A local mismatch means fork changes, not missing MIT-window upstream work.

| Path | Git blob SHA-1 | Current local text matches final MIT after LF normalization? |
| --- | --- | --- |
| `src/galaxy/galaxies.ts` | `bf4f6d251823e5a9acfdb4f5d050b3b0029c2083` | Yes |
| `src/galaxy/GalaxyModel.ts` | `f4f3ddd6a1cb30ce8aef3803f54bc597338244b8` | Yes |
| `src/galaxy/FarUniverse.ts` | `d17d31cc09f0c4f5fb0eea6e41f3a49554d6637d` | Yes |
| `src/galaxy/ProcStars.ts` | `e744a777c352df1d14ab6488dd45bca285a809f3` | Yes |
| `src/render/GalaxyCloud.ts` | `73c51ed44f1122cdda716fc9037cce0a6b72554a` | No; local adaptations |
| `src/render/NebulaClouds.ts` | `b44bec6d825060c3d7396f1807993fe64ddc2ca8` | No; local adaptations |
| `src/render/BlackHolePass.ts` | `9e87dc230426ec45389b9f9c570c57f00f10f967` | No; local adaptations |
| `src/data/landmarks.ts` | `f3f9cec9f7d960b543609dc3e5d4e08986f4bc11` | No; local adaptations |
| `src/data/landmarkImages.ts` | `c59aeecda905030cf66ec9c9b42b6e87746b88b5` | Yes |
| `src/data/blackholes.ts` | `6717e0c63d7c87fe4e2ac8abd5335b46484b27bb` | No; local adaptations |

Tree evidence: [divergence tree](https://api.github.com/repos/berkcomba/youreyesinspace/git/trees/b495164671520f6ca20e587c39d15a60eaa76d46?recursive=1), [final MIT tree](https://api.github.com/repos/berkcomba/youreyesinspace/git/trees/e52056897364e060fbd6d00951628f163b57d7a1?recursive=1).
