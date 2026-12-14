# REACH-AUDIT-06A-R1 — Owner visual review (native renderer)

**Historical (R1 candidate).** Production now uses **V17.1 Local RC3** with Universe `e198b63`. The candidate host flow below remains for regression against pre-fix bundles if needed.

## 1. Build the corrected candidate (once per Universe change)

From PowerShell:

```powershell
cd C:\Storage\Screensaver
node DeveloperTools\build-audit-06a-rim-candidate.mjs
```

Output: `C:\Storage\Screensaver\artifacts\reach-audit-06a-r1\candidate-host\host\`  
(`TheReachScreensaver.exe` + `dist\` with full Reach renderer.)

## 2. Baseline (pre-fix behaviour) for comparison

Use the normal planner against the **cached RC2 planner package** (does not include your Universe working-tree fix):

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\Storage\Screensaver\DeveloperTools\Launch-DestinationJump.ps1
```

- **FROM:** Milky Way  
- **TO:** Africa Nebula  
- **CRUISE DURATION:** **60**  
- **Launch single** (ignore DEV RECIPE fields)

Watch **outbound | departure** and **CRUISE: AFRICA NEBULA** during the **last ~10 seconds** of cruise (owner reference: ~5–6 s remaining).

## 3. Corrected candidate (same route, native fullscreen)

Planner **Launch single** always uses the RC2 cached `host-*` package, not this candidate. Use the **same staged route** as the planner (`--reach-dev-route 217 246 60`), with the candidate host:

```powershell
$hostRoot = 'C:\Storage\Screensaver\artifacts\reach-audit-06a-r1\candidate-host\host'
$jumpRoot = Join-Path $env:TEMP ('reach-audit-06a-jump-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $jumpRoot -Force | Out-Null
$env:REACH_STAGED_JUMP_ROOT = $jumpRoot
$env:DOTNET_BUNDLE_EXTRACT_BASE_DIR = Join-Path $jumpRoot 'extraction'
Push-Location $hostRoot
try {
  .\TheReachScreensaver.exe --reach-dev-route 217 246 60 /s
} finally {
  Pop-Location
}
```

Move the mouse or press a key to exit fullscreen (same as planner tests).

**Tokens:** `217` = Milky Way, `246` = Africa Nebula (production V17.1 itinerary).

## 4. Stage 04C native capture (not wired for this route)

Stage 04C visual capture (`DeveloperTools\remediation04-stage04b-2\review.mjs`, `remediation04-stage04c-23\capture.py`) targets **recipe review** subjects with `STAGE04C23_DIST` and authored observation dwells — not the **Milky Way → Africa numeric departure** path. Automated baseline/corrected WebP capture for this cruise leg was **not run** in this stage. **Visual acceptance is owner-side** via §2 and §3.

## 5. Sampler scope

Only `GalaxyModel.sample()` truncation and Sombrero cloud workaround removal are in the candidate bundle. No route, timing, camera, or shader changes.