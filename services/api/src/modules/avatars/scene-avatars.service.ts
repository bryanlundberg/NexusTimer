import {
  normalizeSceneAvatar,
  randomSceneAvatar,
  renderSceneAvatarWebp,
  AVATAR_IMAGE_TYPE
} from '@nexustimer/avatars/node'
import type { AvatarUploadResponse, SceneAvatarRecipe } from '@nexustimer/contracts'
import type { Storage } from '../../infra/storage'
import type { UsersService } from '../users/users.service'
import { avatarKey, versionedUrl } from './avatars.service'
import type { SceneAvatarsQuota } from './scene-avatars.quota'

export type SceneAvatarsService = {
  save(userId: string, recipe: SceneAvatarRecipe): Promise<AvatarUploadResponse | 'rate-limited' | null>
  createForNewUser(userId: string): Promise<string>
}

type SceneAvatarsDeps = {
  storage: Storage
  users: Pick<UsersService, 'setImage'>
  quota: SceneAvatarsQuota
  render?: (recipe: SceneAvatarRecipe) => Promise<Uint8Array>
  now?: () => number
}

export function createSceneAvatarsService({
  storage,
  users,
  quota,
  render = renderSceneAvatarWebp,
  now = () => Date.now()
}: SceneAvatarsDeps): SceneAvatarsService {
  async function store(userId: string, recipe: SceneAvatarRecipe) {
    const key = avatarKey(userId)
    await storage.upload(key, await render(recipe), { contentType: AVATAR_IMAGE_TYPE })
    return { key, url: versionedUrl(storage, key, now()) }
  }

  return {
    async save(userId, recipe) {
      if (!(await quota.consume(userId))) return 'rate-limited'

      const { key, url } = await store(userId, normalizeSceneAvatar(recipe))
      return (await users.setImage(userId, url)) ? { url, public_id: key } : null
    },

    async createForNewUser(userId) {
      return (await store(userId, randomSceneAvatar(userId))).url
    }
  }
}
