import { isAlgorithmCase, isAlgorithmSet } from '@nexustimer/algorithms'
import {
  FULL_F2L_TRAINER_CASE,
  FULL_F2L_TRAINER_METHOD,
  trainerLearnedInputSchema,
  trainerSolveInputSchema,
  trainerTargetInputSchema
} from '@nexustimer/contracts'
import * as z from 'zod'

function knownCase({ methodSlug, caseId }: { methodSlug: string; caseId: string }, ctx: z.RefinementCtx) {
  if (!isAlgorithmSet(methodSlug)) {
    ctx.addIssue({ code: 'custom', path: ['methodSlug'], message: 'Unknown methodSlug' })
    return
  }
  if (!isAlgorithmCase(methodSlug, caseId)) {
    ctx.addIssue({ code: 'custom', path: ['caseId'], message: 'Unknown caseId for this method' })
  }
}

export const solveBodySchema = trainerSolveInputSchema.superRefine((input, ctx) => {
  if (input.methodSlug === FULL_F2L_TRAINER_METHOD) {
    if (input.caseId !== FULL_F2L_TRAINER_CASE) {
      ctx.addIssue({ code: 'custom', path: ['caseId'], message: 'Unknown caseId for this method' })
    }
    return
  }
  knownCase(input, ctx)
})

export const learnedBodySchema = trainerLearnedInputSchema.superRefine(knownCase)

export const targetBodySchema = trainerTargetInputSchema.superRefine(({ method }, ctx) => {
  if (method !== FULL_F2L_TRAINER_METHOD && !isAlgorithmSet(method)) {
    ctx.addIssue({ code: 'custom', path: ['method'], message: 'Unknown method' })
  }
})
