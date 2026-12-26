import type { PublicUser } from '@nexustimer/contracts'
import dayjs from '@/shared/lib/dayjs'
import type { StyledProfile } from '../model/types'
import { normalizeStyle } from './normalizeStyle'

export type StyleOwner = Pick<PublicUser, '_id' | 'plus' | 'profileStyle'>

export const plusMonths = (since: number) => Math.max(0, dayjs().diff(since, 'month'))

export const accountStyle = ({ plus, profileStyle }: StyleOwner): StyledProfile | null =>
  plus && profileStyle ? { style: normalizeStyle(profileStyle), months: plusMonths(plus.since) } : null
