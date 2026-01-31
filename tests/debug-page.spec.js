/**
 * Run with: npx playwright test tests/debug-page.spec.js --project=chromium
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

  // Click Sinhala to switch output to Sinhala
  const sinhalaTab = page.getByText('Sinhala', { exact: true }).first();
  if (await sinhalaTab.isVisible()) {
    await sinhalaTab.click();
    await page.waitForTimeout(800);
  }

  await page.locator('textarea').fill('oyaata heta enna puLuvandha?');
  await page.waitForTimeout(1000);
  const translateBtn = page.getByRole('button', { name: /translate/i }).or(page.getByText('Translate').first()).first();
  if (await translateBtn.isVisible()) await translateBtn.click();
  await page.waitForTimeout(3000);

  const textareaCount = await page.locator('textarea').count();
  console.log('Number of textareas:', textareaCount);
  for (let i = 0; i < textareaCount; i++) {
    const val = await page.locator('textarea').nth(i).inputValue();
    const ph = await page.locator('textarea').nth(i).getAttribute('placeholder');
    console.log('Textarea', i, 'placeholder:', ph, 'value length:', val?.length, 'value sample:', val?.slice(0, 80));
  }

  // Check if there's a second panel or output div (e.g. "Output", "Result", "Sinhala")
  const possibleOutput = await page.locator('[class*="output"], [class*="result"], [class*="target"], [placeholder*="Sinhala"], [placeholder*="Output"]').all();
  console.log('Possible output elements count:', possibleOutput.length);
  for (let i = 0; i < possibleOutput.length; i++) {
    const text = await possibleOutput[i].textContent().catch(() => '');
    const placeholder = await possibleOutput[i].getAttribute('placeholder').catch(() => '');
    console.log('Element', i, 'placeholder:', placeholder, 'text length:', text?.length, 'sample:', text?.trim().slice(0, 80));
  }

  // Maybe conversion is in same textarea - get full value
  let fullVal = await page.locator('textarea').inputValue();
  console.log('Full textarea value after Translate:', fullVal);

  // Search entire DOM for expected Sinhala output
  const expected = 'ඔබට හෙට එන්න පුළුවන්ද?';
  const found = await page.evaluate((search) => {
    const walk = (el) => {
      if (el.nodeType === 1) {
        if (el.value && el.value.includes(search)) return true;
        if (el.textContent && el.textContent.includes(search)) return true;
        for (const c of el.children || []) if (walk(c)) return true;
      }
      return false;
    };
    return walk(document.body);
  }, expected);
  console.log('Expected Sinhala text found in DOM:', found);

  // List all elements that contain the Sinhala "ඔබ" (start of expected)
  const containing = await page.locator(`*:has-text("ඔබට")`).evaluateAll(nodes =>
    nodes.map(n => ({ tag: n.tagName, id: n.id, className: n.className?.slice(0, 80), text: n.textContent?.trim().slice(0, 100) }))
  );
  console.log('Elements containing ඔබට:', JSON.stringify(containing.slice(0, 5), null, 2));
});
