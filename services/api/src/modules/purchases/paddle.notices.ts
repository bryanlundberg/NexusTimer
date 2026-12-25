import * as z from 'zod'

export const noticeSchema = z.object({ event_type: z.string(), data: z.unknown() })

export const transactionSchema = z.object({
  id: z.string().min(1),
  currency_code: z.string(),
  billed_at: z.string().pipe(z.coerce.date()),
  custom_data: z.unknown(),
  items: z.array(z.object({ price: z.object({ id: z.string() }) })),
  details: z.object({ totals: z.object({ grand_total: z.coerce.number().int() }) })
})

export type Transaction = z.infer<typeof transactionSchema>

export const adjustmentSchema = z.object({
  transaction_id: z.string().min(1),
  action: z.string(),
  type: z.string().nullish(),
  status: z.string(),
  items: z.array(z.object({ type: z.string() }))
})

export type Adjustment = z.infer<typeof adjustmentSchema>
