import { test, expect } from '@playwright/test';
import { SwiftTranslatorPage } from './swift-translator-page.js';

test.describe('UI stability – Swift Translator', () => {
  test.beforeEach(async ({ page }) => {
    const app = new SwiftTranslatorPage(page);
    await app.goto();
    await app.switchToSinhala();
  });

  test('page loads without console errors', async ({ page }) => {
    const errors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    await page.goto('https://www.swifttranslator.com/');
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(2000);
    expect(errors.filter(e => !e.includes('favicon') && !e.includes('404'))).toEqual([]);
  });

  test('input area accepts text and can be cleared', async ({ page }) => {
    const app = new SwiftTranslatorPage(page);
    const input = app.getInputArea();
    await input.waitFor({ state: 'visible', timeout: 15000 });
    await input.fill('mama gedhara yanavaa');
    const val = await input.inputValue().catch(() => input.textContent());
    expect(val).toMatch(/mama|gedhara|yanavaa/);
    await input.clear();
    const after = await input.inputValue().catch(() => input.textContent());
    expect(after?.trim() || '').toBe('');
  });

  test('Clear button clears input when visible', async ({ page }) => {
    const app = new SwiftTranslatorPage(page);
    const input = app.getInputArea();
    await input.waitFor({ state: 'visible', timeout: 15000 });
    await input.fill('test');
    const clearBtn = app.getClearButton();
    if (await clearBtn.isVisible()) {
      await clearBtn.click();
      await page.waitForTimeout(500);
      const val = await input.inputValue().catch(() => input.textContent());
      expect(val?.trim() || '').toBe('');
    }
  });

  test('short input (S) is handled', async ({ page }) => {
    const app = new SwiftTranslatorPage(page);
    const input = app.getInputArea();
    await input.waitFor({ state: 'visible', timeout: 15000 });
    await input.fill('mama');
    const btn = app.getTranslateButton();
    if (await btn.isVisible()) await btn.click();
    await page.waitForTimeout(1500);
    const output = await app.getOutputContent();
    expect(typeof output).toBe('string');
  });

  test('medium input (M) is handled', async ({ page }) => {
    const app = new SwiftTranslatorPage(page);
    const mediumText = 'mama adha vaeda karanavaa. mata bath oonee.';
    await app.translate(mediumText);
    const output = await app.getOutputContent();
    expect(typeof output).toBe('string');
  });

  test('UI remains stable after multiple translations', async ({ page }) => {
    const app = new SwiftTranslatorPage(page);
    const inputs = ['mama', 'api paasal yanavaa', 'oyaata heta enna puLuvandha?'];
    for (const text of inputs) {
      await app.translate(text);
      await page.waitForTimeout(500);
    }
    const input = app.getInputArea();
    await expect(input).toBeVisible();
  });

  test('viewport 1280x720 – layout usable', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    const app = new SwiftTranslatorPage(page);
    const input = app.getInputArea();
    await expect(input).toBeVisible();
  });

  test('viewport 375x667 (mobile) – layout usable', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    const app = new SwiftTranslatorPage(page);
    const input = app.getInputArea();
    await expect(input).toBeVisible({ timeout: 15000 });
  });
});
