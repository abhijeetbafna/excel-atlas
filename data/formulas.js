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

  // --- EXPANDED FORMULAS ---
  {
    name: 'XMATCH',
    category: 'Lookup & Reference',
    minVersion: '365',
    summary: 'Modern replacement for MATCH with exact match by default, wildcard support, and reverse search.',
    syntaxArgs: ['lookup_value', 'lookup_array', '[match_mode]', '[search_mode]'],
    argDescriptions: [
      { arg: 'lookup_value', desc: 'Value to search for.' },
      { arg: 'lookup_array', desc: 'Range or array to search.' },
      { arg: '[match_mode]', desc: '0 = Exact (default), -1 = Exact or next smaller, 1 = Exact or next larger.' },
    ],
    examples: [
      {
        title: 'Find last occurrence in a column',
        formulaArgs: ['"Paid"', 'C2:C100', '0', '-1'],
        result: '84',
        explanation: 'search_mode = -1 searches from bottom to top.',
      },
    ],
  },
  {
    name: 'CHOOSE',
    category: 'Lookup & Reference',
    minVersion: 'All',
    summary: 'Returns a value from a list of choices based on an index number (1, 2, 3...).',
    syntaxArgs: ['index_num', 'value1', '[value2]', '...'],
    argDescriptions: [
      { arg: 'index_num', desc: '1-based position to pick.' },
      { arg: 'value1', desc: 'First choice.' },
    ],
    examples: [
      {
        title: 'Map quarter number to label',
        formulaArgs: ['A2', '"Q1"', '"Q2"', '"Q3"', '"Q4"'],
        result: '"Q3"',
        explanation: 'Returns "Q3" when A2 is 3.',
      },
    ],
  },
  {
    name: 'AND',
    category: 'Logical',
    minVersion: 'All',
    summary: 'Returns TRUE if all given conditions are TRUE; otherwise returns FALSE.',
    syntaxArgs: ['logical1', '[logical2]', '...'],
    argDescriptions: [
      { arg: 'logical1', desc: 'First condition to test.' },
      { arg: '[logical2]', desc: 'Additional conditions.' },
    ],
    examples: [
      {
        title: 'Check two thresholds together',
        formulaArgs: ['B2>50', 'C2="Approved"'],
        result: 'TRUE',
        explanation: 'Often nested inside =IF(AND(...), ...).',
      },
    ],
  },
  {
    name: 'OR',
    category: 'Logical',
    minVersion: 'All',
    summary: 'Returns TRUE if any of the given conditions is TRUE.',
    syntaxArgs: ['logical1', '[logical2]', '...'],
    argDescriptions: [
      { arg: 'logical1', desc: 'First condition to test.' },
    ],
    examples: [
      {
        title: 'Flag weekend or holiday',
        formulaArgs: ['A2="Sat"', 'A2="Sun"'],
        result: 'TRUE',
        explanation: 'Returns TRUE if A2 is either "Sat" or "Sun".',
      },
    ],
  },
  {
    name: 'SWITCH',
    category: 'Logical',
    minVersion: '2019',
    summary: 'Evaluates an expression against a list of values and returns the matching result.',
    syntaxArgs: ['expression', 'value1', 'result1', '[default_or_value2]', '...'],
    argDescriptions: [
      { arg: 'expression', desc: 'Value or cell to match against.' },
      { arg: 'value1', desc: 'First case value.' },
      { arg: 'result1', desc: 'Result if expression equals value1.' },
    ],
    examples: [
      {
        title: 'Map status code to label',
        formulaArgs: ['A2', '1', '"Open"', '2', '"Closed"', '"Unknown"'],
        result: '"Open"',
        explanation: 'Cleaner than nested IFs when matching a single cell against exact values.',
      },
    ],
  },
  {
    name: 'SORTBY',
    category: 'Dynamic Arrays',
    minVersion: '365',
    summary: 'Sorts a range based on the values in one or more corresponding ranges (even if those columns are not in the output).',
    syntaxArgs: ['array', 'by_array1', '[sort_order1]', '...'],
    argDescriptions: [
      { arg: 'array', desc: 'Range to sort.' },
      { arg: 'by_array1', desc: 'Range to sort by.' },
      { arg: '[sort_order1]', desc: '1 = Ascending, -1 = Descending.' },
    ],
    examples: [
      {
        title: 'Sort names by score descending',
        formulaArgs: ['A2:A50', 'C2:C50', '-1'],
        result: 'Spilled list',
        explanation: 'Returns only column A, sorted by column C from highest to lowest.',
      },
    ],
  },
  {
    name: 'SEQUENCE',
    category: 'Dynamic Arrays',
    minVersion: '365',
    summary: 'Generates a dynamic array of sequential numbers across rows and/or columns.',
    syntaxArgs: ['rows', '[columns]', '[start]', '[step]'],
    argDescriptions: [
      { arg: 'rows', desc: 'Number of rows to generate.' },
      { arg: '[columns]', desc: 'Number of columns (default 1).' },
      { arg: '[start]', desc: 'Starting number (default 1).' },
      { arg: '[step]', desc: 'Increment per value (default 1).' },
    ],
    examples: [
      {
        title: 'Generate numbers 1 to 10',
        formulaArgs: ['10'],
        result: '[1, 2, ..., 10]',
        explanation: 'Instantly creates an auto-numbered list.',
      },
    ],
  },
  {
    name: 'VSTACK',
    category: 'Dynamic Arrays',
    minVersion: '365',
    summary: 'Appends multiple ranges or arrays vertically into a single combined table.',
    syntaxArgs: ['array1', '[array2]', '...'],
    argDescriptions: [
      { arg: 'array1', desc: 'First range to stack.' },
      { arg: '[array2]', desc: 'Second range to append below array1.' },
    ],
    examples: [
      {
        title: 'Combine Q1 and Q2 tables',
        formulaArgs: ['Q1!A2:D50', 'Q2!A2:D50'],
        result: 'Combined table',
        explanation: 'Stacks Q2 rows directly beneath Q1 rows dynamically.',
      },
    ],
  },
  {
    name: 'AVERAGE',
    category: 'Math & Stats',
    minVersion: 'All',
    summary: 'Calculates the arithmetic mean of numbers in a range.',
    syntaxArgs: ['number1', '[number2]', '...'],
    argDescriptions: [
      { arg: 'number1', desc: 'First number or range.' },
    ],
    examples: [
      {
        title: 'Average sales',
        formulaArgs: ['C2:C50'],
        result: '650.00',
        explanation: 'Ignores blank cells and text automatically.',
      },
    ],
  },
  {
    name: 'COUNT',
    category: 'Math & Stats',
    minVersion: 'All',
    summary: 'Counts the number of cells in a range that contain numbers.',
    syntaxArgs: ['value1', '[value2]', '...'],
    argDescriptions: [
      { arg: 'value1', desc: 'Range or value to count.' },
    ],
    examples: [
      {
        title: 'Count numeric entries',
        formulaArgs: ['C2:C100'],
        result: '98',
        explanation: 'Use COUNTA() instead if you want to count text cells too.',
      },
    ],
  },
  {
    name: 'COUNTA',
    category: 'Math & Stats',
    minVersion: 'All',
    summary: 'Counts the number of non-empty cells in a range (numbers, text, or errors).',
    syntaxArgs: ['value1', '[value2]', '...'],
    argDescriptions: [
      { arg: 'value1', desc: 'Range to count non-blank cells.' },
    ],
    examples: [
      {
        title: 'Count filled rows',
        formulaArgs: ['A2:A100'],
        result: '99',
        explanation: 'Counts every cell that is not completely empty.',
      },
    ],
  },
  {
    name: 'ROUND',
    category: 'Math & Stats',
    minVersion: 'All',
    summary: 'Rounds a number to a specified number of decimal places.',
    syntaxArgs: ['number', 'num_digits'],
    argDescriptions: [
      { arg: 'number', desc: 'Value or formula to round.' },
      { arg: 'num_digits', desc: 'Decimal places (0 = nearest integer, -3 = nearest thousand).' },
    ],
    examples: [
      {
        title: 'Round currency to 2 decimals',
        formulaArgs: ['A2*1.0825', '2'],
        result: '108.25',
        explanation: 'Prevents floating-point display/sum mismatches in financial models.',
      },
    ],
  },
  {
    name: 'MAXIFS',
    category: 'Math & Stats',
    minVersion: '2019',
    summary: 'Returns the maximum value among cells specified by one or more criteria.',
    syntaxArgs: ['max_range', 'criteria_range1', 'criteria1', '...'],
    argDescriptions: [
      { arg: 'max_range', desc: 'Numeric range to find the maximum in.' },
      { arg: 'criteria_range1', desc: 'Range to test against criteria1.' },
      { arg: 'criteria1', desc: 'Condition to match.' },
    ],
    examples: [
      {
        title: 'Highest sale in East region',
        formulaArgs: ['C2:C100', 'B2:B100', '"East"'],
        result: '1,200',
        explanation: 'Finds the max in column C where column B equals "East".',
      },
    ],
  },
  {
    name: 'LEFT',
    category: 'Text',
    minVersion: 'All',
    summary: 'Extracts a specified number of characters from the start (left) of a text string.',
    syntaxArgs: ['text', '[num_chars]'],
    argDescriptions: [
      { arg: 'text', desc: 'Text string or cell.' },
      { arg: '[num_chars]', desc: 'Number of characters to extract (default 1).' },
    ],
    examples: [
      {
        title: 'Extract 3-letter country code',
        formulaArgs: ['A2', '3'],
        result: '"USA"',
        explanation: 'Returns the first 3 characters of A2.',
      },
    ],
  },
  {
    name: 'RIGHT',
    category: 'Text',
    minVersion: 'All',
    summary: 'Extracts a specified number of characters from the end (right) of a text string.',
    syntaxArgs: ['text', '[num_chars]'],
    argDescriptions: [
      { arg: 'text', desc: 'Text string or cell.' },
      { arg: '[num_chars]', desc: 'Number of characters to extract (default 1).' },
    ],
    examples: [
      {
        title: 'Extract last 4 digits',
        formulaArgs: ['A2', '4'],
        result: '"2026"',
        explanation: 'Returns the rightmost 4 characters of A2.',
      },
    ],
  },
  {
    name: 'MID',
    category: 'Text',
    minVersion: 'All',
    summary: 'Extracts a substring from the middle of a text string given a start position and length.',
    syntaxArgs: ['text', 'start_num', 'num_chars'],
    argDescriptions: [
      { arg: 'text', desc: 'Source text.' },
      { arg: 'start_num', desc: '1-based starting character position.' },
      { arg: 'num_chars', desc: 'Number of characters to extract.' },
    ],
    examples: [
      {
        title: 'Extract middle code',
        formulaArgs: ['"INV-2026-99"', '5', '4'],
        result: '"2026"',
        explanation: 'Starts at character 5 and extracts 4 characters.',
      },
    ],
  },
  {
    name: 'SUBSTITUTE',
    category: 'Text',
    minVersion: 'All',
    summary: 'Replaces occurrences of old text with new text inside a string.',
    syntaxArgs: ['text', 'old_text', 'new_text', '[instance_num]'],
    argDescriptions: [
      { arg: 'text', desc: 'Source text.' },
      { arg: 'old_text', desc: 'Substring to replace.' },
      { arg: 'new_text', desc: 'Replacement text.' },
    ],
    examples: [
      {
        title: 'Remove dashes from phone/ID',
        formulaArgs: ['A2', '"-"', '""'],
        result: '"5551234"',
        explanation: 'Replaces every "-" with an empty string.',
      },
    ],
  },
  {
    name: 'NOW',
    category: 'Date & Time',
    minVersion: 'All',
    summary: 'Returns the current date and time dynamically.',
    syntaxArgs: [],
    argDescriptions: [],
    examples: [
      {
        title: 'Current timestamp',
        formulaArgs: [],
        result: '2026-11-27 22:30',
        explanation: 'Updates on workbook recalculation. Use Ctrl+Shift+; (Win) or Cmd+; (Mac) for a static timestamp.',
      },
    ],
    relatedShortcuts: ['edit-time'],
  },
  {
    name: 'DATE',
    category: 'Date & Time',
    minVersion: 'All',
    summary: 'Constructs a valid Excel date from separate year, month, and day numbers.',
    syntaxArgs: ['year', 'month', 'day'],
    argDescriptions: [
      { arg: 'year', desc: '4-digit year.' },
      { arg: 'month', desc: 'Month number (1–12).' },
      { arg: 'day', desc: 'Day number (1–31).' },
    ],
    examples: [
      {
        title: 'Build date from columns',
        formulaArgs: ['A2', 'B2', 'C2'],
        result: '2026-11-27',
        explanation: 'Safely creates a real date value for sorting and date math.',
      },
    ],
  },
  {
    name: 'EDATE',
    category: 'Date & Time',
    minVersion: 'All',
    summary: 'Returns the date that is a specified number of months before or after a start date.',
    syntaxArgs: ['start_date', 'months'],
    argDescriptions: [
      { arg: 'start_date', desc: 'Initial date.' },
      { arg: 'months', desc: 'Positive for future months, negative for past months.' },
    ],
    examples: [
      {
        title: 'Add 6 months to contract start',
        formulaArgs: ['A2', '6'],
        result: '2027-05-27',
        explanation: 'Great for subscription renewals and maturity dates.',
      },
    ],
  },
  {
    name: 'NPV',
    category: 'Financial',
    minVersion: 'All',
    summary: 'Calculates the Net Present Value of an investment using a discount rate and a series of future cash flows.',
    syntaxArgs: ['rate', 'value1', '[value2]', '...'],
    argDescriptions: [
      { arg: 'rate', desc: 'Discount rate over one period.' },
      { arg: 'value1', desc: 'Cash flow at period 1 (add initial period-0 outlay outside NPV!).' },
    ],
    examples: [
      {
        title: 'Net Present Value with Year-0 cost in B2',
        formulaArgs: ['10%', 'C2:F2'],
        result: '$14,250',
        explanation: 'In Excel, always write =B2 + NPV(10%, C2:F2) since NPV starts discounting at period 1.',
      },
    ],
  },

  // --- BASIC & ESSENTIAL FORMULAS ---
  {
    name: 'SUMIF',
    category: 'Math & Stats',
    minVersion: 'All',
    summary: 'Sums cells in a range that meet a single condition.',
    syntaxArgs: ['range', 'criteria', '[sum_range]'],
    argDescriptions: [
      { arg: 'range', desc: 'Range to evaluate against criteria.' },
      { arg: 'criteria', desc: 'Condition (e.g., "East", ">100").' },
      { arg: '[sum_range]', desc: 'Optional range to sum (defaults to range).' },
    ],
    examples: [
      {
        title: 'Sum sales for East region',
        formulaArgs: ['B2:B50', '"East"', 'C2:C50'],
        result: '4,850',
        explanation: 'Sums C2:C50 wherever B2:B50 equals "East".',
      },
    ],
  },
  {
    name: 'COUNTIF',
    category: 'Math & Stats',
    minVersion: 'All',
    summary: 'Counts the number of cells within a range that meet a single condition.',
    syntaxArgs: ['range', 'criteria'],
    argDescriptions: [
      { arg: 'range', desc: 'Range of cells to count.' },
      { arg: 'criteria', desc: 'Condition (e.g., ">50", "Completed").' },
    ],
    examples: [
      {
        title: 'Count orders over $500',
        formulaArgs: ['C2:C100', '">500"'],
        result: '18',
        explanation: 'Counts cells in C2:C100 greater than 500.',
      },
    ],
  },
  {
    name: 'AVERAGEIF',
    category: 'Math & Stats',
    minVersion: 'All',
    summary: 'Calculates the average of cells in a range that meet a single condition.',
    syntaxArgs: ['range', 'criteria', '[average_range]'],
    argDescriptions: [
      { arg: 'range', desc: 'Range to test against criteria.' },
      { arg: 'criteria', desc: 'Condition to match.' },
      { arg: '[average_range]', desc: 'Cells to average (defaults to range).' },
    ],
    examples: [
      {
        title: 'Average West region sales',
        formulaArgs: ['B2:B50', '"West"', 'C2:C50'],
        result: '625.00',
        explanation: 'Averages C2:C50 where column B is "West".',
      },
    ],
  },
  {
    name: 'MIN',
    category: 'Math & Stats',
    minVersion: 'All',
    summary: 'Returns the smallest numeric value in a set of values or range.',
    syntaxArgs: ['number1', '[number2]', '...'],
    argDescriptions: [
      { arg: 'number1', desc: 'First number or range.' },
    ],
    examples: [
      {
        title: 'Lowest price in range',
        formulaArgs: ['C2:C100'],
        result: '12.50',
        explanation: 'Ignores text and empty cells.',
      },
    ],
  },
  {
    name: 'MAX',
    category: 'Math & Stats',
    minVersion: 'All',
    summary: 'Returns the largest numeric value in a set of values or range.',
    syntaxArgs: ['number1', '[number2]', '...'],
    argDescriptions: [
      { arg: 'number1', desc: 'First number or range.' },
    ],
    examples: [
      {
        title: 'Highest score in range',
        formulaArgs: ['C2:C100'],
        result: '98.5',
        explanation: 'Ignores text and empty cells.',
      },
    ],
  },
  {
    name: 'ABS',
    category: 'Math & Stats',
    minVersion: 'All',
    summary: 'Returns the absolute (non-negative) value of a number.',
    syntaxArgs: ['number'],
    argDescriptions: [
      { arg: 'number', desc: 'Numeric value or cell reference.' },
    ],
    examples: [
      {
        title: 'Absolute variance',
        formulaArgs: ['A2-B2'],
        result: '150',
        explanation: 'Converts -150 to 150.',
      },
    ],
  },
  {
    name: 'MOD',
    category: 'Math & Stats',
    minVersion: 'All',
    summary: 'Returns the remainder after a number is divided by a divisor.',
    syntaxArgs: ['number', 'divisor'],
    argDescriptions: [
      { arg: 'number', desc: 'Dividend.' },
      { arg: 'divisor', desc: 'Divisor.' },
    ],
    examples: [
      {
        title: 'Check if row/number is even',
        formulaArgs: ['A2', '2'],
        result: '0',
        explanation: 'Returns 0 for even numbers, 1 for odd numbers.',
      },
    ],
  },
  {
    name: 'RANDBETWEEN',
    category: 'Math & Stats',
    minVersion: 'All',
    summary: 'Generates a random integer between the bottom and top bounds (inclusive).',
    syntaxArgs: ['bottom', 'top'],
    argDescriptions: [
      { arg: 'bottom', desc: 'Smallest integer.' },
      { arg: 'top', desc: 'Largest integer.' },
    ],
    examples: [
      {
        title: 'Random test score 1–100',
        formulaArgs: ['1', '100'],
        result: '73',
        explanation: 'Recalculates on every edit; paste values to freeze.',
      },
    ],
  },
  {
    name: 'HLOOKUP',
    category: 'Lookup & Reference',
    minVersion: 'All',
    summary: 'Searches the top row of a table and returns a value in the same column from a specified row.',
    syntaxArgs: ['lookup_value', 'table_array', 'row_index_num', '[range_lookup]'],
    argDescriptions: [
      { arg: 'lookup_value', desc: 'Value to find in row 1 of table_array.' },
      { arg: 'table_array', desc: 'Table range.' },
      { arg: 'row_index_num', desc: '1-based row number to return.' },
      { arg: '[range_lookup]', desc: 'FALSE for exact match.' },
    ],
    examples: [
      {
        title: 'Horizontal quarter lookup',
        formulaArgs: ['"Q3"', 'A1:E4', '3', 'FALSE'],
        result: '4,200',
        explanation: 'Use XLOOKUP instead in Excel 365 for both vertical and horizontal lookups.',
      },
    ],
  },
  {
    name: 'OFFSET',
    category: 'Lookup & Reference',
    minVersion: 'All',
    summary: 'Returns a reference to a range that is a specified number of rows and columns from a starting cell.',
    syntaxArgs: ['reference', 'rows', 'cols', '[height]', '[width]'],
    argDescriptions: [
      { arg: 'reference', desc: 'Starting cell or range.' },
      { arg: 'rows', desc: 'Rows to move down (negative = up).' },
      { arg: 'cols', desc: 'Columns to move right (negative = left).' },
    ],
    examples: [
      {
        title: 'Value 2 rows below and 1 column right of A1',
        formulaArgs: ['A1', '2', '1'],
        result: 'Cell B3 value',
        explanation: 'Useful for dynamic rolling ranges, though volatile on large sheets.',
      },
    ],
  },
  {
    name: 'ROW',
    category: 'Lookup & Reference',
    minVersion: 'All',
    summary: 'Returns the row number of a cell reference (or the current cell if omitted).',
    syntaxArgs: ['[reference]'],
    argDescriptions: [
      { arg: '[reference]', desc: 'Optional cell or range.' },
    ],
    examples: [
      {
        title: 'Auto-number rows starting at 1',
        formulaArgs: [],
        result: '1',
        explanation: 'Write =ROW()-1 in row 2 for a sequential ID.',
      },
    ],
  },
  {
    name: 'COLUMN',
    category: 'Lookup & Reference',
    minVersion: 'All',
    summary: 'Returns the column number of a reference (A=1, B=2, etc.).',
    syntaxArgs: ['[reference]'],
    argDescriptions: [
      { arg: '[reference]', desc: 'Optional cell or range.' },
    ],
    examples: [
      {
        title: 'Get column index of D1',
        formulaArgs: ['D1'],
        result: '4',
        explanation: 'Helpful inside VLOOKUP col_index_num when dragging across columns.',
      },
    ],
  },
  {
    name: 'NOT',
    category: 'Logical',
    minVersion: 'All',
    summary: 'Reverses a boolean value: TRUE becomes FALSE, and FALSE becomes TRUE.',
    syntaxArgs: ['logical'],
    argDescriptions: [
      { arg: 'logical', desc: 'Expression that evaluates to TRUE or FALSE.' },
    ],
    examples: [
      {
        title: 'Check cell is not empty',
        formulaArgs: ['ISBLANK(A2)'],
        result: 'TRUE',
        explanation: 'Returns TRUE when A2 has content.',
      },
    ],
  },
  {
    name: 'ISBLANK',
    category: 'Logical',
    minVersion: 'All',
    summary: 'Returns TRUE if the referenced cell is completely empty.',
    syntaxArgs: ['value'],
    argDescriptions: [
      { arg: 'value', desc: 'Cell reference to check.' },
    ],
    examples: [
      {
        title: 'Leave output blank if input is empty',
        formulaArgs: ['A2'],
        result: 'FALSE',
        explanation: 'Commonly used in =IF(ISBLANK(A2), "", A2*2).',
      },
    ],
  },
  {
    name: 'ISNUMBER',
    category: 'Logical',
    minVersion: 'All',
    summary: 'Returns TRUE if the value is a number (including dates/times in Excel).',
    syntaxArgs: ['value'],
    argDescriptions: [
      { arg: 'value', desc: 'Cell or expression to test.' },
    ],
    examples: [
      {
        title: 'Check if text contains a substring',
        formulaArgs: ['SEARCH("pro", A2)'],
        result: 'TRUE',
        explanation: 'Pairing ISNUMBER(SEARCH(...)) is the classic way to do case-insensitive "contains" checks.',
      },
    ],
  },
  {
    name: 'LEN',
    category: 'Text',
    minVersion: 'All',
    summary: 'Returns the total number of characters in a text string (including spaces).',
    syntaxArgs: ['text'],
    argDescriptions: [
      { arg: 'text', desc: 'Text string or cell.' },
    ],
    examples: [
      {
        title: 'Check character count',
        formulaArgs: ['A2'],
        result: '11',
        explanation: 'Useful for validating IDs, zip codes, or character limits.',
      },
    ],
  },
  {
    name: 'LOWER',
    category: 'Text',
    minVersion: 'All',
    summary: 'Converts all uppercase letters in a text string to lowercase.',
    syntaxArgs: ['text'],
    argDescriptions: [
      { arg: 'text', desc: 'Text to convert.' },
    ],
    examples: [
      {
        title: 'Normalize email address',
        formulaArgs: ['A2'],
        result: '"user@example.com"',
        explanation: 'Standardizes mixed-case emails.',
      },
    ],
  },
  {
    name: 'UPPER',
    category: 'Text',
    minVersion: 'All',
    summary: 'Converts all lowercase letters in a text string to uppercase.',
    syntaxArgs: ['text'],
    argDescriptions: [
      { arg: 'text', desc: 'Text to convert.' },
    ],
    examples: [
      {
        title: 'Standardize SKU code',
        formulaArgs: ['A2'],
        result: '"SKU-104"',
        explanation: 'Turns "sku-104" into "SKU-104".',
      },
    ],
  },
  {
    name: 'PROPER',
    category: 'Text',
    minVersion: 'All',
    summary: 'Capitalizes the first letter of each word in a text string (Title Case).',
    syntaxArgs: ['text'],
    argDescriptions: [
      { arg: 'text', desc: 'Text to capitalize.' },
    ],
    examples: [
      {
        title: 'Format person name',
        formulaArgs: ['"jane doe"'],
        result: '"Jane Doe"',
        explanation: 'Cleans ALL-CAPS or lowercase imported names.',
      },
    ],
  },
  {
    name: 'CONCAT',
    category: 'Text',
    minVersion: '2019',
    summary: 'Joins text from multiple cells or ranges into a single string (modern replacement for CONCATENATE).',
    syntaxArgs: ['text1', '[text2]', '...'],
    argDescriptions: [
      { arg: 'text1', desc: 'First text item or range.' },
    ],
    examples: [
      {
        title: 'Combine first and last name',
        formulaArgs: ['A2', '" "', 'B2'],
        result: '"Jane Doe"',
        explanation: 'Use TEXTJOIN if you need a delimiter between many cells.',
      },
    ],
  },
  {
    name: 'FIND',
    category: 'Text',
    minVersion: 'All',
    summary: 'Finds the starting position of a substring inside text (case-sensitive).',
    syntaxArgs: ['find_text', 'within_text', '[start_num]'],
    argDescriptions: [
      { arg: 'find_text', desc: 'Substring to find.' },
      { arg: 'within_text', desc: 'Text to search inside.' },
    ],
    examples: [
      {
        title: 'Find position of @ in email',
        formulaArgs: ['"@"' , 'A2'],
        result: '5',
        explanation: 'Combine with LEFT(A2, FIND("@", A2)-1) to extract the username.',
      },
    ],
  },
  {
    name: 'YEAR',
    category: 'Date & Time',
    minVersion: 'All',
    summary: 'Extracts the 4-digit year from a date.',
    syntaxArgs: ['serial_number'],
    argDescriptions: [
      { arg: 'serial_number', desc: 'Date cell.' },
    ],
    examples: [
      {
        title: 'Extract year from date',
        formulaArgs: ['A2'],
        result: '2026',
        explanation: 'Returns 2026 from 2026-11-27.',
      },
    ],
  },
  {
    name: 'MONTH',
    category: 'Date & Time',
    minVersion: 'All',
    summary: 'Extracts the month number (1–12) from a date.',
    syntaxArgs: ['serial_number'],
    argDescriptions: [
      { arg: 'serial_number', desc: 'Date cell.' },
    ],
    examples: [
      {
        title: 'Extract month number',
        formulaArgs: ['A2'],
        result: '11',
        explanation: 'Returns 11 for November.',
      },
    ],
  },
  {
    name: 'DAY',
    category: 'Date & Time',
    minVersion: 'All',
    summary: 'Extracts the day of the month (1–31) from a date.',
    syntaxArgs: ['serial_number'],
    argDescriptions: [
      { arg: 'serial_number', desc: 'Date cell.' },
    ],
    examples: [
      {
        title: 'Extract day of month',
        formulaArgs: ['A2'],
        result: '27',
        explanation: 'Returns 27 from 2026-11-27.',
      },
    ],
  },
  {
    name: 'WORKDAY',
    category: 'Date & Time',
    minVersion: 'All',
    summary: 'Returns a date that is a specified number of working days before or after a start date.',
    syntaxArgs: ['start_date', 'days', '[holidays]'],
    argDescriptions: [
      { arg: 'start_date', desc: 'Starting date.' },
      { arg: 'days', desc: 'Working days to add (skips Sat/Sun).' },
      { arg: '[holidays]', desc: 'Optional range of holiday dates to skip.' },
    ],
    examples: [
      {
        title: 'SLA due date 5 business days out',
        formulaArgs: ['A2', '5'],
        result: '2026-12-04',
        explanation: 'Automatically skips weekends.',
      },
    ],
  },
  {
    name: 'IRR',
    category: 'Financial',
    minVersion: 'All',
    summary: 'Calculates the Internal Rate of Return for a series of periodic cash flows.',
    syntaxArgs: ['values', '[guess]'],
    argDescriptions: [
      { arg: 'values', desc: 'Range containing both negative outlays and positive inflows.' },
    ],
    examples: [
      {
        title: 'Project IRR over 5 periods',
        formulaArgs: ['B2:B7'],
        result: '16.4%',
        explanation: 'Use XIRR when cash flows occur on irregular dates.',
      },
    ],
  },

  // --- PHASE 4A EXPANSION: MODERN 365 & CLASSIC ESSENTIALS ---
  {
    name: 'LAMBDA',
    category: 'Logical',
    minVersion: '365',
    summary: 'Creates a custom, reusable function in Excel without VBA/macros using standard formula syntax.',
    syntaxArgs: ['[parameter1]', '...', 'calculation'],
    argDescriptions: [
      { arg: '[parameter1]', desc: 'Input variable name passed into the function.' },
      { arg: 'calculation', desc: 'Formula expression executed using the parameters.' },
    ],
    examples: [
      {
        title: 'Test a margin % LAMBDA inline',
        formulaArgs: ['rev', 'cost', '(rev-cost)/rev'],
        result: '0.35',
        explanation: 'Define in Name Manager as Margin, then call =Margin(B2, C2).',
      },
    ],
  },
  {
    name: 'TEXTBEFORE',
    category: 'Text',
    minVersion: '365',
    summary: 'Extracts all text that occurs before a specified delimiter.',
    syntaxArgs: ['text', 'delimiter', '[instance_num]', '[match_mode]'],
    argDescriptions: [
      { arg: 'text', desc: 'Source text string.' },
      { arg: 'delimiter', desc: 'Character or substring to stop before.' },
    ],
    examples: [
      {
        title: 'Extract username before @ in email',
        formulaArgs: ['A2', '"@"'],
        result: '"jane.doe"',
        explanation: 'Much cleaner than LEFT(A2, FIND("@", A2)-1).',
      },
    ],
  },
  {
    name: 'TEXTAFTER',
    category: 'Text',
    minVersion: '365',
    summary: 'Extracts all text that occurs after a specified delimiter.',
    syntaxArgs: ['text', 'delimiter', '[instance_num]', '[match_mode]'],
    argDescriptions: [
      { arg: 'text', desc: 'Source text string.' },
      { arg: 'delimiter', desc: 'Character or substring to start after.' },
    ],
    examples: [
      {
        title: 'Extract domain after @ in email',
        formulaArgs: ['A2', '"@"'],
        result: '"company.com"',
        explanation: 'Returns everything after "@".',
      },
    ],
  },
  {
    name: 'HSTACK',
    category: 'Dynamic Arrays',
    minVersion: '365',
    summary: 'Appends multiple ranges or arrays horizontally side-by-side.',
    syntaxArgs: ['array1', '[array2]', '...'],
    argDescriptions: [
      { arg: 'array1', desc: 'Leftmost range.' },
      { arg: '[array2]', desc: 'Range to place to the right of array1.' },
    ],
    examples: [
      {
        title: 'Combine Product and Sales columns',
        formulaArgs: ['A2:A10', 'D2:D10'],
        result: '2-column array',
        explanation: 'Combines non-adjacent columns into one spilled table.',
      },
    ],
  },
  {
    name: 'TAKE',
    category: 'Dynamic Arrays',
    minVersion: '365',
    summary: 'Returns a specified number of contiguous rows or columns from the start or end of an array.',
    syntaxArgs: ['array', 'rows', '[columns]'],
    argDescriptions: [
      { arg: 'array', desc: 'Source range or array.' },
      { arg: 'rows', desc: 'Positive = from top; negative = from bottom.' },
    ],
    examples: [
      {
        title: 'Top 5 rows of a sorted table',
        formulaArgs: ['SORT(A2:D50, 3, -1)', '5'],
        result: 'Top 5 rows',
        explanation: 'Use -5 to get the bottom 5 rows.',
      },
    ],
  },
  {
    name: 'DROP',
    category: 'Dynamic Arrays',
    minVersion: '365',
    summary: 'Excludes a specified number of rows or columns from the start or end of an array.',
    syntaxArgs: ['array', 'rows', '[columns]'],
    argDescriptions: [
      { arg: 'array', desc: 'Source range or array.' },
      { arg: 'rows', desc: 'Positive = drop from top; negative = drop from bottom.' },
    ],
    examples: [
      {
        title: 'Skip header row of a table',
        formulaArgs: ['A1:D50', '1'],
        result: 'Data rows only',
        explanation: 'Useful before VSTACK when combining sheets with headers.',
      },
    ],
  },
  {
    name: 'TOCOL',
    category: 'Dynamic Arrays',
    minVersion: '365',
    summary: 'Transforms a 2D range/grid into a single vertical column.',
    syntaxArgs: ['array', '[ignore]', '[scan_by_column]'],
    argDescriptions: [
      { arg: 'array', desc: '2D range to flatten.' },
      { arg: '[ignore]', desc: '0 = Keep all, 1 = Ignore blanks, 2 = Ignore errors, 3 = Ignore both.' },
    ],
    examples: [
      {
        title: 'Flatten a grid ignoring blanks',
        formulaArgs: ['A2:D10', '1'],
        result: 'Single column list',
        explanation: 'Great for feeding multi-column tags into UNIQUE().',
      },
    ],
  },
  {
    name: 'SUMPRODUCT',
    category: 'Math & Stats',
    minVersion: 'All',
    summary: 'Multiplies corresponding elements in arrays and returns the sum of those products (great for weighted averages).',
    syntaxArgs: ['array1', '[array2]', '...'],
    argDescriptions: [
      { arg: 'array1', desc: 'First range of numbers.' },
      { arg: '[array2]', desc: 'Second range of matching dimensions.' },
    ],
    examples: [
      {
        title: 'Total revenue from Qty * Price without helper column',
        formulaArgs: ['B2:B50', 'C2:C50'],
        result: '24,600',
        explanation: 'Multiplies each row’s Qty by Price and sums the total.',
      },
    ],
  },
  {
    name: 'AGGREGATE',
    category: 'Math & Stats',
    minVersion: 'All',
    summary: 'Applies an aggregate function (SUM, AVERAGE, LARGE, etc.) with options to ignore hidden rows AND errors.',
    syntaxArgs: ['function_num', 'options', 'ref1', '[k]'],
    argDescriptions: [
      { arg: 'function_num', desc: '9 = SUM, 1 = AVERAGE, 14 = LARGE, 15 = SMALL.' },
      { arg: 'options', desc: '6 = Ignore error values; 7 = Ignore hidden rows and errors.' },
      { arg: 'ref1', desc: 'Range to aggregate.' },
    ],
    examples: [
      {
        title: 'Sum range while ignoring #N/A or #DIV/0! errors',
        formulaArgs: ['9', '6', 'C2:C100'],
        result: '15,200',
        explanation: 'Prevents a single error cell from breaking your total.',
      },
    ],
  },
  {
    name: 'COUNTBLANK',
    category: 'Math & Stats',
    minVersion: 'All',
    summary: 'Counts the number of empty cells in a specified range.',
    syntaxArgs: ['range'],
    argDescriptions: [
      { arg: 'range', desc: 'Range to check for blanks.' },
    ],
    examples: [
      {
        title: 'Count missing entries',
        formulaArgs: ['B2:B100'],
        result: '4',
        explanation: 'Counts empty cells (including cells returning "").',
      },
    ],
  },
  {
    name: 'AVERAGEIFS',
    category: 'Math & Stats',
    minVersion: 'All',
    summary: 'Averages cells that meet multiple conditions.',
    syntaxArgs: ['average_range', 'criteria_range1', 'criteria1', '...'],
    argDescriptions: [
      { arg: 'average_range', desc: 'Numeric range to average.' },
      { arg: 'criteria_range1', desc: 'First criteria range.' },
      { arg: 'criteria1', desc: 'First condition.' },
    ],
    examples: [
      {
        title: 'Average sales in West over $100',
        formulaArgs: ['C2:C100', 'B2:B100', '"West"', 'C2:C100', '">100"'],
        result: '720',
        explanation: 'Note average_range comes first.',
      },
    ],
  },
  {
    name: 'MINIFS',
    category: 'Math & Stats',
    minVersion: '2019',
    summary: 'Returns the minimum value among cells specified by one or more criteria.',
    syntaxArgs: ['min_range', 'criteria_range1', 'criteria1', '...'],
    argDescriptions: [
      { arg: 'min_range', desc: 'Numeric range to find the minimum in.' },
      { arg: 'criteria_range1', desc: 'Criteria range.' },
      { arg: 'criteria1', desc: 'Condition.' },
    ],
    examples: [
      {
        title: 'Lowest price in Electronics',
        formulaArgs: ['C2:C100', 'B2:B100', '"Electronics"'],
        result: '19.99',
        explanation: 'Finds the smallest value in C matching "Electronics" in B.',
      },
    ],
  },
  {
    name: 'INT',
    category: 'Math & Stats',
    minVersion: 'All',
    summary: 'Rounds a number down to the nearest integer.',
    syntaxArgs: ['number'],
    argDescriptions: [
      { arg: 'number', desc: 'Numeric value.' },
    ],
    examples: [
      {
        title: 'Extract whole integer part',
        formulaArgs: ['8.9'],
        result: '8',
        explanation: 'Always rounds down toward negative infinity.',
      },
    ],
  },
  {
    name: 'SQRT',
    category: 'Math & Stats',
    minVersion: 'All',
    summary: 'Returns the positive square root of a number.',
    syntaxArgs: ['number'],
    argDescriptions: [
      { arg: 'number', desc: 'Non-negative number.' },
    ],
    examples: [
      {
        title: 'Square root of 144',
        formulaArgs: ['144'],
        result: '12',
        explanation: 'Returns #NUM! for negative numbers.',
      },
    ],
  },
  {
    name: 'POWER',
    category: 'Math & Stats',
    minVersion: 'All',
    summary: 'Returns the result of a number raised to a power.',
    syntaxArgs: ['number', 'power'],
    argDescriptions: [
      { arg: 'number', desc: 'Base number.' },
      { arg: 'power', desc: 'Exponent.' },
    ],
    examples: [
      {
        title: 'Calculate 2 to the 8th power',
        formulaArgs: ['2', '8'],
        result: '256',
        explanation: 'Equivalent to =2^8.',
      },
    ],
  },
  {
    name: 'DATEDIF',
    category: 'Date & Time',
    minVersion: 'All',
    summary: 'Calculates the number of days, months, or complete years between two dates.',
    syntaxArgs: ['start_date', 'end_date', 'unit'],
    argDescriptions: [
      { arg: 'start_date', desc: 'Earlier date.' },
      { arg: 'end_date', desc: 'Later date.' },
      { arg: 'unit', desc: '"Y" = years, "M" = months, "D" = days.' },
    ],
    examples: [
      {
        title: 'Calculate age or tenure in years',
        formulaArgs: ['A2', 'TODAY()', '"Y"'],
        result: '5',
        explanation: 'Note: DATEDIF does not appear in Excel autocomplete, but works in all versions.',
      },
    ],
  },
  {
    name: 'WEEKDAY',
    category: 'Date & Time',
    minVersion: 'All',
    summary: 'Returns the day of the week as a number (1 to 7) for a given date.',
    syntaxArgs: ['serial_number', '[return_type]'],
    argDescriptions: [
      { arg: 'serial_number', desc: 'Date cell.' },
      { arg: '[return_type]', desc: '1 = Sun–Sat (default), 2 = Mon (1) – Sun (7).' },
    ],
    examples: [
      {
        title: 'Check if date is a weekend (Mon=1..Sun=7)',
        formulaArgs: ['A2', '2'],
        result: '5',
        explanation: 'Use =WEEKDAY(A2, 2)>5 to flag Saturday/Sunday.',
      },
    ],
  },
  {
    name: 'SEARCH',
    category: 'Text',
    minVersion: 'All',
    summary: 'Finds the position of a substring inside text (case-insensitive, supports wildcards * and ?).',
    syntaxArgs: ['find_text', 'within_text', '[start_num]'],
    argDescriptions: [
      { arg: 'find_text', desc: 'Substring to search for.' },
      { arg: 'within_text', desc: 'Text to search inside.' },
    ],
    examples: [
      {
        title: 'Case-insensitive position lookup',
        formulaArgs: ['"excel"', '"Microsoft Excel"'],
        result: '11',
        explanation: 'Unlike FIND(), SEARCH() ignores uppercase/lowercase.',
      },
    ],
  },
  {
    name: 'VALUE',
    category: 'Text',
    minVersion: 'All',
    summary: 'Converts a text string that represents a number into an actual numeric value.',
    syntaxArgs: ['text'],
    argDescriptions: [
      { arg: 'text', desc: 'Text string containing digits/number.' },
    ],
    examples: [
      {
        title: 'Convert text "1250" to number 1250',
        formulaArgs: ['A2'],
        result: '1250',
        explanation: 'Fixes #N/A or SUM() skipping numbers imported as text.',
      },
    ],
  },
  {
    name: 'REPT',
    category: 'Text',
    minVersion: 'All',
    summary: 'Repeats a text string a given number of times (great for quick in-cell bar charts).',
    syntaxArgs: ['text', 'number_times'],
    argDescriptions: [
      { arg: 'text', desc: 'Character or text to repeat.' },
      { arg: 'number_times', desc: 'Number of repetitions.' },
    ],
    examples: [
      {
        title: 'In-cell progress bar',
        formulaArgs: ['"█"', '5'],
        result: '"█████"',
        explanation: 'Creates lightweight visual sparkbars inside cells.',
      },
    ],
  },
  {
    name: 'ISERROR',
    category: 'Logical',
    minVersion: 'All',
    summary: 'Returns TRUE if a cell or expression evaluates to any Excel error (#N/A, #VALUE!, #DIV/0!, etc.).',
    syntaxArgs: ['value'],
    argDescriptions: [
      { arg: 'value', desc: 'Cell or expression to test.' },
    ],
    examples: [
      {
        title: 'Flag rows with formula errors',
        formulaArgs: ['A2'],
        result: 'TRUE',
        explanation: 'Use IFERROR() if you want to return a fallback value directly.',
      },
    ],
  },
  {
    name: 'ROWS',
    category: 'Lookup & Reference',
    minVersion: 'All',
    summary: 'Returns the number of rows in a reference or array.',
    syntaxArgs: ['array'],
    argDescriptions: [
      { arg: 'array', desc: 'Range or array.' },
    ],
    examples: [
      {
        title: 'Count rows in a table range',
        formulaArgs: ['A2:D50'],
        result: '49',
        explanation: 'Useful for dynamic row indexing.',
      },
    ],
  },
  {
    name: 'COLUMNS',
    category: 'Lookup & Reference',
    minVersion: 'All',
    summary: 'Returns the number of columns in a reference or array.',
    syntaxArgs: ['array'],
    argDescriptions: [
      { arg: 'array', desc: 'Range or array.' },
    ],
    examples: [
      {
        title: 'Count columns in a table range',
        formulaArgs: ['A1:G10'],
        result: '7',
        explanation: 'Useful for dynamic VLOOKUP column indices.',
      },
    ],
  },
  {
    name: 'FV',
    category: 'Financial',
    minVersion: 'All',
    summary: 'Calculates the Future Value of an investment based on periodic, constant payments and a constant interest rate.',
    syntaxArgs: ['rate', 'nper', 'pmt', '[pv]', '[type]'],
    argDescriptions: [
      { arg: 'rate', desc: 'Interest rate per period.' },
      { arg: 'nper', desc: 'Total number of payment periods.' },
      { arg: 'pmt', desc: 'Payment made each period (negative for cash outflow).' },
    ],
    examples: [
      {
        title: '10-year savings at 7% annual ($500/mo)',
        formulaArgs: ['7%/12', '10*12', '-500'],
        result: '$86,542.40',
        explanation: 'Enter pmt as negative to get a positive future balance.',
      },
    ],
  },
  {
    name: 'PV',
    category: 'Financial',
    minVersion: 'All',
    summary: 'Calculates the Present Value of a loan or investment based on a constant interest rate and future payments.',
    syntaxArgs: ['rate', 'nper', 'pmt', '[fv]', '[type]'],
    argDescriptions: [
      { arg: 'rate', desc: 'Discount/interest rate per period.' },
      { arg: 'nper', desc: 'Total periods.' },
      { arg: 'pmt', desc: 'Payment per period.' },
    ],
    examples: [
      {
        title: 'Max loan affordable at $1,500/mo for 5 yrs at 6%',
        formulaArgs: ['6%/12', '5*12', '-1500'],
        result: '$77,588.34',
        explanation: 'Returns the present lump-sum value.',
      },
    ],
  },
];
