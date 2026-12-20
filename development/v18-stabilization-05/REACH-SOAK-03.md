# REACH-SOAK-03 | Overnight memory audit

**Accepted and closed by the owner on 2026-12-20. No optimization required.**

This closes the memory audit deferred in [SOAK-02](REACH-SOAK-02.md). [SOAK-03A](REACH-SOAK-03A.md) completed the controlled graphics follow-up. The original overnight failure remains recorded. Acceptance covers the audit only.

The [compact tables](soak-audits/) accompany this record. The raw session remains local under artifacts/soak-sessions/04ece4c68ec649f6b27ddb8ee3464175/.

## Conclusion

Private RAM, private commit and dedicated GPU memory rose across normal travel. The strongest measured contributor was the WebView2 GPU process. After the fault, dedicated GPU use plateaued and the continuing private growth localized to the primary renderer. The two periods have different explanations and should be measured separately. No evidence of memory exhaustion at the Saturn failure. Unbounded retention remains unproven.

## Scope and method

Session 04ece4c68ec649f6b27ddb8ee3464175, installed reach-v18-local-rc2-soak01b, 2026-12-20 UTC. This predates the SOAK-02 repair. The original soak-001.jsonl SHA-256 was 2D5AB57077697CFBF86F185F6262F5717EDE29D2D4D0CEFC51DCCF6816C5B13A. All 18,505 records were sequential. The 6,328 system samples comprise 14 before launch, one host-only startup, 3,479 complete playback, 2,820 complete fault and 14 after exit. The same nine PIDs appeared throughout the complete windows. Maximum within-period interval was 5.023 s.

The installed host started at 01:16:37.563. Split at the first JS exception at 06:07:03.133. Mouse dismissal ended the run at 10:02:25.088. The last healthy sample was 06:06:59 and the first fault sample 06:07:04. Do not assign the stalled interval to Saturn dwell or Rings observation. The latter never began. Align earlier samples by latest successful checkpoint. A phase label identifies when a change happened, not which resource caused it.

DeveloperTools/soak/Windows.cs SystemProbe.Sample records private commit and private working set in tree columns 2 and 3 (zero based). Both sums matched the raw tree totals in all 6,299 complete samples. Exclude the independent recorder. GPU memory is the process-filtered Windows GPU counter, with separate device-wide and system counters. Do not sum private working sets with commit or VRAM. Graphics allocations can be reflected in more than one counter. No per-display VRAM attribution is available.

Rates are ordinary least-squares fits on actual sample times, in MiB/hour. They describe this run only. The original report averages changes between qualifying hourly medians across the entire mixed session. It therefore obscures the change in growth mechanism. See periods.csv for fits and endpoints, phase-medians-MiB.csv for 67 pre-fault phase groups, and half-hour-medians-MiB.csv for 18 windows anchored separately at launch and failure. Final windows are partial. Short phases can contain only one or two samples. Renderer totals and individual renderer columns overlap.

## Playback, 4 h 50 min 25.570 s

Fitted private RAM, private commit and dedicated GPU slopes were +296.2, +590.5 and +274.2 MiB/hour. After excluding hour one they remained +238.9, +545.6 and +302.3. Fitting the 10th percentiles of complete five-minute windows gave +298.1, +587.6 and +267.7. The rising floor persists beyond startup and transient peaks.

GPU-process PID 14384 contributed +198.5 private RAM and +478.9 private commit MiB/hour, about 67% and 81% of their respective slopes. Renderer totals contributed +94.4 and +108.5. The native host contributed +2.2 and +2.0. Dedicated GPU use correlated with GPU-process commit (Pearson r = 0.993). Simultaneous growth does not establish that these are independent allocations.

Selected phase medians in MiB follow in the order private RAM / private commit / dedicated GPU.

- ISS dwell 2003 / 4275 / 2073
- Hubble dwell 2279 / 4923 / 2237
- JWST dwell 2756 / 5445 / 2298
- Mars dwell 3039 / 6005 / 2573
- Didymos dwell 3202 / 6665 / 3055
- Vesta cruise 3046 / 6075 / 2635
- Jupiter dwell 3310 / 6715 / 3007
- Juno dwell 3499 / 7028 / 3128
- Comet 67P dwell 3596 / 7353 / 3352
- Saturn cruise 3545 / 7159 / 3188
- Saturn dwell 3808 / 7815 / 3597

Didymos dwell to Vesta cruise released about 589 MiB commit and 421 MiB dedicated GPU. Comet dwell to Saturn cruise released 194 and 163 MiB. Saturn cruise to dwell added 656 and 409 MiB, with 654 MiB of the commit difference in the GPU process. Shared GPU memory had an 11.1 MiB median with temporary excursions up to 320.6 MiB. The recorder's private working set peaked at 129.6 MiB during playback.

The retained native log reach-20261219.log recorded three successful model responses apiece for Hubble, JWST, Parker and Juno. The first responses occurred at 01:39:25, 01:55:34, 02:27:29 and 04:54:24 UTC. Comparing the minute before each first response with the minute starting 60 s afterward gives tree commit increases of 345, 433, 181 and 303 MiB respectively. These intervals include other work. They do not isolate file or decoded model sizes.

Universe source at the recorded base 753cc19 supports two retention mechanisms. BodyRenderer.ts:158-198,656-680,723 caches glTF promises by URL and clones models when visible. ReachVisualAssets.ts:53-74 selects full maps. TileGlobe.ts:264-270,370-404 preloads roots and keeps them through hiding and child pruning. BodyRenderer.ts:636-652,908-910 disposes body views at system replacement. The recorded journey stayed inside the Solar System. The trace contains no per-resource allocation IDs or repeat traversal to establish how much was reusable, orphaned or driver-managed.

Across 10,456 healthy heartbeats, reported JS heap slopes were +7.6 left, +8.8 centre and +7.4 right MiB/hour. These estimates do not explain the full process increase. They exclude many native allocations and have no post-fault coverage.

## Fault, 3 h 55 min 21.955 s

Tree private RAM and commit grew +80.1 and +80.5 MiB/hour. Primary renderer 8656 contributed +81.4 and +81.8. Both followers had slightly negative slopes. After removing the first five minutes, the tree still grew +81.7 and +82.0. GPU-process private memory was essentially flat. Dedicated GPU memory stayed within 3698.57 to 3698.77 MiB and shared GPU settled near 0.3 MiB.

From first to last fault sample, primary private RAM rose 275.7 MiB and native host RAM rose 39.4 MiB, mostly an early host step. Followers released 53.6 MiB combined. Whole-tree endpoint growth was 260.8 MiB RAM and 257.6 MiB commit. Endpoint changes differ from fitted slopes because of releases and startup transients. Host write transfers increased about 850 MiB. These include pipe and file activity. The prior audit recovered 423,658 native exception observations. Exception-related retention in the leader is plausible. Post-fault heap, allocation stacks and individual retained objects are unavailable.

## Headroom and shutdown

Minimum available system RAM was 49,889 MiB during playback and 49,152 MiB during the fault. System commit peaked at 18,990 MiB against 72,069 MiB. Device-wide use peaked near 4931 MiB of 16,384 MiB. Pages Output/sec was zero in every complete active sample. Page reads were bursty, including a peak near 21,504/s during Didymos cruise. These are system-wide reads and cannot be attributed to Reach. The memory compression process working set is not a compressed-byte inventory.

At 5.19 s after exit the monitored tree was absent, available RAM was 53,983 MiB versus 54,288 before launch, system commit 10,091 versus 9842 MiB and device use 1168 versus 1166 MiB. Later desktop drift prevents a precise residual estimate. The shutdown drop supports process-lifetime retention. It cannot distinguish intended caches from a leak that ends with the process.
