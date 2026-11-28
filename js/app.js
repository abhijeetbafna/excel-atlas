/**
 * Main application controller: state, URL sync, event delegation, and root render.
 */
import { SHORTCUTS, SHORTCUT_CATEGORIES } from '../data/shortcuts.js';
import { FORMULAS, FORMULA_CATEGORIES } from '../data/formulas.js';
import { EXCEL_ERRORS } from '../data/errors.js';
import { LANGUAGES, getLocalizedFormulaName } from '../data/locales.js';
import { searchShortcuts, searchFormulas } from './search.js';
import { createTrainerState, buildPool, normalizeKeyboardEvent, matchesBinding, renderTrainerView } from './trainer.js';
import { createSandboxState, renderSandboxView } from './sandbox.js';
import { answerQuestion } from './bot.js';
import {
  BRAND_LOGO_SVG,
  escapeHtml,
  formatFormulaString,
  renderKeyCombo,
  renderShortcutCard,
  renderCompactShortcuts,
  renderCompareTable,
  renderFormulaCard,
  renderCompactFormulas,
  renderErrorCard,
  renderFormulaModal,
  renderMacGuideModal,
  renderCommandPalette,
  renderBotWidget,
} from './views.js';

const STORAGE_KEYS = {
  os: 'excelatlas_os',
  theme: 'excelatlas_theme',
  favShortcuts: 'excelatlas_fav_shortcuts',
  favFormulas: 'excelatlas_fav_formulas',
  separator: 'excelatlas_separator',
  lang: 'excelatlas_lang',
  density: 'excelatlas_density',
};

const loadSet = (key) => {
  try {
    return new Set(JSON.parse(localStorage.getItem(key) || '[]'));
  } catch {
    return new Set();
  }
};

const saveSet = (key, set) => localStorage.setItem(key, JSON.stringify([...set]));
const urlParams = new URLSearchParams(window.location.search);

const state = {
  os: urlParams.get('os') || localStorage.getItem(STORAGE_KEYS.os) || (navigator.userAgent.toLowerCase().includes('mac') ? 'mac' : 'windows'),
  tab: urlParams.get('tab') || 'shortcuts',
  shortcutCategory: 'All',
  formulaCategory: 'All',
  formulaVersion: urlParams.get('ver') || 'All',
  query: urlParams.get('q') || '',
  separator: urlParams.get('sep') || localStorage.getItem(STORAGE_KEYS.separator) || ',',
  lang: urlParams.get('lang') || localStorage.getItem(STORAGE_KEYS.lang) || 'en',
  density: localStorage.getItem(STORAGE_KEYS.density) || 'cards',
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
        suggestions: ['How to use VLOOKUP?', 'Shortcut in Mac for AutoFit Row Height', 'Why do I get #SPILL!?', 'VLOOKUP vs XLOOKUP'],
      },
    },
  ],
  toast: '',
};

if (state.theme === 'dark') document.documentElement.classList.add('dark');

function syncUrlState() {
  const params = new URLSearchParams();
  params.set('os', state.os);
  params.set('tab', state.tab);
  if (state.query) params.set('q', state.query);
  if (state.separator !== ',') params.set('sep', state.separator);
  if (state.lang !== 'en') params.set('lang', state.lang);
  if (state.formulaVersion !== 'All') params.set('ver', state.formulaVersion);
  if (state.selectedFormula) params.set('formula', state.selectedFormula);
  window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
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

function toggleFav(set, key, id) {
  if (set.has(id)) set.delete(id);
  else set.add(id);
  saveSet(key, set);
  render();
}

function getCmdResults() {
  const scMatches = searchShortcuts(SHORTCUTS, state.cmdQuery, state.os).slice(0, 6);
  const fmMatches = searchFormulas(FORMULAS, state.cmdQuery).slice(0, 5);
  return { scMatches, fmMatches, total: scMatches.length + fmMatches.length };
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
  Object.assign(t, {
    pool: buildPool(SHORTCUTS, t.category),
    index: 0,
    score: 0,
    attempts: 0,
    streak: 0,
    missed: [],
    revealed: false,
    feedback: null,
    pressedKeys: [],
    timedFinished: false,
    timedActive: true,
    timeLeft: 60,
  });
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

function renderMainContent() {
  if (state.tab === 'shortcuts') {
    const base = state.shortcutCategory === 'All' ? SHORTCUTS : SHORTCUTS.filter((s) => s.category === state.shortcutCategory);
    const items = searchShortcuts(base, state.query, state.os);
    if (!items.length) return `<div class="empty-state">No shortcuts match "<strong>${escapeHtml(state.query)}</strong>".</div>`;
    if (state.density === 'compare') return renderCompareTable(items, state);
    if (state.density === 'compact') return renderCompactShortcuts(items, state);
    return `<div class="grid">${items.map((s) => renderShortcutCard(s, state)).join('')}</div>`;
  }

  if (state.tab === 'formulas') {
    let base = state.formulaCategory === 'All' ? FORMULAS : FORMULAS.filter((f) => f.category === state.formulaCategory);
    if (state.formulaVersion === 'Legacy') base = base.filter((f) => f.minVersion === 'All');
    else if (state.formulaVersion !== 'All') base = base.filter((f) => f.minVersion === state.formulaVersion);
    const items = searchFormulas(base, state.query);
    if (!items.length) return `<div class="empty-state">No formulas match "<strong>${escapeHtml(state.query)}</strong>".</div>`;
    return state.density === 'compact'
      ? renderCompactFormulas(items, state)
      : `<div class="grid">${items.map((f) => renderFormulaCard(f, state)).join('')}</div>`;
  }

  if (state.tab === 'errors') {
    const q = state.query.trim().toLowerCase();
    const errs = q ? EXCEL_ERRORS.filter((e) => [e.code, e.title, e.meaning, ...e.causes, ...e.fixes].join(' ').toLowerCase().includes(q)) : EXCEL_ERRORS;
    return errs.length ? `<div class="grid">${errs.map(renderErrorCard).join('')}</div>` : `<div class="empty-state">No error codes match "<strong>${escapeHtml(state.query)}</strong>".</div>`;
  }

  if (state.tab === 'trainer') return renderTrainerView(state.trainer, state.os, SHORTCUT_CATEGORIES, renderKeyCombo, escapeHtml);
  if (state.tab === 'sandbox') return renderSandboxView(state.sandbox, state.separator, escapeHtml);

  const favCount = state.favShortcuts.size + state.favFormulas.size;
  if (!favCount) {
    return `<div class="empty-state">Your personal cheat sheet is empty. Click <strong>☆</strong> on any shortcut or formula to pin it here, then print or export.</div>`;
  }
  const pinnedSc = SHORTCUTS.filter((s) => state.favShortcuts.has(s.id));
  const pinnedFm = FORMULAS.filter((f) => state.favFormulas.has(f.name));
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;gap:10px;flex-wrap:wrap" class="no-print">
      <p style="margin:0;color:var(--text-muted);font-size:13.5px">Showing your pinned items for <strong>${state.os.toUpperCase()}</strong>.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="icon-btn" id="export-md-btn">📋 Copy Markdown</button>
        <button class="icon-btn" id="export-json-btn">⬇ Export JSON</button>
        <label class="icon-btn" style="cursor:pointer">⬆ Import JSON<input type="file" id="import-json-input" accept=".json" style="display:none" /></label>
        <button class="icon-btn" id="print-btn">🖨 Print / Save PDF</button>
      </div>
    </div>
    ${pinnedSc.length ? `<h3 style="margin:18px 0 4px">Pinned Shortcuts</h3><div class="grid">${pinnedSc.map((s) => renderShortcutCard(s, state)).join('')}</div>` : ''}
    ${pinnedFm.length ? `<h3 style="margin:18px 0 4px">Pinned Formulas</h3><div class="grid">${pinnedFm.map((f) => renderFormulaCard(f, state)).join('')}</div>` : ''}
  `;
}

function render() {
  const favCount = state.favShortcuts.size + state.favFormulas.size;
  const categories = state.tab === 'shortcuts' ? SHORTCUT_CATEGORIES : FORMULA_CATEGORIES;
  const activeCat = state.tab === 'shortcuts' ? state.shortcutCategory : state.formulaCategory;
  const activeElId = document.activeElement?.id;
  const selStart = document.activeElement?.selectionStart;

  document.getElementById('app').innerHTML = `
    <header class="site-header">
      <div class="container header-inner">
        <div class="brand">
          <div class="brand-logo">${BRAND_LOGO_SVG}</div>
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
          <button class="icon-btn" id="cmd-open-btn" title="Quick Search (Cmd/Ctrl + K)">🔍 Quick Jump <span style="font-size:11px;opacity:0.7">${state.os === 'mac' ? '⌘K' : 'Ctrl+K'}</span></button>
          <button class="icon-btn" id="theme-toggle" title="Toggle Dark/Light Theme">${state.theme === 'dark' ? '☀️' : '🌙'}</button>
        </div>
      </div>
    </header>

    <main class="container">
      <section class="toolbar no-print">
        <div class="toolbar-top">
          <nav class="tabs" aria-label="Sections">
            <button class="tab-btn ${state.tab === 'shortcuts' ? 'active' : ''}" data-tab="shortcuts">⌨️ Shortcuts <span class="badge-count">${SHORTCUTS.length}</span></button>
            <button class="tab-btn ${state.tab === 'formulas' ? 'active' : ''}" data-tab="formulas">𝑓𝑥 Formulas <span class="badge-count">${FORMULAS.length}</span></button>
            <button class="tab-btn ${state.tab === 'errors' ? 'active' : ''}" data-tab="errors">⚠️ Errors <span class="badge-count">${EXCEL_ERRORS.length}</span></button>
            <button class="tab-btn ${state.tab === 'trainer' ? 'active' : ''}" data-tab="trainer">🎯 Trainer</button>
            <button class="tab-btn ${state.tab === 'sandbox' ? 'active' : ''}" data-tab="sandbox">🧪 Sandbox</button>
            <button class="tab-btn ${state.tab === 'favorites' ? 'active' : ''}" data-tab="favorites">★ My Cheat Sheet <span class="badge-count">${favCount}</span></button>
          </nav>

          ${
            ['shortcuts', 'formulas', 'errors'].includes(state.tab)
              ? `<div class="search-box">
                  <span class="search-icon">🔍</span>
                  <input id="main-search" type="text" class="search-input" placeholder="Filter ${state.tab}..." value="${escapeHtml(state.query)}" />
                  <span class="search-kbd-hint">${state.os === 'mac' ? '⌘K' : 'Ctrl+K'}</span>
                </div>
                ${
                  state.tab !== 'errors'
                    ? `<div class="os-switcher" aria-label="View Mode">
                        <button class="os-btn ${state.density === 'cards' ? 'active' : ''}" data-density="cards">▦ Cards</button>
                        <button class="os-btn ${state.density === 'compact' ? 'active' : ''}" data-density="compact">☰ List</button>
                        ${state.tab === 'shortcuts' ? `<button class="os-btn ${state.density === 'compare' ? 'active' : ''}" data-density="compare">⇄ Compare OS</button>` : ''}
                      </div>`
                    : ''
                }`
              : ''
          }
        </div>

        ${
          state.tab === 'shortcuts' || state.tab === 'formulas'
            ? `<div class="filter-row">
                <div class="pills">${categories.map((c) => `<button class="pill ${activeCat === c ? 'active' : ''}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}</div>
                ${state.tab === 'shortcuts' && state.os === 'mac' ? `<button class="icon-btn" id="mac-guide-btn">⌘ Custom Mac Keybindings Guide</button>` : ''}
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
      ${renderMainContent()}
    </main>

    ${renderFormulaModal(state)}
    ${renderMacGuideModal(state.macGuideOpen)}
    ${renderCommandPalette(state, getCmdResults())}
    ${renderBotWidget(state)}
    ${state.toast ? `<div class="toast">${escapeHtml(state.toast)}</div>` : ''}
  `;

  if (['main-search', 'cmd-input', 'sandbox-formula', 'bot-input'].includes(activeElId)) {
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

// --- Event Delegation ---
document.addEventListener('click', (e) => {
  if (e.altKey && e.target.dataset?.sbR !== undefined) {
    e.preventDefault();
    const cols = ['A', 'B', 'C', 'D'];
    state.sandbox.formula += `${cols[Number(e.target.dataset.sbC)]}${Number(e.target.dataset.sbR) + 1}`;
    return render();
  }
  const target = e.target.closest('button, [data-close-modal], [data-close-cmd], [data-close-mac-guide]');
  if (!target) return;

  if (target.dataset.os) {
    state.os = target.dataset.os;
    if (state.density === 'compare') state.density = 'cards';
    localStorage.setItem(STORAGE_KEYS.os, state.os);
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
  } else if (target.dataset.density) {
    state.density = target.dataset.density;
    localStorage.setItem(STORAGE_KEYS.density, state.density);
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
  } else if (target.dataset.jumpShortcut || target.dataset.cmdShortcut) {
    state.cmdOpen = false;
    state.tab = 'shortcuts';
    state.shortcutCategory = 'All';
    state.query = target.dataset.jumpShortcut || target.dataset.cmdShortcut;
    render();
  } else if (target.id === 'cmd-open-btn') {
    state.cmdOpen = true;
    state.cmdQuery = '';
    state.cmdIndex = 0;
    render();
    setTimeout(() => document.getElementById('cmd-input')?.focus(), 0);
  } else if (target.dataset.closeModal && e.target === target) {
    state.selectedFormula = null;
    render();
  } else if (target.dataset.closeCmd && e.target === target) {
    state.cmdOpen = false;
    render();
  } else if (target.id === 'mac-guide-btn') {
    state.macGuideOpen = true;
    render();
  } else if (target.dataset.closeMacGuide && e.target === target) {
    state.macGuideOpen = false;
    render();
  } else if (target.id === 'print-btn') {
    window.print();
  } else if (target.id === 'export-md-btn') {
    const scRows = SHORTCUTS.filter((s) => state.favShortcuts.has(s.id)).map((s) => `| ${s.title} | ${s.bindings[state.os].supported ? s.bindings[state.os].keys.join(' + ') : 'N/A'} | ${s.category} |`);
    const fmRows = FORMULAS.filter((f) => state.favFormulas.has(f.name)).map((f) => `| ${getLocalizedFormulaName(f.name, state.lang)} | \`${formatFormulaString(getLocalizedFormulaName(f.name, state.lang), f.syntaxArgs, state.separator)}\` | Excel ${f.minVersion} |`);
    copyText([scRows.length ? `### Excel Shortcuts (${state.os.toUpperCase()})\n| Action | Shortcut | Category |\n| :--- | :--- | :--- |\n${scRows.join('\n')}` : '', fmRows.length ? `### Excel Formulas\n| Formula | Syntax | Version |\n| :--- | :--- | :--- |\n${fmRows.join('\n')}` : ''].filter(Boolean).join('\n\n'));
  } else if (target.id === 'export-json-btn') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ shortcuts: [...state.favShortcuts], formulas: [...state.favFormulas] }, null, 2)], { type: 'application/json' }));
    a.download = 'excel-shortcut-keys-cheatsheet.json';
    a.click();
    showToast('Exported excel-shortcut-keys-cheatsheet.json');
  } else if (target.id === 'trainer-reveal') {
    state.trainer.revealed = true;
    const cur = state.trainer.pool[state.trainer.index];
    if (state.trainer.timedActive && cur && !state.trainer.missed.some((m) => m.id === cur.id)) state.trainer.missed.push(cur);
    render();
  } else if (target.id === 'trainer-start-60') {
    startTrainer60s();
  } else if (target.id === 'trainer-free-mode') {
    stopTrainerTimer();
    Object.assign(state.trainer, { timedActive: false, timedFinished: false });
    render();
  } else if (target.id === 'trainer-next') {
    Object.assign(state.trainer, { index: (state.trainer.index + 1) % state.trainer.pool.length, revealed: false, feedback: null, pressedKeys: [] });
    render();
    setTimeout(() => document.getElementById('trainer-capture')?.focus(), 0);
  } else if (target.dataset.sbPreset) {
    state.sandbox.formula = target.dataset.sbPreset;
    render();
  } else if (target.dataset.sbInsert) {
    state.sandbox.formula += target.dataset.sbInsert;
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
  } else if (target.id === 'bot-send' || target.dataset.botAsk) {
    const q = (target.dataset.botAsk || state.botInput).trim();
    if (q) {
      state.botMessages.push({ role: 'user', text: q }, { role: 'bot', res: answerQuestion(q, { os: state.os, separator: state.separator, lang: state.lang }) });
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
    Object.assign(state.trainer, { category: e.target.value, pool: buildPool(SHORTCUTS, e.target.value), index: 0, revealed: false, feedback: null, pressedKeys: [] });
    render();
  } else if (e.target.dataset.sbR !== undefined) {
    state.sandbox.grid[Number(e.target.dataset.sbR)][Number(e.target.dataset.sbC)] = e.target.value;
    render();
  } else if (e.target.id === 'import-json-input' && e.target.files?.[0]) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        (data.shortcuts || []).forEach((id) => state.favShortcuts.add(id));
        (data.formulas || []).forEach((n) => state.favFormulas.add(n));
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
    state.builderArgs[Number(e.target.dataset.builderIdx)] = e.target.value;
    const item = FORMULAS.find((f) => f.name === state.selectedFormula);
    if (item) {
      const fields = item.syntaxArgs.filter((a) => a !== '...');
      const args = fields.map((a, i) => state.builderArgs[i] ?? a.replace(/^\[|\]$/g, '')).filter((_, i) => !fields[i].startsWith('[') || (state.builderArgs[i] && state.builderArgs[i].trim() !== ''));
      const built = formatFormulaString(getLocalizedFormulaName(item.name, state.lang), args, state.separator);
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
      return render();
    }
    if (e.key === 'ArrowUp' && total > 0) {
      e.preventDefault();
      state.cmdIndex = (state.cmdIndex - 1 + total) % total;
      return render();
    }
    if (e.key === 'Enter' && total > 0) {
      e.preventDefault();
      state.cmdOpen = false;
      if (state.cmdIndex < scMatches.length) {
        state.tab = 'shortcuts';
        state.shortcutCategory = 'All';
        state.query = scMatches[state.cmdIndex].title;
      } else {
        state.selectedFormula = fmMatches[state.cmdIndex - scMatches.length].name;
      }
      return render();
    }
  }
  if (state.tab === 'trainer' && document.activeElement?.id === 'trainer-capture') {
    const keys = normalizeKeyboardEvent(e);
    if (!keys.length) return;
    e.preventDefault();
    const t = state.trainer;
    t.pressedKeys = keys;
    const cur = t.pool[t.index];
    const binding = cur?.bindings[state.os];
    if (binding?.supported && keys.some((k) => !['Cmd', 'Ctrl', 'Alt', 'Shift'].includes(k))) {
      t.attempts++;
      if (matchesBinding(keys, binding.keys)) {
        t.score++;
        t.streak++;
        if (t.streak > t.bestStreak) t.bestStreak = t.streak;
        if (t.timedActive) {
          Object.assign(t, { index: (t.index + 1) % t.pool.length, revealed: false, pressedKeys: [], feedback: { ok: true, text: 'Correct! Next one...' } });
        } else {
          Object.assign(t, { feedback: { ok: true, text: 'Correct! Great muscle memory.' }, revealed: true });
        }
      } else {
        t.streak = 0;
        if (t.timedActive && cur && !t.missed.some((m) => m.id === cur.id)) t.missed.push(cur);
        t.feedback = { ok: false, text: 'Not quite — try again or click Reveal Answer.' };
      }
    }
    render();
    document.getElementById('trainer-capture')?.focus();
    return;
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    state.cmdOpen = !state.cmdOpen;
    state.cmdQuery = '';
    state.cmdIndex = 0;
    render();
    if (state.cmdOpen) setTimeout(() => document.getElementById('cmd-input')?.focus(), 0);
  } else if (e.key === 'Escape' && (state.cmdOpen || state.selectedFormula || state.macGuideOpen)) {
    state.cmdOpen = false;
    state.selectedFormula = null;
    state.macGuideOpen = false;
    render();
  }
});

render();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
