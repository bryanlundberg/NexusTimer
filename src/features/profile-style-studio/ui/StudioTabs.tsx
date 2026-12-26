import { useTranslations } from 'next-intl'
import ScrollableUnderlineTabs from '@/shared/ui/animated-tabs/ScrollableUnderlineTabs'
import { STUDIO_TABS, type StudioTab } from '../model/useStyleStudio'

export function StudioTabs({ activeTab }: { activeTab: StudioTab }) {
  const t = useTranslations('Index.ProfileStyle')
  const items = STUDIO_TABS.map((tab) => ({ value: tab, label: t(`tabs.${tab}`) }))

  return <ScrollableUnderlineTabs items={items} activeValue={activeTab} layoutId="style-studio-tab-indicator" />
}
