import { Schema, model } from 'mongoose'

export const PURCHASE_STATUSES = ['completed', 'refunded'] as const

const purchaseSchema = new Schema(
  {
    _id: { type: String },
    status: { type: String, enum: [...PURCHASE_STATUSES], required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    amount: { type: Number },
    currency: { type: String },
    paidAt: { type: Date }
  },
  { timestamps: true, _id: false }
)

purchaseSchema.index({ userId: 1 })

export const PurchaseModel = model('Purchase', purchaseSchema)
