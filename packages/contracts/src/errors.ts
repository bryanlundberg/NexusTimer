import * as z from 'zod'

export const apiErrorSchema = z.object({
  message: z.string(),
  code: z.string().optional(),
  issues: z.array(z.custom<z.core.$ZodIssue>()).optional()
})

export type ApiError = z.infer<typeof apiErrorSchema>
