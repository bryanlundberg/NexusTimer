import { Hono } from 'hono'
import { ok, serverError, serviceUnavailable, unauthorized } from '../../http/responses'
import type { AppEnv } from '../../http/types'
import { isSignedByPaddle } from '../../infra/paddle'
import type { PurchasesService } from './purchases.service'

export type PaddleConfig = { secret: string | undefined; priceId: string | undefined }

export function paddleRoutes({ secret, priceId }: PaddleConfig, purchases: PurchasesService) {
  return new Hono<AppEnv>().post('/webhook', async (c) => {
    if (!secret || !priceId) return serviceUnavailable('Payments are not configured')

    const body = await c.req.text()
    const signature = c.req.header('paddle-signature')
    if (!isSignedByPaddle({ signature, body, now: Date.now() }, secret)) return unauthorized()

    try {
      await purchases.handle(JSON.parse(body), priceId)
      return ok({ received: true })
    } catch (error) {
      return serverError('paddle/webhook:POST', error)
    }
  })
}
