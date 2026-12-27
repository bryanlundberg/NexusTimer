import { useState } from 'react'
import { DEFAULT_SCENE_AVATAR, randomSceneAvatar } from '@nexustimer/avatars'
import type { SceneAvatarRecipe } from '@nexustimer/contracts'
import type { BuilderTab } from './avatarOptions'
import { withOption } from './withOption'

export function useAvatarBuilder() {
  const [recipe, setRecipe] = useState<SceneAvatarRecipe>(DEFAULT_SCENE_AVATAR)
  const [tab, setTab] = useState<BuilderTab>('scene')

  const change = <K extends keyof SceneAvatarRecipe>(slot: K, value: SceneAvatarRecipe[K]) =>
    setRecipe((current) => withOption(current, slot, value))

  const randomize = () => setRecipe(randomSceneAvatar(crypto.randomUUID()))

  return { recipe, tab, setTab, change, randomize }
}
