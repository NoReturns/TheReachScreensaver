#!/usr/bin/env bash
# Stage 04B-2 review captures from the frozen candidate bundle (Git Bash). Headless Edge only, disposable profiles.
#   bash evidence.sh captures | clips | perf
set -euC
cd "$(dirname "$0")"
E="hr8799 wr140 radcliffe threec75 africa"
case "${1:-captures}" in
captures)
  for e in $E; do
    node review.mjs capture $e --revision 1 --observation 360
    node review.mjs capture $e --revision 2 --observation 360
    node review.mjs capture $e --revision 2 --observation 60
    node review.mjs capture $e --revision 2 --observation 1800
    node review.mjs capture $e --revision 2 --observation 3600
  done
  # Direction-specific cameras (the other three reuse the same local pose both ways).
  for e in hr8799 wr140; do node review.mjs capture $e --revision 2 --observation 360 --direction inbound; done ;;
clips)
  for e in $E; do node review.mjs motion $e --at join-after --seconds 12 --fps 4; done
  # Long-observation behaviour that stills cannot show.
  node review.mjs motion wr140 --at late --observation 1800 --seconds 16 --fps 4 --tag cycle-late
  node review.mjs motion threec75 --at early --observation 360 --seconds 16 --fps 4 --tag flow-blend
  node review.mjs motion threec75 --at late --observation 3600 --seconds 12 --fps 4 --tag flow-late
  node review.mjs motion hr8799 --at late --observation 3600 --seconds 12 --fps 4 --tag orbits-late
  for e in radcliffe africa; do node review.mjs motion $e --at dwell-final --seconds 12 --fps 4; done ;;
perf)
  # Matched revision 1 / revision 2 runs at the 360 s budget, back to back, then repeats.
  for rep in "" "--tag rep"; do
    for e in radcliffe africa threec75; do
      node review.mjs perf $e --revision 1 $rep > "../../artifacts/v17-remediation04-stage04b-2/perf-$e-r1${rep:+-rep}.txt" 2>&1
      node review.mjs perf $e --revision 2 $rep > "../../artifacts/v17-remediation04-stage04b-2/perf-$e-r2${rep:+-rep}.txt" 2>&1
    done
  done ;;
esac
echo EVIDENCE-DONE "${1:-captures}"
