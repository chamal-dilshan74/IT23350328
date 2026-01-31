import { loadTestCases } from '../scripts/read-excel.js';

/**
 * Normalize Sinhala output for comparison (trim, normalize punctuation/spaces).
 */
export function normalizeOutput(text) {
  if (!text || typeof text !== 'string') return '';
  return text
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[.,;:]\s*$/, '')
    .trim();
}

/**
 * Check if actual output matches expected (allowing trailing punctuation/whitespace).
 */
export function outputsMatch(expected, actual) {
  const nExpected = normalizeOutput(expected);
  const nActual = normalizeOutput(actual);
  if (nExpected === nActual) return true;
  // Also accept if one ends with . and the other doesn't
  const a = nExpected.replace(/\.$/, '');
  const b = nActual.replace(/\.$/, '');
  return a === b;
}

export function getTestCases() {
  return loadTestCases();
}
