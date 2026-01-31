import { test, expect } from '@playwright/test';
import { getTestCases, outputsMatch, normalizeOutput } from './test-data.js';

const BASE_URL = 'https://www.swifttranslator.com/';

test.describe('Swift Translator – Singlish to Sinhala', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle').catch(() => {});
    // Ensure we're in Singlish → Sinhala mode (e.g. switch to Sinhala output if needed)
    const sinhalaTab = page.getByText('Sinhala', { exact: true }).first();
    if (await sinhalaTab.isVisible()) {
      await sinhalaTab.click().catch(() => {});
      await page.waitForTimeout(500);
    }
  });

  test('homepage loads and shows input area', async ({ page }) => {
    await expect(page).toHaveURL(/swifttranslator\.com/);
    // At least one textbox or contenteditable for input
    const input = page.locator('textarea, [contenteditable="true"], input[type="text"]').first();
    await expect(input).toBeVisible({ timeout: 15000 });
  });

  test('Translate button is present', async ({ page }) => {
    const translateBtn = page.getByRole('button', { name: /translate/i }).or(
      page.getByText('Translate').first()
    );
    await expect(translateBtn.first()).toBeVisible({ timeout: 10000 });
  });

  const testCases = getTestCases().filter(tc => tc.input && tc.expectedOutput);

  for (const tc of testCases) {
    test(`Translation: ${tc.id} - ${tc.name || tc.input.slice(0, 30)}`, async ({ page }) => {
      const input = page.locator('textarea, [contenteditable="true"], input[type="text"]').first();
      await input.waitFor({ state: 'visible', timeout: 15000 });
      await input.clear();
      await input.fill(tc.input);

      const translateBtn = page.getByRole('button', { name: /translate/i }).or(
        page.getByText('Translate').first()
      );
      if (await translateBtn.first().isVisible()) {
        await translateBtn.first().click();
        await page.waitForTimeout(1500);
      } else {
        await page.waitForTimeout(2000);
      }

      let actualOutput = '';
      const secondTextarea = page.locator('textarea').nth(1);
      if (await secondTextarea.count() > 0 && await secondTextarea.isVisible()) {
        actualOutput = await secondTextarea.inputValue();
      } else {
        const allTextareas = page.locator('textarea');
        const count = await allTextareas.count();
        if (count >= 2) actualOutput = await allTextareas.nth(1).inputValue();
        else if (count === 1) {
          const firstVal = await allTextareas.first().inputValue();
          if (/[\u0D80-\u0DFF]/.test(firstVal)) actualOutput = firstVal;
        }
        if (!actualOutput) {
          const editable = page.locator('[contenteditable="true"]');
          for (let i = 0; i < await editable.count(); i++) {
            const text = await editable.nth(i).textContent();
            if (text && /[\u0D80-\u0DFF]/.test(text) && text.trim().length > 0) {
              actualOutput = text.trim();
              break;
            }
          }
        }
        if (!actualOutput) {
          const withSinhala = page.locator('*').filter({ hasText: /[\u0D80-\u0DFF]{3,}/ });
          const n = await withSinhala.count();
          for (let i = 0; i < n; i++) {
            const el = withSinhala.nth(i);
            const text = await el.textContent();
            if (text && text.trim().length < 500 && /[\u0D80-\u0DFF]/.test(text)) {
              const direct = await el.evaluate(node => node.childNodes?.length === 1 && node.childNodes[0].nodeType === 3 ? node.textContent : null);
              if (direct) { actualOutput = direct.trim(); break; }
            }
          }
        }
      }

      const match = outputsMatch(tc.expectedOutput, actualOutput);
      expect(match, `Expected: "${tc.expectedOutput}" | Actual: "${actualOutput}" (TC: ${tc.id}). If Actual is empty, the site may not expose Sinhala output in this context.`).toBe(true);
    });
  }
});
