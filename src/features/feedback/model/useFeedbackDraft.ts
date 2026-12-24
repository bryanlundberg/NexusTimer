import { create } from 'zustand'

interface FeedbackDraft {
  rating: number | null
  comment: string
  setRating: (rating: number) => void
  setComment: (comment: string) => void
  clear: () => void
}

export const useFeedbackDraft = create<FeedbackDraft>((set) => ({
  rating: null,
  comment: '',
  setRating: (rating) => set({ rating }),
  setComment: (comment) => set({ comment }),
  clear: () => set({ rating: null, comment: '' })
}))
