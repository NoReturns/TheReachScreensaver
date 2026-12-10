#!/usr/bin/env bash
# Stage 04A headless evidence batch (Git Bash). All runs are headless; logs in artifacts/.../logs.
set -u
cd /c/Storage/Screensaver/DeveloperTools/remediation04-stage04a
L=/c/Storage/Screensaver/artifacts/v17-remediation04-stage04a/logs; mkdir -p "$L"
run() { local name=$1; shift; echo "== $name"; timeout 900 node review.mjs "$@" > "$L/$name.txt" 2>&1; echo "exit $?" | tee -a "$L/$name.txt"; }
for b in stage03 stage04a; do
  run hud-67p-$b capture 67p --set hud --revision 2 --build $b
  run hud-ordinary-$b capture ordinary --set hud --revision 1 --build $b
  run hud-sgra-$b capture sgra --set hud --revision 2 --build $b
done
run hud-alpha-stage03 capture alpha --set hud --revision 2 --build stage03
run hud-alpha-stage04a capture alpha --set hud --revision 3 --build stage04a
for d in outbound inbound; do
  run tour-alpha-$d capture alpha --set tour --revision 3 --direction $d --restore
  run confirm-sgra-$d capture sgra --set confirm --revision 2 --direction $d
done
run tour-alpha-r2 capture alpha --set tour --revision 2
run cold-67p-stage04a coldrestore 67p --revision 2
run cold-67p-stage03 coldrestore 67p --revision 2 --build stage03
run motion-alpha-cross motion alpha --at cross-25 --seconds 16 --fps 4
run motion-alpha-a motion alpha --at alpha-a --seconds 10 --fps 4
run motion-alpha-to-a motion alpha --at join-after --seconds 16 --fps 4
run motion-sgra motion sgra --at middle --seconds 10 --fps 4
run motion-67p motion 67p --at middle --seconds 10 --fps 4
echo EVIDENCE-DONE
