/**
 * Page object / helpers for https://www.swifttranslator.com/
 * Selectors may need adjustment after inspecting the live site.
 */
export class SwiftTranslatorPage {
  constructor(page) {
    this.page = page;
    this.baseUrl = 'https://www.swifttranslator.com/';
  }

  async goto() {
    await this.page.goto(this.baseUrl);
    await this.page.waitForLoadState('domcontentloaded');
  }

  getInputArea() {
    return this.page.locator('textarea, [contenteditable="true"], input[type="text"]').first();
  }

  getOutputArea() {
    const secondTextarea = this.page.locator('textarea').nth(1);
    return secondTextarea;
  }

  async getOutputContent() {
    const secondTextarea = this.page.locator('textarea').nth(1);
    if (await secondTextarea.count() > 0 && await secondTextarea.isVisible()) {
      return secondTextarea.inputValue();
    }
    const allTextareas = this.page.locator('textarea');
    const count = await allTextareas.count();
    if (count >= 2) return allTextareas.nth(1).inputValue();
    const editables = this.page.locator('[contenteditable="true"]');
    for (let i = 0; i < await editables.count(); i++) {
      const text = await editables.nth(i).textContent();
      if (text && /[\u0D80-\u0DFF]/.test(text) && text.trim().length > 0) {
        return text.trim();
      }
    }
    return '';
  }

  getTranslateButton() {
    return this.page.getByRole('button', { name: /translate/i }).or(
      this.page.getByText('Translate').first()
    ).first();
  }

  getClearButton() {
    return this.page.getByRole('button', { name: /clear/i }).or(
      this.page.getByText('Clear').first()
    ).first();
  }

  async switchToSinhala() {
    const sinhalaTab = this.page.getByText('Sinhala', { exact: true }).first();
    if (await sinhalaTab.isVisible()) {
      await sinhalaTab.click();
      await this.page.waitForTimeout(500);
    }
  }

  async translate(inputText) {
    const input = this.getInputArea();
    await input.waitFor({ state: 'visible', timeout: 15000 });
    await input.clear();
    await input.fill(inputText);
    const btn = this.getTranslateButton();
    if (await btn.isVisible()) {
      await btn.click();
      await this.page.waitForTimeout(1500);
    } else {
      await this.page.waitForTimeout(2000);
    }
    return this.getOutputContent();
  }
}
