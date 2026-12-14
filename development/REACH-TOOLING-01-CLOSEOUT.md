# REACH-TOOLING-01 — Destination Planner distance sorting

**December 13, 2026.** Tooling-only correction scoped to `DeveloperTools/`.
Installed V17.1 Local RC3 manifest pin unchanged. No Universe catalogue, route,
timing, or rendering edits. No git push.

## Reported symptoms

1. With **Distance from Earth**, a **Distance unavailable** heading appeared
   between **J0313-1806** and **Ariel**.
2. **Milky Way** did not appear to be listed.

## Audit results

### Roster and selectors

- Production roster: **250** destinations; **250** unique stable ids.
- `destination-classification.json`: **250** assignments, no orphans or duplicates.
- **FROM**: **106** eligible entries (photographic landmarks excluded), each once.
- **TO**: **250** production entries, each once; DEV aliases remain at the end when present.
- `-ValidateOnly`: **62,500** FROM/TO pairs against the Universe route resolver — **PASS**.
- `-UiSelfTest`: all four sort modes, headings not selectable, defaults — **PASS**.

### Distance-unavailable group (53 destinations after correction)

| Reason | Count | Destinations |
|--------|------:|--------------|
| Host galaxy (Earth inside the subject) | 1 | Milky Way (`galaxy:g0`) |
| Solar System and near-Earth spacecraft (epoch-dependent or non-catalogue separations from Earth) | 48 | ISS, Moon, Sun, Parker, Mercury, Venus, Mars, Phobos, Deimos, Vesta, Ceres, Jupiter, Juno, Io, Europa, Ganymede, Callisto, Comet 67P, Saturn, Mimas, Enceladus, Tethys, Dione, Rhea, Titan, Iapetus, Halley's Comet, Uranus, Miranda, Ariel, Umbriel, Titania, Oberon, Neptune, Triton, Pluto, Charon, Haumea, Makemake, New Horizons, Arrokoth, Eris, Pioneer 10/11, Voyager 1/2, Hubble, JWST |
| Catalogue entry without a static Earth navigation distance for planner sort | 4 | Boomerang Nebula, CK Vulpeculae, Epsilon Aurigae, Fermi Bubbles |

No invented distances were added. Genuine unavailable cases remain one alphabetical
block after all catalogue-distance entries.

### J0313-1806 and the heading placement

**J0313-1806** (`l-v14-j0313`) is the **last** destination with a static catalogue
Earth-distance (**~2.73×10²³ km**). **Ariel** is the **first** alphabetically in the
unavailable set. The heading between them is the intended boundary between
distance-sorted and unavailable entries, not a mid-list split. No code change for
that transition.

### Milky Way

- Present in all modes under display name **Milky Way** (`galaxy:g0`, token **217**).
- **Grouped**: Milky Way primary category, galactic-structures subcategory (64 members).
- **Alphabetical**: index 126 between Mice Galaxies and Mimas.
- **Before fix — Distance from Earth**: sorted at **~2.52×10¹⁷ km** (Sagittarius A*
  navigation anchor), which reads as an extragalactic-style Earth-distance and is
  misleading because Earth lies inside the galaxy.
- **After fix**: `plannerDistanceKm` returns **null** for `galaxy:g0` only; the whole
  galaxy joins **Distance unavailable** (alphabetically under **M**). **Sagittarius A\***,
  Radio Arc, and other galactic anchors keep catalogue distances.

## Correction

- `DeveloperTools/list-destination-jumps.mjs`: treat `galaxy:g0` as non-sortable for
  static Earth distance; validate in `--validate` mode.
- `DeveloperTools/README.md`: document Milky Way under Distance unavailable.

## Validation executed

```powershell
powershell -NoProfile -File C:\Storage\Screensaver\DeveloperTools\Launch-DestinationJump.ps1 -ValidateOnly
powershell -NoProfile -File C:\Storage\Screensaver\DeveloperTools\Launch-DestinationJump.ps1 -UiSelfTest
node C:\Storage\Screensaver\DeveloperTools\list-destination-jumps.mjs C:\Storage\Universe <timing> --validate
```

## Risks and assumptions

- Owner visual re-check of Distance sort (Milky Way under unavailable) is not automated.
- Planner isolated host bundle under `artifacts/destination-jump/v17.1/` unchanged;
  itinerary is read from Node at launcher startup, not from the cached EXE copy.