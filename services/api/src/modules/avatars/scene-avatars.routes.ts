import { type AvatarUploadResponse, sceneAvatarRecipeSchema } from '@nexustimer/contracts'
import { Hono, type MiddlewareHandler } from 'hono'
import type { UserEnv } from '../../http/require-user'
import { notFound, ok, serverError, tooManyRequests } from '../../http/responses'
import type { AppEnv } from '../../http/types'
import { parseJson } from '../../http/validation'
import type { SceneAvatarsService } from './scene-avatars.service'

export function sceneAvatarRoutes(sceneAvatars: SceneAvatarsService, signedIn: MiddlewareHandler<UserEnv>) {
  return new Hono<AppEnv>().put('/avatar/scene', signedIn, async (c) => {
    try {
      const recipe = await parseJson(c.req.raw, sceneAvatarRecipeSchema)
      if (recipe instanceof Response) return recipe

      const result = await sceneAvatars.save(c.var.userId, recipe)
      if (result === 'rate-limited') return tooManyRequests('Too many avatar changes, try again later')
      return result ? ok<AvatarUploadResponse>(result) : notFound('User not found')
    } catch (error) {
      return serverError('users/avatar/scene:PUT', error)
    }
  })
}
