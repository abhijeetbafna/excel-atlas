import { SHORTCUTS, SHORTCUT_CATEGORIES } from '../data/shortcuts.js';
import { FORMULAS, FORMULA_CATEGORIES } from '../data/formulas.js';
import { EXCEL_ERRORS } from '../data/errors.js';
import { LANGUAGES, getLocalizedFormulaName } from '../data/locales.js';
import { searchShortcuts, searchFormulas } from './search.js';
import {
  createTrainerState,
  buildPool,
  normalizeKeyboardEvent,
  matchesBinding,
  renderTrainerView,
} from './trainer.js';
import { createSandboxState, renderSandboxView } from './sandbox.js';
import { answerQuestion } from './bot.js';

const STORAGE_KEYS = {
  os: 'excelatlas_os',
  theme: 'excelatlas_theme',
  favShortcuts: 'excelatlas_fav_shortcuts',
  favFormulas: 'excelatlas_fav_formulas',
  separator: 'excelatlas_separator',
  lang: 'excelatlas_lang',
  density: 'excelatlas_density',
};

function detectDefaultOS() {
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes('mac')) return 'mac';
  return 'windows';
}

function loadSet(key) {
  try {
    const raw = localStorage.getItem(key);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

function saveSet(key, set) {
  localStorage.setItem(key, JSON.stringify([...set]));
}

function getUrlParams() {
  return new URLSearchParams(window.location.search);
}

function syncUrlState() {
  const params = new URLSearchParams();
  params.set('os', state.os);
  params.set('tab', state.tab);
  if (state.query) params.set('q', state.query);
  if (state.separator !== ',') params.set('sep', state.separator);
  if (state.lang !== 'en') params.set('lang', state.lang);
  if (state.formulaVersion !== 'All') params.set('ver', state.formulaVersion);
  if (state.selectedFormula) params.set('formula', state.selectedFormula);
  const next = `${window.location.pathname}?${params.toString()}`;
  window.history.replaceState(null, '', next);
}

const urlParams = getUrlParams();

const state = {
  os: urlParams.get('os') || localStorage.getItem(STORAGE_KEYS.os) || detectDefaultOS(),
  compareAll: false,
  tab: urlParams.get('tab') || 'shortcuts', // 'shortcuts' | 'formulas' | 'trainer' | 'sandbox' | 'favorites'
  shortcutCategory: 'All',
  formulaCategory: 'All',
  formulaVersion: urlParams.get('ver') || 'All',
  query: urlParams.get('q') || '',
  separator: urlParams.get('sep') || localStorage.getItem(STORAGE_KEYS.separator) || ',',
  lang: urlParams.get('lang') || localStorage.getItem(STORAGE_KEYS.lang) || 'en',
  density: localStorage.getItem(STORAGE_KEYS.density) || 'cards', // 'cards' | 'compact'
  macGuideOpen: false,
  theme: localStorage.getItem(STORAGE_KEYS.theme) || 'light',
  favShortcuts: loadSet(STORAGE_KEYS.favShortcuts),
  favFormulas: loadSet(STORAGE_KEYS.favFormulas),
  trainer: createTrainerState(SHORTCUTS),
  sandbox: createSandboxState(),
  cmdOpen: false,
  cmdQuery: '',
  cmdIndex: 0,
  selectedFormula: urlParams.get('formula') || null,
  builderArgs: {},
  botOpen: false,
  botInput: '',
  botMessages: [
    {
      role: 'bot',
      res: {
        type: 'fallback',
        text: 'Hi! Ask me how to use any formula, find a shortcut for Windows/Mac/Web, or fix an #ERROR. Try:',
        suggestions: [
          'How to use VLOOKUP?',
          'Shortcut in Mac for AutoFit Row Height',
          'Why do I get #SPILL!?',
          'VLOOKUP vs XLOOKUP',
        ],
      },
    },
  ],
  toast: '',
};

if (state.theme === 'dark') {
  document.documentElement.classList.add('dark');
}

const MAC_KEY_SYMBOLS = {
  Cmd: '⌘ Cmd',
  Option: '⌥ Option',
  Ctrl: '⌃ Ctrl',
  Shift: '⇧ Shift',
  Return: '↩ Return',
  Left: '←',
  Right: '→',
  Up: '↑',
  Down: '↓',
};

function formatKeyLabel(key, os) {
  if (os === 'mac' && MAC_KEY_SYMBOLS[key]) return MAC_KEY_SYMBOLS[key];
  return key;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderKeyCombo(binding, os) {
  if (!binding.supported) {
    return `<span class="tag" style="background:var(--danger-bg);color:var(--danger-text)">Not natively supported</span>`;
  }
  const sep = binding.sequence ? '<span class="key-sep">then</span>' : '<span class="key-sep">+</span>';
  const keysHtml = binding.keys
    .map((k) => `<kbd class="kbd">${escapeHtml(formatKeyLabel(k, os))}</kbd>`)
    .join(sep);
  return `<div class="key-combo">${keysHtml}</div>`;
}

function formatFormulaString(name, args, sep) {
  const joiner = sep === ';' ? '; ' : ', ';
  return `=${name}(${args.join(joiner)})`;
}

function showToast(msg) {
  state.toast = msg;
  render();


  setTimeout(() => {
    if (state.toast === msg) {
      state.toast = '';
      render();


    }
  }, 2000);
}

function copyText(text) {
  navigator.clipboard?.writeText(text).then(
    () => showToast(`Copied: ${text}`),
    () => showToast('Copy failed — please copy manually')
  );
}

function renderCompactShortcuts(items) {
  const rows = items
    .map((item) => {
      const isPinned = state.favShortcuts.has(item.id);
      return `<tr>
        <td><strong>${escapeHtml(item.title)}</strong></td>
        <td>${renderKeyCombo(item.bindings[state.os], state.os)}</td>
        <td><span class="tag">${escapeHtml(item.category)}</span></td>
        <td class="no-print"><button class="fav-btn ${isPinned ? 'pinned' : ''}" data-fav-shortcut="${escapeHtml(item.id)}">${isPinned ? '★' : '☆'}</button></td>
      </tr>`;
    })
    .join('');
  return `<div class="compare-wrap"><table class="compare-table"><thead><tr><th>Action</th><th>Shortcut (${state.os.toUpperCase()})</th><th>Category</th><th class="no-print">Pin</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function renderCompactFormulas(items) {
  const rows = items
    .map((item) => {
      const isPinned = state.favFormulas.has(item.name);
      const dName = getLocalizedFormulaName(item.name, state.lang);
      const syn = formatFormulaString(dName, item.syntaxArgs, state.separator);
      return `<tr>
        <td><button class="link-chip" data-open-formula="${escapeHtml(item.name)}"><strong>${escapeHtml(dName)}</strong></button></td>
        <td><code>${escapeHtml(syn)}</code></td>
        <td><span class="tag tag-version">Excel ${escapeHtml(item.minVersion)}</span></td>
        <td class="no-print"><button class="fav-btn ${isPinned ? 'pinned' : ''}" data-fav-formula="${escapeHtml(item.name)}">${isPinned ? '★' : '☆'}</button></td>
      </tr>`;
    })
    .join('');
  return `<div class="compare-wrap"><table class="compare-table"><thead><tr><th>Formula</th><th>Syntax</th><th>Version</th><th class="no-print">Pin</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function renderMacGuideModal() {
  if (!state.macGuideOpen) return '';
  const mappings = [
    ['AutoFit Row Height', 'Home | Format | AutoFit Row Height', 'Cmd + Option + A'],
    ['AutoFit Column Width', 'Home | Format | AutoFit Column Width', 'Cmd + Option + I'],
    ['Freeze Panes', 'View | Freeze Panes', 'Cmd + Option + F'],
    ['Paste Values', 'Edit | Paste Values', 'Cmd + Shift + V'],
    ['Wrap Text', 'Home | Wrap Text', 'Cmd + Option + W'],
  ];
  return `
    <div class="modal-backdrop" data-close-mac-guide="true">
      <div class="modal" role="dialog" aria-modal="true">
        <div class="modal-header">
          <strong>⌘ Mac Power Setup: Custom Keybindings</strong>
          <button class="icon-btn" data-close-mac-guide="true">✕ Close</button>
        </div>
        <div class="modal-body">
          <p style="margin-top:0;color:var(--text-muted);font-size:13.5px">
            Excel for Mac lacks Windows <code>Alt</code> ribbon sequences, but you can bind any ribbon command natively in <strong>Tools → Customize Keyboard...</strong>
          </p>
          <div class="compare-wrap" style="margin:12px 0">
            <table class="compare-table">
              <thead><tr><th>Action</th><th>Menu Command in Excel for Mac</th><th>Suggested Shortcut</th></tr></thead>
              <tbody>
                ${mappings.map(([a, cmd, k]) => `<tr><td><strong>${a}</strong></td><td><code>${cmd}</code></td><td><code>${k}</code></td></tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderShortcutCard(item) {
  const binding = item.bindings[state.os];
  const isPinned = state.favShortcuts.has(item.id);

  let noteHtml = '';
  if (!binding.supported && binding.workaround) {
    noteHtml = `<div class="callout callout-danger"><strong>Workaround:</strong> ${escapeHtml(binding.workaround)}</div>`;
  } else if (binding.note) {
    noteHtml = `<div class="callout callout-warn"><strong>Note:</strong> ${escapeHtml(binding.note)}</div>`;
  }

  const relatedHtml = (item.relatedFormulas || [])
    .map(
      (fname) =>
        `<button class="link-chip" data-open-formula="${escapeHtml(fname)}">fx ${escapeHtml(fname)}</button>`
    )
    .join('');

  return `
    <article class="card print-break-inside-avoid">
      <div class="card-header">
        <div>
          <h3 class="card-title">${escapeHtml(item.title)}</h3>
          <div class="card-meta" style="margin-top:4px">
            <span class="tag">${escapeHtml(item.category)}</span>
            ${binding.sequence && binding.supported ? '<span class="tag">Sequence</span>' : ''}
          </div>
        </div>
        <button class="fav-btn no-print ${isPinned ? 'pinned' : ''}" data-fav-shortcut="${escapeHtml(item.id)}" title="Pin to My Cheat Sheet">
          ${isPinned ? '★' : '☆'}
        </button>
      </div>
      <div>${renderKeyCombo(binding, state.os)}</div>
      <p class="card-desc">${escapeHtml(item.description)}</p>
      ${noteHtml}
      ${relatedHtml ? `<div class="card-meta no-print">${relatedHtml}</div>` : ''}
    </article>
  `;
}

function renderCompareTable(items) {
  const rows = items
    .map((item) => {
      const isPinned = state.favShortcuts.has(item.id);
      return `
        <tr>
          <td>
            <div style="font-weight:700">${escapeHtml(item.title)}</div>
            <div style="font-size:12px;color:var(--text-subtle)">${escapeHtml(item.category)}</div>
          </td>
          <td>${renderKeyCombo(item.bindings.windows, 'windows')}</td>
          <td>
            ${renderKeyCombo(item.bindings.mac, 'mac')}
            ${item.bindings.mac.workaround ? `<div style="font-size:11.5px;color:var(--text-subtle);margin-top:4px">${escapeHtml(item.bindings.mac.workaround)}</div>` : ''}
          </td>
          <td>
            ${renderKeyCombo(item.bindings.web, 'web')}
            ${item.bindings.web.note ? `<div style="font-size:11.5px;color:var(--text-subtle);margin-top:4px">${escapeHtml(item.bindings.web.note)}</div>` : ''}
          </td>
          <td class="no-print">
            <button class="fav-btn ${isPinned ? 'pinned' : ''}" data-fav-shortcut="${escapeHtml(item.id)}">${isPinned ? '★' : '☆'}</button>
          </td>
        </tr>
      `;
    })
    .join('');

  return `
    <div class="compare-wrap">
      <table class="compare-table">
        <thead>
          <tr>
            <th>Action</th>
            <th>Windows</th>
            <th>macOS</th>
            <th>Excel for Web</th>
            <th class="no-print">Pin</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

function renderFormulaCard(item) {
  const isPinned = state.favFormulas.has(item.name);
  const displayName = getLocalizedFormulaName(item.name, state.lang);
  const syntaxStr = formatFormulaString(displayName, item.syntaxArgs, state.separator);
  const example = item.examples[0];
  const exampleStr = example ? formatFormulaString(displayName, example.formulaArgs, state.separator) : '';

  const osNote = item.osNotes?.[state.os];
  const relatedHtml = (item.relatedShortcuts || [])
    .map((sid) => {
      const sc = SHORTCUTS.find((s) => s.id === sid);
      if (!sc) return '';
      return `<button class="link-chip" data-jump-shortcut="${escapeHtml(sc.title)}">⌨ ${escapeHtml(sc.title)}</button>`;
    })
    .join('');

  return `
    <article class="card print-break-inside-avoid">
      <div class="card-header">
        <div>
          <h3 class="card-title">${escapeHtml(displayName)}${displayName !== item.name ? ` <span style="font-size:12px;font-weight:500;color:var(--text-subtle)">(${escapeHtml(item.name)})</span>` : ''}</h3>
          <div class="card-meta" style="margin-top:4px">
            <span class="tag">${escapeHtml(item.category)}</span>
            <span class="tag tag-version">Excel ${escapeHtml(item.minVersion)}</span>
          </div>
        </div>
        <button class="fav-btn no-print ${isPinned ? 'pinned' : ''}" data-fav-formula="${escapeHtml(item.name)}" title="Pin to My Cheat Sheet">
          ${isPinned ? '★' : '☆'}
        </button>
      </div>
      <p class="card-desc">${escapeHtml(item.summary)}</p>
      <div class="formula-syntax">
        <code>${escapeHtml(syntaxStr)}</code>
        <button class="copy-btn no-print" data-copy="${escapeHtml(exampleStr || syntaxStr)}">Copy</button>
      </div>
      ${
        example
          ? `<div style="font-size:12.5px;color:var(--text-muted)">
              <strong>Example:</strong> <code>${escapeHtml(exampleStr)}</code> → <strong>${escapeHtml(example.result)}</strong>
            </div>`
          : ''
      }
      ${osNote ? `<div class="callout callout-warn">${escapeHtml(osNote)}</div>` : ''}
      <div class="card-meta no-print" style="margin-top:auto;padding-top:4px;justify-content:space-between">
        <div style="display:flex;gap:6px;flex-wrap:wrap">${relatedHtml}</div>
        <button class="link-chip" data-open-formula="${escapeHtml(item.name)}">Details →</button>
      </div>
    </article>
  `;
}

function renderErrorCard(err) {
  const causesHtml = err.causes.map((c) => `<li>${escapeHtml(c)}</li>`).join('');
  const fixesHtml = err.fixes.map((f) => `<li>${escapeHtml(f)}</li>`).join('');
  const linksHtml = (err.relatedFormulas || [])
    .map((f) => `<button class="link-chip" data-open-formula="${escapeHtml(f)}">fx ${escapeHtml(f)}</button>`)
    .join('');

  return `
    <article class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title" style="font-family:monospace;color:var(--danger-text)">${escapeHtml(err.code)} — ${escapeHtml(err.title)}</h3>
          <span class="tag" style="margin-top:4px;display:inline-block">${escapeHtml(err.severity)}</span>
        </div>
      </div>
      <p class="card-desc">${escapeHtml(err.meaning)}</p>
      <div style="font-size:12.5px">
        <strong>Common Causes:</strong>
        <ul style="margin:4px 0 8px;padding-left:18px;color:var(--text-muted)">${causesHtml}</ul>
        <strong>How to Fix:</strong>
        <ul style="margin:4px 0 0;padding-left:18px;color:var(--accent)">${fixesHtml}</ul>
      </div>
      ${linksHtml ? `<div class="card-meta" style="margin-top:auto;padding-top:6px">${linksHtml}</div>` : ''}
    </article>
  `;
}

function renderFormulaModal() {
  if (!state.selectedFormula) return '';
  const item = FORMULAS.find((f) => f.name === state.selectedFormula);
  if (!item) return '';

  const displayName = getLocalizedFormulaName(item.name, state.lang);
  const syntaxStr = formatFormulaString(displayName, item.syntaxArgs, state.separator);
  const argsHtml = item.argDescriptions
    .map(
      (a) =>
        `<li><code>${escapeHtml(a.arg)}</code> — <span style="color:var(--text-muted)">${escapeHtml(a.desc)}</span></li>`
    )
    .join('');

  const examplesHtml = item.examples
    .map((ex) => {
      const fStr = formatFormulaString(displayName, ex.formulaArgs, state.separator);
      return `
        <div style="margin-top:10px;padding:12px;background:var(--surface-muted);border-radius:8px">
          <div style="font-weight:600;font-size:13px;margin-bottom:6px">${escapeHtml(ex.title)}</div>
          <div class="formula-syntax">
            <code>${escapeHtml(fStr)}</code>
            <button class="copy-btn" data-copy="${escapeHtml(fStr)}">Copy</button>
          </div>
          <div style="font-size:13px;margin-top:6px"><strong>Result:</strong> ${escapeHtml(ex.result)}</div>
          <div style="font-size:12.5px;color:var(--text-muted);margin-top:2px">${escapeHtml(ex.explanation)}</div>
        </div>
      `;
    })
    .join('');

  const builtArgs = item.syntaxArgs
    .filter((a) => a !== '...')
    .map((a, idx) => state.builderArgs[idx] ?? a.replace(/^\[|\]$/g, ''))
    .filter((_, idx, arr) => {
      // keep required args or filled optional args
      const raw = item.syntaxArgs[idx];
      return !raw.startsWith('[') || (state.builderArgs[idx] && state.builderArgs[idx].trim() !== '');
    });
  const builtFormula = formatFormulaString(displayName, builtArgs, state.separator);
  const builderHtml = item.syntaxArgs.filter((a) => a !== '...').length
    ? `<h4 style="margin:16px 0 6px;font-size:13px;text-transform:uppercase;color:var(--text-subtle)">Guided Formula Builder</h4>
       <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px;margin-bottom:10px">
         ${item.syntaxArgs
           .filter((a) => a !== '...')
           .map(
             (a, idx) => `
             <label style="font-size:12px;color:var(--text-muted);display:flex;flex-direction:column;gap:4px">
               <span>${escapeHtml(a)}</span>
               <input class="search-input" style="padding:6px 10px;font-size:12.5px;font-family:monospace" data-builder-idx="${idx}" placeholder="${escapeHtml(a)}" value="${escapeHtml(state.builderArgs[idx] ?? '')}" />
             </label>`
           )
           .join('')}
       </div>
       <div class="formula-syntax">
         <code id="builder-output">${escapeHtml(builtFormula)}</code>
         <button class="copy-btn" data-copy="${escapeHtml(builtFormula)}">Copy Built</button>
       </div>`
    : '';

  return `
    <div class="modal-backdrop" data-close-modal="true">
      <div class="modal" role="dialog" aria-modal="true">
        <div class="modal-header">
          <div>
            <strong style="font-size:17px">${escapeHtml(displayName)}</strong>
            <span class="tag tag-version" style="margin-left:8px">Excel ${escapeHtml(item.minVersion)}</span>
          </div>
          <button class="icon-btn" data-close-modal="true">✕ Close</button>
        </div>
        <div class="modal-body">
          <p style="margin-top:0;color:var(--text-muted)">${escapeHtml(item.summary)}</p>
          <div class="formula-syntax">
            <code>${escapeHtml(syntaxStr)}</code>
            <button class="copy-btn" data-copy="${escapeHtml(syntaxStr)}">Copy Syntax</button>
          </div>
          ${builderHtml}
          ${argsHtml ? `<h4 style="margin:16px 0 6px;font-size:13px;text-transform:uppercase;color:var(--text-subtle)">Arguments</h4><ul style="margin:0;padding-left:18px;font-size:13.5px;display:flex;flex-direction:column;gap:4px">${argsHtml}</ul>` : ''}
          <h4 style="margin:16px 0 4px;font-size:13px;text-transform:uppercase;color:var(--text-subtle)">Examples (Separator: <code>${state.separator}</code>)</h4>
          ${examplesHtml}
        </div>
      </div>
    </div>
  `;
}

function getCmdResults() {
  const scMatches = searchShortcuts(SHORTCUTS, state.cmdQuery, state.os).slice(0, 6);
  const fmMatches = searchFormulas(FORMULAS, state.cmdQuery).slice(0, 5);
  return { scMatches, fmMatches, total: scMatches.length + fmMatches.length };
}

function renderCommandPalette() {
  if (!state.cmdOpen) return '';
  const { scMatches, fmMatches, total } = getCmdResults();
  if (state.cmdIndex >= total) state.cmdIndex = Math.max(0, total - 1);

  const scHtml = scMatches
    .map(
      (s, idx) => `
      <button class="cmd-item ${state.cmdIndex === idx ? 'selected' : ''}" data-cmd-shortcut="${escapeHtml(s.title)}">
        <div>
          <div style="font-weight:600;font-size:13.5px">${escapeHtml(s.title)}</div>
          <div style="font-size:12px;color:var(--text-subtle)">Shortcut · ${escapeHtml(s.category)}</div>
        </div>
        ${renderKeyCombo(s.bindings[state.os], state.os)}
      </button>
    `
    )
    .join('');

  const fmHtml = fmMatches
    .map(
      (f, idx) => `
      <button class="cmd-item ${state.cmdIndex === scMatches.length + idx ? 'selected' : ''}" data-open-formula="${escapeHtml(f.name)}">
        <div>
          <div style="font-weight:600;font-size:13.5px">fx ${escapeHtml(f.name)}</div>
          <div style="font-size:12px;color:var(--text-subtle)">Formula · ${escapeHtml(f.category)}</div>
        </div>
        <span class="tag tag-version">Excel ${escapeHtml(f.minVersion)}</span>
      </button>
    `
    )
    .join('');

  return `
    <div class="modal-backdrop" data-close-cmd="true">
      <div class="modal" role="dialog" aria-modal="true">
        <div class="modal-header">
          <input
            id="cmd-input"
            type="text"
            class="search-input"
            style="max-width:none"
            placeholder="Search any shortcut, keystroke (F4, Cmd+T), or formula (XLOOKUP)..."
            value="${escapeHtml(state.cmdQuery)}"
          />
          <button class="icon-btn" data-close-cmd="true">Esc</button>
        </div>
        <div class="modal-body">
          <div class="cmd-results">
            ${scHtml || fmHtml ? scHtml + fmHtml : '<div style="text-align:center;padding:24px;color:var(--text-subtle)">No matching shortcuts or formulas.</div>'}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderBotReply(res) {
  if (res.type === 'shortcut') {
    const altHtml = (res.alternatives || [])
      .map((a) => `<button class="link-chip" data-jump-shortcut="${escapeHtml(a.title)}">${escapeHtml(a.title)}</button>`)
      .join('');
    return `
      <div style="font-weight:700;margin-bottom:4px">${escapeHtml(res.item.title)} (${res.os.toUpperCase()})</div>
      <div style="margin:6px 0">${renderKeyCombo(res.binding, res.os)}</div>
      <div style="font-size:12px;color:var(--text-muted)">${escapeHtml(res.item.description)}</div>
      ${res.binding.workaround ? `<div class="callout callout-danger" style="margin-top:6px">${escapeHtml(res.binding.workaround)}</div>` : ''}
      ${res.binding.note ? `<div class="callout callout-warn" style="margin-top:6px">${escapeHtml(res.binding.note)}</div>` : ''}
      <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">
        <button class="link-chip" data-jump-shortcut="${escapeHtml(res.item.title)}">View Shortcut →</button>
        ${altHtml}
      </div>
    `;
  }
  if (res.type === 'formula') {
    return `
      <div style="font-weight:700;margin-bottom:4px">${escapeHtml(res.title)}</div>
      <div style="font-size:12px;color:var(--text-muted);margin-bottom:6px">${escapeHtml(res.text)}</div>
      <div class="formula-syntax" style="font-size:11.5px;padding:6px 8px">
        <code>${escapeHtml(res.syntax)}</code>
        <button class="copy-btn" data-copy="${escapeHtml(res.syntax)}">Copy</button>
      </div>
      ${res.example ? `<div style="font-size:12px;margin-top:6px"><strong>Example:</strong> <code>${escapeHtml(res.example)}</code></div>` : ''}
      <div style="margin-top:8px"><button class="link-chip" data-open-formula="${escapeHtml(res.rawName)}">Open Builder →</button></div>
    `;
  }
  if (res.type === 'error') {
    return `
      <div style="font-weight:700;color:var(--danger-text);margin-bottom:4px">${escapeHtml(res.title)}</div>
      <div style="font-size:12px;margin-bottom:6px">${escapeHtml(res.text)}</div>
      <ul style="margin:0;padding-left:16px;font-size:12px;color:var(--accent)">${res.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
      <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">
        ${res.formulas.map((f) => `<button class="link-chip" data-open-formula="${escapeHtml(f)}">fx ${escapeHtml(f)}</button>`).join('')}
      </div>
    `;
  }
  if (res.type === 'compare') {
    return `
      <div style="font-weight:700;margin-bottom:6px">${escapeHtml(res.title)}</div>
      ${res.items
        .map(
          (it) => `<div style="margin-bottom:6px;padding:6px 8px;background:var(--surface);border-radius:6px;border:1px solid var(--border)">
            <strong>${escapeHtml(it.name)}</strong> <span class="tag tag-version">Excel ${escapeHtml(it.version)}</span>
            <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px">${escapeHtml(it.summary)}</div>
            <button class="link-chip" style="margin-top:4px" data-open-formula="${escapeHtml(it.rawName)}">Open ${escapeHtml(it.name)} →</button>
          </div>`
        )
        .join('')}
    `;
  }
  return `
    <div>${escapeHtml(res.text)}</div>
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">
      ${(res.suggestions || []).map((s) => `<button class="link-chip" data-bot-ask="${escapeHtml(s)}">${escapeHtml(s)}</button>`).join('')}
    </div>
  `;
}

function renderBotWidget() {
  const drawer = state.botOpen
    ? `<aside class="bot-drawer no-print" aria-label="Excel Helper">
         <div class="bot-header">
           <span>💬 Excel Helper</span>
           <button class="copy-btn" id="bot-close">✕</button>
         </div>
         <div class="bot-messages" id="bot-messages">
           ${state.botMessages
             .map((m) =>
               m.role === 'user'
                 ? `<div class="bot-msg bot-msg-user">${escapeHtml(m.text)}</div>`
                 : `<div class="bot-msg bot-msg-bot">${renderBotReply(m.res)}</div>`
             )
             .join('')}
         </div>
         <div class="bot-input-row">
           <input id="bot-input" class="search-input" style="padding:8px 10px;font-size:13px" placeholder="Ask about a shortcut, formula, or #error..." value="${escapeHtml(state.botInput)}" />
           <button class="pill active" id="bot-send" style="border-radius:8px;padding:0 14px">Ask</button>
         </div>
       </aside>`
    : '';
  return `${drawer}<button class="bot-fab no-print" id="bot-toggle">💬 Excel Helper</button>`;
}

function render() {
  const favCount = state.favShortcuts.size + state.favFormulas.size;

  // Filter shortcuts
  let filteredShortcuts = SHORTCUTS;
  if (state.shortcutCategory !== 'All') {
    filteredShortcuts = filteredShortcuts.filter((s) => s.category === state.shortcutCategory);
  }
  filteredShortcuts = searchShortcuts(filteredShortcuts, state.query, state.os);

  // Filter formulas
  let filteredFormulas = FORMULAS;
  if (state.formulaCategory !== 'All') {
    filteredFormulas = filteredFormulas.filter((f) => f.category === state.formulaCategory);
  }
  if (state.formulaVersion !== 'All') {
    if (state.formulaVersion === 'Legacy') {
      filteredFormulas = filteredFormulas.filter((f) => f.minVersion === 'All');
    } else {
      filteredFormulas = filteredFormulas.filter((f) => f.minVersion === state.formulaVersion);
    }
  }
  filteredFormulas = searchFormulas(filteredFormulas, state.query);

  // Favorites
  const pinnedShortcuts = SHORTCUTS.filter((s) => state.favShortcuts.has(s.id));
  const pinnedFormulas = FORMULAS.filter((f) => state.favFormulas.has(f.name));

  let mainContent = '';
  if (state.tab === 'shortcuts') {
    if (filteredShortcuts.length === 0) {
      mainContent = `<div class="empty-state">No shortcuts match "<strong>${escapeHtml(state.query)}</strong>". Try clearing your filter.</div>`;
    } else if (state.density === 'compare') {
      mainContent = renderCompareTable(filteredShortcuts);
    } else if (state.density === 'compact') {
      mainContent = renderCompactShortcuts(filteredShortcuts);
    } else {
      mainContent = `<div class="grid">${filteredShortcuts.map(renderShortcutCard).join('')}</div>`;
    }
  } else if (state.tab === 'formulas') {
    if (filteredFormulas.length === 0) {
      mainContent = `<div class="empty-state">No formulas match "<strong>${escapeHtml(state.query)}</strong>".</div>`;
    } else if (state.density === 'compact') {
      mainContent = renderCompactFormulas(filteredFormulas);
    } else {
      mainContent = `<div class="grid">${filteredFormulas.map(renderFormulaCard).join('')}</div>`;
    }
  } else if (state.tab === 'errors') {
    const q = state.query.trim().toLowerCase();
    const errs = q
      ? EXCEL_ERRORS.filter((er) =>
          [er.code, er.title, er.meaning, ...er.causes, ...er.fixes].join(' ').toLowerCase().includes(q)
        )
      : EXCEL_ERRORS;
    mainContent = errs.length
      ? `<div class="grid">${errs.map(renderErrorCard).join('')}</div>`
      : `<div class="empty-state">No error codes match "<strong>${escapeHtml(state.query)}</strong>".</div>`;
  } else if (state.tab === 'trainer') {
    mainContent = renderTrainerView(state.trainer, state.os, SHORTCUT_CATEGORIES, renderKeyCombo, escapeHtml);
  } else if (state.tab === 'sandbox') {
    mainContent = renderSandboxView(state.sandbox, state.separator, escapeHtml);
  } else {
    if (favCount === 0) {
      mainContent = `<div class="empty-state">Your personal cheat sheet is empty. Click <strong>☆</strong> on any shortcut or formula to pin it here, then print or save as PDF.</div>`;
    } else {
      mainContent = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;gap:10px;flex-wrap:wrap" class="no-print">
          <p style="margin:0;color:var(--text-muted);font-size:13.5px">Showing your pinned items for <strong>${state.os.toUpperCase()}</strong>.</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="icon-btn" id="export-md-btn">📋 Copy Markdown</button>
            <button class="icon-btn" id="export-json-btn">⬇ Export JSON</button>
            <label class="icon-btn" style="cursor:pointer">
              ⬆ Import JSON
              <input type="file" id="import-json-input" accept=".json" style="display:none" />
            </label>
            <button class="icon-btn" id="print-btn">🖨 Print / Save PDF</button>
          </div>
        </div>
        ${pinnedShortcuts.length ? `<h3 style="margin:18px 0 4px">Pinned Shortcuts</h3><div class="grid">${pinnedShortcuts.map(renderShortcutCard).join('')}</div>` : ''}
        ${pinnedFormulas.length ? `<h3 style="margin:18px 0 4px">Pinned Formulas</h3><div class="grid">${pinnedFormulas.map(renderFormulaCard).join('')}</div>` : ''}
      `;
    }
  }

  const categories = state.tab === 'shortcuts' ? SHORTCUT_CATEGORIES : FORMULA_CATEGORIES;
  const activeCat = state.tab === 'shortcuts' ? state.shortcutCategory : state.formulaCategory;

  const appEl = document.getElementById('app');
  const activeElId = document.activeElement?.id;
  const selStart = document.activeElement?.selectionStart;

  appEl.innerHTML = `
    <header class="site-header">
      <div class="container header-inner">
        <div class="brand">
          <div class="brand-logo" aria-hidden="true">
            <svg width="34" height="34" viewBox="0 0 36 36" fill="none">
              <path
                d="M5.5 23.5c4.2-4.8 10.6-10.4 18.8-14.2 3.2-1.5 6.1-2.1 7.2-1.2 1.1.9-.6 3.1-3.3 5.1-5.8 4.3-11.2 9.4-14.8 14.3-1.4 1.9-3.4 2.8-4.7 1.8-1.4-1-.4-3.2 1.8-5.8z"
                fill="var(--accent)"
              />
              <path
                d="M17.2 26.8c3.6-2.7 7.6-4.8 11.8-5.9 1.3-.3 2.2.1 2.1.8-.1.8-1.3 1.7-2.9 2.4-3.7 1.6-7.2 3.5-9.8 5.2-1.1.7-2.2.6-2.4-.1-.2-.6.3-1.6 1.2-2.4z"
                fill="var(--accent)"
                fill-opacity="0.72"
              />
            </svg>
          </div>
          <div>
            <h1 class="brand-title">Excel Shortcut Keys</h1>
            <p class="brand-sub">Windows, macOS &amp; Web shortcuts, formulas &amp; sandbox</p>
          </div>
        </div>
        <div class="header-controls no-print">
          <div class="os-switcher" role="group" aria-label="Operating System">
            <button class="os-btn ${state.os === 'windows' ? 'active' : ''}" data-os="windows">🪟 Windows</button>
            <button class="os-btn ${state.os === 'mac' ? 'active' : ''}" data-os="mac">⌘ macOS</button>
            <button class="os-btn ${state.os === 'web' ? 'active' : ''}" data-os="web">🌐 Web</button>
          </div>
          <button class="icon-btn" id="cmd-open-btn" title="Quick Search (Cmd/Ctrl + K)">
            🔍 Quick Jump <span style="font-size:11px;opacity:0.7">${state.os === 'mac' ? '⌘K' : 'Ctrl+K'}</span>
          </button>
          <button class="icon-btn" id="theme-toggle" title="Toggle Dark/Light Theme">
            ${state.theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
      </div>
    </header>

    <main class="container">
      <section class="toolbar no-print">
        <div class="toolbar-top">
          <nav class="tabs" aria-label="Sections">
            <button class="tab-btn ${state.tab === 'shortcuts' ? 'active' : ''}" data-tab="shortcuts">
              ⌨️ Shortcuts <span class="badge-count">${SHORTCUTS.length}</span>
            </button>
            <button class="tab-btn ${state.tab === 'formulas' ? 'active' : ''}" data-tab="formulas">
              𝑓𝑥 Formulas <span class="badge-count">${FORMULAS.length}</span>
            </button>
            <button class="tab-btn ${state.tab === 'errors' ? 'active' : ''}" data-tab="errors">
              ⚠️ Errors <span class="badge-count">${EXCEL_ERRORS.length}</span>
            </button>
            <button class="tab-btn ${state.tab === 'trainer' ? 'active' : ''}" data-tab="trainer">
              🎯 Trainer
            </button>
            <button class="tab-btn ${state.tab === 'sandbox' ? 'active' : ''}" data-tab="sandbox">
              🧪 Sandbox
            </button>
            <button class="tab-btn ${state.tab === 'favorites' ? 'active' : ''}" data-tab="favorites">
              ★ My Cheat Sheet <span class="badge-count">${favCount}</span>
            </button>
          </nav>

          ${
            state.tab === 'shortcuts' || state.tab === 'formulas' || state.tab === 'errors'
              ? `<div class="search-box">
                  <span class="search-icon">🔍</span>
                  <input
                    id="main-search"
                    type="text"
                    class="search-input"
                    placeholder="Filter ${state.tab}... (e.g. ${state.tab === 'shortcuts' ? 'autofit row, paste values, F4' : state.tab === 'errors' ? '#SPILL!, #N/A, VLOOKUP' : 'XLOOKUP, SUMIF, dynamic array'})"
                    value="${escapeHtml(state.query)}"
                  />
                  <span class="search-kbd-hint">${state.os === 'mac' ? '⌘K' : 'Ctrl+K'}</span>
                </div>
                <div class="os-switcher" aria-label="View Mode">
                  <button class="os-btn ${state.density === 'cards' ? 'active' : ''}" data-density="cards">▦ Cards</button>
                  <button class="os-btn ${state.density === 'compact' ? 'active' : ''}" data-density="compact">☰ List</button>
                  ${
                    state.tab === 'shortcuts'
                      ? `<button class="os-btn ${state.density === 'compare' ? 'active' : ''}" data-density="compare" title="Compare Windows, macOS, and Web side-by-side">⇄ Compare OS</button>`
                      : ''
                  }
                </div>`
              : ''
          }
        </div>

        ${
          state.tab === 'shortcuts' || state.tab === 'formulas'
            ? `<div class="filter-row">
                <div class="pills">
                  ${categories
                    .map(
                      (c) =>
                        `<button class="pill ${activeCat === c ? 'active' : ''}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`
                    )
                    .join('')}
                </div>
                ${
                  state.tab === 'shortcuts' && state.os === 'mac'
                    ? `<button class="icon-btn" id="mac-guide-btn" title="Map missing Windows Alt sequences natively in Excel for Mac">
                        ⌘ Custom Mac Keybindings Guide
                      </button>`
                    : ''
                }
                ${
                  state.tab === 'formulas'
                    ? `<div class="locale-toggle">
                        <select id="version-select" class="select-input" aria-label="Excel Version">
                          <option value="All" ${state.formulaVersion === 'All' ? 'selected' : ''}>All Versions</option>
                          <option value="365" ${state.formulaVersion === '365' ? 'selected' : ''}>Excel 365 Only</option>
                          <option value="2019" ${state.formulaVersion === '2019' ? 'selected' : ''}>Excel 2019+</option>
                          <option value="Legacy" ${state.formulaVersion === 'Legacy' ? 'selected' : ''}>All Classic (Safe)</option>
                        </select>
                        <select id="lang-select" class="select-input" aria-label="Excel Language">
                          ${LANGUAGES.map((l) => `<option value="${l.code}" ${state.lang === l.code ? 'selected' : ''}>${escapeHtml(l.label)}</option>`).join('')}
                        </select>
                        <div class="os-switcher">
                          <button class="os-btn ${state.separator === ',' ? 'active' : ''}" data-sep=",">Comma (,)</button>
                          <button class="os-btn ${state.separator === ';' ? 'active' : ''}" data-sep=";">Semicolon (;)</button>
                        </div>
                      </div>`
                    : ''
                }
              </div>`
            : ''
        }
      </section>

      ${mainContent}
    </main>

    ${renderFormulaModal()}
    ${renderMacGuideModal()}
    ${renderCommandPalette()}
    ${renderBotWidget()}
    ${state.toast ? `<div class="toast">${escapeHtml(state.toast)}</div>` : ''}
  `;

  // Restore focus to active input if user was typing
  if (activeElId === 'main-search' || activeElId === 'cmd-input' || activeElId === 'sandbox-formula' || activeElId === 'bot-input') {
    const el = document.getElementById(activeElId);
    if (el) {
      el.focus();
      if (typeof selStart === 'number') el.setSelectionRange(selStart, selStart);
    }
  }
  const botMsgs = document.getElementById('bot-messages');
  if (botMsgs) botMsgs.scrollTop = botMsgs.scrollHeight;
  syncUrlState();
}

function toggleFav(set, storageKey, id) {
  if (set.has(id)) set.delete(id);
  else set.add(id);
  saveSet(storageKey, set);
  render();


}

let trainerTimerId = null;

function stopTrainerTimer() {
  if (trainerTimerId) {
    clearInterval(trainerTimerId);
    trainerTimerId = null;
  }
}

function startTrainer60s() {
  stopTrainerTimer();
  const t = state.trainer;
  t.pool = buildPool(SHORTCUTS, t.category);
  t.index = 0;
  t.score = 0;
  t.attempts = 0;
  t.streak = 0;
  t.missed = [];
  t.revealed = false;
  t.feedback = null;
  t.pressedKeys = [];
  t.timedFinished = false;
  t.timedActive = true;
  t.timeLeft = 60;
  render();


  setTimeout(() => document.getElementById('trainer-capture')?.focus(), 0);
  trainerTimerId = setInterval(() => {
    t.timeLeft--;
    if (t.timeLeft <= 0) {
      stopTrainerTimer();
      t.timedActive = false;
      t.timedFinished = true;
      if (t.score > t.highScore60) {
        t.highScore60 = t.score;
        localStorage.setItem('excelatlas_trainer_best60', String(t.highScore60));
      }
    }
    render();


  }, 1000);
}

// Event delegation
document.addEventListener('click', (e) => {
  if (e.altKey && e.target.dataset?.sbR !== undefined) {
    e.preventDefault();
    const cols = ['A', 'B', 'C', 'D'];
    const ref = `${cols[Number(e.target.dataset.sbC)]}${Number(e.target.dataset.sbR) + 1}`;
    state.sandbox.formula += ref;
    render();
    return;
  }
  const target = e.target.closest('button, [data-close-modal], [data-close-cmd], [data-close-mac-guide]');
  if (!target) return;

  if (target.dataset.os) {
    state.os = target.dataset.os;
    state.compareAll = false;
    localStorage.setItem(STORAGE_KEYS.os, state.os);
    render();


  } else if (target.id === 'compare-toggle') {
    state.compareAll = !state.compareAll;
    if (state.compareAll) state.tab = 'shortcuts';
    render();


  } else if (target.dataset.tab) {
    state.tab = target.dataset.tab;
    render();


  } else if (target.dataset.cat) {
    if (state.tab === 'shortcuts') state.shortcutCategory = target.dataset.cat;
    else state.formulaCategory = target.dataset.cat;
    render();


  } else if (target.dataset.sep) {
    state.separator = target.dataset.sep;
    localStorage.setItem(STORAGE_KEYS.separator, state.separator);
    render();


  } else if (target.id === 'theme-toggle') {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem(STORAGE_KEYS.theme, state.theme);
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
    render();


  } else if (target.dataset.favShortcut) {
    toggleFav(state.favShortcuts, STORAGE_KEYS.favShortcuts, target.dataset.favShortcut);
  } else if (target.dataset.favFormula) {
    toggleFav(state.favFormulas, STORAGE_KEYS.favFormulas, target.dataset.favFormula);
  } else if (target.dataset.copy) {
    copyText(target.dataset.copy);
  } else if (target.dataset.openFormula) {
    state.cmdOpen = false;
    state.selectedFormula = target.dataset.openFormula;
    state.builderArgs = {};
    render();


  } else if (target.dataset.jumpShortcut) {
    state.tab = 'shortcuts';
    state.shortcutCategory = 'All';
    state.query = target.dataset.jumpShortcut;
    render();


  } else if (target.dataset.cmdShortcut) {
    state.cmdOpen = false;
    state.tab = 'shortcuts';
    state.shortcutCategory = 'All';
    state.query = target.dataset.cmdShortcut;
    render();


  } else if (target.id === 'cmd-open-btn') {
    state.cmdOpen = true;
    state.cmdQuery = '';
    render();


    setTimeout(() => document.getElementById('cmd-input')?.focus(), 0);
  } else if (target.dataset.closeModal && e.target === target) {
    state.selectedFormula = null;
    render();


  } else if (target.dataset.closeCmd && e.target === target) {
    state.cmdOpen = false;
    render();


  } else if (target.id === 'print-btn') {
    window.print();
  } else if (target.id === 'export-md-btn') {
    const scRows = SHORTCUTS.filter((s) => state.favShortcuts.has(s.id)).map(
      (s) => `| ${s.title} | ${s.bindings[state.os].supported ? s.bindings[state.os].keys.join(' + ') : 'N/A'} | ${s.category} |`
    );
    const fmRows = FORMULAS.filter((f) => state.favFormulas.has(f.name)).map(
      (f) => `| ${getLocalizedFormulaName(f.name, state.lang)} | \`${formatFormulaString(getLocalizedFormulaName(f.name, state.lang), f.syntaxArgs, state.separator)}\` | Excel ${f.minVersion} |`
    );
    const md = [
      scRows.length ? `### Excel Shortcuts (${state.os.toUpperCase()})\n| Action | Shortcut | Category |\n| :--- | :--- | :--- |\n${scRows.join('\n')}` : '',
      fmRows.length ? `### Excel Formulas\n| Formula | Syntax | Version |\n| :--- | :--- | :--- |\n${fmRows.join('\n')}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
    copyText(md);
  } else if (target.id === 'export-json-btn') {
    const payload = JSON.stringify(
      { shortcuts: [...state.favShortcuts], formulas: [...state.favFormulas] },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'excelatlas-cheatsheet.json';
    a.click();
    showToast('Exported excelatlas-cheatsheet.json');
  } else if (target.id === 'trainer-reveal') {
    const t = state.trainer;
    t.revealed = true;
    const cur = t.pool[t.index];
    if (t.timedActive && cur && !t.missed.some((m) => m.id === cur.id)) {
      t.missed.push(cur);
    }
    render();


  } else if (target.id === 'trainer-start-60') {
    startTrainer60s();
  } else if (target.id === 'trainer-free-mode') {
    stopTrainerTimer();
    state.trainer.timedActive = false;
    state.trainer.timedFinished = false;
    render();


  } else if (target.id === 'trainer-next') {
    const t = state.trainer;
    t.index = (t.index + 1) % t.pool.length;
    t.revealed = false;
    t.feedback = null;
    t.pressedKeys = [];
    render();


    setTimeout(() => document.getElementById('trainer-capture')?.focus(), 0);
  } else if (target.dataset.sbPreset) {
    state.sandbox.formula = target.dataset.sbPreset;
    render();


  } else if (target.id === 'sandbox-reset') {
    state.sandbox = createSandboxState();
    render();
  } else if (target.id === 'bot-toggle') {
    state.botOpen = !state.botOpen;
    render();
    if (state.botOpen) setTimeout(() => document.getElementById('bot-input')?.focus(), 0);
  } else if (target.id === 'bot-close') {
    state.botOpen = false;
    render();
  } else if (target.dataset.density) {
    state.density = target.dataset.density;
    localStorage.setItem(STORAGE_KEYS.density, state.density);
    render();
  } else if (target.id === 'mac-guide-btn') {
    state.macGuideOpen = true;
    render();
  } else if (target.dataset.closeMacGuide && e.target === target) {
    state.macGuideOpen = false;
    render();
  } else if (target.dataset.sbInsert) {
    state.sandbox.formula += target.dataset.sbInsert;
    render();
  } else if (target.id === 'bot-send' || target.dataset.botAsk) {
    const q = (target.dataset.botAsk || state.botInput).trim();
    if (q) {
      state.botMessages.push({ role: 'user', text: q });
      state.botMessages.push({
        role: 'bot',
        res: answerQuestion(q, { os: state.os, separator: state.separator, lang: state.lang }),
      });
      state.botInput = '';
      render();
      setTimeout(() => document.getElementById('bot-input')?.focus(), 0);
    }
  }
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'lang-select') {
    state.lang = e.target.value;
    localStorage.setItem(STORAGE_KEYS.lang, state.lang);
    render();


  } else if (e.target.id === 'version-select') {
    state.formulaVersion = e.target.value;
    render();


  } else if (e.target.id === 'trainer-cat') {
    state.trainer.category = e.target.value;
    state.trainer.pool = buildPool(SHORTCUTS, e.target.value);
    state.trainer.index = 0;
    state.trainer.revealed = false;
    state.trainer.feedback = null;
    state.trainer.pressedKeys = [];
    render();


  } else if (e.target.dataset.sbR !== undefined) {
    const r = Number(e.target.dataset.sbR);
    const c = Number(e.target.dataset.sbC);
    state.sandbox.grid[r][c] = e.target.value;
    render();

  } else if (e.target.id === 'import-json-input' && e.target.files?.[0]) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        (data.shortcuts || []).forEach((id) => state.favShortcuts.add(id));
        (data.formulas || []).forEach((name) => state.favFormulas.add(name));
        saveSet(STORAGE_KEYS.favShortcuts, state.favShortcuts);
        saveSet(STORAGE_KEYS.favFormulas, state.favFormulas);
        showToast('Imported cheat sheet!');
      } catch {
        showToast('Invalid JSON file');
      }
    };
    reader.readAsText(e.target.files[0]);
  }
});

document.addEventListener('input', (e) => {
  if (e.target.dataset.builderIdx !== undefined) {
    const idx = Number(e.target.dataset.builderIdx);
    state.builderArgs[idx] = e.target.value;
    const item = FORMULAS.find((f) => f.name === state.selectedFormula);
    if (item) {
      const displayName = getLocalizedFormulaName(item.name, state.lang);
      const builtArgs = item.syntaxArgs
        .filter((a) => a !== '...')
        .map((a, i) => state.builderArgs[i] ?? a.replace(/^\[|\]$/g, ''))
        .filter((_, i) => !item.syntaxArgs[i].startsWith('[') || (state.builderArgs[i] && state.builderArgs[i].trim() !== ''));
      const built = formatFormulaString(displayName, builtArgs, state.separator);
      const outEl = document.getElementById('builder-output');
      if (outEl) {
        outEl.textContent = built;
        outEl.nextElementSibling?.setAttribute('data-copy', built);
      }
    }
    return;
  }
  if (e.target.id === 'main-search') {
    state.query = e.target.value;
    render();


  } else if (e.target.id === 'cmd-input') {
    state.cmdQuery = e.target.value;
    state.cmdIndex = 0;
    render();


  } else if (e.target.id === 'sandbox-formula') {
    state.sandbox.formula = e.target.value;
    render();
  } else if (e.target.id === 'bot-input') {
    state.botInput = e.target.value;
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && document.activeElement?.id === 'bot-input') {
    e.preventDefault();
    document.getElementById('bot-send')?.click();
    return;
  }
  if (state.cmdOpen) {
    const { scMatches, fmMatches, total } = getCmdResults();
    if (e.key === 'ArrowDown' && total > 0) {
      e.preventDefault();
      state.cmdIndex = (state.cmdIndex + 1) % total;
      render();


      return;
    }
    if (e.key === 'ArrowUp' && total > 0) {
      e.preventDefault();
      state.cmdIndex = (state.cmdIndex - 1 + total) % total;
      render();


      return;
    }
    if (e.key === 'Enter' && total > 0) {
      e.preventDefault();
      if (state.cmdIndex < scMatches.length) {
        const sc = scMatches[state.cmdIndex];
        state.cmdOpen = false;
        state.tab = 'shortcuts';
        state.shortcutCategory = 'All';
        state.query = sc.title;
      } else {
        const fm = fmMatches[state.cmdIndex - scMatches.length];
        state.cmdOpen = false;
        state.selectedFormula = fm.name;
      }
      render();


      return;
    }
  }

  if (state.tab === 'trainer' && document.activeElement?.id === 'trainer-capture') {
    const keys = normalizeKeyboardEvent(e);
    if (keys.length) {
      e.preventDefault();
      const t = state.trainer;
      t.pressedKeys = keys;
      const current = t.pool[t.index];
      const binding = current?.bindings[state.os];
      if (binding && binding.supported) {
        const hasNonMod = keys.some((k) => !['Cmd', 'Ctrl', 'Alt', 'Shift'].includes(k));
        if (hasNonMod) {
          t.attempts++;
          if (matchesBinding(keys, binding.keys)) {
            t.score++;
            t.streak++;
            if (t.streak > t.bestStreak) t.bestStreak = t.streak;
            if (t.timedActive) {
              t.index = (t.index + 1) % t.pool.length;
              t.revealed = false;
              t.pressedKeys = [];
              t.feedback = { ok: true, text: 'Correct! Next one...' };
            } else {
              t.feedback = { ok: true, text: 'Correct! Great muscle memory.' };
              t.revealed = true;
            }
          } else {
            t.streak = 0;
            if (t.timedActive && current && !t.missed.some((m) => m.id === current.id)) {
              t.missed.push(current);
            }
            t.feedback = { ok: false, text: 'Not quite — try again or click Reveal Answer.' };
          }
        }
      }
      render();


      document.getElementById('trainer-capture')?.focus();
    }
    return;
  }

  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    state.cmdOpen = !state.cmdOpen;
    state.cmdQuery = '';
    render();


    if (state.cmdOpen) {
      setTimeout(() => document.getElementById('cmd-input')?.focus(), 0);
    }
  } else if (e.key === 'Escape') {
    if (state.cmdOpen || state.selectedFormula) {
      state.cmdOpen = false;
      state.selectedFormula = null;
      render();


    }
  }
});

render();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
