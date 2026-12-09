# Information-card modernization handoff

Every entry below remains open for owner visual review. The version 9 proposals
reuse the existing card and camera. Native comparison crops and measurements
cover representative Solar rows. The remainder are proposed treatments for a
focused card pass.

| Source | Open entry | Proposed treatment |
| --- | --- | --- |
| 4B-R | All matched navigation card samples and row precedence. Stephan's Quintet has a foreground galaxy beside the group waypoint. | Keep the NGC 7320 foreground estimate under the object name and the NGC 7319 navigation value under the group waypoint. Record the model and units on the navigation row's source detail. |
| 4B-R | Large structures, redshift-based distances and lookback information. | Label the cosmological convention and quote an uncertainty or range where available. Keep lookback, separation and projected extent in distinct labelled fields. |
| 4C | Alpha Centauri AB, Luhman 16 and WR 140. Tall cards cover more of the scene. | Consolidate provenance and uncertainty into one readable distance group. Check scene overlap on matched frames before changing the placement. |
| 4C | A0620-00 duplicate orbital period. Historical distance prose competes with adopted rows. | Keep one period per orbit, name the body pair, and label legacy estimates as historical with date or reference. |
| 4D | NGC 1850 card height, Mayall II, WOH G64 and duplicate Earth, model or catalogue distances. | Name each measurement subject. Show the adopted host scale once and describe unresolved member depth in the same group. Consolidate equivalent fields. |
| 4D | LMC X-1 and LMC X-3 repeat orbital period. | Keep one labelled system-period row each. Preserve separate periods only for distinct measured motions. |
| 4E | NGC 346 height and obstruction. Tarantula duplicates navigation, catalogue and legacy model distance. | Show the selected structural sightline and its host proxy once. Keep the selected field extent and unavoidable depth limitations explicit. The NGC 346 native proposal still reaches 608 px because inherited model and catalogue rows remain. |
| 4E | NGC 206 and NGC 604 density. NGC 5253 legibility. | Group host scale and representative field. Keep physical or angular extent distinct from host depth. Use a short source label with a full reference in the evidence register. |
| 4E | Crab Nebula combined entry and shared Crab Pulsar anchor. | Name the shared waypoint and distinguish filament, ejecta and wind-nebula descriptions. Do not present pulsar distance as the nearest filament distance. |
| 4E | Structural extent, representative waypoint and nearest boundary. | Label signed/unsigned distance, dimensions and selection subject independently. Report nearest boundary as unavailable if the 3D boundary is unconstrained. |
| 4F | Earth range versus Sun range. Generic Solar cards grew denser. Range fields used common fixed precision. | Use `Earth range` and `Sun range` at a separately labelled UTC epoch. Omit a self-range and keep the source visible. Use km for nearby targets and AU for distant bodies. Adapt precision to the source. |
| 4F | Halley and illustrative scene epochs. | Keep the 1986 Earth approach dated and separate from the current Earth and Sun ranges. The encounter date follows the authored scene. |
| 4F | LEO and mission forecast expiration, Juno and Parker. | Use `Present-day range unavailable` with an explicitly dated archived value where checked. Identify provisional predictions in their source label. The Parker proposal uses the dated SPDF reconstruction and identifies voyage compatibility. |
| 4G | Parker still shows an inherited instantaneous speed from the rendered orbit next to the archived range. | Label the speed as a scene quantity in the later card pass, or remove it if the scene value adds no information. |
| 4G | LL Pegasi measurement subject. | Show 1.22 kpc (+0.07 / -0.06) as a host star distance. Label unresolved spiral depth and retain the actual source for the plotted sightline. |
| Cross-stage | Consistent units, significant figures, provenance and terminology. | Choose km, AU, light-years, pc, kpc or Mpc at the relevant scale. Retain the reported precision of a measurement interval. Use `provisional` for model-dependent estimates, `historical` for dated archive values and `unavailable` for unsupported readouts. |

See [matched gallery](../artifacts/v17-remediation-stage4g/captures/index.md) and [windowed measurements](../artifacts/v17-remediation-stage4g/native-validation.json).

## Card implementation brief

- Use short public labels such as Earth range, Sun range, Navigation
  waypoint and Data date. Explain host proxies and reconstructed or
  historical estimates in one line. Move TDB, frame IDs, polynomial type,
  source-version spread, fallback basis and simulator values into
  diagnostics or expandable source details where the card needs them.
- Give current geometry a clear UTC data date. Use a dated label for
  historical or archived ranges and historical encounters (including
  Halley's 1986 approach). Keep the fuller terms and source revision in the
  evidence. Use an unavailable state after expiration. Avoid placeholder
  distances when the source supplies no physical range.
- Round provisional values to the supported precision. Use a range or
  measured interval where reported. Thresholds and unit conversions should
  preserve significant figures and avoid presenting several equivalent
  scale values. Use physical classification separately from renderer
  profile names.
- Compare four card families at matched observations and into arrival.
  Natural bodies need centre and epoch. Spacecraft need forecast,
  reconstruction or archival status. Stellar systems need a named component
  and distance method. Extended structures need a representative field,
  clearly distinct extent and depth limits, and labels for foreground and
  background components.
- Include inherited SDSS J1531 framing, dense black-hole cards, Sloan Great
  Wall and Bootes Void scale communication, and the Stage 4B-R IC 3418
  measurement subject. Compare one window and all three panorama panels.
  Mark NGC 346, NGC 1850, NGC 206, NGC 604, Tarantula, NGC 5253, Parker and
  LL Pegasi for matched camera and obstruction review.
- Keep attribution visible where it identifies the measurement and retain
  full citations with the local source record. Verify one distance per
  measurement subject, historical dates and units, source visibility,
  card cap/overlap, and long-hold text stability across more than one
  display size. Current cards and camera remain the reference for review.
