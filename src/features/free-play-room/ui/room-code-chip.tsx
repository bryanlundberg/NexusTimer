import { useState } from 'react'
import { CheckGlyph, CopyGlyph } from '@/components/ui/glyph-icons'
import { useTranslations } from 'next-intl'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

export default function RoomCodeChip({ code }: { code: string }) {
  const t = useTranslations('Multiplayer.create-room')
  const [copied, setCopied] = useState(false)

  const copy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? t('code-copied') : t('copy-code')}
          className="flex h-9 shrink-0 cursor-pointer items-center gap-1.5 bg-muted px-2 sm:px-2.5 font-mono text-sm font-semibold tracking-wide transition-colors hover:bg-muted/70 active:opacity-70 pointer-coarse:h-11"
        >
          {code}
          {copied ? (
            <CheckGlyph className="size-3.5 text-success" />
          ) : (
            <CopyGlyph className="hidden size-3.5 sm:block" />
          )}
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom" sideOffset={8}>
        {t('room-code-hint')}
      </TooltipContent>
    </Tooltip>
  )
}
