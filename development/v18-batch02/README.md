# V18 Expansion Batch 2: review package

**All three isolated scenes have the owner's visual acceptance:** Hyperion, Didymos and Dimorphos with the boulder impact,
and Chariklo with orbiting-particle rings (December 15, 2026). Nothing is installed or added to the production voyage.
Integration needs separate authorization.

| File | Contents |
|---|---|
| [CLOSEOUT-02R2.md](CLOSEOUT-02R2.md) | **Acceptance, final checks and open limits** |
| [RINGS-02R2.md](RINGS-02R2.md) | The three ring treatments compared, and why B was chosen |
| [REVISION-02R.md](REVISION-02R.md) | Revision 02R: ring material and boulder impact |
| [SCIENCE.md](SCIENCE.md) | Values, sources, uncertainties, and what is invented |
| [IMPLEMENTATION.md](IMPLEMENTATION.md) | What each visit shows, structure, points to look at |
| [VALIDATION.md](VALIDATION.md) | Checks, results, and what was not tested |
| [PERFORMANCE.md](PERFORMANCE.md) | Frame times, preparation, memory |

Evidence is local, not in Git: `review-02/` (first package), `review-02r/` (02R), `review-02r2/` (ring comparison).
The comparison with Hera's pictures stays local, because their reuse terms are not confirmed.

## See them live

Run from `C:\Storage\Screensaver`. Each command opens a window with its own new journey and browser profile. The installed
screensaver and its voyage are not used.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -V18Batch2 hyperion -RecipeRevision 1 -ObservationSeconds 600
```
```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -V18Batch2 didymos -RecipeRevision 1 -ObservationSeconds 600
```
```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -V18Batch2 chariklo -RecipeRevision 1 -ObservationSeconds 600
```

- `-ObservationSeconds` takes 240 to 3600, from arrival to departure. The default is 480.
- `-Inbound` arrives as on the return voyage.
- `-Fullscreen` uses every monitor. Use it without `-Inbound` or `-ObservationSeconds`. Only the owner should start it.
- `-ValidateOnly` prints the plan and starts nothing.

If `artifacts/v18-batch02/host` is missing, rebuild it:

```powershell
node DeveloperTools/v18-batch02/build.mjs host
```
