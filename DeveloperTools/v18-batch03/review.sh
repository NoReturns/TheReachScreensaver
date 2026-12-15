#!/bin/sh
# Review imagery of the final candidate (treatment A, "grains"), from the real renderer, headless. Run from DeveloperTools/v18-batch03.
#   sh review.sh [build] [tag]     stills, close-ups, panoramas, clips, and boards against the accepted review captures
# The accepted review captures (tags review-A, close-A, pano-A, December 15, 2026) are kept for comparison.
set -e
B=${1:-host}; T=${2:-final}
node capture.mjs atlas3i --build $B --tag review-$T --size 1920x1080 --times -4,8,46,98,155,240,420
node capture.mjs atlas3i --build $B --tag close-$T --size 1920x1080 --no-card --times 104,160,300,470
node capture.mjs atlas3i --build $B --tag pano-$T --size 1280x720 --panorama --times 50,165
node capture.mjs atlas3i --build $B --tag clip-inner-$T --size 1280x720 --no-card --from 92 --seconds 10 --fps 24
node capture.mjs atlas3i --build $B --tag clip-nucleus-$T --size 1280x720 --no-card --from 150 --seconds 10 --fps 24
node capture.mjs atlas3i --build $B --tag clip-wide-$T --size 1280x720 --no-card --from 30 --seconds 10 --fps 24
R=../../artifacts/v18-batch03/review
python sheet.py $R/board-accepted-vs-$T.jpg review-A review-$T --crop 560,0,1920,1080 --scale .3
python sheet.py $R/close-accepted-vs-$T.jpg close-A close-$T --scale .3
