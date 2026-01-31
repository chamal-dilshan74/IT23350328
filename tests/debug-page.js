/**
 * Run with: npx playwright test tests/debug-page.spec.js --project=chromium
 * Or use: node -e "..." after launching browser
 */
import { test } from '@playwright/test';

test('debug page structure', async ({ page }) => {
  await page.goto('https://www.swifttranslator.com/');
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(2000);

  const textareas = await page.locator('textarea').evaluateAll(nodes =>
    nodes.map((n, i) => ({ index: i, id: n.id, name: n.name, placeholder: n.placeholder, value: n.value?.slice(0, 80), className: n.className }))
  );
  console.log('Textareas:', JSON.stringify(textareas, null, 2));

  const contenteditables = await page.locator('[contenteditable="true"]').evaluateAll(nodes =>
    nodes.map((n, i) => ({ index: i, tag: n.tagName, text: n.textContent?.slice(0, 80), className: n.className }))
  );
  console.log('Contenteditable:', JSON.stringify(contenteditables, null, 2));

  const inputs = await page.locator('input[type="text"]').evaluateAll(nodes =>
    nodes.map((n, i) => ({ index: i, id: n.id, value: n.value?.slice(0, 80) }))
  );
  console.log('Inputs:', JSON.stringify(inputs, null, 2));

  const body = await page.content();
  const hasSinhala = /[\u0D80-\u0DFF]/.test(body);
  console.log('Page has Sinhala chars:', hasSinhala);
});
