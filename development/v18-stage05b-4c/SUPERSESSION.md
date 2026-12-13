# Supersession notice: Stage 05B-4A display packs and two statements

13 December 2026. The 05B-4A source observations stand. Its three display packs are **unsuitable for reuse**,
and two of its statements should not be relied on. The original files are unchanged. A marker,
[SUPERSEDED.md](../v18-stage05b-4a/SUPERSEDED.md), was added beside them.

| # | 05B-4A item | Fault | Measured effect | Use instead |
|---|---|---|---|---|
| 1 | `filament_hi.pack.bin`, positions | Tangent offsets were normalized to length 1 | All 14 galaxies are the same distance from the centre, to 0.000002%. The 1.68 x 1.98 Mpc extent is an artifact. The true extent is 0.53 x 1.73 Mpc | `local/filament.json` from 05B-4B |
| 2 | `filament_context.pack.bin` and HI pack, depth | An extra factor of c / 1000, about 300 | Context is 9,813 Mpc deep. The source redshift range is 34 Mpc | `local/filament.json` from 05B-4B |
| 3 | `local_sheet.pack.bin`, brightness | The sign of the magnitude exponent is inverted, then clamped | 17 of 18 giants sit on the faint limit, and order against the source is reversed | `local/sheet.json` from 05B-4C |
| 4 | `ARTISTIC-HANDOFF.md`, Council membership | It lists 12 "production-aligned IDs" beside the 12 annulus giants, as if they were the same | Only 5 are annulus members: M64, M81, M82, NGC 253, Centaurus A | `annulus12` in the 05B-4B [populations.json](../v18-stage05b-4b/populations.json) |
| 5 | Production catalogue matching | Used a short hand-made name list | 15 galaxies were matched. Another 15 of the 60 also have a production model or stop | `productionModels` and `featureStops` in the same file |

Items 1 to 3 are confirmed by running the new checks on the original packs: [pack-validation.json](pack-validation.json).
No other accepted destination was audited.
