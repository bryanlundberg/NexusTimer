import { useTranslations } from 'next-intl'
import { MenuSection } from './MenuSection'
import { MenuOption } from './MenuOption'
import MenuSelectScrambleSize from './MenuSelectScrambleSize'
import MenuInputOption from './MenuInputOption'
import { WIDGET_SCALE } from '@/features/timer/model/widgetScale'
import MenuSelectTimerFont from './MenuSelectTimerFont'
import MenuRangeTimerSize from './MenuRangeTimerSize'
import MenuTimerAverages from './MenuTimerAverages'

export default function MenuFeaturesSection({ control }: { control: any }) {
  const t = useTranslations('Index')

  return (
    <MenuSection id="features" title={t('Settings-menu.features')}>
      <MenuOption
        name={'features.scrambleImage'}
        label={t('Settings-menu.scramble-image')}
        control={control}
        description={t('Settings-descriptions.scramble-image')}
      />
      <MenuOption
        name={'features.sessionStats'}
        label={t('Settings-menu.session-stats')}
        control={control}
        description={t('Settings-descriptions.session-stats')}
      />
      <MenuTimerAverages />
      <MenuInputOption
        name="features.widgetScale"
        label={t('Settings-menu.widget-size')}
        control={control}
        min={WIDGET_SCALE.min}
        max={WIDGET_SCALE.max}
        step={WIDGET_SCALE.step}
        unit="%"
        description={t('Settings-descriptions.widget-size')}
      />
      <MenuOption
        name={'features.quickActionButtons'}
        label={t('Settings-menu.quick-action-buttons')}
        control={control}
        description={t('Settings-descriptions.quick-action-buttons')}
      />
      <MenuOption
        name={'features.hideWhileSolving'}
        label={t('Settings-menu.hide-while-solving')}
        control={control}
        description={t('Settings-descriptions.hide-while-solving')}
      />
      <MenuOption
        name={'features.scrambleBackground'}
        label={t('Settings-menu.scramble-background')}
        control={control}
        description={t('Settings-descriptions.scramble-background')}
      />
      <MenuSelectScrambleSize />
      <MenuSelectTimerFont />
      <MenuRangeTimerSize />
      <MenuOption
        name={'features.haptics'}
        label={t('Settings-menu.haptics')}
        control={control}
        description={t('Settings-descriptions.haptics')}
      />
    </MenuSection>
  )
}
