import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/User/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const siteDir = path.join(__dirname, 'site');
const shotsDir = path.join(__dirname, '_shots');
if (!fs.existsSync(shotsDir)) fs.mkdirSync(shotsDir, { recursive: true });

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml'
};

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/') reqPath = '/index.html';
  const filePath = path.join(siteDir, reqPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream', 'Access-Control-Allow-Origin': '*' });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise(resolve => server.listen(8085, resolve));
console.log('Server ready at http://localhost:8085');

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const results = [];
const rec = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ' — ' + detail : ''}`);
};

try {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const jsErrors = [];
  page.on('pageerror', e => jsErrors.push(e.message));
  page.on('console', m => {
    if (m.type() === 'error') {
      const txt = m.text();
      if (!txt.includes('404')) jsErrors.push(txt);
    }
  });

  await page.goto('http://localhost:8085/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  // Skip intro so we land right on overview
  await page.keyboard.press('Escape');
  await page.waitForTimeout(800);

  rec('首頁標題正確', (await page.title()).includes('靜宜國際學院島'));
  await page.screenshot({ path: path.join(shotsDir, 'v2-welcome.png') });

  // Dismiss non-blocking welcome card
  const browseBtn = page.locator('#btn-browse-only');
  if (await browseBtn.isVisible()) {
    await browseBtn.click();
    await page.waitForTimeout(500);
  }
  await page.screenshot({ path: path.join(shotsDir, 'v2-overview-day.png') });

  // Check dusk & night transitions
  await page.click('[data-theme-btn="mist"]');
  await page.waitForTimeout(2300);
  await page.screenshot({ path: path.join(shotsDir, 'v2-dusk.png') });

  await page.click('[data-theme-btn="night"]');
  await page.waitForTimeout(2300);
  await page.screenshot({ path: path.join(shotsDir, 'v2-night.png') });

  // Back to day for close-up dossier check
  await page.click('[data-theme-btn="dawn"]');
  await page.waitForTimeout(2300);

  // Open list and navigate to Island 1 (Global Management)
  await page.click('#btn-open-list');
  await page.waitForTimeout(400);
  rec('地點清單開啟', await page.locator('#island-list-modal').isVisible());
  await page.locator('#island-list-modal .list-island-card', { hasText: '寰宇管理' }).locator('.list-goto-btn').click();
  await page.waitForTimeout(2000);
  rec('島嶼檔案抽屜開啟', await page.locator('#island-panel').isVisible());
  const factsText = await page.locator('#island-facts').textContent();
  rec('含真實官方室號與電話', factsText.includes('方濟樓 108 室') && factsText.includes('19221'));
  await page.screenshot({ path: path.join(shotsDir, 'v2-island1-dossier.png') });

  // Close panel and return overview
  await page.click('#island-panel .btn-close-panel');
  await page.waitForTimeout(1400);

  // Test Search
  await page.click('#btn-open-search');
  await page.fill('#search-input', 'CEFR B2');
  await page.waitForTimeout(300);
  const sCount = await page.locator('#search-results .search-item').count();
  rec('搜尋真實內容「CEFR B2」成功', sCount === 1, `found=${sCount}`);
  await page.keyboard.press('Escape');

  // Test Nemo QA
  await page.click('#mascot-guide-pill');
  await page.click('.qa-chip[data-q="雙聯學制"]');
  await page.waitForTimeout(250);
  const qaText = await page.locator('#qa-answer').textContent();
  rec('尼莫問答附真實資訊與出處', qaText.includes('2+2') && qaText.includes('108'));
  await page.keyboard.press('Escape');

  // Test More menu & Sources modal
  await page.click('#btn-more');
  await page.waitForTimeout(250);
  await page.click('#btn-open-sources');
  await page.waitForTimeout(300);
  const srcCount = await page.locator('#sources-list li').count();
  rec('資料來源 Modal 含 4 筆官方網址', srcCount === 4, `sources=${srcCount}`);
  await page.keyboard.press('Escape');

  // Test Mobile 375x812
  const mCtx = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true });
  const mPage = await mCtx.newPage();
  await mPage.goto('http://localhost:8085/', { waitUntil: 'networkidle' });
  await mPage.waitForTimeout(1000);
  await mPage.keyboard.press('Escape');
  await mPage.waitForTimeout(600);
  if (await mPage.locator('#btn-browse-only').isVisible()) await mPage.click('#btn-browse-only');
  await mPage.waitForTimeout(500);
  const mOverflow = await mPage.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  rec('手機 375px 無橫向捲軸', !mOverflow);
  await mPage.screenshot({ path: path.join(shotsDir, 'v2-mobile-overview.png') });

  await mPage.click('#btn-open-list');
  await mPage.waitForTimeout(350);
  await mPage.locator('#island-list-modal .list-island-card', { hasText: '智慧媒體' }).locator('.list-goto-btn').click();
  await mPage.waitForTimeout(1400);
  await mPage.screenshot({ path: path.join(shotsDir, 'v2-mobile-drawer.png') });
  await mCtx.close();

  // Check Tablet 768x1024
  const tCtx = await browser.newContext({ viewport: { width: 768, height: 1024 } });
  const tPage = await tCtx.newPage();
  await tPage.goto('http://localhost:8085/', { waitUntil: 'networkidle' });
  await tPage.waitForTimeout(900);
  await tPage.keyboard.press('Escape');
  if (await tPage.locator('#btn-browse-only').isVisible()) await tPage.click('#btn-browse-only');
  await tPage.waitForTimeout(500);
  const tOverflow = await tPage.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  rec('平板 768px 無橫向捲軸', !tOverflow);
  await tCtx.close();

  rec('Console 無 JavaScript 錯誤', jsErrors.length === 0, jsErrors.join('; '));
  await ctx.close();
} finally {
  await browser.close();
  server.close();
}

const pass = results.filter(r => r.ok).length;
console.log(`\nSUMMARY: ${pass}/${results.length} passed`);
if (pass !== results.length) process.exit(1);
