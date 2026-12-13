# REACH-V18 Stage 05B-3B: Coma Cluster - Inside the Crowd

Aster granted technical and artistic acceptance for "Inside the Crowd" on December 13, 2026.
Acceptance covers this isolated fixture only. Nothing is installed or connected to production.
See the [roadmap](../REACH-DEVELOPMENT-ROADMAP.md) for open requirements and pending owner checks.

## Accepted candidate

The accepted candidate is the 480 s encounter in [path.js](path.js), with **both giants drawn as
improved sprites and no detailed clouds**. The hybrid was refined and compared as asked. It
adds only grain or, once smoothed, almost nothing, so the simpler version was adopted. The hybrid
and detailed-cloud treatments remain as historical technical comparisons.

## Review order

1. [Real-time approach and settling](media/coma-approach-realtime.mp4), 120 s
2. [Complete encounter at 8x](media/coma-complete-8x.mp4), 480 s shown in 60 s
3. [Baseline against candidate](media/baseline-vs-candidate.png), same camera and galaxies
4. [Board of all eight moments](media/board.png)
5. Full 5760x1080 panoramas
   - Approach: [2 s](media/panorama-002s.png), [24 s](media/panorama-024s.png)
   - Arrival and interior: [60 s](media/panorama-060s.png), [100 s](media/panorama-100s.png)
   - Observation: [164 s](media/panorama-164s.png), [280 s](media/panorama-280s.png),
     [374 s](media/panorama-374s.png), [470 s](media/panorama-470s.png)
6. Native pixels: [central giants](media/giants-native.png),
   [surrounding galaxies](media/surrounding-native.png), [single displays](media/native-displays.png)
7. [Final hybrid against analytic control](media/hybrid-vs-analytic.png)

View the panoramas at full size. The videos are 3840x720, two thirds of native resolution.

## What happens

| Phase | Time | Camera | Galaxies showing shape (left / centre / right) |
|---|---|---|---|
| Approach | 2 s | 1.9 Mpc from the giants, 53 kpc/s | 13 / 132 / 28 |
| Arrival | 60 s | 0.6 to 0.7 Mpc, 8 kpc/s | 20 / 140 / 38 |
| Early observation | 164 s | NGC 4874 nearest, 0.34 Mpc | 19 / 118 / 27 |
| Middle observation | 280 s | The pair separates across the centre display | 31 / 98 / 30 |
| Late observation | 374 s | NGC 4889 becomes the larger | 27 / 103 / 29 |

"Showing shape" means an accepted radius of at least 5 px. From 90 s the camera moves 0.65 Mpc
and swings 65 degrees around the cluster centre, so the two giants trade prominence and cross
the display rather than holding still. Both stay in view. Twenty-two other galaxies grow past
45 px radius after 60 s. The camera never comes within 50 kpc of a galaxy centre.

## Artistic choices

| Choice | Reason |
|---|---|
| Galaxies keep the accepted physical size. No enlargement | The cluster core is dense enough to fill the view from inside |
| Light profile uses each galaxy's measured concentration (Sersic index) and true half-light radius, and extends to 6.6 half-light radii | The pilot's profile was about 1.5 times too broad and stopped near 3. That caused the soft, hard-edged look |
| Surface brightness follows measured flux and size, compressed to a 0.55 to 2.2 range | Restrained variation between galaxies |
| Paler colour from measured g-r, slightly cooler in the halos | The pilot applied its warm tint twice and turned orange |
| Slower exposure shoulder | Keeps gradation inside the bright cores |
| Lenticulars have no arms. Spiral arms are softer | The shared shader gave lenticulars a faint spiral |
| One display level of fixed noise | Prevents banding in the faint halos |

The only display change that alters apparent extent is the longer halo, and it follows from the
profile. Profiles are compressed for display by one common factor (0.72). The two giants have no
usable survey fit, so their indices are display choices: 4 for NGC 4889, and 5 for the cD galaxy
NGC 4874, which gives it the broader envelope.

## Hybrid or analytic

The hybrid's clouds were rebuilt to follow the sprite's own light profile, with equal total light.

- With fine texture, grain shows in the halos. It looks like film noise, and no neighbouring
  galaxy has it.
- With smooth texture (the version supplied), the largest difference is 19 levels in 255 and
  about 0.3% of the panorama differs by more than 5.
- It costs 8.5 MB of attributes per view instead of 0.11 MB, plus about 0.4 s more preparation.

The clouds would matter only for a camera much closer to a giant than this path goes.

## Weak points to judge

- The outer halves of the side displays are sparse. That is the limit of the field and the
  reconstruction, not measured emptiness, and nothing was added to fill it.
- From about 120 s the motion is slow, 1.4 to 2 kpc/s. It may feel nearly still.
- The two giants stay on the centre display throughout, though they move and change order.
- NGC 4889 sits high in the frame at the end.
- The cluster is mostly warm ellipticals. Spirals are few and small, so colour variety is low.
- Some close pairs are chance alignments along the reconstructed depth, not interactions.
- A few tiny galaxies near the start cross quickly, up to 273 px/s at 14 px radius.
- Side displays stretch galaxies sideways. That is correct for one flat panorama.

## Checks

Full values are in [verification.json](verification.json).

| Check | Result |
|---|---|
| Population and depth | Pass. Accepted scene hash unchanged. All 1,094 positions (seed 67), sizes, axes and classes match it on the GPU in every view |
| Wide against stitched panorama | Pass. Eight poses, at most 1 level in 255, including the joins |
| Deterministic restoration | Pass. 8 of 8 identical in reverse order and 8 of 8 after a rebuild |
| Disposal | Pass. Geometries, textures and programs return to zero |
| Camera | Pass at 30 Hz. No reversals; largest velocity and acceleration steps 0.1% of peak; peak turn 0.58 degrees/s |
| Foreground passages | Pass. Largest 114 px radius at 19 px/s or less; nothing over 56 px/s after 90 s |
| Sprite against cloud at the real camera angles | Pass at 22%. Light within 1.2%, up to 31 degrees off axis |
| Videos | Pass. All 3,601 and 1,801 frames decode, with no sudden changes |

**Pilot correction at these angles.** It holds for the giants on this path. Turned a further 50
degrees, toward the side displays, full clouds differ from sprites by up to 43% in light, partly
from the sprite size limit. The cloud transition is therefore not qualified there. The candidate
does not use it. Two things were changed for this stage:

- The stretch now covers discs as well, and off-axis galaxies are no longer dimmed by it.
- The hidden guard around each view grew from 192 px at the sides only to 528 px on all four
  sides. Galaxies crossing the top or bottom edge would otherwise risk vanishing while still visible.

Five foreground galaxies briefly want a sprite larger than the 1,024 px limit, so their faintest
halo is trimmed with a smooth fade. Four are at or beyond a screen edge. The fifth is at the top
right for about a minute around 164 s. I saw no hard edge.

## Cost and preparation

RTX 4080 SUPER, headless, ordinary desktop. Synchronized time for all three views.

| | Candidate | Hybrid |
|---|---|---|
| Draw calls, points per view | 2 / 1,094 | 4 / 301,094 |
| Prepared frame, median / 95th percentile | 1.1 / 1.5 ms | 1.7 / 2.2 ms |
| Preparation | 0.37 to 0.53 s | 0.96 s |
| Half-float target per view, with the wider guard | 51 MB (pilot: 20 MB) | 51 MB |

**The first-pass stall recurs.** Every one of the four candidate timing sessions showed a single
104 to 126 ms event, either in the first draw or about 110 to 160 frames into the first pass, with
a few smaller ones near it. No second pass showed it. This resembles the open Bootes stall. The
cause is not established and was not worked on. Any integration should exercise the view behind
the loading screen first.

## Scientific limits

- Membership is statistical. Depth is a reconstruction, and another seed would give other
  neighbours and passages.
- Both giants sit at a common distance by assumption.
- Galaxies close to the giants were excluded in 05B-3A, so their real satellites are missing.
- Survey coverage of the outer cluster is incomplete.
- Galaxy classes, tilts and arms are illustrative. Camera speed is far beyond physical travel.
- Redistribution rights for the mixed sources are unresolved. Media and scene data stay local
  and ignored by Git.

Suggested card wording is unchanged: "Observed sky positions. Cluster depth statistically
reconstructed."

## Not verified

- Native performance, three physical displays and system-wide memory
- How the motion feels. The videos were checked numerically and through stills, not watched
- Brightness on the owner's monitors
- Live preparation during a voyage
- Graphics hardware with a smaller point-size limit

## Baseline and scope

The 05B-3A checkpoint is commit 7c88018, made while this stage was in progress. All 46 pilot files
and 670 files from earlier V18 stages hash the same before and after this work. Universe stays at
2ce7d86 and was only read. Only `development/v18-stage05b-3b` was added, plus ignored captures in
`development/runs/v18-stage05b-3b` (about 1 GB). The existing untracked planner folder was not
touched.

## Reproduce

From this directory, with the 05B-3A local data present:

```powershell
python prepare.py
node render.mjs
./encode.ps1 -Encoder <path to ffmpeg.exe>
python verify.py <path to ffmpeg.exe>
```
