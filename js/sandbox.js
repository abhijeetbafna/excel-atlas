/**
 * Live Mini Formula Sandbox (5 rows x 4 columns: A1:D5)
 */

export function createSandboxState() {
  return {
    grid: [
      ['Product', 'Region', 'Sales', 'Units'],
      ['Laptop', 'East', '1200', '4'],
      ['Monitor', 'West', '450', '3'],
      ['Keyboard', 'East', '150', '10'],
      ['Desk', 'West', '800', '2'],
    ],
    formula: '=SUM(C2:C5)',
  };
}

function colLetterToIndex(letter) {
  return letter.toUpperCase().charCodeAt(0) - 65;
}

function parseCellRef(ref) {
  const m = /^([A-D])([1-5])$/i.exec(ref.trim());
  if (!m) return null;
  return { r: parseInt(m[2], 10) - 1, c: colLetterToIndex(m[1]) };
}

function getRangeValues(rangeStr, grid) {
  const parts = rangeStr.split(':').map((s) => s.trim());
  if (parts.length === 1) {
    const pos = parseCellRef(parts[0]);
    if (!pos) return [];
    return [grid[pos.r][pos.c]];
  }
  const start = parseCellRef(parts[0]);
  const end = parseCellRef(parts[1]);
  if (!start || !end) return [];
  const vals = [];
  for (let r = Math.min(start.r, end.r); r <= Math.max(start.r, end.r); r++) {
    for (let c = Math.min(start.c, end.c); c <= Math.max(start.c, end.c); c++) {
      vals.push(grid[r][c]);
    }
  }
  return vals;
}

function splitArgs(argsStr) {
  const args = [];
  let cur = '';
  let inQuotes = false;
  let depth = 0;
  for (let i = 0; i < argsStr.length; i++) {
    const ch = argsStr[i];
    if (ch === '"') inQuotes = !inQuotes;
    if (!inQuotes) {
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if ((ch === ',' || ch === ';') && depth === 0) {
        args.push(cur.trim());
        cur = '';
        continue;
      }
    }
    cur += ch;
  }
  if (cur.trim() !== '') args.push(cur.trim());
  return args;
}

function toNum(v) {
  const n = Number(v);
  return v !== '' && !Number.isNaN(n) ? n : null;
}

function stripQuotes(s) {
  if (s.startsWith('"') && s.endsWith('"')) return s.slice(1, -1);
  return s;
}

function matchesCriteria(cellVal, criteriaRaw) {
  const crit = stripQuotes(criteriaRaw);
  const opMatch = /^(>=|<=|<>|>|<|=)(.*)$/.exec(crit);
  if (opMatch) {
    const [, op, rhsRaw] = opMatch;
    const lhs = toNum(cellVal);
    const rhs = toNum(rhsRaw);
    if (lhs !== null && rhs !== null) {
      if (op === '>') return lhs > rhs;
      if (op === '<') return lhs < rhs;
      if (op === '>=') return lhs >= rhs;
      if (op === '<=') return lhs <= rhs;
      if (op === '<>') return lhs !== rhs;
      if (op === '=') return lhs === rhs;
    }
    return String(cellVal).toLowerCase() === rhsRaw.toLowerCase();
  }
  return String(cellVal).toLowerCase() === crit.toLowerCase();
}

export function evaluateSandboxFormula(rawFormula, grid) {
  const f = rawFormula.trim();
  if (!f.startsWith('=')) return f;

  const fnMatch = /^=([A-Z0-9_.]+)\((.*)\)$/i.exec(f);
  if (!fnMatch) return '#SYNTAX!';

  const fn = fnMatch[1].toUpperCase();
  const args = splitArgs(fnMatch[2]);

  const resolveArgVal = (arg) => {
    const pos = parseCellRef(arg);
    if (pos) return grid[pos.r][pos.c];
    return stripQuotes(arg);
  };

  try {
    switch (fn) {
      case 'SUM': {
        const vals = args.flatMap((a) => getRangeValues(a, grid)).map(toNum).filter((n) => n !== null);
        return vals.reduce((acc, n) => acc + n, 0);
      }
      case 'AVERAGE': {
        const vals = args.flatMap((a) => getRangeValues(a, grid)).map(toNum).filter((n) => n !== null);
        if (!vals.length) return '#DIV/0!';
        return (vals.reduce((acc, n) => acc + n, 0) / vals.length).toFixed(2);
      }
      case 'MIN': {
        const vals = args.flatMap((a) => getRangeValues(a, grid)).map(toNum).filter((n) => n !== null);
        return vals.length ? Math.min(...vals) : 0;
      }
      case 'MAX': {
        const vals = args.flatMap((a) => getRangeValues(a, grid)).map(toNum).filter((n) => n !== null);
        return vals.length ? Math.max(...vals) : 0;
      }
      case 'COUNT': {
        return args.flatMap((a) => getRangeValues(a, grid)).map(toNum).filter((n) => n !== null).length;
      }
      case 'COUNTA': {
        return args.flatMap((a) => getRangeValues(a, grid)).filter((v) => String(v).trim() !== '').length;
      }
      case 'LEN': {
        return String(resolveArgVal(args[0] || '')).length;
      }
      case 'TRIM': {
        return String(resolveArgVal(args[0] || '')).replace(/\s+/g, ' ').trim();
      }
      case 'UPPER': {
        return String(resolveArgVal(args[0] || '')).toUpperCase();
      }
      case 'LOWER': {
        return String(resolveArgVal(args[0] || '')).toLowerCase();
      }
      case 'ROUND': {
        const n = toNum(resolveArgVal(args[0] || ''));
        const digits = toNum(resolveArgVal(args[1] || '0')) ?? 0;
        if (n === null) return '#VALUE!';
        const factor = Math.pow(10, digits);
        return Math.round(n * factor) / factor;
      }
      case 'VLOOKUP': {
        const lookupVal = String(resolveArgVal(args[0] || '')).toLowerCase();
        const tableParts = (args[1] || '').split(':').map((s) => s.trim());
        const start = parseCellRef(tableParts[0] || '');
        const end = parseCellRef(tableParts[1] || tableParts[0] || '');
        const colIdx = toNum(resolveArgVal(args[2] || '1'));
        if (!start || !end || !colIdx || colIdx < 1) return '#VALUE!';
        const minR = Math.min(start.r, end.r);
        const maxR = Math.max(start.r, end.r);
        const minC = Math.min(start.c, end.c);
        const maxC = Math.max(start.c, end.c);
        const targetCol = minC + colIdx - 1;
        if (targetCol > maxC) return '#REF!';
        for (let r = minR; r <= maxR; r++) {
          if (String(grid[r][minC]).toLowerCase() === lookupVal) {
            return grid[r][targetCol];
          }
        }
        return '#N/A';
      }
      case 'MATCH': {
        const lookupVal = String(resolveArgVal(args[0] || '')).toLowerCase();
        const arr = getRangeValues(args[1] || '', grid);
        const idx = arr.findIndex((v) => String(v).toLowerCase() === lookupVal);
        return idx >= 0 ? idx + 1 : '#N/A';
      }
      case 'INDEX': {
        const arr = getRangeValues(args[0] || '', grid);
        const rowNum = toNum(resolveArgVal(args[1] || '1'));
        if (!rowNum || rowNum < 1 || rowNum > arr.length) return '#REF!';
        return arr[rowNum - 1];
      }
      case 'IF': {
        const cond = args[0] || '';
        const comp = /^(.*?)(>=|<=|<>|>|<|=)(.*)$/.exec(cond);
        if (!comp) return '#VALUE!';
        const lhsRaw = resolveArgVal(comp[1].trim());
        const rhsRaw = resolveArgVal(comp[3].trim());
        const lhs = toNum(lhsRaw);
        const rhs = toNum(rhsRaw);
        let ok = false;
        const op = comp[2];
        if (lhs !== null && rhs !== null) {
          if (op === '>') ok = lhs > rhs;
          else if (op === '<') ok = lhs < rhs;
          else if (op === '>=') ok = lhs >= rhs;
          else if (op === '<=') ok = lhs <= rhs;
          else if (op === '<>') ok = lhs !== rhs;
          else if (op === '=') ok = lhs === rhs;
        } else {
          ok = op === '<>' ? String(lhsRaw) !== String(rhsRaw) : String(lhsRaw) === String(rhsRaw);
        }
        return ok ? resolveArgVal(args[1] || '') : resolveArgVal(args[2] || '');
      }
      case 'SUMIF': {
        const critRange = getRangeValues(args[0] || '', grid);
        const crit = args[1] || '';
        const sumRange = getRangeValues(args[2] || args[0] || '', grid);
        let total = 0;
        for (let i = 0; i < critRange.length; i++) {
          if (matchesCriteria(critRange[i], crit)) {
            const n = toNum(sumRange[i]);
            if (n !== null) total += n;
          }
        }
        return total;
      }
      case 'COUNTIF': {
        const critRange = getRangeValues(args[0] || '', grid);
        const crit = args[1] || '';
        return critRange.filter((v) => matchesCriteria(v, crit)).length;
      }
      case 'XLOOKUP': {
        const lookupVal = String(resolveArgVal(args[0] || '')).toLowerCase();
        const lookupArr = getRangeValues(args[1] || '', grid);
        const returnArr = getRangeValues(args[2] || '', grid);
        const fallback = args[3] ? resolveArgVal(args[3]) : '#N/A';
        const idx = lookupArr.findIndex((v) => String(v).toLowerCase() === lookupVal);
        return idx >= 0 && idx < returnArr.length ? returnArr[idx] : fallback;
      }
      case 'TEXTJOIN': {
        const delim = stripQuotes(args[0] || '');
        const ignoreEmpty = (args[1] || 'TRUE').toUpperCase() === 'TRUE';
        const vals = args.slice(2).flatMap((a) => getRangeValues(a, grid));
        return (ignoreEmpty ? vals.filter((v) => String(v).trim() !== '') : vals).join(delim);
      }
      default:
        return `#NAME? (${fn} not in mini-sandbox yet)`;
    }
  } catch {
    return '#ERROR!';
  }
}

export function renderSandboxView(sandbox, separator, escapeHtml) {
  const sep = separator === ';' ? '; ' : ', ';
  const presets = [
    `=SUM(C2:C5)`,
    `=AVERAGE(C2:C5)`,
    `=XLOOKUP("Laptop"${sep}A2:A5${sep}C2:C5${sep}"Not Found")`,
    `=SUMIF(B2:B5${sep}"East"${sep}C2:C5)`,
    `=COUNTIF(C2:C5${sep}">400")`,
    `=IF(C2>500${sep}"High"${sep}"Normal")`,
    `=TEXTJOIN(", "${sep}TRUE${sep}A2:A5)`,
  ];

  const result = evaluateSandboxFormula(sandbox.formula, sandbox.grid);
  const cols = ['A', 'B', 'C', 'D'];

  const rowsHtml = sandbox.grid
    .map(
      (row, rIdx) => `
      <tr>
        <th class="sb-row-hdr">${rIdx + 1}</th>
        ${row
          .map(
            (val, cIdx) => `
          <td>
            <input
              class="sb-cell ${rIdx === 0 ? 'sb-cell-hdr' : ''}"
              data-sb-r="${rIdx}"
              data-sb-c="${cIdx}"
              value="${escapeHtml(val)}"
              aria-label="${cols[cIdx]}${rIdx + 1}"
            />
          </td>
        `
          )
          .join('')}
      </tr>
    `
    )
    .join('');

  return `
    <div class="sandbox-wrap">
      <div class="sandbox-bar">
        <span class="fx-badge">fx</span>
        <input
          id="sandbox-formula"
          class="search-input"
          style="max-width:none;font-family:monospace"
          value="${escapeHtml(sandbox.formula)}"
          placeholder="Type a formula like =SUM(C2:C5)"
        />
        <div class="sandbox-result">
          <span style="font-size:11px;color:var(--text-subtle)">RESULT</span>
          <strong>${escapeHtml(String(result))}</strong>
        </div>
      </div>

      <div class="pills" style="margin:12px 0">
        ${presets
          .map(
            (p) =>
              `<button class="pill ${sandbox.formula === p ? 'active' : ''}" data-sb-preset="${escapeHtml(p)}"><code>${escapeHtml(p)}</code></button>`
          )
          .join('')}
      </div>

      <div class="compare-wrap" style="margin-top:8px">
        <table class="sb-table">
          <thead>
            <tr>
              <th class="sb-row-hdr"></th>
              ${cols.map((c) => `<th>${c}</th>`).join('')}
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
      <p style="font-size:12.5px;color:var(--text-subtle)">
        Edit any cell above or try your own formula (<code>SUM</code>, <code>AVERAGE</code>, <code>MIN</code>, <code>MAX</code>, <code>COUNT</code>, <code>COUNTA</code>, <code>ROUND</code>, <code>IF</code>, <code>SUMIF</code>, <code>COUNTIF</code>, <code>XLOOKUP</code>, <code>VLOOKUP</code>, <code>INDEX</code>, <code>MATCH</code>, <code>TEXTJOIN</code>, <code>TRIM</code>, <code>UPPER</code>, <code>LOWER</code>, <code>LEN</code>). Supports both <code>,</code> and <code>;</code> separators.
      </p>
      <button class="icon-btn" id="sandbox-reset">↺ Reset Sample Data</button>
    </div>
  `;
}
