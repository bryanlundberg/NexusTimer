import { act, renderHook } from '@testing-library/react'
import { useAppInit } from '@/shared/model/app-init/useAppInit'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { setStoredSelectedCubeId } from '@/shared/lib/selectedCubeStorage'
import { makeCube } from './fixtures/cube'

const { getAll } = vi.hoisted(() => ({ getAll: vi.fn() }))
vi.mock('@/entities/cube/api/indexdb', () => ({ cubesDB: { getAll } }))

const advance = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))

describe('useAppInit', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    getAll.mockReset()
    useTimerStore.setState({ cubes: null, selectedCube: null })
    setStoredSelectedCubeId('c1')
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('recovers the cubes and the selected cube when the first read fails', async () => {
    getAll.mockRejectedValueOnce(new Error('lost')).mockResolvedValue([makeCube({ id: 'c1' })])
    const { result } = renderHook(() => useAppInit())

    await advance(0)
    expect(result.current.isAppReady).toBe(false)
    await advance(250)

    expect(result.current.isAppReady).toBe(true)
    expect(useTimerStore.getState().cubes).toHaveLength(1)
    expect(useTimerStore.getState().selectedCube?.id).toBe('c1')
  })

  it('shows the app after repeated failures and still recovers later', async () => {
    getAll.mockRejectedValue(new Error('lost'))
    const { result } = renderHook(() => useAppInit())

    await advance(1250)
    expect(result.current.isAppReady).toBe(true)
    expect(useTimerStore.getState().cubes).toBeNull()

    getAll.mockResolvedValue([makeCube({ id: 'c1' })])
    await advance(5000)
    expect(useTimerStore.getState().selectedCube?.id).toBe('c1')
  })

  it('stops retrying after unmount', async () => {
    getAll.mockRejectedValue(new Error('lost'))
    const { unmount } = renderHook(() => useAppInit())
    await advance(0)
    unmount()
    await advance(10_000)

    expect(getAll).toHaveBeenCalledTimes(1)
  })
})
