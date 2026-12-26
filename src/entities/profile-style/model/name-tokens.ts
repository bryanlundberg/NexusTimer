import type { CSSProperties } from 'react'
import { resolveLook, styleTokens } from './style-tokens'
import type { ProfileStyle } from './types'

const MAX_CHROMA = 0.1

export const NAME_ON_APP = '[--name-l:0.3] dark:[--name-l:0.9]'

export function nameTokens({ plastic, color }: Pick<ProfileStyle, 'plastic' | 'color'>): CSSProperties {
  const { decor } = resolveLook(plastic, color)
  const [textA, textB] = decor.map(({ c, h }) => `oklch(var(--name-l) ${Math.min(c, MAX_CHROMA)} ${h})`)
  const own = Object.entries(styleTokens(plastic, color)).filter(([name]) => name.startsWith('--st-'))

  return {
    ...Object.fromEntries(own),
    '--st-ink': 'var(--foreground)',
    '--st-text-a': textA,
    '--st-text-b': textB
  } as CSSProperties
}
