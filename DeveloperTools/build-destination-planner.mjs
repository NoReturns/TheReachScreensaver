import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// The RC1 host requires adjacent dist for staged profiles. Its shipped reachPreview
// path disables LOCAL_171. Adapt only the private planner build, never the checkout.
export function plannerTransform(code, id, timing) {
  function change(before, after) {
    if (code.split(before).length !== 2) throw new Error('The planner no longer matches Universe source: ' + before);
    code = code.replace(before, () => after);
  }
  if (id.endsWith('/src/main.ts')) {
    change("import.meta.env.VITE_REACH_LOCAL_171 === '1' && REACH_MODE", 'REACH_MODE');
    change("!reachParams.has('reachPreview')", "['destination-jump','destination-queue'].includes(reachParams.get('reachPreview'))");
    change('const stagedNumericJump = reachParams.get(\'reachStagedJump\') === String(REACH_PRODUCTION_ROUTE.version)',
      'const stagedNumericJump = true');
    change('const REACH_ROUTE = REACH_PREVIEW_ROUTE ?? (REACH_PILOT ? REACH_PROXIMA_PILOT : REACH_PRODUCTION_ROUTE)',
      `if (!REACH_ASTRONOMICAL_PILOT && !(LOCAL_171 && stagedNumericJump && REACH_DESTINATION_TEST && REACH_PREVIEW_ROUTE))
      throw new Error('Isolated V17.1 planner arguments required');
    const REACH_ROUTE = LOCAL_171 && !(REACH_DESTINATION_TEST && REACH_PREVIEW_ROUTE)
      ? REACH_PRODUCTION_ROUTE
      : (REACH_PREVIEW_ROUTE ?? (REACH_PILOT ? REACH_PROXIMA_PILOT : REACH_PRODUCTION_ROUTE))`);
    change('{ ...baseRoute, id: REACH_LOCAL_ROUTE_ID }', '{ ...baseRoute, ...REACH_PREVIEW_ROUTE, roundTrip: false, planner: true }');
    change('destinationSystem(REACH_ROUTE.stops[0])', 'destinationSystem(route.stops[0])');
    change('const source = REACH_ROUTE.stops[0].label ?? REACH_ROUTE.stops[0].id;', 'const source = REACH_PREVIEW_ROUTE.stops[0].label ?? REACH_PREVIEW_ROUTE.stops[0].id;');
    change('const config = (window as Window & { __reachLocalTiming?: string }).__reachLocalTiming;',
      'const config = ' + JSON.stringify(timing) + ';');
    change('REACH_MODE && !REACH_PREVIEW_ROUTE && !REACH_PILOT', 'REACH_MODE && (LOCAL_171 || !REACH_PREVIEW_ROUTE) && !REACH_PILOT');
    change(': REACH_PREVIEW_ROUTE ? REACH_PREVIEW_STAR_ID', ': !LOCAL_171 && REACH_PREVIEW_ROUTE ? REACH_PREVIEW_STAR_ID');
  } else if (id.endsWith('/src/reach/ReachVoyageDirector.ts')) {
    // Keep the preview ID and queue semantics. No journey store or mileage key.
    change('if (maintenance) {', 'if (maintenance && queue.some(token => !/^\\d+$/.test(token))) {');
    change('if (!isExpeditionTimingRoute(route.id)', 'if ((!route.planner && !isExpeditionTimingRoute(route.id))');
    change('reachDevelopmentJourneyKey(route);', 'if (!route.planner) reachDevelopmentJourneyKey(route);');
    if (!/import \{[^}]*\bREACH_LOCAL_ROUTE_ID\b[^}]*\}/.test(code)) change('import { reachDevelopmentJourneyKey,', 'import { REACH_LOCAL_ROUTE_ID, reachDevelopmentJourneyKey,');
    change('routeId: this.route.id,', 'routeId: this.route.planner ? REACH_LOCAL_ROUTE_ID : this.route.id,');
    change('canHoldTimingEndpoint(recipe, this.route.id)', 'canHoldTimingEndpoint(recipe, this.route.planner ? REACH_LOCAL_ROUTE_ID : this.route.id)');
    // SOAK-02 moved cruise timing to the departure boundary. Keep the V17.1 form for the legacy planner.
    if (code.includes("this.resolveTiming('cruise') ??")) change("this.resolveTiming('cruise') ??", "(this.route.planner ? undefined : this.resolveTiming('cruise')) ??");
    else change('flightDuration = this.expeditionTiming', 'flightDuration = this.expeditionTiming && !this.route.planner');
  } else if (id.endsWith('/src/reach/ReachExpeditionTiming.ts')) {
    // Arbitrary jumps have no authored directed-leg entry. Keep destination rules.
    change("check(pair === undefined || leg, 'directed leg ' + pair);",
      "check(pair === undefined || leg || (context.routeId === REACH_LOCAL_ROUTE_ID && phase !== 'cruise'), 'directed leg ' + pair);");
  } else return;
  return code;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [web, installed, folder] = process.argv.slice(2);
  const git = (...args) => execFileSync('git', args, { cwd: web, encoding: 'utf8' }).trim();
  if (git('rev-parse', 'HEAD') !== 'e198b63141b892ecdc964a0bd5de1ece05cd0ced'
    || git('status', '--porcelain', '--', 'src', 'public', 'vite.config.ts', 'index.html'))
    throw new Error('Use the clean V17.1 RC3 Universe sources (e198b63) for planner playback.');
  const timing = readFileSync(0, 'utf8').trim();
  JSON.parse(timing);
  for (const key of Object.keys(process.env)) if (/^(VITE_REACH_|REACH_)/i.test(key)) delete process.env[key];
  Object.assign(process.env, { REACH_KERNEL_INPUT: resolve(installed, 'dist/reach-kernel'),
    VITE_REACH_ASTRONOMICAL_PILOT: '1', VITE_REACH_LONG_EPHEMERIS: '1', VITE_REACH_AUDIT02_DH: '1',
    BUILD_ID: 'reach-v17.1-planner' });
  process.chdir(web);
  const { build } = await import(pathToFileURL(resolve(web, 'node_modules/vite/dist/node/index.js')));
  mkdirSync(folder);
  await build({ root: web, envDir: false, configLoader: 'runner',
    build: { outDir: resolve(folder, 'dist'), emptyOutDir: false },
    plugins: [{ name: 'reach-planner', enforce: 'pre', transform: (code,id) => plannerTransform(code,id,timing) }] });
  copyFileSync(resolve(installed, 'TheReachScreensaver.exe'), resolve(folder, 'TheReachScreensaver.exe'));
}
