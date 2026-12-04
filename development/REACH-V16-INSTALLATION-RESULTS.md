# Reach V16 production installation results

**ASTER-REACH-V16-PRODUCTION-INSTALLATION-01 | December 4, 2026 | Owner and Aster installation review**

## Installed production baseline

The final accepted V16 payload is installed and selected as the active Windows screensaver. All 104 installed payload files match the final staged manifest. The selected SCR resolves to the installed V16 binary. The display fixes, late LMC camera revisions and red 23 px Earth locator are the exact reviewed build. [Installation receipt](../artifacts/v16-install/evidence/install.json) / [Accepted final manifest](../artifacts/v16-integration/stage/PAYLOAD-SHA256.json) / [Final visual review](REACH-V16-FINAL-REVIEW-FIXES-RESULTS.md)

The installed registry has 230 unique destinations in the integrated outbound order. All 207 retained numeric tokens match V15. Tokens 207-229 are the V16 additions. Hercules A remains the permanent turnaround at token 176. The integrated model has 458 directed legs and a midpoint round trip of **3 days, 1 hour, 34 minutes, 20 seconds**. [Integrated replay](../artifacts/v16-integration/evidence/cycle-result.json) / [Final installed integrity](../artifacts/v16-install/evidence/final-integrity.json)

## Settings, checkpoint and rollback

The five-minute timeout, active state and resume-security choice match preflight. Resume security was off before the upgrade and remains off. The owner settings files and previous selection backup are byte-identical. V16 uses its own journey key. Its first checkpoint recorded Earth with elapsed time, accumulated distance and completed round trips all at zero. [Initial V16 checkpoint](../artifacts/v16-install/evidence/first-checkpoint.json) / [Settings verification](../artifacts/v16-install/evidence/install.json)

The exact live V15 checkpoint at LevelDB sequence 33798 was archived before the swap as both decoded JSON and the original LevelDB value. The live V15 and other retained journey records match the pre-installation inventory. The installation used the established V15 procedure, verified the copied V15 rollback before swapping, and verified both the copy and the moved original again at closeout. Each rollback directory matches all 102 recovery hashes, including the prior manifest. [Archive receipt](../artifacts/v16-install/evidence/archive.jsonl) / [Final rollback verification](../artifacts/v16-install/evidence/final-integrity.json)

## Ordinary playback, Escape and relaunch

The installed SCR ran ordinary fullscreen playback with a shared camera session across the 1920 x 1080, 2560 x 1440 and 3840 x 2160 physical displays. The two successful native sessions measured **29.92-29.99 FPS** across the displays. Escape closed all three windows, and the primary WebView delivered the page-hide checkpoint. Relaunch read the exact prior saved phase and elapsed value, then advanced the Earth observation from 18.126 to 24.383 seconds before the second Escape dismissal. These checks used direct `/s` playback. The five-minute idle setting was verified in Windows. [First Escape and saved state](../artifacts/v16-install/evidence/keyboard-resume.json) / [Continuation and frame timing](../artifacts/v16-install/evidence/continued-resume.json) / [Native primary capture](../artifacts/v16-install/evidence/continued-resume-2560x1440.jpg)

## Destination Jump and isolation

The launcher picks the installed V16 EXE and registry when their manifest matches the accepted candidate. The WinForms self-test verified the alphabetical picker, 104 supported FROM entries, all 230 TO identities, Earth and Moon defaults and ordered queue controls. The installed jump entry point reached LMC X-1 (87), Milky Way (217) and 3C 236 (229) in separate disposable profiles. None created a journey key in its preview profile. All nine live journey records matched before and after the three tests. [Launcher test](../artifacts/v16-install/evidence/launcher.log) / [Installed jump isolation](../artifacts/v16-install/evidence/jump-isolation.json)

Installation and validation are complete. Ready for owner and Aster installation review.
