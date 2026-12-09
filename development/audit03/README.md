# Audit 03 D-H analysis reproduction

Use canonical Universe commit `77b1a92`, its installed Node.js
dependencies, and the accepted local Stage 4G coefficient pack. The
exporter reads the accepted control and fixture paths documented in
[Audit 02 reproduction](../audit02/README.md). It writes only derived
scientific distance, basis and source timing metadata.

```powershell
New-Item -ItemType Directory -Force artifacts/v17-audit03-dh | Out-Null
node development/audit02/sample-epochs.mjs --dh-timing > artifacts/v17-audit03-dh/source-control.json
python development/audit03/analyze-pacing.py
```

The analyzer joins the previous Audit 03/04 Markdown inventories by stable
ID and reconciles ordered V17 edges against the D-H replay. The tracked
`destination-review.txt` supplies one authored hold rationale and
approach emphasis per stop. The accepted Audit 02 candidate replay and
windowed receipts supply the camera samples and sampled card geometry.
Fixed authored holds take precedence. C
combines that review with shared neighborhood, incoming category,
direction, scale change and explicit protection rules. B changes selected
repetitions while retaining the control elsewhere. Both profiles leave
every cruise minimum and departure unchanged.

The [analysis report](../REACH-V17-AUDIT-03-DH-PACING-ANALYSIS.md) links to
the emitted JSON inventories and SVG charts. Trip timing uses origin
holds and departures and target cruise. The profile file also includes
named regional scopes alongside the eight broad scale bands. Onset
estimates use the replay's start/end distances and the source
log-distance easing curve. These are first possible range-opacity times,
with separate phase and asset gates. The three profile columns always
mean configured minimum, midpoint draw and configured maximum.

The [evidence index](pacing-receipt.json) pins the generated files. Runtime
timings are maintained in Universe and are outside this analysis.
Restricted coefficients, source ephemerides, owner profiles and raw
fingerprints stay local.

## Isolated pacing refinement

Use the same accepted local inputs and Universe checkout. Run these commands
from Screensaver.

```powershell
python development/audit03/refine-pacing.py
node development/audit03/test-timing-contract.mjs
node development/audit03/build-playback.mjs
node development/audit03/run-playback.mjs --plan=1
node development/audit03/run-playback.mjs --groups=earth-iss,near-earth --profiles=A,C,D
node development/audit03/run-playback.mjs --groups=galactic-core,andromeda,centaurus,virgo --profiles=D --warm=1
python development/audit03/summarize-playback.py windowed-<timestamp>
```

The generator checks the three original inventory digests and writes the
A-D review data, 250-stop and 498-leg D CSVs, and the A/C/D playback table
under `artifacts/v17-audit03-refinement`. The logical replay uses two-second
steps with the same directed timing entry point as the bundle. It checks
phase duration and save parsing. Its execution time cannot measure rendering.

`--profiles=C` selects the already reviewed conservative timing for the
isolated playback. Each A/C/D identity has a separate development journey
key. The test chooses midpoints and seeds from the accepted fixture at the
first saved departure. Contiguous playback uses real elapsed cruise and
hold time. The later reload tests the active cruise and peer-key isolation.
Cold passes start in a fresh isolated browser profile with the ordinary
system and driver caches in place.
`--warm=1` repeats the selected sequence in the same renderer and records
its frame intervals and render events separately. Pass group names to
`--warm` to repeat only those groups. Keep identical groups,
directions and warm settings when comparing timings. The full default cold
plan totals about 46.3 hours of modeled playback, before native startup and
resource sampling. Use `--plan=1` with selected groups before running a batch.

The browser captures event timestamps and stills. Inspect frames on either
side of a proposed first-legible moment and record a time bracket. Identify
the subject feature being read and any legible contextual view during the
approach. Card geometry, shader readiness and submitted draws are distinct
measurements. Count useful observation only over intervals supported by
the picture evidence. Sparse stills can bracket first legibility and show
sampled usable frames. They cannot establish frame-by-frame usefulness.

The runner writes system and process samples before launch, through live
playback and after shutdown. Compare the ordinary-workload system samples
and private process figures independently. Treat any shared working-set
sum as overlapping. Keep the raw WebView2 profiles, application inventory,
stills, accepted local kernel and owner-state receipts in ignored artifacts.
Use only the `/w` host and leave the Windows configuration and owner
processes in place. Fullscreen and production work remain behind their
existing gates.
