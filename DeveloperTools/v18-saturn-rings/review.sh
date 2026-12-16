#!/bin/sh
# Review evidence of the Saturn rings S1 candidate, from the real renderer, headless. Run from DeveloperTools/v18-saturn-rings.
#   sh review.sh [build] [tag]
# Matched control/candidate stills of every fixture, budget stills, continuous transition and graze clips, and boards.
set -e
B=${1:-host}; T=${2:-final}
FIX=saturn-default,saturn-wide,saturn-division,saturn-shadow,saturn-backlit,saturn-edge,saturn-edge0,saturn-graze,saturn-transition
node capture.mjs control-$T --build $B --mode control --fixtures $FIX --times 30 --size 1920x1080 --no-card
node capture.mjs candidate-$T --build $B --mode candidate --fixtures $FIX --times 30 --size 1920x1080 --no-card
node capture.mjs control-close-$T --build $B --mode control --fixtures saturn-transition --times 20,45 --size 1920x1080 --no-card
node capture.mjs candidate-close-$T --build $B --mode candidate --fixtures saturn-transition --times 8,14,20,26,45 --size 1920x1080 --no-card
for n in 15000 30000 60000 120000; do
  node capture.mjs budget-$n-$T --build $B --swarms $n --fixtures saturn-graze,saturn-transition --times 30,45 --size 1920x1080 --no-card
done
node capture.mjs clip-transition-$T --build $B --mode candidate --fixtures saturn-transition --from 0 --seconds 90 --fps 24 --no-card
node capture.mjs clip-transition-control-$T --build $B --mode control --fixtures saturn-transition --from 0 --seconds 90 --fps 12 --no-card
node capture.mjs clip-graze-$T --build $B --mode candidate --fixtures saturn-graze --from 20 --seconds 20 --fps 24 --no-card
python board.py $T
