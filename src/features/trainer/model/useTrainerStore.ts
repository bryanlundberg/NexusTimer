import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ALGORITHM_SETS } from '@/shared/const/algorithms-sets'
import { TrainerCaseStats } from '@/features/trainer/model/types'
import type { TrainerMethodStatsDoc } from '@/entities/trainer-stats/model/types'
import {
  TRAINER_DEFAULT_SLUG,
  TRAINER_DEFAULT_TARGET_SECONDS,
  TRAINER_RECENT_WINDOW
} from '@/features/trainer/lib/constants'
import { averageOfLastN, shuffledRange } from '@/features/trainer/lib/trainerUtils'
import { resolvePickedIds, savePickedIds, type PickedByMethod } from '@/features/trainer/lib/pickedCases'

const initialCaseIndex = (pickedSize: number): number => (pickedSize > 1 ? Math.floor(Math.random() * pickedSize) : 0)

export interface TrainerLastSolve {
  caseId: string
  timeMs: number
  prevStats: TrainerCaseStats | null
  prevCaseIndex: number
  persistedId?: string
}

interface TrainerState {
  methodSlug: string
  pickedIds: Set<string>
  pickedByMethod: PickedByMethod
  caseIndex: number

  shuffleQueue: number[]

  targetByMethod: Record<string, number>
  caseStats: Record<string, TrainerCaseStats>
  lastSolve: TrainerLastSolve | null

  setMethod: (slug: string) => void
  setPickedIds: (ids: Set<string>) => void
  setCaseIndex: (index: number) => void
  advanceCase: (totalSessionCases: number) => void
  prevCase: (totalSessionCases: number) => void

  setTargetSeconds: (seconds: number) => void
  getTargetSeconds: () => number

  recordSolve: (caseId: string, timeMs: number) => void
  attachLastSolveId: (persistedId: string) => void
  undoLastSolve: () => TrainerLastSolve | null
  hydrateMethodStats: (methodSlug: string, methodStats: Partial<TrainerMethodStatsDoc> | null | undefined) => void

  reset: () => void
}

export const useTrainerStore = create<TrainerState>()(
  persist(
    (set, get) => ({
      methodSlug: TRAINER_DEFAULT_SLUG,
      pickedIds: resolvePickedIds(TRAINER_DEFAULT_SLUG, {}),
      pickedByMethod: {},
      caseIndex: 0,
      shuffleQueue: [],
      targetByMethod: {},
      caseStats: {},
      lastSolve: null,

      setMethod: (slug) => {
        const picked = resolvePickedIds(slug, get().pickedByMethod)
        set({
          methodSlug: slug,
          pickedIds: picked,
          caseIndex: initialCaseIndex(picked.size),
          shuffleQueue: [],
          lastSolve: null
        })
      },

      setPickedIds: (ids) => {
        const picked = new Set(ids)
        const { methodSlug, pickedByMethod } = get()
        set({
          pickedIds: picked,
          pickedByMethod: savePickedIds(methodSlug, picked, pickedByMethod),
          caseIndex: initialCaseIndex(picked.size),
          shuffleQueue: [],
          lastSolve: null
        })
      },

      setCaseIndex: (index) => set({ caseIndex: Math.max(0, index) }),

      // Cases are always shuffled: walk through a permutation, reshuffling when it
      // runs out so every case appears once per cycle without immediate repeats.
      advanceCase: (totalSessionCases) => {
        if (totalSessionCases <= 0) return
        if (totalSessionCases === 1) {
          set({ caseIndex: 0 })
          return
        }

        const { caseIndex, shuffleQueue } = get()
        let queue = shuffleQueue.filter((i) => i < totalSessionCases)
        if (queue.length === 0) {
          queue = shuffledRange(totalSessionCases, caseIndex)
        }
        const next = queue[0]
        set({ caseIndex: next, shuffleQueue: queue.slice(1) })
      },

      prevCase: (totalSessionCases) => {
        if (totalSessionCases <= 0) return
        set((state) => ({
          caseIndex: (state.caseIndex - 1 + totalSessionCases) % totalSessionCases
        }))
      },

      setTargetSeconds: (seconds) => {
        const { methodSlug } = get()
        set((state) => ({ targetByMethod: { ...state.targetByMethod, [methodSlug]: seconds } }))
      },

      getTargetSeconds: () => {
        const { methodSlug, targetByMethod } = get()
        return targetByMethod[methodSlug] ?? TRAINER_DEFAULT_TARGET_SECONDS
      },

      recordSolve: (caseId, timeMs) => {
        set((state) => {
          const prev = state.caseStats[caseId]
          const totalSolves = (prev?.totalSolves ?? 0) + 1
          const best = prev?.best == null ? timeMs : Math.min(prev.best, timeMs)
          const recentTimes = [...(prev?.recentTimes ?? []), timeMs].slice(-TRAINER_RECENT_WINDOW)
          const next: TrainerCaseStats = {
            caseId,
            totalSolves,
            best,
            last: timeMs,
            ao5: averageOfLastN(recentTimes, 5),
            ao12: averageOfLastN(recentTimes, 12),
            recentTimes
          }
          return {
            caseStats: { ...state.caseStats, [caseId]: next },
            lastSolve: {
              caseId,
              timeMs,
              prevStats: prev ?? null,
              prevCaseIndex: state.caseIndex
            }
          }
        })
      },

      attachLastSolveId: (persistedId) => {
        set((state) => {
          if (!state.lastSolve) return state
          return { lastSolve: { ...state.lastSolve, persistedId } }
        })
      },

      undoLastSolve: () => {
        const { lastSolve } = get()
        if (!lastSolve) return null
        set((state) => {
          const nextStats = { ...state.caseStats }
          if (lastSolve.prevStats) {
            nextStats[lastSolve.caseId] = lastSolve.prevStats
          } else {
            delete nextStats[lastSolve.caseId]
          }
          return {
            caseStats: nextStats,
            caseIndex: lastSolve.prevCaseIndex,
            lastSolve: null
          }
        })
        return lastSolve
      },

      hydrateMethodStats: (methodSlug, methodStats) => {
        const set_ = ALGORITHM_SETS.find((s) => s.slug === methodSlug)
        if (!set_) return
        set((state) => {
          const next = { ...state.caseStats }
          const cases = methodStats?.cases ?? {}
          for (const alg of set_.algorithms) {
            const sc = cases[alg.id]
            if (!sc) {
              delete next[alg.id]
              continue
            }
            const recentTimes = sc.recentTimes ?? []
            next[alg.id] = {
              caseId: alg.id,
              totalSolves: sc.totalSolves ?? 0,
              best: sc.bestSingleMs ?? null,
              last: sc.lastSolveMs ?? null,
              ao5: averageOfLastN(recentTimes, 5),
              ao12: averageOfLastN(recentTimes, 12),
              recentTimes
            }
          }
          const nextTargetByMethod = { ...state.targetByMethod }
          if (methodStats?.targetSeconds != null) {
            nextTargetByMethod[methodSlug] = methodStats.targetSeconds
          }
          return { caseStats: next, targetByMethod: nextTargetByMethod }
        })
      },

      reset: () => {
        set({
          methodSlug: TRAINER_DEFAULT_SLUG,
          pickedIds: resolvePickedIds(TRAINER_DEFAULT_SLUG, {}),
          pickedByMethod: {},
          caseIndex: 0,
          shuffleQueue: [],
          targetByMethod: {},
          caseStats: {},
          lastSolve: null
        })
      }
    }),
    {
      name: 'trainer-session',
      partialize: ({ methodSlug, pickedByMethod }) => ({ methodSlug, pickedByMethod }),
      merge: (persisted, current) => {
        const saved = persisted as Partial<Pick<TrainerState, 'methodSlug' | 'pickedByMethod'>> | undefined
        const methodSlug = ALGORITHM_SETS.some((s) => s.slug === saved?.methodSlug)
          ? saved!.methodSlug!
          : current.methodSlug
        const pickedByMethod = saved?.pickedByMethod ?? {}
        return { ...current, methodSlug, pickedByMethod, pickedIds: resolvePickedIds(methodSlug, pickedByMethod) }
      }
    }
  )
)
