# Stage 05A | Irregular bodies - assessment only

**Aster accepted the assessment intact at report level, 2026-12-12.** [Controlling register](remediation04-stage04d/acceptance.csv). No further diagnostic or corrective work for this checkpoint.

- Accept localization, shared surface-net ambiguity and bounded screen and shadow estimates. No gross visible defect established. I08 stays open through explicit pre-promotion disposition of the eight Arrokoth non-manifold edges in seven areas and separately the 168 four-face edges on 67P. Classify its 46 components before drawing conclusions about the smaller pieces. Preserve historical executables and geometry. Local Arrokoth experiment remains an unauthorized option. No global rewrite, edge collapse, finer grid, grid shift or component removal.
- The reproduced 1.2 s emergence strongly supports probable attribution only. Preserve lighting, exposure and preparation policy. Future prepared diagnostics alone may wait with bounds for attachment, draw and full illumination. Report timeouts separately and retain ungated first use. Stage 06 requires ordinary full approaches, direct cold restores and physical follower readiness.
- Keep Halley unresolved. Prefer Phobos for optional modernization, Vesta independently, Deimos conditionally via a justified shared Phobos path. No models, imports or implementation approved.
- Accept the selected-path comparison below for isolated development only. Exceptions and semantic journey gate remain.

## Baseline and method

04D received document and register acceptance only. The staged eight paths matched the inventory, cached whitespace passed and Screensaver 81340f6 and Universe 28fa0b4 were clean together. The [04C-25 geometry](remediation04-stage04c-25/numeric/geometry.json), geometry.mjs including the accepted EOF blank line, [110/110 roster](remediation04-stage04c-25/numeric/roster.json), recipes and prior captures remain intact. No independent register certification claimed.

[Topology results](remediation04-stage05a/topology.json) and [fixed-time lighting, screen and shadow estimates](remediation04-stage05a/lighting.json) are derived from the unchanged candidate. Paths under src below are relative to Universe. Reproduction from Screensaver with the retained toolchain and original local review artifacts:

- node DeveloperTools/remediation04-stage05a/topology.mjs runs original and traced meshIrregularShape in memory. The only trace records grid-cell origins. SHA-256 of all four typed arrays must equal uninstrumented output per body. Compare counts and sections to C25. The half-cell runs change sampling origin relative to the field along all three axes for diagnosis only. Ignore their paint and pose.
- python DeveloperTools/remediation04-stage05a/lighting.py reuses the existing isolated Edge runner and verifies 542 manifest entries before two headless runs. It generates a diagnostic runner under artifacts, reads extra uniforms and holds visit time. Output directories are create-only. Preserve these runs. No browser launch is needed to inspect the retained evidence.
- python DeveloperTools/remediation04-stage05a/measure.py uses NumPy and Pillow to read retained samples, project triangles and check patch boundaries. It needs the raw C25 and 05A records, images and diagnostic arrays. No image generation or change. All three diagnostics completed. No route replay or performance matrix.

## I08 | Measured topology

Baseline Arrokoth has 160736 vertices, 964452 indices, one component, 482210 ordinary edges, eight four-face edges and zero boundary edges. The sampled equatorial positive Z half widths remain 9.31, 2.90 and 7.27 km at Wenu, neck and Weeyo. The table gives zero-based mesh indices, lower corner of the shared grid face in body-local km, face axes, projected-to-surface edge length in metres and lowest geometric face versus packed vertex normal dot product. Full endpoints, grid signs, incident triangle IDs and directions are in topology.json.

Vertices | Face corner (x,y,z) km | Plane | m | Min dot
--- | --- | --- | --- | ---
17617 / 17622 | -8.75, -6.125, -6.375 | XZ | .2729 | -.112
73513 / 73517 | -4.75, -6.75, -.125 | XZ | .1188 | -.532
76710 / 76711 | 19, -.25, -.125 | YZ | .0521 | -.469
86659 / 86661 | -10.5, 6.25, .25 | XZ | .0160 | -.169
104352 / 104360 | -9.625, 6.25, 2.375 | XZ | .0289 | -.349
104428 / 104430 | -9.5, 6.25, 2.5 | XZ | .0118 | -.936
115608 / 115615 | -7.25, -6.125, 4 | XZ | .0494 | -.322
115940 / 115948 | -3.375, -6.25, 4.5 | XZ | .9607 | -.461

**Cause supported by measurement and code.** Seven faces are on Wenu and one at the outer Weeyo tip. None is at the neck. At every site the four corner signs alternate around a 125 m face. Sampling 17 by 17 columns across each face with 33 samples per column through +/- one cell found one sign change per column and a consistent derivative sign within each patch. This supports a locally single-valued relief surface, with no evidence for two intersecting authored sheets at this resolution. It does not prove the field is globally smooth.

In src/render/irregular/mesh.ts, meshIrregularShape assigns one vertex per mixed cell (cells[at]) and emits a quad per crossing grid edge. All four sides of the ambiguous face cross. The same pair of adjacent cells therefore contributes the same dual edge to four quads. Projection nearly coincides the endpoints but connectivity already follows the sampled signs. A half-cell shift leaves three such edges on Arrokoth. Authored relief and grid alignment trigger an ambiguity the shared extraction rule does not resolve. This is independent of shading, preparation and clipping. Greater density or a grid offset alone provides no guarantee.

**67P comparison.** At .0205 km cells the unmodified comet67p mesh has 178061 vertices, 1068792 indices, 534060 ordinary edges, 168 four-face edges and zero boundary edges. All 168 passed the alternating-corner test. Three representative cases are retained. A half-cell shift gave 181. The original has 46 index-connected components, largest 177199 vertices, leaving 862 in 45 smaller pieces. The shift gave 44 components. Four-face incidence is confirmed. Whether the smaller components are intended, hidden inside the body or visually consequential is unresolved. Do not discard them or apply an Arrokoth repair globally. shapes.ts cometField includes carved relief and distinct lobes. The Arrokoth column test was not applied to the comet.

## Consequences and confidence

- Of 32 directly incident triangles, 14 have geometric normals opposed to all three packed normals. Endpoint normal dots exceed .99999997. The slivers present inconsistent face orientation even though interpolated field normals are close. Culling and depth coverage can change locally. The material derives relief from interpolated normals, paint and noise. No open neck seam follows from these sites.
- The new 1280 x 720 probes recorded depth testing and writes, culling and no blending. For the 3.84, 24 and 48.1 s prepared views, CPU projection of the 32 front-facing contributions summed to at most .0413 square pixels per view. Longest suspect edge under .0175 px. At entry triangle 231013 reached a predicted nearest center (654,401 top origin). Its RGB was 194/158/129 within the surrounding 5 by 5 range, with no obvious gap. The earlier two views had no affected centers. This is a footprint test, not a measured difference from repaired geometry.
- The 2560 shadow map projection reached one nearest texel center at prepared entry (231035). Across those three and 24 retained clip transforms the maximum summed front area was .439 square texels. Six center hits include the repeated entry phase. The clip screen estimate holds the measured entry view fixed and varies recorded model transforms. It is a sensitivity check only. A small transform difference can change center coverage. Actual GPU precision, sample patterns, depth bias, material.ts nine shadow taps and oblique higher-resolution views limit inference. These bounds cover directly incident faces only.
- No gross neck, silhouette, relief or self-shadow defect attributable to those edges was evident in the inspected entry images. Local shading or single-sample flicker remains possible. Native grazing-light, cold attachment, depth/limb and full-rotation views remain mandatory. The topology defect stands regardless of perceptibility.

## P04 and R06 | Why entry looked dark

The original clip and board both represent outbound @2 at 48.1 s, .1 s into dwell. DeveloperTools/remediation04-stage04c-25/package-review.py selects prepared records for stills and the original motion run for the WebP. review.mjs waits for program-ready only on the prepared tag. The original unprepared chronology missed demo-early, identity missed early, inbound and wide missed overview, and the 600 s run missed both overview and card-clearance. Motion frame zero already had the full indexed draw. The original probe queried opacity rather than uAlpha. The original frame's multiplier is unavailable.

At that frame versus the prepared board source the maximum absolute differences for model, local Sun and light matrix were 5.73e-6, 3.43e-7 and 2.61e-8 respectively or less. Mean RGB code value in the same Wenu patch (x 650-759, y 410-447) was 7.55 in the first source JPEG, 122.14 in the next at 52.1 s and 120.80 in the prepared entry PNG. The dark image predates WebP encoding. Compression and changed rotation make the second JPEG a qualitative comparison.

New probe timings in ms relative to irregular request, rounded. The first row jumped directly through the demonstration. The second waited in late cruise for program readiness before seeking.

Run | CPU geometry | Program | Attach | First submit marker | First visible | Recognizable
--- | --- | --- | --- | --- | --- | ---
Accelerated | 1809 | 1976 | 1999 | 1999 | 2165 | 3200
Prepared | 1828 | 1996 | 2026 | 2026 | 2193 | 3226

BodyRenderer.updateIrregular requests the body when upcoming or above 1.2 px apparent radius. Above 4 px an absent mesh suppresses the spheroid. A late attachment calls IrregularBody.emerge. Its light01 smoothstep runs for 1200 ms of performance.now time. This multiplies uAlpha, which material.ts applies to output RGB with output alpha 1. The surface can already occlude the background while almost black. First-submit is an attachment/visibility marker before rendering. The draw probe separately confirms indexed submission. First-visible means over 4 px and light above .05. Recognizable means over 12 px and full light. Neither measures human recognition. Observation framing alone can precede resource availability.

At the same frozen 48.1 s pose, 100, 567 and 1933 ms after attachment, measured uAlpha was .0193, .4573 and 1. Mean patch values rose from 1.15 through 71.14 to 120.80. View, model, projection, light, exposure 1 and Sun color stayed fixed. Prepared entry reached 120.80 too. The preparation wait alone did not guarantee full illumination. Prepared radius at attachment was 131.859 px and the first 3.84 s sample still had multiplier .336. Short probe waits can also leave the wall-time HUD stale. Phase and uniforms were used for timing. Screenshots and uniform reads are consecutive, not atomic.

**Disposition.** Reproduced late-attachment emergence with a stationary scene. Strong explanation for the original discrepancy, without retrospective proof of its exact multiplier. This is actual runtime fade behavior exposed by the seek harness. These samples do not show a failed ordinary arrival or certify cold restoration. Preserve the original evidence. For future prepared comparisons only, have review.mjs wait boundedly for attached, confirmed draw and full illumination at the selected near view, logging timeout separately. Keep ungated first-use samples. Do not gate ordinary playback on a capture condition or change exposure. Stage 06 must compare normal full approaches and direct restored phases on primary and followers.

## Minimal repair proposal for review only

The outer links in lighting.json identify six isolated 14-triangle neighborhoods with ten-edge boundaries and one overlapping pair (104352/104360 and 104428/104430) with 26 triangles and a single 12-edge boundary after cancellation of internal opposite edges. Treat the pair jointly. There are seven local areas, 110 incident neighborhood faces in all. Do not collapse arbitrary short edges or remove four triangles without reconnecting the boundary.

Propose a guarded, Arrokoth-only post-extraction step at the output of src/render/irregular/mesh.ts meshIrregularShape, before typed-array publication. If an opt-in is needed, limit it to the ARROKOTH definition in shapes.ts and the shape interface. Keep the field and sampling intact. Match the verified face neighborhoods and expected incidence, require a simple oriented boundary and single-valued local surface. Reconstruct only each affected interior as a consistently wound height patch constrained to the existing perimeter. Preserve interior relief samples where possible and evaluate field normal, ambient openness and paint consistently. Reject unsupported neighborhoods in the diagnostic first. No generic weld, new shared topology algorithm or data change is authorized.

Risk is local foldover, lost relief or UV/paint discontinuity, changed culling and shadow acne, stale worker versus fallback output, and altered historical appearance because @1 and @2 share the same geometry. Require a separate historical compatibility decision before exposing a change to any pinned revision. If historical bytes must remain selectable, keep the existing path and gate the new result by explicit revision. Do not silently replace restored geometry. For 67P first map the full component and ambiguity inventory, distinguish interior cavities from exterior fragments and test local graph suitability. No verified minimal comet patch yet.

Focused validation for a future authorized experiment:

- Preserve current hashes as controls. Require a connected closed Arrokoth surface, two oppositely directed incident triangles per edge, single-cycle vertex links, no degenerate, duplicate, inverted or intersecting replacement faces, and unchanged exterior triangles, field sections and neck extent. Check both worker and synchronous finish. Confirm 67P hashes unchanged.
- Compare depth, packed normals, relief, paint and shadow samples at the seven areas, especially the overlapping pair and face 231013 neighborhood. Keep matched 3.84, 24 and 48.1 s plus grazing and reverse cases, verify both historical and candidate orientation, release and restore. Bound preparation and memory changes. Keep ordinary native, cold restoration and physical panorama checks in 06 under separate session authorization.

## Optional feasibility (S2 only)

Screening uses [Audit 04 Solar System](REACH-V17-AUDIT-04-SOLAR-SYSTEM.md), src/data/solarSystem.ts, ReachVisualAssets.ts and ReachVoyageDirector.ts arrival distance and updateFlyby. For scale only, 1080 px height at 50 degrees vertical gives focal length about 1158 px. A sphere centered at n radii spans approximately 2*1158/sqrt(n*n-1) pixels. Estimates are geometric, not measurements of final framing. Source links identify possible data, without asset import, redistribution clearance or full quality verification.

- **Halley - retain.** ReachStage3.ts uses a 600000 km scene unit, instantaneous anti-solar axis and reversed inbound shot. Even at one unit a 5.5 km radius projects to about .011 px. The moving nucleus and 1986-inspired coma, ion and dust tails carry the encounter. A detailed nucleus and 67P jets would add worker and shadow costs without a resolvable silhouette. Keep brightness waves distinct from spin. No enlargement or new close pass.
- **Phobos - worthwhile first optional candidate.** 11.1 km reference radius, synchronous, nominal 5 to 7.25 radii on flyby (about 473 to 323 px diameter). [PDS Gaskell model](https://sbn.psi.edu/pds/resource/phobosshape.html) offers image-derived facets from Viking and Phobos 2. Strong prospect for recognizable outline and crater relief. Medium to high integration effort to register the existing Viking map, axes, centre and scale, simplify geometry and verify parent lighting. A measured mesh may avoid procedural field generation. No commitment to that format.
- **Deimos - conditional follow-on.** 6.2 km reference radius with the same relative framing. [PDS Thomas optical models](https://sbn.psi.edu/pds/resource/oshape.html) include Deimos. Silhouette can matter even at smaller physical size. Fine relief benefit remains uncertain. Check resolution, coverage and registration to the existing Viking texture first. Medium incremental effort if Phobos establishes a reusable path. Defer a standalone worker and shadow pipeline.
- **Vesta - worthwhile independent candidate.** Radius 262.7 km, nominal 3.6 radii (about 670 px diameter). Existing procedural treatment gives more room for improvement at basin and limb scale. [Dawn FC2 terrain model](https://sbn.psi.edu/pds/resource/dawn/dwnvfcshape.html) is an archived mission product. High integration cost for projection, reference frame, polar coverage, reduction, surface color and attribution. Prefer bounded offline simplification assessment to shipping the full data product.

For cost context, original position, normal, paint and index arrays total 7715472 bytes on Arrokoth and 8548632 on 67P. A 2560-square 32-bit depth plane alone is nominally 25 MiB before other attachments and driver overhead. These are size calculations, not GPU residency measurements or forecasts for other bodies. Require separate evidence of benefit, worker cost, first use and disposal before optional development.

## Register changes

Only disposition fields changed. No new campaign or priority change. Shared blockers govern the release and V rows govern their endpoints. P2 mandatory, P3 optional. The earlier sources remain in place. This section supplies the 05A cross-reference.

ID | Before | After
--- | --- | ---
I08 | Defect awaiting disposition | Arrokoth localized, 67P incidence confirmed, both require disposition
I05 | Open | Sampled Arrokoth depth and footprint, native occlusion and shadows open
R06 | Open | Accelerated seeks distinguished from direct restore, certification open
P04 | Open | Emergence reproduced, normal approaches pending
A03 | Open | S2 assessed, S1 untouched and native review pending
O01 | Deferred | Phobos and Vesta shortlisted, Deimos conditional, retain Halley
V230 | Native review pending | Add 67P component and shadow checks to existing review
V28 | Native review pending | Preserve unresolved nucleus and moving tail geometry
V231 | Native review pending | Emergence supported, retain lighting, neck and departure checks

## Protection and inventory

[Protected state](remediation04-stage05a/protected-state.json). At opening and closing 10672 selected paths matched the 04D closing baseline, including installed, backup and configuration files. Four Windows selection values matched. Mutable EBWebView and log content excluded from hashes. No selected development markers in the production host log. Closing comparison completed before a summary formatting error. Its count was transcribed without another profile scan. Both isolated headless Edge roots used unique disposable profiles in the 05A artifacts folder and the verified C25 development bundle. Neither profile remained. No production journey test, installation, Windows change or remote operation. Preserve the prior 31 unreadable paths and unresolved semantic continuity. No full profile identity claim. Owner-native decisions pending, zero production approvals.

Screensaver checkpoint inventory:

- DeveloperTools/remediation04-stage05a/topology.mjs
- DeveloperTools/remediation04-stage05a/lighting.py
- DeveloperTools/remediation04-stage05a/measure.py
- development/REACH-V17-REMEDIATION-04-STAGE-05A.md
- development/REACH-DEVELOPMENT-ROADMAP.md
- development/remediation04-stage04d/acceptance.csv
- development/remediation04-stage05a/topology.json
- development/remediation04-stage05a/lighting.json
- development/remediation04-stage05a/protected-state.json

Universe unchanged. Ignored local evidence under artifacts/v17-remediation04-stage05a includes the four mesh buffers, guard.json, topology.json, study.mjs, lighting.json and the two review directories with record.json and three PNGs each. 05B is separately scoped.
