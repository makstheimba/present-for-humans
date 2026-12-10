// The test: plays every stage, saves a screenshot of each, and exits 1 on any console error,
// failed request or missing caption.
// node tools/tour.mjs [outDir=out] [secondsPerStage=2] [extraQuery, e.g. only=loop]
// Time runs 3× faster here, so 2 s shows a stage 6 s in.
import { mkdirSync } from 'node:fs';
import { open } from './page.mjs';

const [out = 'out', secs = '2', extra = ''] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const { page, problems, fail, close } = await open(`hold&speed=3${extra && `&${extra}`}`);
const n = +(await page.evaluate(() => document.body.dataset.stages)) || 0;
for (let i = 1; i <= n; i++) {
  if (i > 1) await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(+secs * 1000);
  const cap = await page.evaluate(() => document.getElementById('txt').textContent);
  if (!cap || cap === 'undefined') fail(`stage ${i} has no caption`);
  await page.screenshot({ path: `${out}/s${String(i).padStart(2, '0')}.png` });
  console.log(`stage ${i}/${n}: ${cap}`);
}
await close();
console.log(problems.length ? `${problems.length} problem(s)` : 'OK');
process.exit(problems.length ? 1 : 0);
