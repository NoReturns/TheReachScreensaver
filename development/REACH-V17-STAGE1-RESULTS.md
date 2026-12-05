# Reach V17 Stage 1 results

Directive: ASTER-REACH-V17-STAGE1-01. Date: 2026-12-04.

**Status: the owner accepted all five previews on 2026-12-04. No substitutions are needed. Stage 2 has not started.**

Automated checks passed. Visual acceptance is the owner's decision, recorded at the end of this report.

- Nothing was installed, committed, pushed or added to the production route.
- The only new file in either repository is this report. The destination audit was already untracked.
- All scene source, builds and evidence are in the ignored folder `artifacts/v17-stage1/`.
- Base revisions: Screensaver 897b866 and Universe 98af9e6.

## Run a preview

Use this command. Any mouse movement or key press exits.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\artifacts\v17-stage1\Jump-V17Stage1.ps1 Barnard68
```

Replace the last word with `LLPegasi`, `WR140`, `Pa30` or `RadioArc`. Add `-CruiseSeconds 30` to change the cruise time (2 to 120 seconds, default 12).

Each run repeats a round trip: Earth, the destination, the Moon, then back. The return leg shows the reverse direction. Every run uses a new disposable profile under `artifacts/v17-stage1/sessions/` and does not read or write the owner's journey.

## Visual evidence

Start with the four boards in `artifacts/v17-stage1/evidence/`:

| File | Shows |
| --- | --- |
| `primary-review-board.jpg` | Approach, arrival, observation, departure and return for all five |
| `llpegasi-wr140-comparison.jpg` | The two shell scenes side by side at matching moments |
| `band-comparison.jpg` | Visible and infrared or radio views of Barnard 68 and the Radio Arc |
| `native-panoramas.jpg` | All three displays together |

Full-size captures are named `<scene>-<view>-<display>.jpg`, where `<display>` is `3840x2160`, `primary` (2560x1440) or `1920x1080`. Every scene has `wide`, `late`, `close`, `late-hold`, `departure`, `reverse` and `reverse-late` views. Some have extra views, such as `visible` or `face-on`.

The boards are small. Judge Barnard 68 and all fine lines on the real displays.

## What each scene shows

Each card states what is observed, reconstructed and artistic. Barnard 68 and the Radio Arc also name the band on screen. WR 140 states the passage of time.

| Scene | Observed | Reconstructed | Artistic |
| --- | --- | --- | --- |
| Barnard 68 | Outline, dust column profile, reddening of background stars | Smooth depth of the cloud and its south-eastern companion | Positions of 49,240 background stars, infrared colours and display stretch |
| LL Pegasi | Single spiral arm, its spacing, two north-eastern forks | Depth, from a tilted eccentric-orbit model | Colour, brightness, smoothness |
| WR 140 | Shell spacing, bright south-western ridge, dark gaps | Shell depth, from the measured orbit and wind cone | Colour, brightness, one 7.9-year orbit during the visit |
| Pa 30 | Radial filaments, inner cavity, nearly free expansion | Filament depth, from velocities in part of the nebula | Position and brightness of each filament |
| Radio Arc | Strand paths, bundles, kinked strand, the Sickle | Membership of the Galactic Centre region | All depth between strands, radio colours |

### Barnard 68

- The cloud adds no light. It dims and reddens whatever is behind it, including catalogue stars and Milky Way glow. As the camera moves, the cloud slides across distant stars.
- The dust column uses the published profile, with a peak visual extinction of about 30 magnitudes.
- The view changes from visible light to near-infrared and back. The card names the current band.
- In infrared, extinction is compressed to 60% of its physical strength as a display stretch. The exposure of infrared-only stars is raised.
- Milky Way cloud glow is dimmed by 97.5%, and the Lagoon Nebula is hidden. Both looked like glowing gas in or around the cloud.

### LL Pegasi

- One continuous arm winds outward, and two forks split from it. The scene starts near Earth's view, then moves to show the shell in depth.
- The outer spacing is 2.18 arcseconds. The published value is 2.25, so the scene is about 3% tighter.
- The bright ridge seen from Earth fades as the camera leaves that line of sight, and only the 3D shell remains.

### WR 140

- Seventeen separate shells repeat one broken shape at 2.67-arcsecond spacing. An eighteenth forms during the visit.
- The shape comes from the measured orbit, a 40-degree wind cone and a limited dust-forming part of the orbit.
- The uneven dust around the cone was **fitted by eye** to the Webb image.
- The scene uses the orbital distance of 1,518 pc. Gaia gives about 1,640 pc. The card states that values differ.
- Webb's diffraction spikes are omitted because they come from the telescope.

### Pa 30 / SN 1181

- 813 straight filament pieces surround an inner cavity with the surviving star at the centre. They point close to the star, but not exactly, as observed. The scatter is 3.9 arcseconds, against about 7 published.
- The papers measured about 100 filaments. The rest are statistical fill, so individual positions are artistic.
- The fainter infrared halo is omitted.

### Galactic Centre Radio Arc

- 22 narrow strands form three nearly parallel bundles, including one kinked strand. The central directions agree to about 1.3 degrees.
- Violet and blue strands are false-colour radio. The orange Sickle and Pistol are ordinary hot gas and are drawn separately.
- For part of the visit, the view changes to visible light and the Arc disappears. The card reads "Visible light: the Arc is hidden".
- Strand paths were read by eye from published figures.
- The Quintuplet star cluster is omitted.

## LL Pegasi and WR 140 comparison

In my view the two are clearly different and neither needs substitution. The owner accepted both.

| | LL Pegasi | WR 140 |
| --- | --- | --- |
| Structure | One continuous arm | Many separate shells |
| Outline | Nearly round, with two forks | Broken, with a straight ridge and dark gaps |
| Spacing on screen | Few wide turns | 17 tightly spaced shells |
| Motion | Still | Shells expand by one orbit |
| Colour | Teal, molecular gas | Amber, warm dust |

They share one rendering method, translucent surfaces with bright edges. Their geometry is built separately.

## Performance

Measured in the native host, on all three displays at once, with an RTX 4080 SUPER. Each figure is the worst of the three displays.

| Scene | FPS | p95 ms | p99 ms | Worst ms | Cold entry ms | Warm entry ms | Triangles |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Barnard 68 | 30.0 | 33.4 | 33.5 | 55.7 | 33.4 | 33.3 | 2,976 |
| LL Pegasi | 30.0 | 33.4 | 33.5 | 55.6 | 33.4 | 33.4 | 300,720 |
| WR 140 | 30.0 | 33.4 | 33.5 | 55.6 | 33.4 | 33.4 | 1,257,984 |
| Pa 30 | 30.0 | 33.4 | 33.6 | 55.5 | 33.4 | 33.4 | 13,008 |
| Radio Arc | 30.0 | 33.4 | 33.5 | 55.5 | 33.5 | 33.4 | 4,160 |

- "Entry" is the frame interval when the scene first appears. The target interval is 33.3 ms, so neither cold nor warm entry caused a visible hitch.
- Shaders are prepared during cruise, several seconds before entry. Preparation took about 240 to 270 ms cold and 10 to 25 ms warm.
- Scene geometry uses 0.4 to 2.1 MB per display.
- Every scene geometry and material was released after both visits. No WebGL context was lost.
- Render submission at the 95th percentile was 0.3 ms. This is processor time. **GPU time and headroom were not measured.**

Performance work stopped once the criteria were met.

## Validation

| Check | Result |
| --- | --- |
| Deterministic reconstruction | 90 of 90 passed, 18 per scene, both directions. Geometry is identical on rebuild. |
| Three-display continuity | All captures include three views. Displays differed by at most one shared frame. |
| Directions | Approach, observation, departure and return captured for every scene. |
| Checkpoints | The production parser rejects preview saves. Previews wrote no journey keys. |
| Production replay | The preview source was tested on the V16 route. 230 destinations, 458 legs and 2,333 restorations passed and match the foundation baseline. |
| Turnaround | Hercules A is unchanged. |
| Existing source | Identical apart from additions and extended lines. Two replaced lines were reviewed by hand. |
| Existing scenes | Double Pulsar and CK Vulpeculae were drawn by the foundation and Stage 1 bundles at 40% of the visit on the primary display. There were no differing pixels. |
| Installed V16 | 104 of 104 manifest entries match. |
| Owner data | 11,755 fingerprinted files and the Windows screensaver selection are identical before and after. |
| Owner launcher | Ran for 12 seconds under Windows PowerShell 5.1 and closed normally. |

The existing-scene comparison first paused each bundle at slightly different moments, which produced small differences in some runs. The final tool sets the same progress exactly. Only two existing scenes were compared as images. The other scenes rest on the source and replay checks.

### Fine-line stability

Ten consecutive slow-moving frames were compared on each display. The figures show how far each small block departs from its own trend.

| Scene and display | Median % | p95 % | p99 % |
| --- | ---: | ---: | ---: |
| Radio Arc, 3840x2160 | 1.88 | 12.73 | 34.12 |
| Radio Arc, 2560x1440 | 0.68 | 6.33 | 13.58 |
| Radio Arc, 1920x1080 | 0.65 | 4.86 | 14.64 |
| Pa 30, 3840x2160 | 1.43 | 10.64 | 51.78 |
| Pa 30, 2560x1440 | 1.20 | 7.26 | 15.55 |
| WR 140, 2560x1440 | 0.64 | 14.02 | 59.67 |
| LL Pegasi, 2560x1440 | 0.10 | 2.47 | 16.40 |
| Barnard 68, 2560x1440 | 0.42 | 1.35 | 2.77 |

**Treat this as supporting evidence, not a pass mark.** I changed the metric after seeing the first results. It now uses block medians, larger blocks for Barnard 68, and weights for uneven capture spacing. I attribute the high p99 values to bright edges crossing block boundaries, which is an inference. Magnified consecutive frames of the Radio Arc and Pa 30 looked stable. The owner should check motion on all three displays.

## Limitations for review

1. **Barnard 68 is deliberately quiet.** It is a dark shape on a dark sky, and the cloud almost disappears in infrared. Check that it reads well on each display.
2. **WR 140 edges.** A few faint dots can remain on distant shell edges.
3. **Fits by eye.** These are the WR 140 dust weighting and the Radio Arc strand paths.
4. **Unseen depth.** The Radio Arc's depth has no observational basis.
5. **Partial sources.** One WR 140 paper was read as an abstract only. One Radio Arc paper was searched by keyword. The original Nature paper on Barnard 68 could not be read, so ESO material and later papers were used.
6. **Not tested.** This covers long unattended runs of the previews, other graphics hardware, and a single-display native run.
7. **Not integrated.** The scenes are not in the production route. Integration will need its own route, checkpoint and retention checks.

## Sources

| Scene | Reviewed |
| --- | --- |
| Barnard 68 | [arXiv:1208.4512](https://arxiv.org/abs/1208.4512), [arXiv:0809.1457](https://arxiv.org/abs/0809.1457), ESO images eso0102a and eso9934b, ESO release eso0102 |
| LL Pegasi | [arXiv:1704.00449](https://arxiv.org/abs/1704.00449), ALMA release |
| WR 140 | [arXiv:2210.06452](https://arxiv.org/abs/2210.06452), [arXiv:2101.10563](https://arxiv.org/abs/2101.10563), [arXiv:2210.06556](https://arxiv.org/abs/2210.06556) (abstract only) |
| Pa 30 | [arXiv:2410.10940](https://arxiv.org/abs/2410.10940), [arXiv:2301.04809](https://arxiv.org/abs/2301.04809) |
| Radio Arc | [arXiv:1909.08268](https://arxiv.org/abs/1909.08268), [arXiv:2201.10552](https://arxiv.org/abs/2201.10552), [arXiv:2601.02297](https://arxiv.org/abs/2601.02297) (keyword search only) |
| Coordinates | CDS Sesame and SIMBAD |

Figures were used for measurement only. No published image, texture or code is included. All geometry and shaders are original.

## Recorded for later stages

Neither item was implemented.

**Irregular bodies (approved for Stage 3).** Arrokoth and 67P will use an optional geometry path beside the existing spheroid renderer. Bodies that do not opt in keep their current behaviour. Candidates for the planned post-V17 visual integrity review are Phobos, Deimos, Vesta, comet nuclei such as Halley, and any other existing body whose real shape is clearly not a spheroid. None has been changed.

**Solar System distances.** Cards show distance from Earth, which changes with time. Orbital distance is measured from the Sun. New Solar System cards should label the two separately and never show one as the other.

## Owner decision

On 2026-12-04 the owner accepted all five scenes as built: Barnard 68, LL Pegasi, WR 140, Pa 30 / SN 1181 and the Galactic Centre Radio Arc.

- The limitations above were listed for that review and remain on record.
- PKS 2014-55 and GD-1 stay in reserve for later stages.
- The accepted source is still only in the ignored folder `artifacts/v17-stage1/`. Keep that folder until the scenes are integrated.
- This decision does not cover Stage 2, production integration, installation or commits.
