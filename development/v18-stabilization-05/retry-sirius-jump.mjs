import { nativeRun } from '../../DeveloperTools/native/native-harness.mjs';
import { evaluate } from '../../DeveloperTools/native/cdp.mjs';
import { resolve, join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const repo = resolve(import.meta.dirname, '../..');
const plannerHost = resolve(repo, 'artifacts/v18-production-candidate/planner-host');
const perfWork = resolve(import.meta.dirname, 'panorama-session');
await nativeRun(plannerHost, async ({ pages, primary }) => {
  const token = '52';
  console.log('reachTestTo ok', pages.every(p => new URL(p.url).searchParams.get('reachTestTo') === token));
  await delay(12_000);
  const name = await evaluate(primary, "document.querySelector('#info:not([hidden]) #info-name')?.textContent ?? ''");
  console.log('card', name.trim());
}, {
  workRoot: join(perfWork, 'jump-52-sirius_a'),
  displays: ['3840x2160', '2560x1440', '1920x1080'],
  port: 9277, staged: true, args: ['--reach-dev-route', '0', '52', '8', '/s'],
});