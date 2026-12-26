import type { UserDocument } from '@/entities/user/model/user'
import { useMainColorsLabel, useMethodLabel } from '@/entities/user/model/useProfileTraitLabels'
import { isCubingMethod } from '@/shared/const/cubing-methods'
import { FACE_COLORS, sortFaceColors } from '@/shared/const/face-colors'
import { FaceGlyph } from '@/shared/ui/face-glyph/FaceGlyph'
import { MethodGlyph } from '@/shared/ui/method-glyph/MethodGlyph'
import { WcaBadge } from '@/shared/ui/wca-badge/WcaBadge'

type CardTraits = Pick<UserDocument, 'method' | 'mainColors' | 'wcaId'>

export default function UserCardTraits({ user }: { user: CardTraits }) {
  const methodLabel = useMethodLabel()
  const colors = sortFaceColors(user.mainColors)
  const colorsLabel = useMainColorsLabel(colors)
  const method = isCubingMethod(user.method) ? user.method : null

  if (!method && colors.length === 0 && !user.wcaId) return null

  return (
    <div className="mt-2.5 flex h-5 max-w-full items-center justify-center gap-2.5 text-[13px]">
      {method && (
        <span className="flex min-w-0 items-center gap-1.5" title={methodLabel(method).steps}>
          <MethodGlyph method={method} className="h-2 w-5 shrink-0" />
          <span className="truncate font-medium text-foreground/80">{methodLabel(method).name}</span>
        </span>
      )}
      {colors.length > 0 && (
        <span className="flex shrink-0 items-center gap-1" title={colorsLabel ?? undefined}>
          {colors.length === FACE_COLORS.length ? (
            <FaceGlyph color={colors} className="size-4" />
          ) : (
            colors.map((color) => <FaceGlyph key={color} color={color} className="size-4" />)
          )}
        </span>
      )}
      {user.wcaId && <WcaBadge wcaId={user.wcaId} className="relative z-10" iconClassName="size-4" />}
    </div>
  )
}
