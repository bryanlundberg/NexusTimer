const token = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN
const priceId = process.env.NEXT_PUBLIC_PADDLE_PRICE_ID
const isSandbox = !!token?.startsWith('test_')
const isAllowed = !isSandbox || process.env.NODE_ENV !== 'production'

export const paddleConfig = token && priceId && isAllowed ? { token, priceId, isSandbox } : null
