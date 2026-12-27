import type { SceneAvatarRecipe } from '@nexustimer/contracts'
import { SceneAvatarImage } from './SceneAvatarImage'

interface AvatarPreviewProps {
  recipe: SceneAvatarRecipe
}

export function AvatarPreview({ recipe }: AvatarPreviewProps) {
  return (
    <div className="flex items-end gap-3">
      <SceneAvatarImage
        recipe={recipe}
        className="size-24 lg:size-36 ring-2 ring-border ring-offset-2 ring-offset-background"
      />
      <div className="flex items-end gap-2 pb-1 max-lg:hidden">
        <SceneAvatarImage recipe={recipe} className="size-10" />
        <SceneAvatarImage recipe={recipe} className="size-7" />
      </div>
    </div>
  )
}
