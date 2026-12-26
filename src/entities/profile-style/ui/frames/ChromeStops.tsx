import { deepen, lighten } from '../../lib/shades'

export function ChromeStops() {
  return (
    <>
      <stop offset="0" stopColor={lighten('--st-b', 55)} />
      <stop offset=".2" stopColor="var(--st-b)" />
      <stop offset=".36" stopColor="var(--st-c)" />
      <stop offset=".47" stopColor={deepen('--st-c', 80)} />
      <stop offset=".53" stopColor={deepen('--st-c', 72)} />
      <stop offset=".58" stopColor={lighten('--st-a', 45)} />
      <stop offset=".68" stopColor="white" />
      <stop offset=".84" stopColor={lighten('--st-a', 62)} />
      <stop offset="1" stopColor="var(--st-a)" />
    </>
  )
}
