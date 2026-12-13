# REACH-V18 Stage 05B-4B: Local Sheet and Galactic Filament, still concepts

13 December 2026. Still images only. **Stopped at the owner / Aster visual review gate.**
Nothing is committed, installed or connected to production.

## Recommendation

| Candidate | Recommendation | Why |
|---|---|---|
| **A. Local Sheet** | **Continue with A3, Edge of the Sheet, only if 4x galaxy enlargement is acceptable.** Otherwise defer | A3 is the one concept here that fills three displays and looks unlike the accepted V18 scenes. At true scale it is mostly dots |
| **B. Galactic Filament** | **Defer** | The stills are attractive, but they read as a few spirals, not a filament. What makes them attractive is mostly illustrative |

Drop A2 as a way to show the Council. The annulus cannot be recognized without a drawn guide.

## Review order

1. [All six concepts](media/board-all-six.png)
2. Panoramas at full size, with gaps between monitors:
   [Local Sheet](media/panoramas-local-sheet.png), [Filament](media/panoramas-filament.png)
3. Enlarged against true scale, same camera:
   [Local Sheet](media/scale-control-local-sheet.png), [Filament](media/scale-control-filament.png)
4. [Beside Through the Wall, Bootes and Coma](media/distinctiveness.png)
5. Labelled keys: [Local Sheet](media/key-local-sheet.png), [Filament](media/key-filament.png)
6. [Centre display alone](media/single-display.png)

Individual 5760x1080 stills:
[A1](media/a1-our-galactic-neighbourhood.png), [A2](media/a2-council-of-giants.png),
[A3](media/a3-edge-of-the-sheet.png), [B1](media/b1-along-the-thread.png),
[B2](media/b2-across-the-thread.png), [B3](media/b3-within-the-filament.png)

Labels and the dashed radius appear on the key boards only, never on a still.

## The six concepts

| | Galaxy size | What it shows | Assessment |
|---|---|---|---|
| **A1 Our Galactic Neighbourhood** | True | From 0.42 Mpc off Andromeda: M33 right, Milky Way left, M81, M82, IC 342 and M83 beyond | Honest and calm, but sparse. Close to existing Andromeda and M33 visits |
| **A2 Council of Giants** | 4x | From outside and above, all 12 annulus members in frame, Local Group inside | Reads as scattered galaxies. The members fall in about seven uneven directions with two gaps over 70 degrees |
| **A3 Edge of the Sheet** | 4x | From 41 kpc below the mid-plane: Maffei 1 and 2, IC 342 and M81 in front, all 12 members and the Local Group in a thin band | Strongest. Real variety in size, colour and tilt, a clear horizon, all three displays used |
| **B1 Along the Thread** | 2x | From beyond the south end. HI-14 in front, the chain shrinking to a vanishing point 1.9 Mpc away | Depth works. The far members bunch into a small knot, and no line is evident |
| **B2 Across the Thread** | 3x | All 14 members, side on | The prettiest filament still, but a loose group rather than a thread. Most dependent on enlargement |
| **B3 Within the Filament** | True | 0.12 Mpc from HI-06, with HI-08 and the south end of the chain receding | Beautiful, but in effect a single-spiral visit. Five of 14 members are out of frame and the left display is nearly empty |

**Distinctiveness.** Against the three accepted V18 scenes, both candidates differ clearly: few
galaxies, large discs, cool colour. The closer overlap is with Reach's existing single-galaxy
visits, which affects A1, B1 and B3 most. I judged that from the catalogue, not from matched captures.

## Populations used

All Local Sheet stills draw the same **60 galaxies** of McCall 2014, Table 1. Nothing was added,
removed or moved. The four figures in 05B-4A are different selections from that table, not conflicting counts:

| Figure | What it is | Members |
|---|---|---|
| 12 annulus | Giants (M_Ks -22.5 or brighter) 2.5 to 4.5 Mpc from the Council centre. **The Council set used here** | NGC 253, Maffei 1, Maffei 2, IC 342, M81, M82, M94, M64, NGC 4945, Centaurus A, M83, Circinus |
| 18 packed | Giants within 1 Mpc of the mid-plane, at any distance | The 12, plus Milky Way, Andromeda, M74, NGC 891, M106, NGC 4631 |
| 15 production | Names matched by a short hand-made list in 05B-4A | Andromeda, Milky Way, M33, NGC 253, NGC 300, M81, M82, M83, M64, M51, M101, M104, M106, Centaurus A, NGC 6946 |
| 12 handoff | The 15 without M83, M104 and the Milky Way | **Only 5 are annulus members.** The handoff text reads as if all 12 were |

- The list of 15 is incomplete. Fifteen more of the 60 have a production model or a Reach stop,
  including M94, NGC 2403 and IC 342.
- Of the 12 annulus members, 7 have production galaxy models. IC 342 has its own stop, and Circinus
  has only a stop for its nuclear masers. Maffei 1, Maffei 2 and NGC 4945 have nothing.
- McCall gives no explicit member list in the text I could read. His "14 giants in the Local Sheet"
  is consistent with these 12 plus the Milky Way and Andromeda. That match is my inference.

**Filament:** the 14 published HI galaxies, plus 312 of the 315 DESI context galaxies. Three were the
same objects as HI-06, HI-08 and HI-10. Full lists are in [populations.json](populations.json).

## Input corrections

The 05B-4A observations are sound, but its display packs are not, so I rebuilt positions from the
tables. **05B-4A was not modified.** Its packs should not be reused, and Aster may want its report annotated.

| 05B-4A pack | Fault | Effect |
|---|---|---|
| Filament HI | Sky offsets were normalized to length 1 | All 14 galaxies sit on a circle. The quoted 1.68 x 1.98 Mpc extent is an artifact, though it resembles the real 1.7 |
| Filament HI and context | Depth scaled about 300 times too large | Context spans about 10,000 Mpc instead of 34 |
| Local Sheet | Brightness formula inverted, then clamped | Giants nearly all equally faint |

The rebuilt chain is 1.75 Mpc long, matching the paper. All 14 HI rows were checked against the paper,
and all 60 McCall positions against the source capture.

## Scientific deviations and limitations

| Item | Status |
|---|---|
| Sheet positions | Measured (McCall 2014). Production distances differ slightly and were not mixed in |
| Sheet galaxy tilts | 53 of 60 from McCall's published spin directions, checked against his inclinations (worst 0.65 degrees). Seven are illustrative, including Maffei 1 |
| Sheet galaxy sizes | 23 from production models. 37 estimated from brightness, with about 38% scatter, including Maffei 1 and 2, IC 342, NGC 4945 and Circinus. So three of A3's four largest galaxies have estimated sizes |
| **Enlargement** | One factor for every galaxy in a still. Relative sizes and all positions are kept. No two galaxies overlap in space even when enlarged, though some overlap in view |
| Council ring | Never drawn on a still. McCall says it may be accidental |
| Local Void | Not shown or implied. Dark areas are outside the sample, not measured emptiness |
| Missing Sheet galaxies | The table holds luminous galaxies only. Dwarfs, the Magellanic Clouds, M32 and M110 are absent. The 869-galaxy catalogue was not available |
| Filament sky positions | Measured |
| **Filament depth** | **Reconstructed.** Velocities cannot give distances within the chain: taken literally they span 5.7 Mpc. Depth is drawn from the observed sideways scatter, 0.148 Mpc, with one fixed seed. No other seeds were tried. Another would change all three views |
| Filament tilts | Published angle and inclination. Which side is nearer is not published, so it is a fixed arbitrary choice. Four members have inclinations under 10 degrees, where the angle is weak |
| Filament sizes | HI-08 and HI-10 from DESI. The other 12 estimated from stellar or HI mass. A DESI entry for HI-06 was rejected as a fragment, 26 times too light for its published mass |
| DESI context | Real galaxies at redshift distances. Their tilts are illustrative, and survey gaps are not marked |
| Filament shape | No spine, glow or connecting structure is drawn, and no rotation is implied. The wider 15 Mpc filament is not shown |
| Galaxy appearance | Arms, dust, bright knots and irregular patches are illustrative. Centaurus A lacks its dust lane and M82 is a generic irregular, so neither is a portrait |

**Unresolved source difference.** The paper puts the chain about 30 degrees west of north and about
36 kpc wide. Its own table gives 9.6 degrees and a sideways scatter of 148 kpc. I used the table.

## Rendering

The stills reuse the accepted Coma analytic sprites, loaded in memory without changes to their files.
No detailed clouds were used. Two changes exist only in this fixture: large discs have broken arms,
dust and knots, and irregulars have one tilted patchy body instead of six round blobs.

Camera and display settings are in [compositions.js](compositions.js). [search.py](search.py) is the
camera search as last used. Its scoring changed while I worked, so it will not regenerate every final view.

## Verification

| Check | Result |
|---|---|
| Accepted baselines | Pass. All 786 files in the 14 earlier V18 stage folders are unchanged, including the Coma scene |
| Repositories | Pass. Same commit, branch, refs and status in both. Nothing staged |
| Positions on the GPU | Pass. All 60 and all 326 match the prepared data in every view |
| Three displays against one wide view | Pass. At most 1 level in 255, including the joins |
| Repeat, rebuild and fresh session | Pass. Identical, byte for byte in a fresh session |
| Highlights and disposal | Pass. No clipped pixels, all resources released |

Details: [stills.json](stills.json), [baseline-check.json](baseline-check.json).

**Not verified:** appearance on the owner's monitors, native rendering, performance, memory, and
redistribution rights. The McCall table, MIGHTEE products and mixed sources remain as recorded in
[05B-4A RIGHTS](../v18-stage05b-4a/RIGHTS.md). Media and prepared data stay local and ignored by Git.

## Decisions for review

1. Is 4x enlargement acceptable for a Local Sheet scene? A3 depends on it.
2. If so, should A3 go to one more still round? I would seek measured sizes for Maffei 1, Maffei 2 and
   IC 342, and consider a Centaurus A dust lane.
3. Should the filament be deferred until a second study or a fuller member list exists?

## Reproduce

Needs the 05B-4A local data, the pinned DESI file, and the accepted Coma fixture.

```powershell
python prepare.py
node render.mjs
python boards.py
python baseline.py check
```
