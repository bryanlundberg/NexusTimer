export function formatRarity(pct: number, locale: string): string {
  if (pct > 0 && pct < 0.1) return `<${(0.1).toLocaleString(locale)}`
  return pct.toLocaleString(locale, { maximumFractionDigits: pct < 10 ? 1 : 0 })
}
