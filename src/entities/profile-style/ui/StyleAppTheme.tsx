'use client'

import { useLayoutEffect } from 'react'
import { useTheme } from 'next-themes'
import type { ColorSchemeMode } from '@/shared/lib/colorScheme'
import { useForcedThemeStore } from '@/shared/model/useForcedThemeStore'
import { meltFrom, visitorLook } from '../lib/meltFrom'
import { appTheme } from '../model/app-theme'
import type { ProfileStyle } from '../model/types'
import { StyleEdge } from './StyleEdge'

const SWITCHING_CLASS = 'theme-switching'
const ENTER_MS = 900
const LEAVE_MS = 600

const wear = (mode: ColorSchemeMode) => {
  const root = document.documentElement
  root.classList.add(SWITCHING_CLASS)
  root.classList.remove('light', 'dark')
  root.classList.add(mode)
  root.style.colorScheme = mode
  setTimeout(() => root.classList.remove(SWITCHING_CLASS), 50)
}

export function StyleAppTheme({ profileStyle }: { profileStyle: ProfileStyle }) {
  const { resolvedTheme } = useTheme()
  const { mode, tokens } = appTheme(profileStyle)
  const visitorMode: ColorSchemeMode = resolvedTheme === 'light' ? 'light' : 'dark'
  const declarations = Object.entries(tokens).map(([name, value]) => `${name}:${value} !important`)
  const sheet = `:root{${declarations.join(';')}}`

  useLayoutEffect(() => {
    meltFrom(visitorLook(Object.keys(tokens)), ENTER_MS)
    wear(mode)
    useForcedThemeStore.setState({ mode })
    return () => {
      meltFrom(tokens, LEAVE_MS)
      useForcedThemeStore.setState({ mode: null })
      wear(visitorMode)
    }
  }, [mode, sheet, visitorMode])

  return (
    <>
      <style>{sheet}</style>
      {profileStyle.finish === 'led' && <StyleEdge className="fixed z-60 animate-in duration-900 fade-in" />}
    </>
  )
}
