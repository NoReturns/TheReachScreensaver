# V18 destination expansion plan

ASTER-REACH-V18-DESTINATION-CONSOLIDATION-01, December 14, 2026. Status: **accepted by
Aster at planning level** on December 14, 2026. Only isolated implementation of batch 1 has
since been authorized. This plan itself authorizes no route change or installation.

**Batch 1 is complete.** TRAPPIST-1, WD 1856+534 b and Kepler-16 b were accepted as isolated scenes on December 14, 2026
([closeout](../v18-batch01/CLOSEOUT-01R-FINAL.md)). They are not in production, so the counts below are unchanged.

This plan merges the Claude and Codex gap analyses. Broad destination discovery is closed.
About 300 remains a flexible milestone.

| Record | Contents |
|---|---|
| [Destination register](REGISTER.md) | Every candidate, its status, scores, reasons and references |
| [Distance plan](DISTANCE-PLAN.md) | 54 proposals nearest first, with journey slots and added distance |
| [Upgrade register](UPGRADES.md) | Improvements that add no destinations |
| [Implementation roadmap](IMPLEMENTATION.md) | Batches, dependencies and the proposed first batch |
| [Stellar direction](STELLAR-DIRECTION.md) | Owner's reference recording and future goals |
| [candidates.json](candidates.json), [insertions.csv](insertions.csv) | Source data and calculated results |
| [route_insertions.py](route_insertions.py) | Read-only calculation that regenerates the tables |

## Accounting

| Group | Count | Adds to roster |
|---|---:|---|
| Current production | 250 | Already counted |
| Owner-supported: TRAPPIST-1, Tabby's Star | 2 | Yes |
| Existing commitment: Coma Cluster | 1 | Yes |
| Planned finale: CMB, particle horizon | 2 | Yes |
| Recommended new destinations | 27 | If accepted |
| Conditional candidates | 24 | If each passes its test |
| Reserve | 51 | No |
| Deferred | 7 | No |
| Existing destination upgrades | 7 | Never |

| Scenario | Total |
|---|---:|
| Production today | 250 |
| After the proposed first batch | 253 |
| Commitments only: owner choices, Coma and finale | **255** |
| Commitments and all recommended | **282** |
| The same, with half the conditional candidates | 294 |
| The same, with every conditional candidate | **306** |

Claude's 44 candidates split into TRAPPIST-1, 26 recommended, 16 conditional and
1 reserve. The ten added from Codex and Aster's review split into 1 recommended, 8 conditional and
1 reserve. Tabby's Star makes 55 in all. Coma was already committed.

**Expected outcome:** about 280 to 295. The 306 total is an upper bound, not a goal.

## Main findings

- The committed and recommended stops fit the present journey well. Together they add about 0.03% to its length.
- SSA22, SPT2349-56 and JADES-GS-z14-0 are the only major detours. With the other conditional stops
  they lengthen the voyage by about 34%.
- Most recommended additions are within the Milky Way, where the current gaps are largest.
- The two audits disagree most on faint and distant scenes. Those stay conditional until tested.

## Owner decisions

1. ~~Approve, change or reject the first batch.~~ Approved and accepted as isolated scenes. Integration is still open.
2. 3I/ATLAS: use its live departing position, or a labelled date near the Sun? The dated view is recommended,
   because the comet grows distant and inactive.
3. GRB 221009A: anchor on the dust layer at 1,806 light-years, not the distant burst? The dust is recommended.
4. Orion proplyd: separate stop, as recommended, or an Orion Nebula upgrade?
5. Local Bubble: is a Sun-centred view surrounding other stops acceptable?
6. Finale: choose one distance convention before design.

## Open concerns

**Scientific**
- **GRB rings:** they are seen only along the line from Earth. The scene must keep that viewpoint
  and not imply rings floating in space. Test this before committing to production.
- **Weak distances:** SGR 1935+2154, Dracula's Chivito, Apep, Black Widow and Hubble's Variable Nebula.
  Their slots could change.
- **RS Puppis:** light echoes and the Gaia parallax differ mildly.
- **Positions taken from catalogue names:** Cha 1107-7626, Ansky, SGR 1935+2154 and JADES-GS-z14-0.
  Confirm them before implementation. Coma uses a rounded centre here.
- **Literature checks:** many facts rest on abstracts and agency pages. Some distance ranges remain unrecorded and are marked.
- **Tabby's Star:** results after 2018 were not confirmed.

**Technical**
- Solar System detours apply only to the reference date.
- The calculation uses frozen Audit 01 anchors. It does not test cameras, timing, flight obstruction or saved-journey migration.
- Deep stops fit the current 15 Gpc anchor limit, but have not been exercised.
- The finale study and the live catalogue use different cosmologies.
- Rights, preparation stalls and native three-monitor performance remain open.

## Reproducing the tables

The script needs the sibling Universe checkout and the local frozen route in `artifacts`. It checks the route hash and
accepted total before writing, and does not touch production.

```powershell
python -B -X utf8 development/v18-destination-consolidation/route_insertions.py
```
