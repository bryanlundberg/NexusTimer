import * as z from 'zod'

export const noticeSchema = z.object({ type: z.string(), data: z.unknown() })

export const orderSchema = z.object({
  id: z.string().min(1),
  status: z.string(),
  created_at: z.string().pipe(z.coerce.date()),
  product_id: z.string().nullable(),
  total_amount: z.number().int(),
  currency: z.string().toUpperCase(),
  metadata: z.unknown()
})

export type Order = z.infer<typeof orderSchema>

export const disputeSchema = z.object({ order_id: z.string().min(1), status: z.string() })
