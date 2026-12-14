# REACH-AUDIT-06A-R1 — Galactic edge correction candidate

**Status:** Accepted and integrated as **V17.1 Local RC3** on December 13, 2026.  
**Primary visual reference:** Owner photographs `6209` / `6210` (Milky Way departure, `CRUISE: AFRICA NEBULA`, 5–6 s remaining, 60 s cruise).

---

## 1. Confirmed root cause and rendering layer

| Item | Finding |
|------|---------|
| **Scenario** | `Launch single`: Milky Way (token **217**) → Africa Nebula (**246**), cruise **60 s**, outbound departure. HUD **CRUISE** with ~5–6 s left matches **final cruise seconds** (not Africa `Preview recipe`). |
| **Responsible layer** | **`GalaxyCloud`** on **Milky Way (`galaxyIndex` 0)** — unresolved stellar blobs built from **`GalaxyModel.sample()`** in `GalaxyCloud` constructor (`main.ts` keeps clouds within 18 radii during departure). |
| **Not primary** | `milky-way-exterior` encounter mesh (only active when **visiting** `galaxy:g0`). `ProcStars` (no radial clamp). Analytic **sprites** alone (smooth profile). |
| **Mechanism** | Hard **`Math.min(r, R × 1.3)`** on disc draws created a **point mass on a shell** → area-local overdensity → **thin circular rim** when projected (matches owner photos and audit 06A). |

Evidence bundle: `layer-attribution.json`.

---

## 2. Correction (candidate source changes)

### `C:\Storage\Universe\src\galaxy\GalaxyModel.ts`

- Added **`discRadiusCdf` / `sampleDiscRadius`**: **truncated Gamma(2, h)** draw on `[0, 1.32R]` via inverse CDF (no pile-up at the cap).
- Added **`sampleBulgeRadius`**: truncated Hernquist-style **`su/(1−su)`** for bulge / elliptical branches (replaces **`Math.min(..., R×1.4)`** and bulge caps).
- **Irregular** diffuse population uses **`sampleDiscRadius`** instead of clamp at **`1.2R`**.

Disc cap changed from **clamp at 1.3R** to **truncated sampling to 1.32R** aligned with `density()` outer fade (~**1.25R**).

### `C:\Storage\Universe\src\render\GalaxyCloud.ts`

- Removed **Sombrero-only rim-spreading** hack (comment cited sampler clamp). **Bulge scaling** for optical Sombrero kept; dust shader path unchanged.

### Not modified

- `ReachV16Stage2Samples.ts` (`milky-way-exterior`) — secondary boundaries not shown to drive owner cruise frames.
- Shaders, routes, timing, catalogues, cameras.

**Determinism:** Same `Rng` stream and `sample()` call order per cloud build; only the mapping from draws → **r** changed.

---

## 3. Statistical validation

Script: `stats.mjs` → `validation.json` (400k mid-plane samples per galaxy spec).

| Galaxy | Legacy shell share (r≳1.29R) | Corrected shell share | Legacy density L2* | Corrected L2 |
|--------|------------------------------|------------------------|---------------------|--------------|
| Milky Way | **4.73%** | **0.43%** | 0.93 | **0.55** |
| M31 | 4.77% | 0.43% | 1.74 | **0.75** |
| M83 | 4.84% | 0.42% | 0.92 | **0.55** |
| Sombrero | 3.10% | 0.28% | 2.55 | **2.14** |
| M87 | 1.06% | 1.06% | 2.46 | 2.46 |
| Cartwheel | 1.85% | 1.85% | 0.55 | 0.55 |

\*Area-normalized annulus profile vs analytic mid-plane `density()` (not only outer/inner ratio).

**Cloud prepare (sample loop only):** Milky Way 260k points **~223 ms**; 160k **~87–137 ms** (Node 24, post-change).

**LOD / steady-state:** No change to cloud count, fade radii (8–18 R), or shader cost; steady-state FPS expected **neutral** (same point budgets). Formal GPU timing not re-certified in this isolated pass.

---

## 4. Visual comparison artifacts

| Artifact | Path |
|----------|------|
| Face-on baseline / corrected (projection) | `media/baseline-face-board.jpg`, `media/corrected-face-board.jpg` (from `board.mjs` + `convert-board.ps1`) |
| Side-by-side board | `media/comparison-board-board.jpg` |
| Owner reference | `assets/6209-*.jpg`, `assets/6210-*.jpg` (planner session) |

**Note:** `run.mjs` WebGL JPEGs (`baseline-face.jpg` etc.) are **invalid on this host** (`maxRgbSum: 0`) — do not use them. Use **`board.mjs`** (same `sample()` as `GalaxyCloud`) and **`convert-board.ps1`** for JPEGs. An earlier `comparison-board.ppm` had a **compositing bug** (right panel offset); fixed in current `board.mjs`.

**Departure motion clips:** Not encoded (no `ffmpeg` on host). Owner validation below replays the exact cruise HUD.

---

## 5. Performance comparison

| Metric | Baseline (inferred) | Corrected (measured) |
|--------|-------------------|----------------------|
| Milky Way cloud sample build | ~same RNG count | **222.6 ms** / 260k |
| Point counts | 260k (g0), ≤160k others | **Unchanged** |
| Inverse CDF per disc sample | — | **40 bisection steps** — negligible vs GPU draw |

---

## 6. Remaining risks and limitations

1. **Production visual sign-off** still needs owner/planner replay on **217→246, 60 s**, especially **t=50–60 s** cruise (owner photos).
2. **Sombrero** lost rim-spread workaround — truncated sampler should suffice; **optical encounter** needs spot check.
3. **Elliptical outer tail** (M87): still differs from full `density()`; shell share already low (~1%); not the reported defect.
4. **Cartwheel** irregular: unchanged clamp path for clumps; **negative control** — do not treat as regression.
5. **Sprite ↔ cloud handoff** not re-shot in panorama; statistical + planner acceptance advised.
6. Owner visual acceptance **passed** December 13, 2026 (Milky Way → Africa Nebula, 60 s cruise). Production installed as RC3.

---

## 7. Owner-accessible isolated visual review

**A. Reproduce defect (baseline checkout) or corrected (current Universe tree)**

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\Storage\Screensaver\DeveloperTools\Launch-DestinationJump.ps1
```

1. FROM: **Milky Way**, TO: **Africa Nebula**, SORT: any.  
2. **CRUISE DURATION:** **60**.  
3. **Launch single** (ignore DEV RECIPE — not used on this path).  
4. After Milky Way observation/departure, watch **CRUISE: AFRICA NEBULA**; compare **last ~10 s** to owner photos.

**B. Statistics only (no playback)**

```powershell
Set-Location C:\Storage\Universe
node C:\Storage\Screensaver\development\reach-audit-06a-r1\stats.mjs
```

**C. 2D comparison board**

```powershell
node C:\Storage\Screensaver\development\reach-audit-06a-r1\board.mjs
# Open media/comparison-board.ppm in an image viewer (or IrfanView / GIMP).
```

**D. Candidate corpus spot-check** (after rebuilding planner web bundle from corrected Universe)  
Repeat planner exteriors for **M31, M83, M87, Sombrero, Cartwheel** at familiar viewpoints — confirm **no new outer ring**, Cartwheel ring morphology preserved.

---

## 8. File inventory (this stage)

| Path | Role |
|------|------|
| `development/reach-audit-06a-r1/REPORT.md` | This report |
| `development/reach-audit-06a-r1/validation.json` | Radial statistics |
| `development/reach-audit-06a-r1/layer-attribution.json` | Layer diagnosis |
| `development/reach-audit-06a-r1/stats.mjs` | Validation runner |
| `development/reach-audit-06a-r1/board.mjs` | PPM board |
| `development/reach-audit-06a-r1/fixture.js`, `run.mjs` | Optional WebGL harness |
| `Universe/src/galaxy/GalaxyModel.ts` | **Correction** |
| `Universe/src/render/GalaxyCloud.ts` | **Sombrero workaround removed** |

**Executed:** `tsc --noEmit` (Universe) — pass.  
**Not executed:** Git commit, push, installed screensaver update, Stage 05B contact.

---

*Closed in REACH-AUDIT-06A production integration. See `REACH-AUDIT-06A-CLOSEOUT.md`.*