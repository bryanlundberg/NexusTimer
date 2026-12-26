import type { Types } from 'mongoose'
import { userDocuments } from '../../infra/user-documents'
import { type PURCHASE_STATUSES, PurchaseModel } from './purchases.model'

export type PurchaseStatus = (typeof PURCHASE_STATUSES)[number]

export type Payment = { userId: string; amount: number; currency: string; paidAt: Date }

export type PurchasesRepository = {
  record(orderId: string, payment: Payment): Promise<PurchaseStatus>
  refund(orderId: string): Promise<string | null>
  hasCompleted(userId: string): Promise<boolean>
}

const UPSERT = { upsert: true, returnDocument: 'after' } as const

export const purchasesRepository: PurchasesRepository = {
  async record(orderId, payment) {
    const doc = await PurchaseModel.findByIdAndUpdate(
      orderId,
      { $set: payment, $setOnInsert: { status: 'completed' } },
      UPSERT
    ).lean<{ status: PurchaseStatus }>()
    return doc?.status ?? 'completed'
  },

  async refund(orderId) {
    const doc = await PurchaseModel.findByIdAndUpdate(orderId, { $set: { status: 'refunded' } }, UPSERT).lean<{
      userId?: Types.ObjectId
    }>()
    return doc?.userId?.toString() ?? null
  },

  async hasCompleted(userId) {
    return (await PurchaseModel.exists({ userId, status: 'completed' })) !== null
  }
}

export const purchasesUserData = userDocuments(PurchaseModel, ({ id }) => ({ userId: id }))
