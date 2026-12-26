import type { ReactNode } from 'react'
import styles from './frames.module.css'

export function FrameCanvas({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 120 120" className={styles.art}>
      {children}
    </svg>
  )
}
