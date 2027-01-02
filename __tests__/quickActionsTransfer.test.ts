import { act, cleanup, renderHook } from '@testing-library/react'
import useQuickActions from '@/features/manage-solves/model/useQuickActions'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { useOverlayStore } from '@/shared/model/overlay-store/useOverlayStore'
import type { Cube } from '@/entities/cube/model/types'
import type { Solve } from '@/entities/solve/model/types'

const { push } = vi.hoisted(() => ({ push: vi.fn() }))
vi.mock('@/shared/config/i18n/navigation', () => ({ useRouter: () => ({ push }) }))

describe('transfer collection navigation', () => {
  afterEach(() => {
    cleanup()
    useTimerStore.setState({ selectedCube: null })
    useOverlayStore.getState().close()
  })

  it.each(['acubemy:Practice + drills', 'acubemy:雪 & #? %', 'regular-id'])(
    'preserves the selected collection ID %s',
    (id) => {
      useTimerStore.setState({ selectedCube: { id } as Cube })
      const { result } = renderHook(() => useQuickActions({ cubeId: id } as Solve))
      act(() => result.current.handleTransferCollection())
      expect(push).toHaveBeenCalledTimes(1)
      const url = new URL(push.mock.calls[0][0], 'https://example.test')
      expect(url.pathname).toBe('/transfer-solves')
      expect(url.searchParams.get('source-collection')).toBe(id)
      expect([...url.searchParams.keys()]).toEqual(['source-collection'])
      expect(url.hash).toBe('')
    }
  )
})
