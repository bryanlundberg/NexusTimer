'use client'

import { useId } from 'react'
import { renderSceneAvatarSvg } from '@nexustimer/avatars'
import type { SceneAvatarRecipe } from '@nexustimer/contracts'
import { cn } from '@/shared/lib/utils'

interface SceneAvatarImageProps {
  recipe: SceneAvatarRecipe
  className?: string
}

export function SceneAvatarImage({ recipe, className }: SceneAvatarImageProps) {
  const uid = useId()

  return (
    <span
      aria-hidden
      className={cn('block shrink-0 overflow-hidden rounded-full [&>svg]:block [&>svg]:size-full', className)}
      dangerouslySetInnerHTML={{ __html: renderSceneAvatarSvg(recipe, { uid }) }}
    />
  )
}
