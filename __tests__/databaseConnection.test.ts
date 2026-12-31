import type { Cube } from '@/entities/cube/model/types'

const { openDB } = vi.hoisted(() => ({ openDB: vi.fn() }))
vi.mock('idb', () => ({ openDB }))

const lost = (name = 'InvalidStateError') => new DOMException('The database connection is closing', name)

const connection = (getAll: () => Promise<unknown[]>) => ({
  getAll: vi.fn(getAll),
  put: vi.fn(async () => 'c1'),
  close: vi.fn()
})

const load = async () => (await import('@/shared/config/indexdb/indexdb')).database

describe('database connection', () => {
  beforeEach(() => {
    vi.resetModules()
    openDB.mockReset()
  })

  it('shares one connection between simultaneous callers', async () => {
    openDB.mockResolvedValue(connection(async () => []))
    const store = (await load()).create('nx-data')

    await Promise.all([store.find().get(), store.find().get()])

    expect(openDB).toHaveBeenCalledTimes(1)
  })

  it.each(['InvalidStateError', 'UnknownError'])('reopens and repeats the read after %s', async (name) => {
    const dead = connection(async () => Promise.reject(lost(name)))
    openDB.mockResolvedValueOnce(dead).mockResolvedValueOnce(connection(async () => [{ id: 'c1' }]))
    const store = (await load()).create('nx-data')

    expect(await store.find().get()).toEqual([{ id: 'c1' }])
    expect(dead.close).toHaveBeenCalled()
  })

  it('saves a write that found the connection closed', async () => {
    const dead = connection(async () => [])
    dead.put.mockRejectedValue(lost())
    const alive = connection(async () => [])
    openDB.mockResolvedValueOnce(dead).mockResolvedValueOnce(alive)
    const store = (await load()).create('nx-data')

    await store.put({ id: 'c1' } as Cube)

    expect(alive.put).toHaveBeenCalledWith('nx-data', { id: 'c1' })
  })

  it('reopens after the browser terminates the connection', async () => {
    openDB.mockImplementation(async () => connection(async () => []))
    const database = await load()
    const store = database.create('nx-data')
    await store.find().get()
    expect(database.ready).toBe(true)

    openDB.mock.calls[0][2].terminated()
    expect(database.ready).toBe(false)
    await store.find().get()

    expect(openDB).toHaveBeenCalledTimes(2)
  })

  it('tries to open again after a failed open', async () => {
    openDB.mockRejectedValueOnce(lost('UnknownError')).mockResolvedValueOnce(connection(async () => []))
    const store = (await load()).create('nx-data')

    await expect(store.find().get()).rejects.toThrow()
    expect(await store.find().get()).toEqual([])
  })

  it('does not repeat other errors', async () => {
    openDB.mockResolvedValue(connection(async () => Promise.reject(lost('QuotaExceededError'))))
    const store = (await load()).create('nx-data')

    await expect(store.find().get()).rejects.toThrow()
    expect(openDB).toHaveBeenCalledTimes(1)
  })
})
