import { userDocuments } from '../../infra/user-documents'
import { EventProgressModel } from './events.model'

export type EventProgress = { days: string[]; badgeGranted: boolean }

export type EventsRepository = {
  find(userId: string, eventId: string): Promise<EventProgress | null>
  addDay(userId: string, eventId: string, day: string): Promise<{ added: boolean; progress: EventProgress }>
  markBadgeGranted(userId: string, eventId: string, at: Date): Promise<void>
}

type RawProgress = { days?: string[]; badgeGrantedAt?: Date | null }

const toProgress = (doc: RawProgress | null): EventProgress => ({
  days: doc?.days ?? [],
  badgeGranted: Boolean(doc?.badgeGrantedAt)
})

const isDuplicateKey = (error: unknown) => (error as { code?: number } | null)?.code === 11000

export const eventsRepository: EventsRepository = {
  async find(userId, eventId) {
    const doc = await EventProgressModel.findOne(
      { userId, eventId },
      { days: 1, badgeGrantedAt: 1 }
    ).lean<RawProgress>()
    return doc ? toProgress(doc) : null
  },

  async addDay(userId, eventId, day) {
    const update = () =>
      EventProgressModel.findOneAndUpdate(
        { userId, eventId },
        { $addToSet: { days: day } },
        { upsert: true, returnDocument: 'before', projection: { days: 1, badgeGrantedAt: 1 } }
      ).lean<RawProgress>()

    let before: RawProgress | null
    try {
      before = await update()
    } catch (error) {
      if (!isDuplicateKey(error)) throw error
      before = await update()
    }

    const previous = toProgress(before)
    const added = !previous.days.includes(day)
    return { added, progress: { ...previous, days: added ? [...previous.days, day] : previous.days } }
  },

  async markBadgeGranted(userId, eventId, at) {
    await EventProgressModel.updateOne({ userId, eventId, badgeGrantedAt: null }, { $set: { badgeGrantedAt: at } })
  }
}

export const eventsUserData = userDocuments(EventProgressModel, ({ id }) => ({ userId: id }))
