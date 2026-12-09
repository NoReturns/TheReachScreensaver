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
