const travelTo =
  process.env.NODE_ENV === 'production' ? Number.NaN : Date.parse(process.env.NEXT_PUBLIC_EVENTS_NOW ?? '')

const offsetMs = Number.isNaN(travelTo) ? 0 : travelTo - Date.now()

export const eventNow = () => Date.now() + offsetMs
