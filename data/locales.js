export const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'de', label: 'Deutsch (DE)' },
  { code: 'es', label: 'Español (ES)' },
  { code: 'fr', label: 'Français (FR)' },
];

export const FORMULA_TRANSLATIONS = {
  XLOOKUP: { de: 'XVERWEIS', es: 'BUSCARX', fr: 'RECHERCHEX' },
  VLOOKUP: { de: 'SVERWEIS', es: 'BUSCARV', fr: 'RECHERCHEV' },
  INDEX: { de: 'INDEX', es: 'INDICE', fr: 'INDEX' },
  MATCH: { de: 'VERGLEICH', es: 'COINCIDIR', fr: 'EQUIV' },
  IF: { de: 'WENN', es: 'SI', fr: 'SI' },
  IFS: { de: 'WENNS', es: 'SI.CONJUNTO', fr: 'SI.CONDITIONS' },
  IFERROR: { de: 'WENNFEHLER', es: 'SI.ERROR', fr: 'SIERREUR' },
  LET: { de: 'LET', es: 'LET', fr: 'LET' },
  FILTER: { de: 'FILTER', es: 'FILTRAR', fr: 'FILTRE' },
  UNIQUE: { de: 'EINDEUTIG', es: 'UNICOS', fr: 'UNIQUE' },
  SORT: { de: 'SORTIEREN', es: 'ORDENAR', fr: 'TRIER' },
  TEXTSPLIT: { de: 'TEXTTEILEN', es: 'DIVIDIRTEXTO', fr: 'FRACTIONNER.TEXTE' },
  SUM: { de: 'SUMME', es: 'SUMA', fr: 'SOMME' },
  SUMIFS: { de: 'SUMMEWENNS', es: 'SUMAR.SI.CONJUNTO', fr: 'SOMME.SI.ENS' },
  COUNTIFS: { de: 'ZÄHLENWENNS', es: 'CONTAR.SI.CONJUNTO', fr: 'NB.SI.ENS' },
  SUBTOTAL: { de: 'TEILERGEBNIS', es: 'SUBTOTALES', fr: 'SOUS.TOTAL' },
  TEXTJOIN: { de: 'TEXTVERKETTEN', es: 'UNIRCADENAS', fr: 'JOINDRE.TEXTE' },
  TRIM: { de: 'GLÄTTEN', es: 'ESPACIOS', fr: 'SUPPRESPACE' },
  TEXT: { de: 'TEXT', es: 'TEXTO', fr: 'TEXTE' },
  TODAY: { de: 'HEUTE', es: 'HOY', fr: 'AUJOURDHUI' },
  EOMONTH: { de: 'MONATSENDE', es: 'FIN.MES', fr: 'FIN.MOIS' },
  NETWORKDAYS: { de: 'NETTOARBEITSTAGE', es: 'DIAS.LAB', fr: 'NB.JOURS.OUVRES' },
  PMT: { de: 'RMZ', es: 'PAGO', fr: 'VPM' },
  XIRR: { de: 'XINTZINSFUSS', es: 'TIR.NO.PER', fr: 'TRI.PAIEMENTS' },
};

export function getLocalizedFormulaName(name, lang) {
  if (!lang || lang === 'en') return name;
  return FORMULA_TRANSLATIONS[name]?.[lang] || name;
}
