import { createHmac } from 'node:crypto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { isSignedByPaddle } from '../src/infra/paddle'
import { PurchaseModel } from '../src/modules/purchases/purchases.model'
import {
  type Payment,
  type PurchasesRepository,
  type PurchaseStatus,
  purchasesRepository,
  purchasesUserData
} from '../src/modules/purchases/purchases.repository'
import { createPurchasesService } from '../src/modules/purchases/purchases.service'
import { buildTestApp, testEnv } from './helpers'

const USER = '64b7f0c2a1b2c3d4e5f60718'
const PRICE = 'pri_plus'
const SECRET = 'pdl_ntfset_test'
const PAID_AT = '2026-12-25T10:18:48.294633Z'
const PAID_AT_MS = Date.parse(PAID_AT)

const sale = (id = 'txn_1', { priceId = PRICE, customData = { userId: USER } as unknown } = {}) => ({
  event_id: 'evt_1',
  event_type: 'transaction.completed',
  occurred_at: '2026-12-25T10:18:50.155553Z',
  data: {
    id,
    status: 'completed',
    custom_data: customData,
    currency_code: 'USD',
    billed_at: PAID_AT,
    items: [{ price: { id: priceId }, quantity: 1 }],
    details: { totals: { grand_total: '1190', tax: '190' } }
  }
})

const adjustment = (change: Record<string, unknown> = {}, event = 'adjustment.updated') => ({
  event_id: 'evt_2',
  event_type: event,
  occurred_at: '2026-12-26T08:54:10.646377Z',
  data: {
    id: 'adj_1',
    transaction_id: 'txn_1',
    action: 'refund',
    type: 'full',
    status: 'approved',
    items: [{ type: 'full' }],
    ...change
  }
})

const sign = (body: string, at: number, secret = SECRET) => {
  const ts = Math.floor(at / 1000)
  return `ts=${ts};h1=${createHmac('sha256', secret).update(`${ts}:${body}`).digest('hex')}`
}

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('paddle signature', () => {
  const now = Date.parse('2026-12-25T10:18:51Z')
  const body = JSON.stringify(sale())

  it('accepts a notice signed with the secret', () => {
    expect(isSignedByPaddle({ signature: sign(body, now), body, now }, SECRET)).toBe(true)
  })

  it('accepts any of the signatures sent while the secret rotates', () => {
    const [ts, valid] = sign(body, now).split(';')
    expect(isSignedByPaddle({ signature: `${ts};h1=${'0'.repeat(64)};${valid}`, body, now }, SECRET)).toBe(true)
  })

  it('rejects a changed body, another secret and a missing or broken signature', () => {
    const signature = sign(body, now)

    expect(isSignedByPaddle({ signature, body: body.replace(USER, 'f'.repeat(24)), now }, SECRET)).toBe(false)
    expect(isSignedByPaddle({ signature, body, now }, 'pdl_ntfset_other')).toBe(false)
    expect(isSignedByPaddle({ signature: undefined, body, now }, SECRET)).toBe(false)
    expect(isSignedByPaddle({ signature: 'h1=', body, now }, SECRET)).toBe(false)
    expect(isSignedByPaddle({ signature: signature.split(';')[0], body, now }, SECRET)).toBe(false)
  })

  it('rejects a notice signed long ago', () => {
    expect(isSignedByPaddle({ signature: sign(body, now), body, now: now + 60_000 }, SECRET)).toBe(true)
    expect(isSignedByPaddle({ signature: sign(body, now), body, now: now + 3_600_000 }, SECRET)).toBe(false)
  })
})

describe('POST /api/v1/paddle/webhook', () => {
  const configured = testEnv({ PADDLE_WEBHOOK_SECRET: SECRET, PADDLE_PRICE_ID: PRICE })

  function post(app: ReturnType<typeof buildTestApp>, notice: unknown, signature?: string) {
    const body = JSON.stringify(notice)
    const headers = { 'paddle-signature': signature ?? sign(body, Date.now()) }
    return app.request('/api/v1/paddle/webhook', { method: 'POST', headers, body })
  }

  it('stays closed until both keys are set', async () => {
    const handle = vi.fn()

    for (const env of [testEnv(), testEnv({ PADDLE_WEBHOOK_SECRET: SECRET }), testEnv({ PADDLE_PRICE_ID: PRICE })]) {
      expect((await post(buildTestApp({ env, purchases: { handle } }), sale())).status).toBe(503)
    }
    expect(handle).not.toHaveBeenCalled()
  })

  it('rejects a notice that paddle did not sign', async () => {
    const handle = vi.fn()
    const app = buildTestApp({ env: configured, purchases: { handle } })

    expect((await post(app, sale(), sign('{}', Date.now()))).status).toBe(401)
    expect((await post(app, sale(), '')).status).toBe(401)
    expect(handle).not.toHaveBeenCalled()
  })

  it('hands a signed notice over and answers 200', async () => {
    const handle = vi.fn().mockResolvedValue(undefined)
    const response = await post(buildTestApp({ env: configured, purchases: { handle } }), sale())

    expect(response.status).toBe(200)
    expect(handle).toHaveBeenCalledWith(sale(), PRICE)
  })

  it('answers 500 when it fails, so paddle tries again', async () => {
    const handle = vi.fn().mockRejectedValue(new Error('mongo is down'))

    expect((await post(buildTestApp({ env: configured, purchases: { handle } }), sale())).status).toBe(500)
  })
})

function setup({ accounts = [USER] } = {}) {
  const purchases = new Map<string, Partial<Payment> & { status: PurchaseStatus }>()
  const plus = new Map<string, number>()

  const repository: PurchasesRepository = {
    async record(id, payment) {
      const status = purchases.get(id)?.status ?? 'completed'
      purchases.set(id, { ...payment, status })
      return status
    },
    async refund(id) {
      const userId = purchases.get(id)?.userId
      purchases.set(id, { ...purchases.get(id), status: 'refunded' })
      return userId ?? null
    },
    async hasCompleted(userId) {
      return [...purchases.values()].some((purchase) => purchase.userId === userId && purchase.status === 'completed')
    }
  }
  const users = {
    async grantPlus(id: string, since: number) {
      if (!accounts.includes(id)) return null
      if (!plus.has(id)) plus.set(id, since)
      return { since: plus.get(id) ?? since }
    },
    async revokePlus(id: string) {
      return plus.delete(id)
    }
  }

  const service = createPurchasesService({ repository, users })
  return { purchases, plus, send: (notice: unknown) => service.handle(notice, PRICE) }
}

describe('purchases service', () => {
  it('records the sale and gives plus since the day it was paid', async () => {
    const { purchases, plus, send } = setup()

    await send(sale())

    expect(plus.get(USER)).toBe(PAID_AT_MS)
    expect(purchases.get('txn_1')).toEqual({
      userId: USER,
      amount: 1190,
      currency: 'USD',
      paidAt: new Date(PAID_AT),
      status: 'completed'
    })
  })

  it('changes nothing when the same notice arrives again', async () => {
    const { purchases, plus, send } = setup()

    await send(sale())
    await send(sale())

    expect(purchases.size).toBe(1)
    expect(plus.get(USER)).toBe(PAID_AT_MS)
  })

  it('gives nothing for another product', async () => {
    const { purchases, plus, send } = setup()

    await send(sale('txn_1', { priceId: 'pri_other' }))

    expect(purchases.size).toBe(0)
    expect(plus.size).toBe(0)
  })

  it('reports a sale without a known account instead of failing forever', async () => {
    const { plus, send } = setup({ accounts: [] })
    const report = vi.spyOn(console, 'error')

    await send(sale('txn_1', { customData: null }))
    await send(sale('txn_2', { customData: { userId: 'nobody' } }))
    await send(sale('txn_3'))

    expect(plus.size).toBe(0)
    expect(report).toHaveBeenCalledTimes(3)
    expect(report.mock.calls.map(([line]) => JSON.parse(line as string).transactionId)).toEqual([
      'txn_1',
      'txn_2',
      'txn_3'
    ])
  })

  it.each(['adjustment.created', 'adjustment.updated'])('takes plus away on an approved refund (%s)', async (event) => {
    const { purchases, plus, send } = setup()
    await send(sale())

    await send(adjustment({}, event))

    expect(plus.has(USER)).toBe(false)
    expect(purchases.get('txn_1')).toMatchObject({ status: 'refunded', userId: USER })
  })

  it.each([{ action: 'chargeback', type: 'partial', items: [] }, { type: 'partial' }, { type: null }])(
    'takes plus away when all the money returns, however paddle labels it: %o',
    async (change) => {
      const { plus, send } = setup()
      await send(sale())

      await send(adjustment(change))

      expect(plus.has(USER)).toBe(false)
    }
  )

  it.each([
    { status: 'pending_approval' },
    { status: 'rejected' },
    { status: 'reversed' },
    { action: 'credit' },
    { action: 'chargeback_warning' },
    { type: 'partial', items: [{ type: 'partial' }] }
  ])('keeps plus while the money is not returned: %o', async (change) => {
    const { purchases, plus, send } = setup()
    await send(sale())

    await send(adjustment(change))

    expect(plus.has(USER)).toBe(true)
    expect(purchases.get('txn_1')?.status).toBe('completed')
  })

  it('keeps plus when the account paid twice and only one payment is returned', async () => {
    const { plus, send } = setup()
    await send(sale('txn_1'))
    await send(sale('txn_2'))

    await send(adjustment())
    expect(plus.has(USER)).toBe(true)

    await send(adjustment({ transaction_id: 'txn_2' }))
    expect(plus.has(USER)).toBe(false)
  })

  it('does not give plus back when the sale notice arrives after its refund', async () => {
    const { purchases, plus, send } = setup()

    await send(adjustment())
    await send(sale())

    expect(plus.has(USER)).toBe(false)
    expect(purchases.get('txn_1')).toMatchObject({ status: 'refunded', userId: USER })
  })

  it('ignores other notices and fails on a sale it cannot read', async () => {
    const { purchases, send } = setup()

    await send({ event_type: 'customer.created', data: { id: 'ctm_1' } })
    expect(purchases.size).toBe(0)

    await expect(send({ event_type: 'transaction.completed', data: { id: 'txn_1' } })).rejects.toThrow()
  })
})

describe('purchases repository', () => {
  const stored = (doc: unknown) => ({ lean: async () => doc }) as never
  const payment = { userId: USER, amount: 1190, currency: 'USD', paidAt: new Date(PAID_AT) }

  it('never reopens a refunded purchase when the sale is recorded again', async () => {
    const update = vi.spyOn(PurchaseModel, 'findByIdAndUpdate').mockReturnValue(stored({ status: 'refunded' }))

    expect(await purchasesRepository.record('txn_1', payment)).toBe('refunded')
    expect(update).toHaveBeenCalledWith(
      'txn_1',
      { $set: payment, $setOnInsert: { status: 'completed' } },
      { upsert: true, returnDocument: 'after' }
    )
  })

  it('answers whose purchase was refunded, if it knows it', async () => {
    const update = vi.spyOn(PurchaseModel, 'findByIdAndUpdate').mockReturnValue(stored({ userId: USER }))
    expect(await purchasesRepository.refund('txn_1')).toBe(USER)

    update.mockReturnValue(stored({}))
    expect(await purchasesRepository.refund('txn_1')).toBeNull()
  })

  it('goes away with the account', async () => {
    const deleteMany = vi.spyOn(PurchaseModel, 'deleteMany').mockResolvedValue({ deletedCount: 2 } as never)

    expect(await purchasesUserData.purge({ id: USER, email: 'ana@test.dev' })).toBe(2)
    expect(deleteMany).toHaveBeenCalledWith({ userId: USER })
  })
})
