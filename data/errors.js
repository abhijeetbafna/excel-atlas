export const EXCEL_ERRORS = [
  {
    code: '#N/A',
    title: 'Value Not Available',
    severity: 'Lookup',
    meaning: 'A lookup formula (XLOOKUP, VLOOKUP, INDEX/MATCH) could not find the value you searched for.',
    causes: [
      'Extra leading/trailing spaces in text (e.g. "Apple " vs "Apple").',
      'Number stored as text in one column and as a real number in the other.',
      'Forgetting to lock the lookup table range with $ (F4 / Cmd+T) before dragging down.',
    ],
    fixes: [
      'Use XLOOKUP’s 4th argument [if_not_found] or wrap with =IFERROR(formula, "Not Found").',
      'Clean text with =TRIM(A2) or convert text-numbers with =VALUE(A2).',
    ],
    relatedFormulas: ['XLOOKUP', 'VLOOKUP', 'IFERROR', 'TRIM'],
    relatedShortcuts: ['fml-abs-ref'],
  },
  {
    code: '#SPILL!',
    title: 'Spill Range Blocked',
    severity: 'Dynamic Array',
    meaning: 'A dynamic array formula (FILTER, UNIQUE, SORT, XLOOKUP) needs multiple cells to output its result, but one or more cells in the spill area are not empty.',
    causes: [
      'Existing text, numbers, or even a single space character in the cells below/right of the formula.',
      'Placing a dynamic array formula inside an Excel Table (Ctrl+T), which does not support spilling.',
      'Merged cells blocking the spill path.',
    ],
    fixes: [
      'Click the dashed spill border and clear any obstructing cells.',
      'Move the formula outside of a structured Excel Table, or unmerge blocking cells.',
    ],
    relatedFormulas: ['FILTER', 'UNIQUE', 'SORT', 'SEQUENCE'],
  },
  {
    code: '#VALUE!',
    title: 'Wrong Value / Data Type',
    severity: 'Type',
    meaning: 'A formula received the wrong type of argument (for example, trying to multiply text by a number).',
    causes: [
      'Hidden spaces or non-numeric characters inside a cell used in math (+, -, *, /).',
      'Passing a text date that Excel does not recognize as a valid date.',
      'Range dimension mismatch in SUMPRODUCT or array formulas.',
    ],
    fixes: [
      'Use =SUM(A1:A5) instead of =A1+A2+A3 (SUM ignores text cells).',
      'Clean strings with =TRIM() or wrap with =IFERROR().',
    ],
    relatedFormulas: ['SUM', 'TRIM', 'VALUE', 'IFERROR'],
  },
  {
    code: '#REF!',
    title: 'Invalid Cell Reference',
    severity: 'Reference',
    meaning: 'A formula points to a cell or range that no longer exists.',
    causes: [
      'Deleting a row, column, or worksheet that a formula referenced.',
      'Cutting and pasting over a referenced cell.',
      'VLOOKUP col_index_num is larger than the number of columns in table_array.',
    ],
    fixes: [
      'Undo immediately (Ctrl+Z / Cmd+Z) if you just deleted a row/column.',
      'Check VLOOKUP’s 3rd argument or switch to XLOOKUP so column insertions/deletions never break it.',
    ],
    relatedFormulas: ['XLOOKUP', 'VLOOKUP', 'INDEX'],
    relatedShortcuts: ['edit-undo'],
  },
  {
    code: '#NAME?',
    title: 'Unrecognized Function or Name',
    severity: 'Syntax',
    meaning: 'Excel does not recognize the function name, named range, or unquoted text in your formula.',
    causes: [
      'Typo in a function name (e.g. =VLOKUP instead of =VLOOKUP).',
      'Forgetting double quotes around text strings (e.g. =IF(A1=Yes, ...) instead of "Yes").',
      'Opening an Excel 365 formula (XLOOKUP, FILTER) in an older Excel version (2016/2019).',
    ],
    fixes: [
      'Verify spelling and wrap all literal text in double quotes "".',
      'Check version compatibility or use INDEX/MATCH instead of XLOOKUP on legacy Excel.',
    ],
    relatedFormulas: ['XLOOKUP', 'INDEX', 'MATCH'],
  },
  {
    code: '#DIV/0!',
    title: 'Division by Zero',
    severity: 'Math',
    meaning: 'A formula attempts to divide a number by 0 or by an empty cell.',
    causes: [
      'Denominator cell is 0 or blank (e.g. =A2/B2 when B2 is empty).',
      'AVERAGEIF / COUNTIF matches zero rows.',
    ],
    fixes: [
      'Wrap with =IFERROR(A2/B2, 0) or =IF(B2=0, 0, A2/B2).',
    ],
    relatedFormulas: ['IFERROR', 'IF', 'AVERAGEIF'],
  },
  {
    code: '#NUM!',
    title: 'Invalid Numeric Value',
    severity: 'Math',
    meaning: 'A calculation produced an impossible or out-of-bounds number.',
    causes: [
      'Taking the square root of a negative number (=SQRT(-4)).',
      'IRR / XIRR fails to converge after iterations (often missing a negative cash flow).',
      'DATEDIF start_date is later than end_date.',
    ],
    fixes: [
      'Ensure IRR/XIRR ranges contain at least one negative and one positive cash flow, or supply a guess.',
      'Check date order and negative inputs.',
    ],
    relatedFormulas: ['IRR', 'XIRR', 'DATEDIF', 'SQRT'],
  },
  {
    code: '#CALC!',
    title: 'Calculation Error (Empty Array)',
    severity: 'Dynamic Array',
    meaning: 'A dynamic array formula encountered an empty result or unsupported nested array.',
    causes: [
      'FILTER() found zero matching rows and no [if_empty] fallback was provided.',
      'Trying to return an array of arrays without HSTACK/VSTACK.',
    ],
    fixes: [
      'Always pass the 3rd argument to FILTER: =FILTER(A2:D50, C2:C50="East", "No matches").',
    ],
    relatedFormulas: ['FILTER', 'VSTACK', 'HSTACK'],
  },
];
