// Records the whole presentation once through: node tools/record.mjs [outDir=out]
// Writes out/tour.webm, and out/tour.mp4 too when ffmpeg is installed.
import { renameSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { open } from './page.mjs';

const [out = 'out'] = process.argv.slice(2);
const { page, close } = await open('', { recordVideo: { dir: out, size: { width: 1600, height: 900 } } });
const seconds = +(await page.evaluate(() => document.body.dataset.seconds));
await page.waitForTimeout(seconds * 1000);
const video = page.video();
await close();
renameSync(await video.path(), `${out}/tour.webm`);
const mp4 = spawnSync('ffmpeg', ['-y', '-i', `${out}/tour.webm`, '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `${out}/tour.mp4`]);
console.log(`saved ${out}/tour.webm${mp4.status === 0 ? ` and ${out}/tour.mp4` : ''}`);
