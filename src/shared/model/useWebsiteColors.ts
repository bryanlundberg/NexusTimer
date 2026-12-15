import { Colors } from '@/shared/types/colors'
import { useTheme } from 'next-themes'
import { useCallback, useEffect } from 'react'
import { useSettingsStore } from '@/shared/model/settings/useSettingsStore'
import { supportsVivid, vividPolarity } from '@/shared/lib/vividColorScheme'
import { paintColorScheme } from '@/shared/lib/paintColorScheme'

export default function useWebsiteColors() {
  const { resolvedTheme, setTheme } = useTheme()
  const colorTheme = useSettingsStore((store) => store.settings.preferences.colorTheme)
  const vivid = useSettingsStore((store) => store.settings.preferences.vivid)

  const applyColorTheme = useCallback(
    (color: Colors) => {
      if (resolvedTheme !== 'light' && resolvedTheme !== 'dark') return

      // The hydration render reads the store's defaults, not the saved settings.
      const saved = useSettingsStore.getState().settings.preferences
      if (saved.colorTheme !== color) return

      if (saved.vivid && supportsVivid(color) && vividPolarity(color) !== resolvedTheme) {
        setTheme(vividPolarity(color))
        return
      }

      paintColorScheme(color, resolvedTheme, saved.vivid)
    },
    [resolvedTheme, setTheme, vivid]
  )

  useEffect(() => {
    if (colorTheme) applyColorTheme(colorTheme)
  }, [colorTheme, applyColorTheme])

  return { applyColorTheme }
}
