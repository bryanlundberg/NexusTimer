import { cn } from '@/shared/lib/utils'
import type { StyleFinish } from '../model/types'
import styles from './finish.module.css'

export function FinishLayer({ finish }: { finish: StyleFinish }) {
  if (finish === 'matte') return null
  const shines = finish === 'gloss' || finish === 'uv'

  return <span aria-hidden data-style-light={shines ? '' : undefined} className={cn(styles.layer, styles[finish])} />
}
