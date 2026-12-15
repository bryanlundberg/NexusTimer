import { FULL_F2L_TRAINER_CASE, FULL_F2L_TRAINER_METHOD } from '@nexustimer/contracts'
import { useTrainerStore } from '@/features/trainer/model/useTrainerStore'

afterEach(() => useTrainerStore.getState().reset())

it('hydrates full F2L results separately and supports undo', () => {
  const store = useTrainerStore.getState()
  store.setMethod(FULL_F2L_TRAINER_METHOD)
  store.hydrateMethodStats(FULL_F2L_TRAINER_METHOD, {
    totalSolves: 1,
    totalTimeMs: 12000,
    bestSingleMs: 12000,
    cases: {
      [FULL_F2L_TRAINER_CASE]: {
        totalSolves: 1,
        totalTimeMs: 12000,
        bestSingleMs: 12000,
        lastSolveMs: 12000,
        lastSolveAt: 1,
        recentTimes: [12000]
      }
    }
  })

  store.recordSolve(FULL_F2L_TRAINER_CASE, 10000)
  expect(useTrainerStore.getState().caseStats[FULL_F2L_TRAINER_CASE].best).toBe(10000)
  store.undoLastSolve()
  expect(useTrainerStore.getState().caseStats[FULL_F2L_TRAINER_CASE].best).toBe(12000)
})
