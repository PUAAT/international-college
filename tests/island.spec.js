
import { test, expect } from '@playwright/test';

test('首頁載入且無 console 錯誤', async ({ page }) => {
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', err => errors.push(err.message));

  await page.goto('http://localhost:8080/');
  await page.waitForTimeout(3000);

  // 截圖首頁
  await page.screenshot({ path: '_shots/look-overview.png' });

  console.log('Page title:', await page.title());
  console.log('Console errors:', errors);
  expect(errors).toEqual([]);
});
