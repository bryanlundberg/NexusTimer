const SENTINEL = '#010203'

let context: CanvasRenderingContext2D | null | undefined

const getContext = () => {
  if (context === undefined) {
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
    context = canvas.getContext('2d', { willReadFrequently: true })
  }
  return context
}

export function cssColorToRgb(color: string): string | null {
  const value = color.trim()
  if (!value) return null

  const ctx = getContext()
  if (!ctx) return null

  ctx.fillStyle = SENTINEL
  ctx.fillStyle = value
  if (ctx.fillStyle === SENTINEL && value.toLowerCase() !== SENTINEL) return null

  ctx.clearRect(0, 0, 1, 1)
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data

  return a === 255 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${Math.round((a / 255) * 1000) / 1000})`
}
