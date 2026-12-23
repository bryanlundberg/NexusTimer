import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { wcaAnalysisUrl } from '@/widgets/landing/lib/wcaAnalysis'
import { useNoticeDismissed } from '@/widgets/landing/model/useNoticeDismissed'

describe('wcaAnalysisUrl', () => {
  it('opens the matching language and falls back to english', () => {
    expect(wcaAnalysisUrl('es')).toBe('https://wcaanalysis.xyz/es/')
    expect(wcaAnalysisUrl('pt')).toBe('https://wcaanalysis.xyz/pt-br/')
    expect(wcaAnalysisUrl('zh')).toBe('https://wcaanalysis.xyz/zh-cn/')
    expect(wcaAnalysisUrl('en')).toBe('https://wcaanalysis.xyz/')
    expect(wcaAnalysisUrl('hi')).toBe('https://wcaanalysis.xyz/')
  })
})

describe('useNoticeDismissed', () => {
  beforeEach(() => localStorage.clear())

  it('hides the notice and remembers it', () => {
    const { result } = renderHook(() => useNoticeDismissed('notice-a'))
    expect(result.current.dismissed).toBe(false)
    act(() => result.current.dismiss())
    expect(result.current.dismissed).toBe(true)
    expect(localStorage.getItem('notice-a')).toBe('1')
  })

  it('still closes when storage is blocked', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    const { result } = renderHook(() => useNoticeDismissed('notice-b'))
    act(() => result.current.dismiss())
    expect(result.current.dismissed).toBe(true)
    spy.mockRestore()
  })
})
