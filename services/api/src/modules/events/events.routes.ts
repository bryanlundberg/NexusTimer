import type { EventClaimResponse, EventStatusResponse } from '@nexustimer/contracts'
import { Hono, type MiddlewareHandler } from 'hono'
import type { UserEnv } from '../../http/require-user'
import { conflict, ok, serverError } from '../../http/responses'
import type { AppEnv } from '../../http/types'
import type { EventsService } from './events.service'

export function eventsRoutes(events: EventsService, signedIn: MiddlewareHandler<UserEnv>) {
  return new Hono<AppEnv>()
    .get('/active', signedIn, async (c) => {
      try {
        const res = ok<EventStatusResponse>({ status: await events.status(c.var.userId) })
        res.headers.set('cache-control', 'private, no-store')
        return res
      } catch (error) {
        return serverError('events/active:GET', error)
      }
    })
    .post('/:eventId/claim', signedIn, async (c) => {
      try {
        const result = await events.claim(c.var.userId, c.req.param('eventId'))
        if (result === 'closed') return conflict('Event is not active')
        return ok<EventClaimResponse>(result)
      } catch (error) {
        return serverError('events/[eventId]/claim:POST', error)
      }
    })
}
