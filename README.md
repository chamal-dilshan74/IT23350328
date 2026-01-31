# Swift Translator – E2E Tests (Singlish → Sinhala)

Playwright tests for [Swift Translator](https://www.swifttranslator.com/) to assess **translation accuracy** (Singlish input → Sinhala output) and **UI stability** under different conditions. Test cases are taken from `chamala.xlsx`.

## Prerequisites

- Node.js 18+
- `chamala.xlsx` in the project root

## Setup

```bash
npm install
npx playwright install chromium
```

## Running tests

```bash
# All tests (translation + UI stability)
npm test

# With browser visible
npm run test:headed

# Interactive UI mode
npm run test:ui

# Only UI stability tests (no translation assertions)
npx playwright test tests/ui-stability.spec.js

# Only translation tests (from chamala.xlsx)
npx playwright test tests/translation.spec.js

# Single project (e.g. Chromium only)
npx playwright test --project=chromium
```

## Test data

- **Source:** `chamala.xlsx` → sheet **" Test cases"**
- **Columns used:** TC ID (A), Test case name (B), Input length type (C), Input (D), Expected output (E)
- **Loader:** `scripts/read-excel.js` → `loadTestCases()`

To inspect loaded cases:

```bash
npm run read-excel
```

## Test scope

1. **Translation accuracy**  
   For each row in the Excel sheet with Input and Expected output, the test:
   - Opens the app, switches to Sinhala if available
   - Fills the input with Singlish text
   - Triggers translation (Translate button or equivalent)
   - Compares the displayed result with the expected Sinhala output (with normalized punctuation/whitespace)

2. **UI stability**  
   - Page loads and input area is visible  
   - Input accepts and clears text; Clear button works when present  
   - Short (S) and medium (M) inputs are handled  
   - Multiple translations in a row don’t break the UI  
   - Layout usable at 1280×720 and 375×667  
   - No critical console errors

## Notes

- The site may use a **single textarea** for input and show translation elsewhere (e.g. another panel or after an API call). If the observed UI doesn’t expose Sinhala output in a second textarea or a clear output element, translation tests can fail with “Actual: \"\"”. In that case, verify in the browser (e.g. `npm run test:headed`) that the app actually shows Sinhala output and adjust selectors in `tests/translation.spec.js` and `tests/swift-translator-page.js` to match the real output element.
- Backend APIs, performance, and security are **out of scope** for this suite.
