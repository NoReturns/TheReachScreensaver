# Scientific display pack requirements

**Adopted 13 December 2026.** Required for all later scientific population preparation.

Run these checks before rendering anything from a new pack. [validate_pack.py](validate_pack.py) implements them.
Expected values must come from the source table or be computed separately from it, never from the pack itself.

| Requirement | Check | Passes when | Fault it catches |
|---|---|---|---|
| **Coordinate units** | Values finite, in Mpc, and not collapsed to a point | Largest coordinate under 20,000 Mpc and some real spread | NaNs, parsecs stored as Mpc |
| **Physical extent** | Span of each axis against the source | Within 5% | Wrong depth scale |
| **Spatial distribution** | Scatter of distance from the origin and from the mean | At least 2% | Points forced onto a circle or sphere |
| **Source reference separations** | Every pair separation against the source. For sky-only sources, the two sky axes | Worst pair within 2% | Normalized offsets, swapped or stretched axes |
| **Brightness order** | Rank agreement with source magnitudes, and how many rows share one limit | Agreement above 0.95, at most 10% at a limit | Inverted or clamped brightness |
| **Membership claims** | Named members against the stated selection rule | No outsiders | A matched list described as members |
| **Catalogue matching** | Matches against the full production catalogue and stop list | Nothing missing | Incomplete hand-made lists |

The thresholds are starting values chosen here. Set tighter ones where a source supports them. A pack should also
record its source file hashes, its axes and origin, and which columns are measured, derived from a measurement, estimated or illustrative. A diameter derived from a scale length
is an equivalent diameter and must be labelled as one.

**Limits.** Mirror images and rotations pass the separation check, so confirm axis directions separately. A real
shell or ring of galaxies would fail the distribution check and needs a written exception.

**Result on existing packs:** all three 05B-4A packs fail, and so do both 05B-4A list checks. The 05B-4B and
05B-4C populations pass.
