'use client'

import * as Menu from '@radix-ui/react-dropdown-menu'
import { CheckGlyph, ChevronDownGlyph, GlobeGlyph } from '@/components/ui/glyph-icons'
import { languages } from '@/shared/const/languages'
import { useSwitchLocale } from '@/shared/config/i18n/useSwitchLocale'

export default function LandingLanguageSelect({ label, compact = false }: { label: string; compact?: boolean }) {
  const { locale, switchLocale, isPending } = useSwitchLocale()
  const current = languages.find((item) => item.code === locale) ?? languages[0]

  return (
    <Menu.Root modal={false}>
      <Menu.Trigger
        aria-label={`${label} · ${current.name}`}
        title={`${label} · ${current.name}`}
        disabled={isPending}
        className={
          compact
            ? 'lp-icon-button'
            : 'inline-flex h-11 items-center gap-2 rounded-full border border-border px-4 text-sm hover:bg-foreground/5'
        }
      >
        <GlobeGlyph className={compact ? 'size-[21px]' : 'size-4'} aria-hidden />
        {!compact && (
          <>
            {current.name}
            <ChevronDownGlyph className="size-4" aria-hidden />
          </>
        )}
      </Menu.Trigger>
      <Menu.Content
        side={compact ? 'bottom' : 'top'}
        align={compact ? 'end' : 'start'}
        sideOffset={8}
        collisionPadding={12}
        className="z-[70] max-h-[min(22rem,var(--radix-dropdown-menu-content-available-height))] w-56 overflow-y-auto overscroll-contain rounded-[16px] border border-border bg-popover p-1.5 text-popover-foreground shadow-xl"
      >
        <Menu.RadioGroup value={locale} onValueChange={switchLocale} aria-label={label}>
          {languages.map((item) => (
            <Menu.RadioItem
              key={item.code}
              value={item.code}
              textValue={item.name}
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-[10px] px-3 text-sm outline-none data-[state=checked]:bg-primary/10 data-highlighted:bg-foreground/10"
            >
              {item.flag}
              <span lang={item.code} className="flex-1">
                {item.name}
              </span>
              <Menu.ItemIndicator>
                <CheckGlyph className="size-4" aria-hidden />
              </Menu.ItemIndicator>
            </Menu.RadioItem>
          ))}
        </Menu.RadioGroup>
      </Menu.Content>
    </Menu.Root>
  )
}
