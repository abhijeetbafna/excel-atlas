/**
 * Weighted client-side search across shortcuts and formulas.
 */
function rankedSearch(items, query, getScore) {
  const q = query.trim().toLowerCase();
  if (!q) return items;

  const tokens = q.split(/\s+/).filter(Boolean);
  return items
    .map((item) => {
      const score = getScore(item, q, tokens);
      return score > 0 ? { item, score } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.item);
}

export function searchShortcuts(shortcuts, query, os) {
  return rankedSearch(shortcuts, query, (item, q, tokens) => {
    const binding = item.bindings[os] || item.bindings.windows;
    const keyStr = binding.keys.join(' ').toLowerCase();
    const haystack = [item.title, item.description, item.category, keyStr, ...(item.tags || [])]
      .join(' ')
      .toLowerCase();

    if (!tokens.every((t) => haystack.includes(t))) return 0;

    let score = 1;
    if (item.title.toLowerCase().includes(q)) score += 10;
    if (keyStr.includes(q)) score += 8;
    if ((item.tags || []).some((t) => t.toLowerCase().includes(q))) score += 5;
    return score;
  });
}

export function searchFormulas(formulas, query) {
  return rankedSearch(formulas, query, (item, q, tokens) => {
    const haystack = [item.name, item.summary, item.category, item.minVersion, ...item.syntaxArgs]
      .join(' ')
      .toLowerCase();

    if (!tokens.every((t) => haystack.includes(t))) return 0;

    const nameLow = item.name.toLowerCase();
    let score = 1;
    if (nameLow === q) score += 20;
    else if (nameLow.startsWith(q)) score += 12;
    else if (nameLow.includes(q)) score += 8;
    if (item.summary.toLowerCase().includes(q)) score += 3;
    return score;
  });
}
