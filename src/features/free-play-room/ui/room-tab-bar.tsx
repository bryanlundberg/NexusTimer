import { motion } from 'motion/react'
import { useTranslations } from 'next-intl'
import { BarChartGlyph, MessageGlyph, TimerGlyph } from '@/components/ui/glyph-icons'
import { CountBadge } from '@/shared/ui/count-badge/CountBadge'
import { INDICATOR_SPRING } from '@/shared/lib/motion'
import { cn } from '@/shared/lib/utils'

const TABS = [
  { key: 'timer', label: 'timer', icon: TimerGlyph },
  { key: 'results', label: 'results', icon: BarChartGlyph },
  { key: 'chat', label: 'chat.tab', icon: MessageGlyph }
] as const

export type RoomTab = (typeof TABS)[number]['key']

interface RoomTabBarProps {
  value: RoomTab
  onChange: (tab: RoomTab) => void
  unreadChat: number
}

export default function RoomTabBar({ value, onChange, unreadChat }: RoomTabBarProps) {
  const t = useTranslations('Multiplayer')

  return (
    <div className="shrink-0 border-t border-border/60 pb-[env(safe-area-inset-bottom)]">
      <div role="tablist" className="flex gap-1 p-1 lg:mx-auto lg:max-w-sm">
        {TABS.map(({ key, label, icon: Icon }) => {
          const isActive = value === key || (key === 'timer' && value === 'chat')
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={value === key}
              onClick={() => onChange(key)}
              className={cn(
                'relative isolate flex h-12 flex-1 [@media(max-height:480px)]:h-10 cursor-pointer items-center justify-center gap-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60 active:opacity-70 lg:h-10',
                key === 'chat' && 'lg:hidden',
                value === key ? 'text-foreground' : 'text-muted-foreground',
                isActive && 'lg:text-foreground'
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="room-tab"
                  transition={INDICATOR_SPRING}
                  className={cn('absolute inset-0 -z-10 bg-primary/15', value !== key && 'max-lg:hidden')}
                />
              )}
              <Icon aria-hidden className="size-4.5" />
              {t(label)}
              {key === 'chat' && value !== 'chat' && (
                <CountBadge
                  count={unreadChat}
                  aria-label={t('chat.unread', { count: unreadChat })}
                  className="ring-0"
                />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
