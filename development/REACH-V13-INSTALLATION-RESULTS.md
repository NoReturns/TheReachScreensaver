# Reach V13 local installation results

November 28, 2026. V13 is installed and selected for the current Windows user. The existing selection resolves to the installed V13 SCR. Windows retained the five-minute idle timeout, active state, resume security and Reach settings. [Installation receipt](../artifacts/v13-install/evidence/install.json)

## Payload and route

| Item | Verified result |
| --- | --- |
| Production route | 164 unique destinations, 326 directed legs, Earth to M87* and back |
| Numeric jumps | All 144 V12 tokens preserved. V13 additions occupy 144-163. |
| Modeled round-trip distance | 2.303778 x 10^23 km, about 24.351 billion light-years |
| Estimated ordinary active round trip | 50 h 42 min 31 s at the production timing midpoint |
| Installed size | 320,374,509 bytes (305.53 MiB), including manifest |
| Installed EXE and SCR SHA-256 | `7F25AD5329C8099ACAFCE71AD7734403D3ED069A7A90448E1EEF5A1BA5139D86` |
| Installed manifest SHA-256 | `63AF9674A2C50A305BB28A6B5C097220A559A7BF3F1EC2BFFC976E232024C2B5` |
| Ordered destination IDs SHA-256 | `63f705dc6a3c5276541ae34cb61f7091f626ab2c5efa1d1c1c3087a45ff4d6e3` |
| Destination registry file SHA-256 | `1f699a43e6b1e1e45c44d7f21c3e6d457f03ed40da50ec6b4a95c5ee592938c0` |
| Windows selection snapshot SHA-256 | `823be719261dfd5a6ac45c87ac29ae0206da744fa651d55d57d042c124dbf256` before and after |

All 100 entries passed verification in staging, the pending directory and the installed directory. The installed EXE and SCR are identical. The route and timing calculations use the exact accepted web payload. The destination inventory was regenerated and matched the accepted registry and route replay. [Staging manifest](../artifacts/v13-integration/stage/PAYLOAD-SHA256.json) / [Registry verification](../artifacts/v13-install/evidence/registry-verification.json) / [Integration and timing](REACH-V13-INTEGRATION-RESULTS.md)

## Ordinary installed playback

| Check | Observed result |
| --- | --- |
| Fresh Earth start | The first V13 record was sequence 30913 at Earth in observation, with zero elapsed time, distance and completed trips. |
| Physical fullscreen | The selected SCR ran with /s on 3840 x 2160, 2560 x 1440 and 1920 x 1080. The three displays shared one panorama session per launch with one primary. |
| Shared pacing | All three ordinary startup samples showed sequence 113 on both launches. The accepted shared 30 FPS cap is in the installed bundle. Frame-level cadence was measured during integration on the hash-identical web bundle at 29.92-29.95 FPS per display. Installed validation used stock startup logs for synchronization. |
| Escape and resume | Escape closed all three windows and flushed the ISS cruise at 44.20 s. Restart loaded that exact saved checkpoint and the next Escape saved the same leg at 53.56 s, with the same leg duration and odometer. |
| Installed runtime settings | The ordinary launches used /s, the installed dist and only the standard panorama navigation URL. No Reach, WebView2 or developer environment overrides were present. Installed logs reported 26 verified local Enhanced assets. |
| Isolated Destination Jump | The installed EXE reached NGC 404 using existing numeric token 135 on three displays. It used its own developer bundle and a separate test profile. All three displays reported empty journey storage. |
| Offline installed assets | The exact installed dist rendered 12 observations across both directions and four startup cases in an isolated browser with external network access blocked. Resource loading stayed on loopback. [Offline evidence](../artifacts/v13-install/evidence/installed-offline.json) |

The first checkpoint reader filtered out the new V13 key. A corrected read-only reader recovered the earliest Earth record and attached to the existing fullscreen session to finish the Escape check. The production session and storage were preserved. [First playback](../artifacts/v13-install/evidence/First-playback.json) / [Restart](../artifacts/v13-install/evidence/Restart-playback.json) / [Destination Jump](../artifacts/v13-install/evidence/installed-jump-smoke.json)

## V12 rollback and archive

The exact current V12 checkpoint was archived at sequence 30910. The archive passed byte-exact value readback and has SHA-256 `b94e926cd4b2cb41b723f72ff5389009b8aa60aa4427884f165dbf450240a784`. The live V12 value retained its hash and sequence after the payload swap, both ordinary launches and isolated testing. [Archive receipt](../artifacts/v13-install/evidence/archive.jsonl)

Two V12 rollback trees remain under `%LOCALAPPDATA%\TheReachScreensaver\DeploymentBackups`. Each passed all 101 checks from the recovery manifest, including the V12 payload manifest. The private installation receipt records the exact verified backup, moved original and recovery manifest locations. [Rollback locations](../artifacts/v13-install/evidence/install.json)

The two earlier V11 rollback copies and the earlier archive also passed re-verification. The live preferences and Windows selection still match the pre-installation receipt. [Closeout verification](../artifacts/v13-install/evidence/final-verification.json) / [Documented recovery procedure](../packaging/INSTALL.md)

The owner accepted the installation on November 28, 2026. Automatic Windows idle activation and M49 shell visibility under ordinary room lighting remain open, non-blocking owner checks. Further development depends on an owner-reported defect.

**Stop for owner review.**
