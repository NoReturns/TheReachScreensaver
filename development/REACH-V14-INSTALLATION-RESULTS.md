# REACH V14 installation results

November 29, 2026. Aster accepted the local V14 installation. Reach V14 is installed and selected for the current Windows user. Windows retained the five-minute idle timeout, the existing resume-security setting and the owner's Reach preferences. [Installation receipt](../artifacts/v14-install/evidence/install.json).

## Installed payload and route

| Check | Result |
| --- | --- |
| Package | All 100 payload entries passed SHA-256 verification in staging, in the pending directory and after installation. |
| Selected SCR and installed EXE | Both have SHA-256 `4863B329FA653FF602EC2943A4A9643279646D62C917F0095DEEC9607E5E4BA8`. Windows resolves the existing selection path to this SCR. |
| Manifest | `7CFA022ADA4600BD0710C38C82633F05500B606BB956206554F26065FCA3F4E2` |
| Route | 185 distinct destinations and 368 directed legs, from Earth to Hercules A and back. Hercules A is the permanent turnaround. |
| Jump registry | All 164 V13 mappings are preserved. The new mappings occupy 164-184. Hercules A is token 176. |

The route count and turnaround were checked against the accepted accelerated cycle and registry tied to the installed package hash. [Registry verification](../artifacts/v14-install/evidence/registry-verification.json) and [integration results](REACH-V14-INTEGRATION-RESULTS.md).

## Checkpoint preservation and rollback

The integration-time V13 archive remains byte-identical. The installation also archived the exact latest V13 checkpoint, sequence 31287, as UTF-8 JSON and as the original raw LevelDB value. Both passed readback. The refreshed JSON archive has SHA-256 `45962179279CAE0D8A1181ACFE206DF3F538E0DEBBF5DB91B6D07B146A8CA3F8`. This is the rollback checkpoint for the installation. The live V13 checkpoint already used its own storage key, which remains available to V13. [Archive receipt](../artifacts/v14-install/evidence/archive.jsonl).

The installer kept a verified V13 copy and the moved original. Each passed all 101 recovery checks. Both earlier rollback copies also passed all 101 entries against their existing recovery manifest. The receipts record the local recovery locations. No pending upgrade remains. [Installation receipt](../artifacts/v14-install/evidence/install.json) and [recovery procedure](../packaging/INSTALL.md).

## Ordinary production playback and resume

- The selected SCR ran with `/s` against the installed `dist` and the production profile, with no Reach or WebView2 overrides. The initial live V14 checkpoint, sequence 31289, recorded Earth observation at zero elapsed time, zero distance and zero completed trips. The prior version's key remained in place.
- Both launches opened 3840 x 2160, 2560 x 1440 (primary) and 1920 x 1080 displays. Each had one shared panorama session. Startup sequence samples were 114, 114, 114 on first launch and 85, 85, 87 on restart. These are synchronization snapshots. Frame cadence was measured in integration on the same packaged bundle.
- Escape closed all three windows and the native host recorded the pagehide checkpoint flush. The first Escape saved the Moon cruise at 114.23 s. The restart resumed that checkpoint. A second Escape saved 123.06 s on the same 174.63 s leg with the same completed-distance total. The live V14 journey is now at that saved point with zero completed round trips.
- The first automated Escape attempt withheld the input because the process lacked foreground ownership. The retry reattached to the same launch and verified the Reach window owned the foreground before sending Escape. The checkpoint reader was corrected to include the V14 key and recovered the original Earth record. The ordinary launches reported 26 verified local Enhanced assets and a missing optional favicon.

[First playback](../artifacts/v14-install/evidence/First-playback.json) and [restart](../artifacts/v14-install/evidence/Restart-playback.json).

## Isolated Destination Jump and final integrity

The installed EXE used a separate developer web bundle and disposable WebView2 profile to jump from Earth to Hercules A using token 176. All three physical displays participated, and each reported empty journey storage. The live V14 value and sequence matched the post-restart save exactly. All V13 and earlier journey values, both sets of rollback copies, installed payload hashes, Windows selection and Reach preferences passed the final check. [Destination Jump](../artifacts/v14-install/evidence/installed-jump-smoke.json) and [final verification](../artifacts/v14-install/evidence/final-verification.json).

## Owner and Aster review

The remaining owner check is to let Windows idle for five minutes during normal desktop use and confirm that it automatically launches Reach V14. The direct production launches verified the configured display and checkpoint behavior. Stopped at the owner and Aster review gate.
