import dayjs from '@/shared/lib/dayjs'

const daysAgo = (value: string, now: Date) => dayjs(now).startOf('day').diff(dayjs(value).startOf('day'), 'day')

const capitalize = (text: string, locale: string) => text.charAt(0).toLocaleUpperCase(locale) + text.slice(1)

function relativeDay(value: string, locale: string, now: Date): string | null {
  const days = daysAgo(value, now)
  if (days < 0 || days > 1) return null
  return capitalize(new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(-days, 'day'), locale)
}

export function dayLabel(value: string, locale: string, now = new Date()): string {
  return relativeDay(value, locale, now) ?? dayjs(value).locale(locale).format('LL')
}

export function threadTime(value: string, locale: string, now = new Date()): string {
  const days = daysAgo(value, now)
  const date = dayjs(value).locale(locale)
  if (days <= 0) return date.format('LT')
  if (days === 1) return dayLabel(value, locale, now)
  if (days < 7) return capitalize(date.format('dddd'), locale)
  return date.format('ll')
}
