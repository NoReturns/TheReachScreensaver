#!/usr/bin/env bash
# Stage 04B-2 bounded regression set (Git Bash), adapted from Stage 04B-1's campaign. Only the checks whose
# evidence the 04B-2 shared edits could invalidate are rerun (report section 7): the director and view changed
# only their motion lookup, the recipe registry gained five revisions and a channel, and the 3C 75 shader gained a
# guarded second flow phase. The recipe and real-director goldens pin every historical revision; the 04B-1 and
# 04A-R focused tests cover the shared encounter-motion path, pinning and channels. Logs go to
# development/remediation04-stage04b-2/regression/.
set -u
S=/c/Storage/Screensaver; U=/c/Storage/Universe; A=$S/artifacts/v17-remediation04-stage04b-2
L=$S/development/remediation04-stage04b-2/regression; N=$S/development/remediation04-stage04b-2/numeric
B=$(cygpath -w $S/artifacts/v17-remediation04-stage03/universe-3b946ea)
mkdir -p "$L" "$N"
run() { local name=$1; shift
  case " ${REGRESSION_SKIP:-} " in *" $name "*) echo "== $name (kept: $(tail -n1 "$L/$name.txt"))"; return;; esac
  echo "== $name"; ( "$@" ) > "$L/$name.txt" 2>&1; local code=$?; echo "exit $code" >> "$L/$name.txt"; tail -n1 "$L/$name.txt"; }
echo "universe $(git -C $U rev-parse HEAD) dirty-digest $(git -C $U diff HEAD | sha256sum | cut -c1-16) $(cd $U && git ls-files --others --exclude-standard src | xargs cat | sha256sum | cut -c1-16)" | tee "$L/source.txt"
echo "screensaver $(git -C $S rev-parse HEAD) dirty-digest $(git -C $S diff HEAD -- DeveloperTools | sha256sum | cut -c1-16)" | tee -a "$L/source.txt"
cd $U
run universe-tsc npx tsc --noEmit -p .
run universe-production-build npx vite build --outDir "$A/production-build-check" --emptyOutDir
cd $S
run test-reach-timing node DeveloperTools/test-reach-timing.mjs
run test-reach-timing-boundaries node DeveloperTools/test-reach-timing-boundaries.mjs
run test-reach-recipes node DeveloperTools/test-reach-recipes.mjs \
  development/remediation04-stage03/numeric/recipe-golden-3b946ea.json "$A/recipes-report.json"
run test-reach-stage04a-r node DeveloperTools/test-reach-stage04a-r.mjs "$A/stage04a-r-report.json"
run test-reach-stage04b-1 node DeveloperTools/test-reach-stage04b-1.mjs "$A/stage04b-1-report.json"
run test-reach-stage04b-2 node DeveloperTools/test-reach-stage04b-2.mjs "$N/stage04b-2-report.json"
run director-golden-r-current node DeveloperTools/remediation04-stage04a-r/director-golden-r.mjs "$A/director-golden-r-current.json"
run director-golden-r-3b946ea env REACH_WEB_ROOT=$B node DeveloperTools/remediation04-stage04a-r/director-golden-r.mjs "$A/director-golden-r-3b946ea.json"
run director-golden-compare node DeveloperTools/remediation04-stage04b-1/golden-compare.mjs "$A/director-golden-r-current.json" "$A/director-golden-r-3b946ea.json" "$N/director-golden-r-comparison.json"
run planner-review-plans powershell -NoProfile -ExecutionPolicy Bypass -File DeveloperTools/Launch-DestinationJump.ps1 -ReviewPlanSelfTest
run planner-discovery node -e "
const j = JSON.parse(require('child_process').execFileSync('node', ['DeveloperTools/list-destination-jumps.mjs'], { encoding: 'utf8', maxBuffer: 1 << 26 }));
const want = ['hr8799', 'wr140', 'radcliffe', 'threec75', 'africa'].map(e => 'l-v17-' + e);
for (const id of want) { const s = j.review.find(r => r.id === id); const r2 = s && s.revisions.find(r => r.revision === 2);
  if (!r2 || r2.channel !== 'candidate-04b-2' || !s.revisions.some(r => r.revision === 1)) { console.error('missing', id); process.exit(1); }
  console.log(id, s.token, s.outbound, s.inbound, s.revisions.map(r => r.key + ' ' + r.channel).join(', ')); }
console.log('maxObservation', j.maxObservation);"
for p in screensaver-power screensaver-log; do
  node DeveloperTools/inspect-reach-timing.mjs --route --profile $p > "$A/route-budget-$p.json" 2>&1
  echo "== route budget $p"; node -e 'let d=JSON.parse(require("fs").readFileSync(process.argv[1]));d=Array.isArray(d)?d[0]:d;console.log(JSON.stringify(d.route.totalSeconds))' "$A/route-budget-$p.json" | tee "$L/route-budget-$p.txt"
done
echo REGRESSION-DONE
