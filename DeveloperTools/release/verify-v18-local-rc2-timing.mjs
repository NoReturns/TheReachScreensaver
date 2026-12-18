// Validate bundled RC2 cosmic-scale timing accepts 2700/20/2700 without clamping.
// Usage: node DeveloperTools/release/verify-v18-local-rc2-timing.mjs [path/to/timing-v17.1.example.json]
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { directorFixture, web } from '../reach-timing-fixture.mjs';

const defaultsPath = process.argv[2]
  ? resolve(process.argv[2])
  : resolve(web, 'src/reach/ReachTimingDefaults.json');
const raw = JSON.parse(readFileSync(defaultsPath, 'utf8'));
const finale = raw.ruleSets?.expedition?.cosmicScaleFinale;
assert.ok(finale?.enabled, 'cosmicScaleFinale.enabled');
assert.equal(finale.outwardSeconds, 2700);
assert.equal(finale.horizonSeconds, 20);
assert.equal(finale.returnSeconds, 2700);
assert.equal(finale.expeditionFinaleLifecycle, true);

const { modules } = await directorFixture();
const { productionSuccessorPlannerTiming } = modules.timing;
const timer = productionSuccessorPlannerTiming();
timer.replace(JSON.stringify(raw));
const config = timer.cosmicScaleFinale();
assert.ok(config?.enabled);
assert.equal(config.durations.outward, 2700);
assert.equal(config.durations.observation, 20);
assert.equal(config.durations.back, 2700);
assert.equal(config.expeditionFinaleLifecycle, true);

const { parseProfile } = await import(pathToFileURL(resolve(web, 'src/reach/cosmicScale/path.js')));
assert.deepEqual(parseProfile('cosmic-2700-20-2700-x1-s0'), {
  outward: 2700, observation: 20, back: 2700, speed: 1, start: 0,
});
console.log('PASS RC2 cosmic-scale timing 2700/20/2700 accepted (no validation clamp)');