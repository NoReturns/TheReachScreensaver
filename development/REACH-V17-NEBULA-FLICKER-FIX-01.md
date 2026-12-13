# ASTER-REACH-V17-NEBULA-FLICKER-FIX-01

Technical acceptance granted on 2026-12-13 following the accepted
ASTER-REACH-V17-NEBULA-FLICKER-AUDIT-01 investigation.
Universe commit `970076de4eba43137087ab1d65b46ff91eb18bdd` follows
`48f328a`. The Screensaver host baseline is `27ce4cd`.

## Accepted correction

In Universe `src/render/shaders/landmark.frag`, the valid-photo branch rounds
the interpolated atlas slot before computing its column and row. At row
boundaries a small interpolation error could cause the photograph to drop
out while the granular cloud remained visible. M16 was the strongest visual
match to the recording. Its identity in the recording remains unconfirmed.
The correction preserves the negative sentinel, photographic fade, cloud
handover, assets, encounter compositions, navigation and timing.

## Accepted evidence

These results come from the completed FIX-01 validation. The acceptance
checkpoint introduced no additional rendering or automated test runs.

- All 256 isolated addressing comparisons passed across 16 photographs.
  Missing-image fallback, startup fading, the 8 to 20 px handover, historical
  LMC stabilization and active SN 1987A suppression passed focused checks.
- In the two inbound M1 to M16 panorama windows, maximum adjacent changes
  in mean brightness of the tracked 24 by 24 pixel core fell from 74.07 to
  3.65 and from 56.69 to 2.83 on a 0 to 255 scale. All 120 samples selected
  the intended row. At 10 px radius the isolated M16, M27 and SN 1987A
  maxima fell from 29.09, 67.24 and 10.12 to 0.04, 0.12 and 0.10.
- The 624 isolated M8, M42 and Carina comparisons matched exactly. Two
  full-field M8 channel samples differed by one code value with no measured
  change in the peak brightness step to four decimal places.
- TypeScript and the isolated production package build passed. Vite warned
  about output location and chunk size. The longer 1080p comparison measured
  median composed GPU times of 0.63955 ms before and 0.63976 ms after.
  Timings included synchronization and showed no consistent cost increase.

## Acceptance limits

Headless Edge on an RTX 4080 SUPER rendered one view and three serial
1920 by 1080 panorama slices. This evidence covers focused WebGL playback.
It does not establish native process timing, full-route stability or visual
acceptance on the installed system. No installation or deployment was made.

Native WebView2 and physical three-monitor visual acceptance remain pending
normal owner observation when a package containing this correction is in use.
