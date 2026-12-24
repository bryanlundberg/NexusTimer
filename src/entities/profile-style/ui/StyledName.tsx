import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'
import type { StyleName } from '../model/types'
import styles from './names.module.css'

interface StyledNameProps {
  variant: StyleName
  children: ReactNode
  className?: string
}

export function StyledName({ variant, children, className }: StyledNameProps) {
  return <span className={cn(styles.name, styles[variant], className)}>{children}</span>
}
