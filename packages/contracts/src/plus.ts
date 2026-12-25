import * as z from 'zod'
import { objectIdSchema } from './common'

export const plusSchema = z.object({ since: z.number() })

export type Plus = z.infer<typeof plusSchema>

export const plusCheckoutSchema = z.object({ userId: objectIdSchema })

export type PlusCheckout = z.infer<typeof plusCheckoutSchema>
