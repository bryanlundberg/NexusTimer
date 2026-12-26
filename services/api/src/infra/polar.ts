import { createHmac, timingSafeEqual } from 'node:crypto'

const MAX_AGE_SECONDS = 300
const SECRET_PREFIX = 'whsec_'

export type PolarRequest = {
  id: string | undefined
  timestamp: string | undefined
  signature: string | undefined
  body: string
  now: number
}

function signingKeys(secret: string) {
  const encoded = secret.startsWith(SECRET_PREFIX) ? secret.slice(SECRET_PREFIX.length) : secret
  return [Buffer.from(secret), Buffer.from(encoded, 'base64')].filter((key) => key.length > 0)
}

export function isSignedByPolar({ id, timestamp, signature, body, now }: PolarRequest, secret: string) {
  if (!id || !timestamp || !signature) return false
  const age = Math.abs(now / 1000 - Number(timestamp))
  if (!(age <= MAX_AGE_SECONDS)) return false

  const expected = signingKeys(secret).map((key) =>
    createHmac('sha256', key).update(`${id}.${timestamp}.${body}`).digest()
  )
  return signature.split(' ').some((part) => {
    const [version, value] = part.split(',')
    if (version !== 'v1' || !value) return false
    const provided = Buffer.from(value, 'base64')
    return expected.some((digest) => provided.length === digest.length && timingSafeEqual(provided, digest))
  })
}
