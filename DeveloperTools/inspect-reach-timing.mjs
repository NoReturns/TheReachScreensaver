// Validate external timing data and inspect resolved durations without launching playback.
//   --config <file>        validate this JSON as the isolated host would (atomic, all-or-nothing)
//   --mode screensaver|game
//   --profile <id>         repeatable; 'default' uses the bundle's selection for the mode
//   --leg <from|to>        resolve one accepted directed leg: cruise, departure and arrival observation
//   --route                low / midpoint / high budget of one accepted D-H round trip per profile
import { parseArgs } from 'node:util';
import { readFileSync } from 'node:fs';
import { accepted, legContext, resolverModules, routeBudget } from './reach-timing-fixture.mjs';

const { values } = parseArgs({ options: {
  config: { type: 'string' }, mode: { type: 'string', default: 'screensaver' },
  profile: { type: 'string', multiple: true }, leg: { type: 'string' }, route: { type: 'boolean' },
} });
try {
  if (!['screensaver', 'game'].includes(values.mode)) throw new Error('Mode must be screensaver or game');
  const { ReachExpeditionTiming, timingRecipe } = await resolverModules();
  const legs = accepted();
  const table = values.leg ? legs.find(leg => leg.from + '|' + leg.to === values.leg) : undefined;
  if (values.leg && !table) throw new Error('Unknown directed D-H leg: ' + values.leg);
  const result = (values.profile ?? ['default']).map(id => {
    const timing = new ReachExpeditionTiming(values.mode, id === 'default' ? undefined : id);
    if (values.config) timing.replace(readFileSync(values.config, 'utf8').replace(/^﻿/, ''));
    timing.assertSelection();
    const summary = { mode: timing.mode, revision: timing.revision, profileId: timing.profileId };
    if (values.route) return { ...summary, route: routeBudget(timing, timingRecipe, legs) };
    if (!table) return { ...summary, valid: true };
    const context = { ...legContext(table), phase: 'cruise' };
    const recipe = timingRecipe(table.to);
    const arrival = { ...context, pair: table.from + '|' + table.to };
    const shown = recipe ? timing.resolve({ ...arrival, phase: 'demonstration' }, 0.5) : undefined;
    const pick = ({ seconds, rule, reason }) => ({ seconds, rule, ...(reason ? { reason } : {}) });
    return { ...summary, leg: table.leg, direction: table.direction, scientificKm: table.frozenChordKm,
      scientificBasis: table.scientificBasis,
      cruise: { ...pick(timing.resolve(context, 0.5)),
        lowSampleSeconds: timing.resolve(context, 0).seconds, highSampleSeconds: timing.resolve(context, 1).seconds },
      departure: pick(timing.resolve({ ...legContext(table), pair: undefined, event: undefined,
        destinationId: table.from, phase: 'departure' }, 0.5)),
      arrival: {
        observationBudget: pick(timing.resolve({ ...arrival, phase: 'dwell' }, 0.5)),
        ...(shown ? { demonstration: { ...pick(shown), recipe: shown.recipe },
          dwellAfterDemonstration: pick(timing.resolve({ ...arrival, phase: 'dwell',
            completedDemonstration: shown.seconds }, 0.5)) } : {}),
      },
    };
  });
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
