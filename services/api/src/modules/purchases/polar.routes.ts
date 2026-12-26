import { Hono } from 'hono'
import { ok, serverError, serviceUnavailable, unauthorized } from '../../http/responses'
import type { AppEnv } from '../../http/types'
import { isSignedByPolar } from '../../infra/polar'
import type { PurchasesService } from './purchases.service'

export type PolarConfig = { secret: string | undefined; productId: string | undefined }

export function polarRoutes({ secret, productId }: PolarConfig, purchases: PurchasesService) {
  return new Hono<AppEnv>().post('/webhook', async (c) => {
    if (!secret || !productId) return serviceUnavailable('Payments are not configured')

    const body = await c.req.text()
    const request = {
      id: c.req.header('webhook-id'),
      timestamp: c.req.header('webhook-timestamp'),
      signature: c.req.header('webhook-signature'),
      body,
      now: Date.now()
    }
    if (!isSignedByPolar(request, secret)) return unauthorized()

    try {
      await purchases.handle(JSON.parse(body), productId)
      return ok({ received: true })
    } catch (error) {
      return serverError('polar/webhook:POST', error)
    }
  })
}
