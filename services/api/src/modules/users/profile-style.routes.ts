import { profileStyleSchema, type StyledUser, styledUsersQuerySchema } from '@nexustimer/contracts'
import { Hono, type MiddlewareHandler } from 'hono'
import type { UserEnv } from '../../http/require-user'
import { forbidden, noContent, ok, serverError } from '../../http/responses'
import type { AppEnv } from '../../http/types'
import { parseJson, parseQuery } from '../../http/validation'
import type { UsersService } from './users.service'

export type ProfileStyleService = Pick<UsersService, 'saveStyle' | 'publicProfiles'>

const PLUS_REQUIRED = 'plus-required'

export function profileStyleRoutes(users: ProfileStyleService, signedIn: MiddlewareHandler<UserEnv>) {
  return new Hono<AppEnv>()
    .get('/', async (c) => {
      const query = parseQuery(c.req.url, styledUsersQuerySchema)
      if (query instanceof Response) return query

      try {
        const profiles = [...(await users.publicProfiles(query.ids)).values()]
        const styled = profiles.filter(({ profileStyle }) => profileStyle)
        return ok<StyledUser[]>(styled.map(({ _id, plus, profileStyle }) => ({ _id, plus, profileStyle })))
      } catch (error) {
        return serverError('users/profile-style:GET', error)
      }
    })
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
