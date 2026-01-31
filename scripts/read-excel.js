import * as XLSX from 'xlsx';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const filePath = join(__dirname, '..', 'chamala.xlsx');

/**
 * Load test cases from chamala.xlsx.
 * Sheet " Test cases": headers at row 5 (0-indexed), data from row 6.
 * Columns: A=TC ID, B=Test case name, C=Input length type, D=Input, E=Expected output, F=Actual, G=Status, H=I=...
 */
export function loadTestCases() {
  const workbook = XLSX.read(readFileSync(filePath), { type: 'buffer' });
  const sheet = workbook.Sheets[' Test cases'];
  const raw = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
  const headerRow = 4;   // Row 5 in Excel: "TC ID", "Test case name", "Input length type", "Input", "Expected output", ...
  const dataRows = raw.slice(headerRow + 1);
  const cases = [];
  for (const row of dataRows) {
    const id = (row[0] && String(row[0]).trim()) || '';
    const input = (row[3] && String(row[3]).trim()) || '';
    if (!id && !input) continue;
    cases.push({
      id: id || `Row_${cases.length + 1}`,
      name: (row[1] && String(row[1]).trim()) || '',
      inputLengthType: (row[2] && String(row[2]).trim()) || '',
      input,
      expectedOutput: (row[4] && String(row[4]).trim()) || '',
      status: (row[6] && String(row[6]).trim()) || '',
      coveredBy: (row[8] && String(row[8]).trim()) || '',
    });
  }
  return cases;
}

// When run directly, print summary
if (process.argv[1]?.endsWith('read-excel.js')) {
  const cases = loadTestCases();
  console.log('Sheet names:', Object.keys(XLSX.read(readFileSync(filePath), { type: 'buffer' }).Sheets));
  console.log('Loaded test cases:', cases.length);
  console.log('Sample:', cases.slice(0, 3));
}
