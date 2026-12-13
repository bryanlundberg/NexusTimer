'use client'

import { useTranslations } from 'next-intl'
import { CheckGlyph, MonitorGlyph, PhoneGlyph, TabletGlyph } from '@/components/ui/glyph-icons'
import { cn } from '@/shared/lib/utils'
import { useCycle } from '../model/useCycle'
import FlowLines from './FlowLines'

const TARGETS = [1 / 6, 1 / 2, 5 / 6]

export default function DeviceFan({ running }: { running: boolean }) {
  const t = useTranslations('LandingPage.unified')

  const devices = [
    { icon: MonitorGlyph, label: t('computer') },
    { icon: TabletGlyph, label: t('tablet') },
    { icon: PhoneGlyph, label: t('phone') }
  ]

  const active = useCycle(devices.length, 1200, running)

  return (
    <div className="bg-background px-1 pb-8 md:px-8 md:pb-10">
      <div className="mx-auto max-w-[53rem]">
        <FlowLines points={TARGETS} direction="out" height={72} />
        <ul className="grid grid-cols-3">
          {devices.map(({ icon: Icon, label }, i) => (
            <li key={label} className="min-w-0 px-0.5 sm:px-1.5">
              <div
                className={cn(
                  'flex h-full flex-col items-center justify-center gap-2 rounded-[12px] border border-border bg-card px-1 py-4 text-center md:min-h-32 md:px-3 transition-colors duration-300',
                  i === active && 'bg-foreground/12'
                )}
              >
                <Icon className="size-5 md:size-6" aria-hidden />
                <span className="max-w-full text-xs font-medium [overflow-wrap:anywhere] sm:text-base">{label}</span>
                <span className="flex max-w-full items-center gap-1 text-xs text-muted-foreground sm:text-sm">
                  <CheckGlyph className="size-3 shrink-0" strokeWidth={3} aria-hidden />
                  <span className="sr-only sm:not-sr-only">{t('synced')}</span>
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-7 text-balance text-center font-[family-name:var(--font-space-grotesk)] text-2xl font-medium tracking-[-0.02em] md:text-3xl">
        {t('devices')}
      </p>
    </div>
  )
}
