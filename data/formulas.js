export const FORMULA_CATEGORIES = [
  'All',
  'Lookup & Reference',
  'Logical',
  'Dynamic Arrays',
  'Math & Stats',
  'Text',
  'Date & Time',
  'Financial',
];

export const FORMULAS = [
  // --- LOOKUP & REFERENCE ---
  {
    name: 'XLOOKUP',
    category: 'Lookup & Reference',
    minVersion: '365',
    summary: 'Modern replacement for VLOOKUP/HLOOKUP. Searches a range or array and returns a matching item from another range—works left, right, up, or down.',
    syntaxArgs: ['lookup_value', 'lookup_array', 'return_array', '[if_not_found]', '[match_mode]', '[search_mode]'],
    argDescriptions: [
      { arg: 'lookup_value', desc: 'The value you are searching for.' },
      { arg: 'lookup_array', desc: 'The range/column to search in.' },
      { arg: 'return_array', desc: 'The range/column to return a value from.' },
      { arg: '[if_not_found]', desc: 'Optional fallback value if no match is found.' },
      { arg: '[match_mode]', desc: '0 = Exact (default), -1 = Exact or next smaller, 1 = Exact or next larger, 2 = Wildcard.' },
      { arg: '[search_mode]', desc: '1 = First-to-last (default), -1 = Last-to-first (reverse).' },
    ],
    examples: [
      {
        title: 'Basic exact lookup with fallback',
        formulaArgs: ['A2', '$D$2:$D$100', '$E$2:$E$100', '"Not Found"'],
        result: '"$49.00"',
        explanation: 'Finds A2 in column D and returns the corresponding value from column E, or "Not Found" if missing.',
      },
    ],
    relatedShortcuts: ['fml-abs-ref'],
    osNotes: {
      mac: 'Requires Excel 365 or Excel 2021+ for Mac.',
      web: 'Fully supported in Excel for the Web.',
    },
  },
  {
    name: 'VLOOKUP',
    category: 'Lookup & Reference',
    minVersion: 'All',
    summary: 'Looks up a value in the leftmost column of a table and returns a value in the same row from a specified column index.',
    syntaxArgs: ['lookup_value', 'table_array', 'col_index_num', '[range_lookup]'],
    argDescriptions: [
      { arg: 'lookup_value', desc: 'Value to find in the first column of table_array.' },
      { arg: 'table_array', desc: 'Table range containing both lookup and return columns.' },
      { arg: 'col_index_num', desc: '1-based column number in table_array to return.' },
      { arg: '[range_lookup]', desc: 'FALSE (or 0) for exact match; TRUE (or 1) for approximate match.' },
    ],
    examples: [
      {
        title: 'Exact match lookup',
        formulaArgs: ['A2', '$D$2:$G$50', '3', 'FALSE'],
        result: '"Engineering"',
        explanation: 'Finds A2 in column D and returns the value from the 3rd column (column F). Always lock table_array with $.',
      },
    ],
    relatedShortcuts: ['fml-abs-ref'],
  },
  {
    name: 'INDEX',
    category: 'Lookup & Reference',
    minVersion: 'All',
    summary: 'Returns the value at a given row and column position inside a range. Commonly paired with MATCH/XMATCH.',
    syntaxArgs: ['array', 'row_num', '[column_num]'],
    argDescriptions: [
      { arg: 'array', desc: 'Range of cells or array constant.' },
      { arg: 'row_num', desc: 'Row position (1-based) to return.' },
      { arg: '[column_num]', desc: 'Optional column position (1-based) if array is 2D.' },
    ],
    examples: [
      {
        title: 'INDEX + MATCH combo (classic flexible lookup)',
        formulaArgs: ['$C$2:$C$50', 'MATCH(E2, $A$2:$A$50, 0)'],
        result: '"Active"',
        explanation: 'MATCH finds the row number of E2 in column A, and INDEX returns that row from column C.',
      },
    ],
    relatedShortcuts: ['fml-abs-ref'],
  },
  {
    name: 'MATCH',
    category: 'Lookup & Reference',
    minVersion: 'All',
    summary: 'Searches for an item in a range and returns its relative position (row or column number).',
    syntaxArgs: ['lookup_value', 'lookup_array', '[match_type]'],
    argDescriptions: [
      { arg: 'lookup_value', desc: 'Value to locate.' },
      { arg: 'lookup_array', desc: 'Single row or single column range.' },
      { arg: '[match_type]', desc: '0 = Exact match (most common), 1 = Less than, -1 = Greater than.' },
    ],
    examples: [
      {
        title: 'Find exact row position',
        formulaArgs: ['"SKU-402"', 'A2:A100', '0'],
        result: '14',
        explanation: 'Returns 14 if "SKU-402" is the 14th item in A2:A100.',
      },
    ],
    relatedShortcuts: ['fml-abs-ref'],
  },

  // --- LOGICAL ---
  {
    name: 'IF',
    category: 'Logical',
    minVersion: 'All',
    summary: 'Checks whether a condition is met and returns one value if TRUE, and another value if FALSE.',
    syntaxArgs: ['logical_test', 'value_if_true', '[value_if_false]'],
    argDescriptions: [
      { arg: 'logical_test', desc: 'Expression that evaluates to TRUE or FALSE.' },
      { arg: 'value_if_true', desc: 'Result returned when logical_test is TRUE.' },
      { arg: '[value_if_false]', desc: 'Result returned when logical_test is FALSE.' },
    ],
    examples: [
      {
        title: 'Pass / Fail check',
        formulaArgs: ['B2>=70', '"Pass"', '"Fail"'],
        result: '"Pass"',
        explanation: 'Returns "Pass" if B2 is 70 or higher, otherwise "Fail".',
      },
    ],
  },
  {
    name: 'IFS',
    category: 'Logical',
    minVersion: '2019',
    summary: 'Checks multiple conditions in order and returns the result for the first TRUE condition—eliminating messy nested IFs.',
    syntaxArgs: ['logical_test1', 'value_if_true1', '[logical_test2]', '[value_if_true2]', '...'],
    argDescriptions: [
      { arg: 'logical_test1', desc: 'First condition to evaluate.' },
      { arg: 'value_if_true1', desc: 'Value returned if logical_test1 is TRUE.' },
      { arg: 'TRUE, "Default"', desc: 'Tip: end with TRUE as a catch-all fallback.' },
    ],
    examples: [
      {
        title: 'Tiered grading',
        formulaArgs: ['A2>=90', '"A"', 'A2>=80', '"B"', 'TRUE', '"C"'],
        result: '"B"',
        explanation: 'Evaluates top-down and uses TRUE as the final else branch.',
      },
    ],
  },
  {
    name: 'IFERROR',
    category: 'Logical',
    minVersion: 'All',
    summary: 'Catches formula errors (#N/A, #DIV/0!, #VALUE!) and returns a clean fallback value instead.',
    syntaxArgs: ['value', 'value_if_error'],
    argDescriptions: [
      { arg: 'value', desc: 'The formula or expression to check for errors.' },
      { arg: 'value_if_error', desc: 'Fallback value to return if an error occurs.' },
    ],
    examples: [
      {
        title: 'Safe division',
        formulaArgs: ['A2/B2', '0'],
        result: '0',
        explanation: 'Returns 0 instead of #DIV/0! when B2 is 0 or empty.',
      },
    ],
  },
  {
    name: 'LET',
    category: 'Logical',
    minVersion: '365',
    summary: 'Assigns names to calculation results inside a formula, making complex formulas faster and much easier to read.',
    syntaxArgs: ['name1', 'name_value1', 'calculation_or_name2', '...'],
    argDescriptions: [
      { arg: 'name1', desc: 'Variable name (must start with a letter).' },
      { arg: 'name_value1', desc: 'Value or expression assigned to name1.' },
      { arg: 'calculation', desc: 'Final expression using the defined variables.' },
    ],
    examples: [
      {
        title: 'Avoid repeating an expensive lookup',
        formulaArgs: ['price', 'XLOOKUP(A2, D:D, E:E, 0)', 'IF(price>100, price*0.9, price)'],
        result: '108',
        explanation: 'Computes XLOOKUP once, stores it in "price", and applies a 10% discount if over 100.',
      },
    ],
  },

  // --- DYNAMIC ARRAYS ---
  {
    name: 'FILTER',
    category: 'Dynamic Arrays',
    minVersion: '365',
    summary: 'Dynamically filters a range of data based on criteria you define and spills the matching rows.',
    syntaxArgs: ['array', 'include', '[if_empty]'],
    argDescriptions: [
      { arg: 'array', desc: 'Range or table to filter.' },
      { arg: 'include', desc: 'Boolean array (e.g., C2:C100="East") matching array height/width.' },
      { arg: '[if_empty]', desc: 'Optional value to return if no rows match.' },
    ],
    examples: [
      {
        title: 'Filter rows by region and minimum sales',
        formulaArgs: ['A2:D100', '(C2:C100="West")*(D2:D100>500)', '"No matches"'],
        result: 'Spilled table',
        explanation: 'Use * for AND logic and + for OR logic inside the include argument.',
      },
    ],
    relatedShortcuts: ['tbl-filter'],
  },
  {
    name: 'UNIQUE',
    category: 'Dynamic Arrays',
    minVersion: '365',
    summary: 'Returns a spilled list of unique values from a range or array.',
    syntaxArgs: ['array', '[by_col]', '[exactly_once]'],
    argDescriptions: [
      { arg: 'array', desc: 'Range from which to extract unique rows/values.' },
      { arg: '[by_col]', desc: 'FALSE (default) compares rows; TRUE compares columns.' },
      { arg: '[exactly_once]', desc: 'TRUE returns only items that appear once.' },
    ],
    examples: [
      {
        title: 'Sorted unique list',
        formulaArgs: ['A2:A100'],
        result: 'Spilled list',
        explanation: 'Wrap with SORT(UNIQUE(A2:A100)) for an alphabetized dropdown source.',
      },
    ],
  },
  {
    name: 'SORT',
    category: 'Dynamic Arrays',
    minVersion: '365',
    summary: 'Sorts the contents of a range or array dynamically without modifying the source data.',
    syntaxArgs: ['array', '[sort_index]', '[sort_order]', '[by_col]'],
    argDescriptions: [
      { arg: 'array', desc: 'Range or array to sort.' },
      { arg: '[sort_index]', desc: 'Column (or row) number to sort by (default 1).' },
      { arg: '[sort_order]', desc: '1 = Ascending (default), -1 = Descending.' },
      { arg: '[by_col]', desc: 'FALSE = Sort by row (default), TRUE = Sort by column.' },
    ],
    examples: [
      {
        title: 'Sort table by 3rd column descending',
        formulaArgs: ['A2:D50', '3', '-1'],
        result: 'Sorted array',
        explanation: 'Returns A2:D50 ordered from highest to lowest by column C.',
      },
    ],
  },
  {
    name: 'TEXTSPLIT',
    category: 'Dynamic Arrays',
    minVersion: '365',
    summary: 'Splits text strings across columns or rows using a specified delimiter.',
    syntaxArgs: ['text', 'col_delimiter', '[row_delimiter]', '[ignore_empty]'],
    argDescriptions: [
      { arg: 'text', desc: 'The text string or cell to split.' },
      { arg: 'col_delimiter', desc: 'Character(s) that split text into columns.' },
      { arg: '[row_delimiter]', desc: 'Optional character(s) that split text into rows.' },
      { arg: '[ignore_empty]', desc: 'TRUE to skip consecutive delimiters.' },
    ],
    examples: [
      {
        title: 'Split comma-separated tags into columns',
        formulaArgs: ['A2', '", "'],
        result: '["Excel", "Mac", "Win"]',
        explanation: 'Splits "Excel, Mac, Win" into three adjacent cells.',
      },
    ],
  },

  // --- MATH & STATS ---
  {
    name: 'SUM',
    category: 'Math & Stats',
    minVersion: 'All',
    summary: 'Adds all numbers in a range of cells.',
    syntaxArgs: ['number1', '[number2]', '...'],
    argDescriptions: [
      { arg: 'number1', desc: 'First number, cell, or range to add.' },
      { arg: '[number2]', desc: 'Additional numbers or ranges.' },
    ],
    examples: [
      {
        title: 'Sum a column range',
        formulaArgs: ['B2:B50'],
        result: '12,450',
        explanation: 'Adds all numeric values from B2 through B50. Use AutoSum shortcut to insert instantly.',
      },
    ],
    relatedShortcuts: ['fml-autosum'],
  },
  {
    name: 'SUMIFS',
    category: 'Math & Stats',
    minVersion: 'All',
    summary: 'Sums cells in a range that meet multiple criteria (e.g., Region = "West" AND Year = 2026).',
    syntaxArgs: ['sum_range', 'criteria_range1', 'criteria1', '[criteria_range2]', '[criteria2]'],
    argDescriptions: [
      { arg: 'sum_range', desc: 'The numeric range to sum.' },
      { arg: 'criteria_range1', desc: 'First range to test against criteria1.' },
      { arg: 'criteria1', desc: 'Condition such as "West", ">100", or cell ref.' },
    ],
    examples: [
      {
        title: 'Sum revenue for West region over $100',
        formulaArgs: ['D2:D100', 'B2:B100', '"West"', 'D2:D100', '">100"'],
        result: '8,200',
        explanation: 'Note that sum_range comes FIRST in SUMIFS (unlike single-condition SUMIF).',
      },
    ],
    relatedShortcuts: ['fml-abs-ref'],
  },
  {
    name: 'COUNTIFS',
    category: 'Math & Stats',
    minVersion: 'All',
    summary: 'Counts the number of cells that satisfy one or more conditions.',
    syntaxArgs: ['criteria_range1', 'criteria1', '[criteria_range2]', '[criteria2]'],
    argDescriptions: [
      { arg: 'criteria_range1', desc: 'First range to evaluate.' },
      { arg: 'criteria1', desc: 'Condition to match.' },
    ],
    examples: [
      {
        title: 'Count active users in Q4',
        formulaArgs: ['B2:B100', '"Active"', 'C2:C100', '"Q4"'],
        result: '42',
        explanation: 'Counts rows where column B is "Active" and column C is "Q4".',
      },
    ],
  },
  {
    name: 'SUBTOTAL',
    category: 'Math & Stats',
    minVersion: 'All',
    summary: 'Calculates an aggregate (SUM, AVERAGE, COUNT, etc.) while optionally ignoring hidden/filtered rows.',
    syntaxArgs: ['function_num', 'ref1', '[ref2]'],
    argDescriptions: [
      { arg: 'function_num', desc: '1-11 includes manually hidden rows; 101-111 ignores them (e.g., 109 = SUM, 103 = COUNTA).' },
      { arg: 'ref1', desc: 'Range to aggregate.' },
    ],
    examples: [
      {
        title: 'Sum only visible/filtered rows',
        formulaArgs: ['109', 'D2:D100'],
        result: '3,400',
        explanation: 'Updates dynamically as you apply AutoFilter on the table.',
      },
    ],
    relatedShortcuts: ['tbl-filter', 'sel-visible'],
  },

  // --- TEXT ---
  {
    name: 'TEXTJOIN',
    category: 'Text',
    minVersion: '2019',
    summary: 'Combines text from multiple ranges/cells using a delimiter, with an option to ignore empty cells.',
    syntaxArgs: ['delimiter', 'ignore_empty', 'text1', '[text2]'],
    argDescriptions: [
      { arg: 'delimiter', desc: 'Separator placed between each text item (e.g., ", ").' },
      { arg: 'ignore_empty', desc: 'TRUE skips blank cells; FALSE includes them.' },
      { arg: 'text1', desc: 'Cell or range of cells to join.' },
    ],
    examples: [
      {
        title: 'Join non-empty cells with commas',
        formulaArgs: ['", "', 'TRUE', 'A2:D2'],
        result: '"Alice, Bob, Carol"',
        explanation: 'Cleanly skips any empty cells in A2:D2 without leaving extra commas.',
      },
    ],
  },
  {
    name: 'TRIM',
    category: 'Text',
    minVersion: 'All',
    summary: 'Removes extra leading, trailing, and duplicate internal spaces from text.',
    syntaxArgs: ['text'],
    argDescriptions: [
      { arg: 'text', desc: 'Text string or cell reference to clean.' },
    ],
    examples: [
      {
        title: 'Clean messy imported text',
        formulaArgs: ['A2'],
        result: '"Jane Doe"',
        explanation: 'Turns "  Jane   Doe  " into "Jane Doe". Essential before VLOOKUP/XLOOKUP.',
      },
    ],
  },
  {
    name: 'TEXT',
    category: 'Text',
    minVersion: 'All',
    summary: 'Formats a number or date into a text string using a custom format code.',
    syntaxArgs: ['value', 'format_text'],
    argDescriptions: [
      { arg: 'value', desc: 'Number or date cell to format.' },
      { arg: 'format_text', desc: 'Format pattern in quotes (e.g., "yyyy-mm-dd" or "$#,##0").' },
    ],
    examples: [
      {
        title: 'Format date as Month-Year',
        formulaArgs: ['A2', '"mmm yyyy"'],
        result: '"Nov 2026"',
        explanation: 'Useful when concatenating dates into dynamic chart titles.',
      },
    ],
    relatedShortcuts: ['fmt-currency', 'fmt-date'],
  },

  // --- DATE & TIME ---
  {
    name: 'TODAY',
    category: 'Date & Time',
    minVersion: 'All',
    summary: 'Returns the current date dynamically (updates whenever the workbook recalculates).',
    syntaxArgs: [],
    argDescriptions: [],
    examples: [
      {
        title: 'Days remaining until deadline',
        formulaArgs: [],
        result: '2026-11-27',
        explanation: 'Use =B2-TODAY() to calculate days left. For a static date, use the shortcut instead.',
      },
    ],
    relatedShortcuts: ['edit-date'],
  },
  {
    name: 'EOMONTH',
    category: 'Date & Time',
    minVersion: 'All',
    summary: 'Returns the last day of the month, a specified number of months before or after a start date.',
    syntaxArgs: ['start_date', 'months'],
    argDescriptions: [
      { arg: 'start_date', desc: 'Starting date cell.' },
      { arg: 'months', desc: '0 for current month-end, 1 for next month-end, -1 for previous.' },
    ],
    examples: [
      {
        title: 'Get end of current month',
        formulaArgs: ['A2', '0'],
        result: '2026-11-30',
        explanation: 'Automatically accounts for 28/29/30/31-day months and leap years.',
      },
    ],
  },
  {
    name: 'NETWORKDAYS',
    category: 'Date & Time',
    minVersion: 'All',
    summary: 'Counts the number of whole working days (Mon–Fri) between two dates, optionally excluding holidays.',
    syntaxArgs: ['start_date', 'end_date', '[holidays]'],
    argDescriptions: [
      { arg: 'start_date', desc: 'Start date.' },
      { arg: 'end_date', desc: 'End date.' },
      { arg: '[holidays]', desc: 'Optional range of holiday dates to exclude.' },
    ],
    examples: [
      {
        title: 'Business days between two dates',
        formulaArgs: ['A2', 'B2', '$H$2:$H$10'],
        result: '21',
        explanation: 'Excludes weekends and any dates listed in H2:H10.',
      },
    ],
  },

  // --- FINANCIAL ---
  {
    name: 'PMT',
    category: 'Financial',
    minVersion: 'All',
    summary: 'Calculates the constant periodic payment for a loan based on fixed payments and interest rate.',
    syntaxArgs: ['rate', 'nper', 'pv', '[fv]', '[type]'],
    argDescriptions: [
      { arg: 'rate', desc: 'Interest rate per period (divide annual rate by 12 for monthly).' },
      { arg: 'nper', desc: 'Total number of payment periods (years * 12 for monthly).' },
      { arg: 'pv', desc: 'Present value (loan principal).' },
    ],
    examples: [
      {
        title: 'Monthly mortgage payment',
        formulaArgs: ['6%/12', '30*12', '400000'],
        result: '-$2,398.20',
        explanation: 'Returns a negative cash outflow; prefix with -PMT(...) to display as positive.',
      },
    ],
  },
  {
    name: 'XIRR',
    category: 'Financial',
    minVersion: 'All',
    summary: 'Calculates the Internal Rate of Return for a schedule of cash flows that occur on irregular dates.',
    syntaxArgs: ['values', 'dates', '[guess]'],
    argDescriptions: [
      { arg: 'values', desc: 'Series of cash flows (must include at least one negative and one positive).' },
      { arg: 'dates', desc: 'Corresponding payment dates.' },
      { arg: '[guess]', desc: 'Optional initial guess (defaults to 0.1 / 10%).' },
    ],
    examples: [
      {
        title: 'Annualized return on irregular cash flows',
        formulaArgs: ['B2:B6', 'A2:A6'],
        result: '14.2%',
        explanation: 'More accurate than IRR when investments/payouts are not evenly spaced.',
      },
    ],
  },
];
