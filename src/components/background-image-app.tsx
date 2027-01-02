'use client'
import { useBackgroundImageStore } from '@/shared/model/settings/useBackgroundImageStore'
import { usePathname } from '@/shared/config/i18n/navigation'
import { ReactNode, useEffect } from 'react'

export default function BackgroundImageApp({ children }: { children: ReactNode }) {
  const backgroundImage = useBackgroundImageStore((state) => state.backgroundImage)
  const pathname = usePathname()
  const showBackground = Boolean(backgroundImage) && pathname === '/app'

  useEffect(() => {
    document.documentElement.toggleAttribute('data-background-image', showBackground)
    return () => document.documentElement.removeAttribute('data-background-image')
  }, [showBackground])

  return (
    <div className="relative flex flex-col select-none grow min-h-0">
      {showBackground && (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 opacity-25"
          style={{
            backgroundImage: `url(${backgroundImage})`,
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            backgroundSize: 'cover'
          }}
        />
      )}
      <div className="relative z-10 flex flex-col justify-between gap-2 grow min-h-0">{children}</div>
    </div>
  )
}
