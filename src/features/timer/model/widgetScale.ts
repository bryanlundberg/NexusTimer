export const WIDGET_SCALE = { min: 80, max: 140, step: 10 }

export function widgetScale(size: number | undefined): string {
  const value = size ?? 100
  return String(Math.min(WIDGET_SCALE.max, Math.max(WIDGET_SCALE.min, value)) / 100)
}
