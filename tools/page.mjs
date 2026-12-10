// Serves the project folder and opens it in headless Chromium. Shared by the other tools.
// Run directly to present locally: node tools/page.mjs [port=8765]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };

export function serve(port = 0) {
  return new Promise((ok) => {
    const s = createServer(async (req, res) => {
      const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
      const file = join(ROOT, path.endsWith('/') ? `${path}index.html` : path);
      if (!file.startsWith(ROOT)) return res.writeHead(403).end();
      const body = await readFile(file).catch(() => null);
      if (!body) return res.writeHead(404).end();
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(body);
    }).listen(port, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}/`, close: () => s.close() }));
  });
}

// Opens `?query` at 1600×900. `problems` collects console errors, page errors and failed requests.
export async function open(query = '', context = {}) {
  const { chromium } = await import('playwright');
  const server = await serve();
  const gpu = process.platform === 'darwin' ? ['--use-angle=metal'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
  const browser = await chromium.launch({ args: [...gpu, '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, ...context });
  const problems = [];
  const fail = (m) => { problems.push(m); console.log(`FAIL ${m}`); };
  page.on('console', (m) => { if (m.type() === 'error') fail(`console: ${m.text()}`); });
  page.on('pageerror', (e) => fail(`pageerror: ${e.message}`));
  page.on('response', (r) => { if (r.status() >= 400) fail(`HTTP ${r.status()} ${r.url()}`); });
  await page.goto(`${server.url}?${query}`);
  await page.waitForFunction(() => document.body.dataset.stages, null, { timeout: 20000 }).catch(() => fail('the presentation never started'));
  return { page, problems, fail, close: async () => { await browser.close(); server.close(); } };
}

if (process.argv[1] === import.meta.filename) console.log((await serve(+process.argv[2] || 8765)).url);
