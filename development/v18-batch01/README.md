# V18 Expansion Batch 1: review package

**Closed December 14, 2026.** The owner (visual) and Aster (technical) accepted all three final candidates:
**TRAPPIST-1**, **WD 1856+534 b** and **Kepler-16 b**.

The code is committed locally in both repositories. Nothing is installed or added to the production voyage, which still has
250 destinations. Integration needs separate authorization.

| File | Contents |
|---|---|
| [CLOSEOUT-01R-FINAL.md](CLOSEOUT-01R-FINAL.md) | **Start here.** Acceptance record, the WD 1856 transit, Kepler-16's arrival |
| [REVISION-01R.md](REVISION-01R.md) | What changed, and the answers to B01-01 and B01-02 |
| [SCIENCE.md](SCIENCE.md) | Values, sources, uncertainties, and what is invented |
| [IMPLEMENTATION.md](IMPLEMENTATION.md) | What each scene shows, the viewpoint choice, shared code |
| [VALIDATION.md](VALIDATION.md) | Checks, results, and what was not tested |
| [PERFORMANCE.md](PERFORMANCE.md) | Frame times, stalls, preparation, memory |

Media and the review ZIP are in `artifacts/v18-batch01/` (not in Git).

## See them live

Run from `C:\Storage\Screensaver`. Each command opens a window with its own new journey and browser profile under
`artifacts/v18-batch01/sessions/`. The installed screensaver and its voyage are not used.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -V18Batch1 trappist1 -RecipeRevision 1 -ObservationSeconds 600
```
```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -V18Batch1 wd1856 -RecipeRevision 1 -ObservationSeconds 600
```
```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -V18Batch1 kepler16 -RecipeRevision 1 -ObservationSeconds 600
```

- `-ObservationSeconds` takes 240 to 3600 and is the whole visit, from arrival to departure. The default is 480. At 600 each
  visit shows its full circle.
- `-Inbound` arrives as on the return voyage.
- `-Fullscreen` uses every monitor, arrives outbound and keeps the normal visit length. Use it without
  `-Inbound` or `-ObservationSeconds`. It takes over the desktop, so only the owner should start it.
- `-ValidateOnly` prints the plan and starts nothing.

If `artifacts/v18-batch01/host` is missing, rebuild it:

```powershell
node DeveloperTools/v18-batch01/build.mjs host
```
