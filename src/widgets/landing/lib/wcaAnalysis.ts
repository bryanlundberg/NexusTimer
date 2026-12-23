const PATHS: Record<string, string> = {
  de: 'de/',
  es: 'es/',
  fr: 'fr/',
  id: 'id/',
  it: 'it/',
  ja: 'ja/',
  ko: 'ko/',
  pl: 'pl/',
  pt: 'pt-br/',
  ru: 'ru/',
  uk: 'uk/',
  vi: 'vi/',
  zh: 'zh-cn/'
}

export const wcaAnalysisUrl = (locale: string) => `https://wcaanalysis.xyz/${PATHS[locale] ?? ''}`
