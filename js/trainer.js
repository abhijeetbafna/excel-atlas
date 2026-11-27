/**
 * Interactive Shortcut Muscle-Memory Trainer
 */

export function createTrainerState(shortcuts) {
  return {
    category: 'All',
    index: 0,
    streak: 0,
    bestStreak: 0,
    score: 0,
    attempts: 0,
    revealed: false,
    feedback: null, // { ok: boolean, text: string }
    pressedKeys: [],
    pool: buildPool(shortcuts, 'All'),
  };
}

export function buildPool(shortcuts, category) {
  const filtered = shortcuts.filter(
    (s) =>
      (category === 'All' || s.category === category) &&
      s.bindings.windows.supported // ensure valid baseline
  );
  return [...filtered].sort(() => Math.random() - 0.5);
}

export function normalizeKeyboardEvent(e) {
  const keys = [];
  if (e.metaKey) keys.push('Cmd');
  if (e.ctrlKey) keys.push('Ctrl');
  if (e.altKey) keys.push('Alt');
  if (e.shiftKey) keys.push('Shift');

  const raw = e.key;
  const ignore = ['Meta', 'Control', 'Alt', 'Shift', 'CapsLock', 'Tab'];
  if (!ignore.includes(raw)) {
    if (raw.startsWith('Arrow')) keys.push('Arrow');
    else if (raw === ' ') keys.push('Space');
    else if (raw === 'Enter') keys.push('Enter');
    else if (raw === 'Backspace') keys.push('Backspace');
    else if (raw === 'Home') keys.push('Home');
    else if (raw === 'End') keys.push('End');
    else if (raw === 'PageDown') keys.push('PgDn');
    else if (raw === 'PageUp') keys.push('PgUp');
    else if (/^F\d{1,2}$/i.test(raw)) keys.push(raw.toUpperCase());
    else keys.push(raw.length === 1 ? raw.toUpperCase() : raw);
  }
  return keys;
}

export function matchesBinding(pressed, targetKeys) {
  const norm = (k) => {
    const low = k.toLowerCase();
    if (low === 'return') return 'enter';
    if (low === 'option') return 'alt';
    return low;
  };
  const a = [...new Set(pressed.map(norm))].sort();
  const b = [...new Set(targetKeys.map(norm))].sort();
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

export function renderTrainerView(trainer, os, categories, renderKeyCombo, escapeHtml) {
  const current = trainer.pool[trainer.index];
  if (!current) {
    return `<div class="empty-state">No shortcuts available for this category.</div>`;
  }
  const binding = current.bindings[os];

  return `
    <div class="trainer-wrap">
      <div class="trainer-stats">
        <div class="stat-pill">Score: <strong>${trainer.score}/${trainer.attempts}</strong></div>
        <div class="stat-pill">Streak: <strong>🔥 ${trainer.streak}</strong></div>
        <div class="stat-pill">Best: <strong>${trainer.bestStreak}</strong></div>
        <select id="trainer-cat" class="select-input" aria-label="Trainer Category">
          ${categories
            .map(
              (c) =>
                `<option value="${escapeHtml(c)}" ${trainer.category === c ? 'selected' : ''}>${escapeHtml(c)}</option>`
            )
            .join('')}
        </select>
      </div>

      <div class="trainer-card">
        <div class="tag">${escapeHtml(current.category)} · ${os.toUpperCase()}</div>
        <h2 class="trainer-prompt">${escapeHtml(current.title)}</h2>
        <p class="card-desc">${escapeHtml(current.description)}</p>

        ${
          !binding.supported
            ? `<div class="callout callout-danger" style="max-width:480px;margin:12px auto">
                 Not natively supported on ${os.toUpperCase()}. ${escapeHtml(binding.workaround || '')}
               </div>`
            : `<div class="trainer-capture-box" tabindex="0" id="trainer-capture">
                 ${
                   trainer.pressedKeys.length
                     ? `<div class="key-combo">${trainer.pressedKeys.map((k) => `<kbd class="kbd">${escapeHtml(k)}</kbd>`).join('<span class="key-sep">+</span>')}</div>`
                     : `<span style="color:var(--text-subtle)">Press the key combination on your keyboard...</span>`
                 }
               </div>`
        }

        ${
          trainer.feedback
            ? `<div class="callout ${trainer.feedback.ok ? 'callout-success' : 'callout-danger'}" style="max-width:480px;margin:12px auto">
                 ${escapeHtml(trainer.feedback.text)}
               </div>`
            : ''
        }

        ${
          trainer.revealed
            ? `<div style="margin-top:14px">
                 <div style="font-size:12px;color:var(--text-subtle);margin-bottom:6px">Expected on ${os.toUpperCase()}:</div>
                 ${renderKeyCombo(binding, os)}
               </div>`
            : ''
        }

        <div class="trainer-actions">
          <button class="icon-btn" id="trainer-reveal">👁 Reveal Answer</button>
          <button class="icon-btn" id="trainer-next">Next Shortcut →</button>
        </div>
        <p style="font-size:12px;color:var(--text-subtle);margin-top:12px">
          Tip: Some browser shortcuts (like Ctrl/Cmd + T or W) are intercepted by your browser—use <strong>Reveal Answer</strong> for those.
        </p>
      </div>
    </div>
  `;
}
