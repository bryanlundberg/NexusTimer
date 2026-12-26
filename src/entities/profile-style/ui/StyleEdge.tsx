import { cn } from '@/shared/lib/utils'
import styles from './edge.module.css'

export function StyleEdge({ className }: { className: string }) {
  return <span aria-hidden className={cn(styles.edge, className)} />
}
