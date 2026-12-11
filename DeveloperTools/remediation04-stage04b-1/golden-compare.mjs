// Compares two director-golden-r reports record by record (behaviour hash: the incoming pin field excluded,
// the same measure as Stage 04A-R). Usage: node golden-compare.mjs <current.json> <baseline.json> <out.json>
import { readFileSync, writeFileSync } from 'node:fs';
const [cur, base] = process.argv.slice(2, 4).map(p => JSON.parse(readFileSync(p, 'utf8')));
const outPath = process.argv[4];
const keys = Object.keys(base.recipes);
const differences = keys.filter(k => cur.recipes[k]?.behaviourSha256 !== base.recipes[k].behaviourSha256);
const result = { records: Object.keys(cur.recipes).length, baselineRecords: keys.length,
  behaviourIdentical: keys.length - differences.length, fullHashIdentical: keys.filter(k => cur.recipes[k]?.sha256 === base.recipes[k].sha256).length,
  behaviourDifferences: differences, errorsCurrent: cur.errors, errorsIdentical: cur.errors === base.errors };
writeFileSync(outPath, JSON.stringify(result, null, 1));
console.log(JSON.stringify({ ...result, behaviourDifferences: differences.length }));
if (differences.length || result.records !== result.baselineRecords) process.exit(1);
