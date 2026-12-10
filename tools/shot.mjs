// Screenshot of one moment: node tools/shot.mjs "<query>" <out.png> [seconds=4]
// e.g. node tools/shot.mjs "stage=2&hold" out/jump.png 5   → stage 2 (0-based), 5 seconds in
import { open } from './page.mjs';

const [query = 'hold', out = 'shot.png', wait = '4'] = process.argv.slice(2);
const { page, problems, close } = await open(query);
await page.waitForTimeout(+wait * 1000);
await page.screenshot({ path: out });
await close();
console.log(`saved ${out}`);
process.exit(problems.length ? 1 : 0);
