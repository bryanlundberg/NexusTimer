import { plusCheckoutSchema } from '@nexustimer/contracts'
import { logger } from '../../lib/logger'
import type { UsersService } from '../users/users.service'
import { type Adjustment, adjustmentSchema, noticeSchema, type Transaction, transactionSchema } from './paddle.notices'
import type { PurchasesRepository } from './purchases.repository'

export type PurchasesService = {
  handle(notice: unknown, priceId: string): Promise<void>
}

type Deps = {
  repository: PurchasesRepository
  users: Pick<UsersService, 'grantPlus' | 'revokePlus'>
}

function returnsTheMoney({ action, type, status, items }: Adjustment) {
  if (status !== 'approved') return false
  if (action === 'chargeback') return true
  return action === 'refund' && (type === 'full' || items.every((item) => item.type === 'full'))
}

export function createPurchasesService({ repository, users }: Deps): PurchasesService {
  async function complete(transaction: Transaction, priceId: string) {
    const transactionId = transaction.id
    if (!transaction.items.some(({ price }) => price.id === priceId)) {
      logger.warn('sale ignored, it is not the plus price', { transactionId })
      return
    }

    const buyer = plusCheckoutSchema.safeParse(transaction.custom_data)
    if (!buyer.success) {
      logger.error('plus was paid without an account', { transactionId })
      return
    }

    const { userId } = buyer.data
    const paidAt = transaction.billed_at
    const status = await repository.record(transactionId, {
      userId,
      amount: transaction.details.totals.grand_total,
      currency: transaction.currency_code,
      paidAt
    })
    if (status === 'refunded') return

    const plus = await users.grantPlus(userId, paidAt.getTime())
    if (!plus) logger.error('plus was paid for an account that does not exist', { transactionId, userId })
  }

  async function giveBack(adjustment: Adjustment) {
    if (!returnsTheMoney(adjustment)) return

    const userId = await repository.refund(adjustment.transaction_id)
    if (userId && !(await repository.hasCompleted(userId))) await users.revokePlus(userId)
  }

  return {
    async handle(notice, priceId) {
      const { event_type: type, data } = noticeSchema.parse(notice)
      if (type === 'transaction.completed') await complete(transactionSchema.parse(data), priceId)
      if (type === 'adjustment.created' || type === 'adjustment.updated') await giveBack(adjustmentSchema.parse(data))
    }
  }
}
