import { plusCheckoutSchema } from '@nexustimer/contracts'
import { logger } from '../../lib/logger'
import type { UsersService } from '../users/users.service'
import { disputeSchema, noticeSchema, type Order, orderSchema } from './polar.notices'
import type { PurchasesRepository } from './purchases.repository'

export type PurchasesService = {
  handle(notice: unknown, productId: string): Promise<void>
}

type Deps = {
  repository: PurchasesRepository
  users: Pick<UsersService, 'grantPlus' | 'revokePlus'>
}

const LOST_DISPUTES = ['lost', 'prevented']

export function createPurchasesService({ repository, users }: Deps): PurchasesService {
  async function complete(order: Order, productId: string) {
    const orderId = order.id
    if (order.product_id !== productId) {
      logger.warn('sale ignored, it is not the plus product', { orderId })
      return
    }

    const buyer = plusCheckoutSchema.safeParse(order.metadata)
    if (!buyer.success) {
      logger.error('plus was paid without an account', { orderId })
      return
    }

    const userId = buyer.data.reference_id
    const paidAt = order.created_at
    const status = await repository.record(orderId, {
      userId,
      amount: order.total_amount,
      currency: order.currency,
      paidAt
    })
    if (status === 'refunded') return

    const plus = await users.grantPlus(userId, paidAt.getTime())
    if (!plus) logger.error('plus was paid for an account that does not exist', { orderId, userId })
  }

  async function giveBack(orderId: string) {
    const userId = await repository.refund(orderId)
    if (userId && !(await repository.hasCompleted(userId))) await users.revokePlus(userId)
  }

  return {
    async handle(notice, productId) {
      const { type, data } = noticeSchema.parse(notice)
      if (type === 'order.paid') await complete(orderSchema.parse(data), productId)
      if (type === 'order.refunded') {
        const order = orderSchema.parse(data)
        if (order.status === 'refunded') await giveBack(order.id)
      }
      if (type === 'dispute.created' || type === 'dispute.updated') {
        const dispute = disputeSchema.parse(data)
        if (LOST_DISPUTES.includes(dispute.status)) await giveBack(dispute.order_id)
      }
    }
  }
}
