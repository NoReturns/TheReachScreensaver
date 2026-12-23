# REACH-V18-BATCH11-STAGE-03

17 December 2026. Isolated single-view integration renderer. Owner visual decision pending.

[Play the 30-second round trip](evidence/voyage.mp4). Watch the blue ring at 0 and 30 seconds, the fork at 3-7, its handoff near 8, and the deep field at 11-15. Return playback renders the same path in reverse. The pace is accelerated for review. The view points back along the departure, with a fixed 0.15 rad offset.

## Scope and provenance

Screensaver 2bbf10a with existing local work including the untracked Stage 02 scale.js. Universe a892e27, unchanged. All new work is in development/v18-batch11-stage03. run.mjs bundles the sibling TypeScript and raw shaders in memory with the V18 integration flags. Loopback and a unique temporary headless Edge profile only. Unused dynamic locale discovery is stubbed. No host, app bootstrap, director, persisted checkpoint, installation, native fullscreen, remote operation or owner profile access.

This is a development renderer using integration components. It does not change the shipped voyage. It adds no stops, shared identity system, global tiling, horizon or CMB. No new astronomical inputs. The field is illustrative and its enlarged structures are independent of scientific coordinates.

## Camera and scale

- fixture.js uses ReachPilotRoute.ts's insertion rule and V18_PLACEMENTS over ReachAudit02Order.json. The length gate requires 259 stops. reachPilotNavigation.anchorFor uses REACH_CONSOLIDATED_CATALOGUE with unresolved fallback forbidden. The fixed anchors use convertReachDistance for pc. The trace lists 200 catalogue matches. The remaining stops, including solar ephemeris cases, were outside this check.
- Hoag's Object (179.925 Mpc) and AT2022cmc (3748.755 Mpc) are adjacent. The 3587.130 Mpc chord is traversed in inbound itinerary order first, then outbound. Increasing radius and increasing itinerary index are distinct. Hercules A is 639.641 Mpc, 159.641 above the Stage 02 proxy. Sixteen matched stops are farther, including J0313 at 8836.603 Mpc.
- frame() uses the actual norm of the translated camera in pc. The Stage 02 480 Mpc proxy and finale clock do not drive this leg. Stage 02 regionalWeight, production localFade and both FarTier.fade windows drive presentation. verify.py independently checks collinearity, distances, local gain, web and deep participation, and complementary regional contributions for all frames. This shot covers local fade-out, regional resolution and retirement, deep entry and the start of web retirement. It does not cover the 40-120 Mpc regional rise or complete web retirement at 6500 Mpc.
- GalaxySprites uses a rotation-only Three camera and subtracts the moving eye through uCamPc. region.js adapts V18 Stage 01 population, grid and batch with seed 1801. One world-fixed volume sits 75 Mpc behind the initial anchor. Its scale is enlarged eightfold. 10,000 members reduce to 4,717 light-weighted cells. Each member belongs to one cell. RMS extent and colour carry into the coarse representation. Members and cells split one continuous regional gain between 100 and 240 Mpc from the field. No cross-tier identity is implied.
- Local and far batches retain production data, analytic shader profiles and seeds. The candidate narrows unresolved footprints, staggers opacity by stable seed rank, softens large peaks and redistributes light toward faint web members near local retirement. Fixed linear half-float accumulation precedes the display curve. No frame history or automatic exposure. The control uses unmodified GalaxySprites, production fades, identical camera and display curve, without the fork. It is a renderer comparison, not a capture of the installed product.
- ReachDeveloperEncounterView.update renders the real hoag-ring samples with the Stage 3 radius and a separate depth clear. The background eases from 14% gain during the encounter to full cruise. The shot uses an authored pullback and static encounter progress. AT2022cmc is a turn coordinate only. Other encounters were untouched and not visually tested.

## Evidence and limits

Measurements below use all 518,400 pixels per frame before encoding. Y is linear relative luminance using inverse sRGB and Rec.709 coefficients. Coverage counts display luma >=36/255. Peaks count local maxima >=50/255 with ties broken in scan order. These are apparent density measures, not galaxy counts.

Metric | Candidate cruise | Control cruise
-|-|-
Linear Y range | 0.00921-0.01171 | 0.03613-0.10562
Largest adjacent Y change | 0.000167 | 0.002536
Coverage | 10.15-13.00% | 22.90-61.51%
Peak count | 10,040-13,401 | 7,891-19,294
Largest coverage change | 0.159 percentage points | 1.665 percentage points

The candidate is deliberately dimmer. During the regional blend (frames 65-115) mean coverage was 12.84%, against 12.80% immediately before. During deep entry (231-330) it was 11.52%, between 10.67% and 12.16% in adjacent windows. The largest cruise Y step was at 156 to 157, around local retirement. A thinner interval remains near 637 Mpc. The decoded review samples showed a continuous field, with no obvious blank frame, duplicate fork or bright flash. The change from the concentrated fork to dispersed points and the apparent speed need owner judgment. Across the whole clip including deliberate encounter dimming, minimum Y was 0.00517 and maximum adjacent coverage change was 0.244 percentage points. Limits in verify.py are shot-specific regression checks chosen after inspection.

Stage 02 fixture.js sampleCentre reads one green byte. Its verify.py divides the absolute change by max(previous green,1). Frames 294 to 295 changed from 5 to 6, giving 1/5 = 0.20. That is 1/255 of the channel range and says nothing by itself about global brightness.

- All 901 frames decoded at 960x540, 30 fps. All 450 reflected pairs matched in eye position, background and composite pixel summaries including RGB hash. A separate unencoded run reproduced all 901 composite summaries. In a fresh profile, frame 87 was the first restored address, followed by random access to 451, 360, 720 and 810. All five matched. This tests recipe and frame restoration only.
- precision() compared Float32 camera subtraction with double subtraction on the same stored positions at eight chord locations. Maximum projected discrepancy was 0.00116 px. Two in-frustum regional records at 34.97 and 113.69 Mpc depth shifted 4.43 and 1.30 px for one Mpc of camera translation. This is projected parallax, excluding original catalogue quantization and rasterization error.
- Candidate setup generated the regional data in 22.3 ms, with about 1042 ms through initial draw submission on the RTX 4080 SUPER. No GPU fence timing claim. Fixed batches were warmed before playback. Seven geometries throughout, zero Three geometries and textures after disposal. Regional attributes total 1,116,228 bytes beyond 38,164,176 base bytes. One RGBA16F target adds 4,147,200 bytes in both variants before driver overhead.
- baseline.ps1 sampled the ordinary desktop without the encoder for each matched run. At first draw, regional cruise, deep turn and return, candidate Edge tree private commit was 676/715/664/574 MiB and private working set 396/419/408/360 MiB. Control private commit was 662/684/677/601 and private working set 377/396/403/364 MiB. Browser process counts varied. Shared working sets are listed separately with duplication and excluded from physical totals. Candidate available RAM went from 42,376 MiB to a sampled low of 41,499 and ended at 42,444. Control went from 42,481 to 41,546 and ended at 42,411. No sampled page output. Candidate input peaked near one page/s. No sustained pressure evident in these snapshots. They cannot isolate transient allocation peaks or establish native WebView2, three-display, kernel buffer or performance acceptance.

## Reproduction and retention

Run in this directory with sibling Universe dependencies present, PowerShell, Node 24, Edge, Python with NumPy/OpenCV and FFMPEG set to the encoder executable if outside the default Downloads location. Reruns replace the local evidence.

~~~powershell
foreach ($variant in 'control','candidate') {
  ./baseline.ps1 "$variant-before"
  node run.mjs $variant
  if ($LASTEXITCODE) { throw $variant }
  ./baseline.ps1 "$variant-after"
}
node run.mjs cold
node run.mjs motion
python verify.py
~~~

Retain evidence/{control,candidate,cold,motion,verification}.json and one local ignored voyage.mp4, SHA256 08e78eba64181fd442c994ce605ef4928429ac9c7b5343c9ae063d8a0383118e. Private inventories and full counter paths remain in private/{candidate,control}-*.json. The probe trace, early PNG checks and encoder-run inventories are intermediate diagnostics, unused by verification. No native host copy. No profile directories remained. Stop for owner visual review.
