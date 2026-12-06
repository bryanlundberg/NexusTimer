import { Schema, model } from 'mongoose'

const eventProgressSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    eventId: { type: String, required: true },
    days: { type: [String], default: [] },
    badgeGrantedAt: { type: Date, default: null }
  },
  { timestamps: true }
)

eventProgressSchema.index({ userId: 1, eventId: 1 }, { unique: true })
eventProgressSchema.index({ eventId: 1 })

export const EventProgressModel = model('EventProgress', eventProgressSchema)
