import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useApplyBackup } from '@/features/manage-backups/model/useApplyBackup'
import { waitForStoredBackup } from '@/shared/model/backup/waitForStoredBackup'

const SUFFIX = '0123456789abcdef0123456789abcdef'

const mocks = vi.hoisted(() => ({
  replaceAll: vi.fn(async (cubes: unknown[]) => cubes),
  getAllDatabase: vi.fn(),
  upload: vi.fn(),
  current: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
  mutate: vi.fn()
}))

vi.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }))
vi.mock('sonner', () => ({ toast: { success: mocks.success, error: mocks.error } }))
vi.mock('@/shared/model/useAlert', () => ({ default: () => async () => true }))
vi.mock('@/shared/model/useSession', () => ({ useSession: () => ({ data: { user: { id: 'u1' } } }) }))
vi.mock('@/entities/backup/model/useBackups', () => ({ useBackups: () => ({ mutate: mocks.mutate }) }))
vi.mock('@/shared/model/backup/useSyncBackup', () => ({ useSyncBackup: () => ({ handleUploadBackup: mocks.upload }) }))
vi.mock('@/shared/model/backup/pullIfBehind', () => ({ fetchCurrentBackup: mocks.current }))
vi.mock('@/shared/model/backup/syncMarker', () => ({
  readSyncMarker: async () => SUFFIX,
  writeSyncMarker: vi.fn()
}))
vi.mock('@/entities/cube/api/indexdb', () => ({
  cubesDB: { replaceAll: mocks.replaceAll, getAllDatabase: mocks.getAllDatabase }
}))

const solve = (id: string) => ({
  id,
  startTime: 0,
  endTime: 1000,
  time: 1000,
  scramble: 'R U',
  bookmark: false,
  dnf: false,
  plus2: false,
  rating: 0,
  cubeId: 'c1',
  isDeleted: false,
  updatedAt: 1
})
const cube = (solves: string[]) => ({
  id: 'c1',
  name: 'Main',
  category: '3x3',
  createdAt: 1,
  favorite: false,
  isDeleted: false,
  updatedAt: 1,
  solves: { session: solves.map(solve), all: [] }
})

const stored = { url: `https://files.test/20261114T100000Z-${SUFFIX}.json`, updatedAt: 1 }
const backup = { id: 'old.json', url: 'https://files.test/old.json', createdAt: 1, size: 1, isCurrent: false }

const apply = async () => {
  const { result } = renderHook(() => useApplyBackup())
  await act(() => result.current.applyBackup(backup))
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.getAllDatabase.mockResolvedValue([cube(['new'])])
  mocks.upload.mockResolvedValue(true)
  mocks.current.mockResolvedValue(stored)
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(JSON.stringify([cube(['old'])])))
  )
})

describe('useApplyBackup', () => {
  it('stores the current data before replacing it', async () => {
    await apply()

    expect(mocks.upload).toHaveBeenCalledTimes(2)
    expect(mocks.upload.mock.invocationCallOrder[0]).toBeLessThan(mocks.replaceAll.mock.invocationCallOrder[0])
    expect(mocks.success).toHaveBeenCalledWith('SettingsPage.backup-applied')
  })

  it('leaves the device untouched when the current data cannot be stored', async () => {
    mocks.upload.mockResolvedValue(false)
    await apply()

    expect(mocks.replaceAll).not.toHaveBeenCalled()
    expect(mocks.error).toHaveBeenCalledWith('SettingsPage.backup-apply-unsaved')
  })

  it('does not upload an empty device over the cloud', async () => {
    mocks.getAllDatabase.mockResolvedValue([])
    await apply()

    expect(mocks.replaceAll).toHaveBeenCalledTimes(1)
    expect(mocks.upload).toHaveBeenCalledTimes(1)
  })
})

describe('waitForStoredBackup', () => {
  it('retries until the server points at the uploaded file', async () => {
    const fetchCurrent = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(null)
    fetchCurrent.mockResolvedValue(stored)

    expect(await waitForStoredBackup('u1', { delay: 0, fetchCurrent })).toBe(true)
    expect(fetchCurrent).toHaveBeenCalledTimes(3)
  })

  it('gives up when the server keeps another backup', async () => {
    const other = { url: `https://files.test/20261114T100000Z-${'f'.repeat(32)}.json`, updatedAt: 1 }

    expect(await waitForStoredBackup('u1', { attempts: 2, delay: 0, fetchCurrent: async () => other })).toBe(false)
  })
})
