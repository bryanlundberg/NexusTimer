import { createHmac } from 'node:crypto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { isSignedByPolar } from '../src/infra/polar'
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
const PRODUCT = 'prod_plus'
const SECRET = `whsec_${Buffer.from('a key only for tests').toString('base64')}`
const NOTICE_ID = 'evt_1'
const PAID_AT = '2026-12-25T10:18:48.294633Z'
const PAID_AT_MS = Date.parse(PAID_AT)

const sale = (id = 'order_1', { productId = PRODUCT, metadata = { reference_id: USER } as unknown } = {}) => ({
  type: 'order.paid',
  timestamp: '2026-12-25T10:18:50.155553Z',
  data: {
    id,
    status: 'paid',
    created_at: PAID_AT,
    product_id: productId,
    total_amount: 1160,
    currency: 'usd',
    metadata
  }
})

const refund = (id = 'order_1', status = 'refunded') => ({
  type: 'order.refunded',
  timestamp: '2026-12-26T08:54:10.646377Z',
  data: { ...sale(id).data, status }
})

const dispute = (status: string, type = 'dispute.updated') => ({
  type,
  timestamp: '2026-12-26T08:54:10.646377Z',
  data: { id: 'dispute_1', order_id: 'order_1', status }
})

const standardKey = (secret: string) => Buffer.from(secret.replace('whsec_', ''), 'base64')

const sign = (body: string, at: number, key: string | Buffer = standardKey(SECRET)) => {
  const timestamp = String(Math.floor(at / 1000))
  const digest = createHmac('sha256', key).update(`${NOTICE_ID}.${timestamp}.${body}`).digest('base64')
  return { id: NOTICE_ID, timestamp, signature: `v1,${digest}` }
}

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('polar signature', () => {
  const now = Date.parse('2026-12-25T10:18:51Z')
  const body = JSON.stringify(sale())
  const signed = sign(body, now)

  it('accepts a notice signed with the secret', () => {
    expect(isSignedByPolar({ ...signed, body, now }, SECRET)).toBe(true)
  })

  it('accepts the secret used as plain text, like the one the local tool gives', () => {
    const secret = '6t3c8ce2247c493a3ade20uea4484d64'

    expect(isSignedByPolar({ ...sign(body, now, secret), body, now }, secret)).toBe(true)
  })

  it('accepts any of the signatures sent', () => {
    const signature = `v1,${'A'.repeat(43)}= ${signed.signature}`

    expect(isSignedByPolar({ ...signed, signature, body, now }, SECRET)).toBe(true)
  })

  it('rejects a changed notice, another secret and a missing or broken signature', () => {
    expect(isSignedByPolar({ ...signed, body: body.replace(USER, 'f'.repeat(24)), now }, SECRET)).toBe(false)
    expect(isSignedByPolar({ ...signed, id: 'evt_2', body, now }, SECRET)).toBe(false)
    expect(isSignedByPolar({ ...signed, body, now }, 'whsec_b3RoZXI=')).toBe(false)
    for (const signature of [undefined, '', 'v1,', 'v1', signed.signature.replace('v1', 'v2')]) {
      expect(isSignedByPolar({ ...signed, signature, body, now }, SECRET)).toBe(false)
    }
    expect(isSignedByPolar({ ...signed, id: undefined, body, now }, SECRET)).toBe(false)
    expect(isSignedByPolar({ ...signed, timestamp: 'soon', body, now }, SECRET)).toBe(false)
  })

  it('rejects a notice signed long ago', () => {
    expect(isSignedByPolar({ ...signed, body, now: now + 60_000 }, SECRET)).toBe(true)
    expect(isSignedByPolar({ ...signed, body, now: now + 3_600_000 }, SECRET)).toBe(false)
  })
})

describe('POST /api/v1/polar/webhook', () => {
  const configured = testEnv({ POLAR_WEBHOOK_SECRET: SECRET, POLAR_PRODUCT_ID: PRODUCT })

  function post(app: ReturnType<typeof buildTestApp>, notice: unknown, signature?: string) {
    const body = JSON.stringify(notice)
    const signed = sign(body, Date.now())
    const headers = {
      'webhook-id': signed.id,
      'webhook-timestamp': signed.timestamp,
      'webhook-signature': signature ?? signed.signature
    }
    return app.request('/api/v1/polar/webhook', { method: 'POST', headers, body })
  }

  it('stays closed until both keys are set', async () => {
    const handle = vi.fn()

    for (const env of [testEnv(), testEnv({ POLAR_WEBHOOK_SECRET: SECRET }), testEnv({ POLAR_PRODUCT_ID: PRODUCT })]) {
      expect((await post(buildTestApp({ env, purchases: { handle } }), sale())).status).toBe(503)
    }
    expect(handle).not.toHaveBeenCalled()
  })

  it('rejects a notice that polar did not sign', async () => {
    const handle = vi.fn()
    const app = buildTestApp({ env: configured, purchases: { handle } })

    expect((await post(app, sale(), sign('{}', Date.now()).signature)).status).toBe(401)
    expect((await post(app, sale(), '')).status).toBe(401)
    expect(handle).not.toHaveBeenCalled()
  })

  it('hands a signed notice over and answers 200', async () => {
    const handle = vi.fn().mockResolvedValue(undefined)
    const response = await post(buildTestApp({ env: configured, purchases: { handle } }), sale())

    expect(response.status).toBe(200)
    expect(handle).toHaveBeenCalledWith(sale(), PRODUCT)
  })

  it('answers 500 when it fails, so polar tries again', async () => {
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
  return { purchases, plus, send: (notice: unknown) => service.handle(notice, PRODUCT) }
}

describe('purchases service', () => {
  it('records the sale and gives plus since the day it was paid', async () => {
    const { purchases, plus, send } = setup()

    await send(sale())

    expect(plus.get(USER)).toBe(PAID_AT_MS)
    expect(purchases.get('order_1')).toEqual({
      userId: USER,
      amount: 1160,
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

    await send(sale('order_1', { productId: 'prod_other' }))

    expect(purchases.size).toBe(0)
    expect(plus.size).toBe(0)
  })

  it('reports a sale without a known account instead of failing forever', async () => {
    const { plus, send } = setup({ accounts: [] })
    const report = vi.spyOn(console, 'error')

    await send(sale('order_1', { metadata: null }))
    await send(sale('order_2', { metadata: { reference_id: 'nobody' } }))
    await send(sale('order_3'))

    expect(plus.size).toBe(0)
    expect(report).toHaveBeenCalledTimes(3)
    expect(report.mock.calls.map(([line]) => JSON.parse(line as string).orderId)).toEqual([
      'order_1',
      'order_2',
      'order_3'
    ])
  })

  it('takes plus away on a full refund', async () => {
    const { purchases, plus, send } = setup()
    await send(sale())

    await send(refund())

    expect(plus.has(USER)).toBe(false)
    expect(purchases.get('order_1')).toMatchObject({ status: 'refunded', userId: USER })
  })

  it.each([dispute('lost'), dispute('prevented'), dispute('prevented', 'dispute.created')])(
    'takes plus away when a dispute returns the money: $type $data.status',
    async (notice) => {
      const { plus, send } = setup()
      await send(sale())

      await send(notice)

      expect(plus.has(USER)).toBe(false)
    }
  )

  it.each([
    refund('order_1', 'partially_refunded'),
    dispute('early_warning', 'dispute.created'),
    dispute('needs_response'),
    dispute('under_review'),
    dispute('won')
  ])('keeps plus while the money is not returned: $type $data.status', async (notice) => {
    const { purchases, plus, send } = setup()
    await send(sale())

    await send(notice)

    expect(plus.has(USER)).toBe(true)
    expect(purchases.get('order_1')?.status).toBe('completed')
  })

  it('keeps plus when the account paid twice and only one payment is returned', async () => {
    const { plus, send } = setup()
    await send(sale('order_1'))
    await send(sale('order_2'))

    await send(refund('order_1'))
    expect(plus.has(USER)).toBe(true)

    await send(refund('order_2'))
    expect(plus.has(USER)).toBe(false)
  })

  it('does not give plus back when the sale notice arrives after its refund', async () => {
    const { purchases, plus, send } = setup()

    await send(refund())
    await send(sale())

    expect(plus.has(USER)).toBe(false)
    expect(purchases.get('order_1')).toMatchObject({ status: 'refunded', userId: USER })
  })

  it('ignores other notices and fails on a sale it cannot read', async () => {
    const { purchases, send } = setup()

    await send({ type: 'customer.created', data: { id: 'customer_1' } })
    expect(purchases.size).toBe(0)

    await expect(send({ type: 'order.paid', data: { id: 'order_1' } })).rejects.toThrow()
  })
})

describe('purchases repository', () => {
  const stored = (doc: unknown) => ({ lean: async () => doc }) as never
  const payment = { userId: USER, amount: 1160, currency: 'USD', paidAt: new Date(PAID_AT) }

  it('never reopens a refunded purchase when the sale is recorded again', async () => {
    const update = vi.spyOn(PurchaseModel, 'findByIdAndUpdate').mockReturnValue(stored({ status: 'refunded' }))

    expect(await purchasesRepository.record('order_1', payment)).toBe('refunded')
    expect(update).toHaveBeenCalledWith(
      'order_1',
      { $set: payment, $setOnInsert: { status: 'completed' } },
      { upsert: true, returnDocument: 'after' }
    )
  })

  it('answers whose purchase was refunded, if it knows it', async () => {
    const update = vi.spyOn(PurchaseModel, 'findByIdAndUpdate').mockReturnValue(stored({ userId: USER }))
    expect(await purchasesRepository.refund('order_1')).toBe(USER)

    update.mockReturnValue(stored({}))
    expect(await purchasesRepository.refund('order_1')).toBeNull()
  })

  it('goes away with the account', async () => {
    const deleteMany = vi.spyOn(PurchaseModel, 'deleteMany').mockResolvedValue({ deletedCount: 2 } as never)

    expect(await purchasesUserData.purge({ id: USER, email: 'ana@test.dev' })).toBe(2)
    expect(deleteMany).toHaveBeenCalledWith({ userId: USER })
  })
})
