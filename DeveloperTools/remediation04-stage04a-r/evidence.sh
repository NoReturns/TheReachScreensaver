#!/usr/bin/env bash
# Stage 04A-R headless evidence batch (Git Bash). Every run is headless in a disposable profile.
set -u
S=/c/Storage/Screensaver; R="node $S/DeveloperTools/remediation04-stage04a-r/review.mjs"
L=$S/artifacts/v17-remediation04-stage04a-r/evidence-run.txt
: > "$L"
run() { local name=$1; shift; echo "== $name" | tee -a "$L"; $R "$@" >> "$L" 2>&1; echo "exit $?" | tee -a "$L"; }
# Initial readiness: control (no gate) and candidate gate, twice each for 67P.
for k in 1 2; do
  run cold-67p-control-$k coldrestore 67p --tag run$k
  run cold-67p-gate-$k coldrestore 67p --readiness --tag run$k
done
run cold-ordinary-control coldrestore ordinary
run cold-ordinary-gate coldrestore ordinary --readiness
run cold-sgra-control coldrestore sgra --revision 2
run cold-sgra-gate coldrestore sgra --revision 2 --readiness
run cold-67p-gate-delayed coldrestore 67p --readiness --worker delay:12000
run cold-67p-gate-missing coldrestore 67p --readiness --worker missing
run cold-67p-gate-primary coldrestore 67p --readiness --panorama primary
run cold-67p-gate-follower coldrestore 67p --readiness --panorama follower
run embedded-control embedded
run embedded-refuses-gate embedded --readiness
# 67P revision 3 observation and departure continuity.
for d in outbound inbound; do run tour-67p-$d capture 67p --set tour --direction $d --observation 360; done
run tour-67p-short capture 67p --set tour --observation 60 --tag short
run motion-67p-join motion 67p --at join-after --seconds 10 --fps 4
run motion-67p-departure motion 67p --at dwell-final --seconds 12 --fps 4
run hud-67p capture 67p --set hud --observation 360
# Alpha revision 3 at short, five- and ten-minute budgets.
for b in 178 300 600; do run tour-alpha-$b capture alpha --set tour --observation $b --tag b$b; done
run motion-alpha-join motion alpha --at join-after --seconds 12 --fps 4 --observation 300
run motion-alpha-middle motion alpha --at middle --seconds 12 --fps 4 --observation 600
run hud-alpha capture alpha --set hud --observation 300
echo EVIDENCE-DONE | tee -a "$L"
