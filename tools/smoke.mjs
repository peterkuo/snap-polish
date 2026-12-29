import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { isAllowedPreviewFile } from './preview.mjs';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.data': 'application/octet-stream'
};

async function checkRemoteUrl(baseUrl) {
  const expected = readFileSync(new URL('../version.js', import.meta.url), 'utf8').match(/RELEASE\s*=\s*'([^']+)'/)?.[1] || '';
  const target = baseUrl.endsWith('/') ? baseUrl : baseUrl + '/';
  const [home, ver, offline] = await Promise.all([
    fetch(target),
    fetch(target + 'version.js'),
    fetch(target + 'offline.html')
  ]);
  const issues = [];
  if (!home.ok) issues.push(`index HTTP ${home.status}`);
  if (!ver.ok) issues.push(`version.js HTTP ${ver.status}`);
  if (!offline.ok) issues.push(`offline.html HTTP ${offline.status}`);
  const verText = ver.ok ? await ver.text() : '';
  if (expected && !verText.includes(expected)) issues.push(`version mismatch: expected ${expected}`);
  if (issues.length) {
    console.error('FAIL pages-smoke:', issues.join('; '));
    process.exit(1);
  }
  console.log(`PASS pages-smoke: ${target} (${expected || 'ok'}, index/version/offline 200)`);
}

async function runBrowserSmoke() {
  let playwright;
  try {
    playwright = await import('playwright');
  } catch {
    console.error('FAIL smoke: playwright not installed. Run inside GitHub Actions or install playwright.');
    process.exit(1);
  }

  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname;
    const file = path === '/' ? 'index.html' : path.slice(1);
    if (isAllowedPreviewFile(file)) {
      try {
        const data = await readFile(new URL('../' + file, import.meta.url));
        res.writeHead(200, { 'Content-Type': types[extname(file)] || 'text/plain; charset=utf-8' });
        res.end(data);
        return;
      } catch { /* fallthrough 404 */ }
    }
    res.writeHead(404).end();
  });

  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const url = `http://127.0.0.1:${port}/`;
  const browser = await playwright.chromium.launch();
  const failures = [];
  const viewports = [
    { name: 'desktop', width: 1280, height: 800 },
    { name: 'mobile', width: 390, height: 844 }
  ];

  try {
    for (const vp of viewports) {
      const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
      page.on('console', msg => { if (msg.type() === 'error') failures.push(`[${vp.name}] console.error: ${msg.text()}`); });
      page.on('pageerror', err => failures.push(`[${vp.name}] pageerror: ${err.message}`));
      page.on('response', res => { if (res.status() >= 400) failures.push(`[${vp.name}] HTTP ${res.status()}: ${res.url()}`); });
      await page.goto(url, { waitUntil: 'networkidle' });
      const check = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        hasCanvas: !!document.getElementById('mainCanvas'),
        hasShare: !!document.getElementById('btnShare'),
        version: document.getElementById('version')?.textContent || ''
      }));
      if (check.overflow) failures.push(`[${vp.name}] horizontal overflow detected`);
      if (!check.hasCanvas || !check.hasShare) failures.push(`[${vp.name}] missing core controls`);
      if (!check.version.includes('by TaiOne')) failures.push(`[${vp.name}] expected attribution in version`);
      await page.close();
    }

    // Core interaction + localStorage corruption fallback + help shortcut + offline file://
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    page.on('console', msg => { if (msg.type() === 'error') failures.push(`[flow] console.error: ${msg.text()}`); });
    page.on('pageerror', err => failures.push(`[flow] pageerror: ${err.message}`));
    // Seed corruption only on first load; a reload must use the user's new value.
      await page.addInitScript(() => {
        if (!sessionStorage.getItem('smoke-seeded')) {
          localStorage.setItem('snap-polish.prefs', '{corrupt-json');
          sessionStorage.setItem('smoke-seeded', 'yes');
        }
      });
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.keyboard.press('?');
    if (!await page.evaluate(() => document.querySelector('dialog')?.open)) failures.push('[flow] ? did not open help');
    await page.keyboard.press('Escape');
    if (await page.evaluate(() => document.querySelector('dialog')?.open)) failures.push('[flow] Escape did not close help');
    if (await page.evaluate(() => window.__snapPolishDebug?.().padding) !== 56) failures.push('[flow] corrupt padding did not reset');
      await page.locator('#rangePadding').fill('80');
    await page.locator('#rangePadding').dispatchEvent('input');
    await page.reload({ waitUntil: 'networkidle' });
    const restoredPad = await page.evaluate(() => window.__snapPolishDebug?.().padding);
    if (restoredPad !== 80) failures.push(`[flow] expected restored padding 80, got ${restoredPad}`);
    const offlineUrl = new URL('../offline.html', import.meta.url).href;
    await page.goto(offlineUrl, { waitUntil: 'load' });
    const offlineCanvas = await page.evaluate(() => document.getElementById('mainCanvas')?.width || 0);
    if (offlineCanvas <= 0) failures.push('[offline] canvas failed to render');
    await ctx.close();
  } finally {
    await browser.close();
    server.close();
  }

  if (failures.length) {
    console.error(`FAIL smoke (${failures.length} issues):\n` + failures.join('\n'));
    process.exit(1);
  }
  console.log('PASS smoke: desktop(1280x800) + mobile(390x844) + flow + corrupt localStorage + offline file://, 0 errors');
}

const urlFlag = process.argv.indexOf('--url');
if (urlFlag !== -1 && process.argv[urlFlag + 1]) {
  await checkRemoteUrl(process.argv[urlFlag + 1]);
} else {
  await runBrowserSmoke();
}
