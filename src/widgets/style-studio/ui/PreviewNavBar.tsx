import { useTranslations } from 'next-intl'
import { MoreNavIcon } from '@/components/ui/nav-icons-solid'
import { PLATFORM_ROUTES } from '@/widgets/mobile-bottom-nav/model/platform-routes'
import { MobileBottomNavTab } from '@/widgets/mobile-bottom-nav/ui/MobileBottomNavTab'

export function PreviewNavBar() {
  const t = useTranslations('Index.NavMain')

  return (
    <div aria-hidden className="pointer-events-none grid grid-cols-5 border-t">
      {PLATFORM_ROUTES.map(({ url, icon, translationKey }) => (
        <MobileBottomNavTab key={url} icon={icon} label={t(translationKey)} active={false} />
      ))}
      <MobileBottomNavTab icon={MoreNavIcon} label={t('more')} active={false} />
    </div>
  )
}
