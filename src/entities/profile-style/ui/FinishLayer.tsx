import { cn } from '@/shared/lib/utils'
import type { StyleFinish } from '../model/types'
import styles from './finish.module.css'

const WITH_LIGHT: readonly StyleFinish[] = ['gloss', 'uv', 'glitter', 'brushed', 'crystal', 'engraved']

export function FinishLayer({ finish }: { finish: StyleFinish }) {
  if (finish === 'matte') return null
  const shines = WITH_LIGHT.includes(finish)

  return <span aria-hidden data-style-light={shines ? '' : undefined} className={cn(styles.layer, styles[finish])} />
}
