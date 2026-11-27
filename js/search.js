/**
 * Weighted client-side search across shortcuts and formulas.
 */
export function searchShortcuts(shortcuts, query, os) {
  const q = query.trim().toLowerCase();
  if (!q) return shortcuts;

  const tokens = q.split(/\s+/).filter(Boolean);

  return shortcuts
    .map((item) => {
      const binding = item.bindings[os] || item.bindings.windows;
      const keyStr = binding.keys.join(' ').toLowerCase();
      const haystack = [
        item.title,
        item.description,
        item.category,
        keyStr,
        ...(item.tags || []),
      ]
        .join(' ')
        .toLowerCase();

      const allMatch = tokens.every((t) => haystack.includes(t));
      if (!allMatch) return null;

      let score = 0;
      if (item.title.toLowerCase().includes(q)) score += 10;
      if (keyStr.includes(q)) score += 8;
      if ((item.tags || []).some((t) => t.toLowerCase().includes(q))) score += 5;
      score += 1;

      return { item, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.item);
}

export function searchFormulas(formulas, query) {
  const q = query.trim().toLowerCase();
  if (!q) return formulas;

  const tokens = q.split(/\s+/).filter(Boolean);

  return formulas
    .map((item) => {
      const haystack = [
        item.name,
        item.summary,
        item.category,
        item.minVersion,
        ...item.syntaxArgs,
      ]
        .join(' ')
        .toLowerCase();

      const allMatch = tokens.every((t) => haystack.includes(t));
      if (!allMatch) return null;

      let score = 0;
      if (item.name.toLowerCase() === q) score += 20;
      else if (item.name.toLowerCase().startsWith(q)) score += 12;
      else if (item.name.toLowerCase().includes(q)) score += 8;
      if (item.summary.toLowerCase().includes(q)) score += 3;
      score += 1;

      return { item, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.item);
}
