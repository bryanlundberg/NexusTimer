import { useTranslations } from 'next-intl'
import { useSettingsStore } from '@/shared/model/settings/useSettingsStore'
import { NumberStepper } from '@/components/ui/number-stepper'
import { WIDGET_SCALE } from '@/features/timer/model/widgetScale'

export default function WidgetScaleControl() {
  const widgetScale = useSettingsStore((store) => store.settings.features.widgetScale)
  const updateSetting = useSettingsStore((store) => store.updateSetting)
  const t = useTranslations('Index')

  return (
    <div
      data-no-timer-touch
      data-testid="widget-scale-control"
      className="absolute bottom-full left-1/2 hidden -translate-x-1/2 pb-1 opacity-0 pointer-events-none transition-opacity duration-150 group-hover/widgets:opacity-100 group-hover/widgets:pointer-events-auto focus-within:opacity-100 focus-within:pointer-events-auto md:block"
    >
      <NumberStepper
        aria-label={t('Settings-menu.widget-size')}
        className="h-7 w-28 bg-background/80 backdrop-blur-sm sm:h-7 sm:w-28 [&_button]:w-7 [&_button_svg]:size-3.5 [&_input]:text-xs"
        value={widgetScale ?? 100}
        min={WIDGET_SCALE.min}
        max={WIDGET_SCALE.max}
        step={WIDGET_SCALE.step}
        unit="%"
        decrementLabel={t('Inputs.decrease')}
        incrementLabel={t('Inputs.increase')}
        onValueChange={(next) => updateSetting('features.widgetScale', next)}
      />
    </div>
  )
}
