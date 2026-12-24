import { describe, expect, it } from 'vitest'
import { wcaAnalysisUrl } from '@/widgets/landing/lib/wcaAnalysis'

describe('wcaAnalysisUrl', () => {
  it('opens the matching language and falls back to english', () => {
    expect(wcaAnalysisUrl('es')).toBe('https://wcaanalysis.xyz/es/')
    expect(wcaAnalysisUrl('pt')).toBe('https://wcaanalysis.xyz/pt-br/')
    expect(wcaAnalysisUrl('zh')).toBe('https://wcaanalysis.xyz/zh-cn/')
    expect(wcaAnalysisUrl('en')).toBe('https://wcaanalysis.xyz/')
    expect(wcaAnalysisUrl('hi')).toBe('https://wcaanalysis.xyz/')
  })
})
