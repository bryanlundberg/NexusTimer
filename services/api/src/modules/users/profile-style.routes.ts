import { profileStyleSchema } from '@nexustimer/contracts'
import { Hono, type MiddlewareHandler } from 'hono'
import type { UserEnv } from '../../http/require-user'
import { forbidden, noContent, serverError } from '../../http/responses'
import type { AppEnv } from '../../http/types'
import { parseJson } from '../../http/validation'
import type { UsersService } from './users.service'

export type ProfileStyleService = Pick<UsersService, 'saveStyle'>

const PLUS_REQUIRED = 'plus-required'

export function profileStyleRoutes(users: ProfileStyleService, signedIn: MiddlewareHandler<UserEnv>) {
  return new Hono<AppEnv>()
    .put('/', signedIn, async (c) => {
      const style = await parseJson(c.req.raw, profileStyleSchema)
      if (style instanceof Response) return style

      try {
        return (await users.saveStyle(c.var.userId, style)) ? noContent() : forbidden(PLUS_REQUIRED)
      } catch (error) {
        return serverError('users/profile-style:PUT', error)
      }
    })
    .delete('/', signedIn, async (c) => {
      try {
        return (await users.saveStyle(c.var.userId, null)) ? noContent() : forbidden(PLUS_REQUIRED)
      } catch (error) {
        return serverError('users/profile-style:DELETE', error)
      }
    })
}
