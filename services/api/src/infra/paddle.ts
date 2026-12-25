import { createHmac, timingSafeEqual } from 'node:crypto'

const MAX_AGE_SECONDS = 300

export type PaddleRequest = { signature: string | undefined; body: string; now: number }

export function isSignedByPaddle({ signature, body, now }: PaddleRequest, secret: string) {
  const parts = (signature ?? '').split(';').map((part) => part.trim().split('='))
  const timestamp = parts.find(([name]) => name === 'ts')?.[1]
  const age = Math.abs(now / 1000 - Number(timestamp))
  if (!(age <= MAX_AGE_SECONDS)) return false

  const expected = createHmac('sha256', secret).update(`${timestamp}:${body}`).digest()
  return parts.some(([name, value]) => {
    if (name !== 'h1' || !value) return false
    const provided = Buffer.from(value, 'hex')
    return provided.length === expected.length && timingSafeEqual(provided, expected)
  })
}
