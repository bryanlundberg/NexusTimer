import type { PlusCheckout } from '@nexustimer/contracts'
import { paddleConfig } from '@/shared/config/paddle'

const SCRIPT_URL = 'https://cdn.paddle.com/paddle/v2/paddle.js'

const CHECKOUT_LOCALES: Record<string, string> = {
  de: 'de',
  en: 'en',
  es: 'es',
  fr: 'fr',
  it: 'it',
  ja: 'ja',
  ko: 'ko',
  pl: 'pl',
  pt: 'pt-BR',
  ru: 'ru',
  zh: 'zh-Hans'
}

type Theme = 'light' | 'dark'

interface PaddleEvent {
  name?: string
}

interface CheckoutOptions {
  items: Array<{ priceId: string; quantity: number }>
  customer?: { email: string }
  customData: PlusCheckout
  settings: {
    displayMode: 'overlay'
    variant: 'one-page'
    theme: Theme
    locale?: string
    showAddDiscounts: boolean
  }
}

interface Paddle {
  Environment: { set: (environment: 'sandbox') => void }
  Initialize: (options: { token: string; eventCallback: (event: PaddleEvent) => void }) => void
  Checkout: { open: (options: CheckoutOptions) => void; close: () => void }
}

declare global {
  interface Window {
    Paddle?: Paddle
  }
}

export interface Buyer {
  userId: string
  email?: string
  locale: string
  theme: Theme
}

export type CheckoutResult = 'paid' | 'closed' | 'failed'

let starting: Promise<Paddle> | null = null
let onEvent: (event: PaddleEvent) => void = () => {}

function loadScript() {
  return new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT_URL
    script.onload = () => resolve()
    script.onerror = () => {
      script.remove()
      reject(new Error('Paddle.js did not load'))
    }
    document.head.append(script)
  })
}

async function start(token: string, isSandbox: boolean) {
  await loadScript()
  const paddle = window.Paddle
  if (!paddle) throw new Error('Paddle.js did not start')
  if (isSandbox) paddle.Environment.set('sandbox')
  paddle.Initialize({ token, eventCallback: (event) => onEvent(event) })
  return paddle
}

export function closeCheckout() {
  window.Paddle?.Checkout.close()
}

function waitForResult() {
  return new Promise<CheckoutResult>((resolve) => {
    let hasLoaded = false
    onEvent = ({ name }) => {
      if (name === 'checkout.loaded') hasLoaded = true
      if (name === 'checkout.completed') resolve('paid')
      if (name === 'checkout.closed') resolve('closed')
      if (name === 'checkout.error' && !hasLoaded) {
        resolve('failed')
        closeCheckout()
      }
    }
  })
}

export async function openCheckout({ userId, email, locale, theme }: Buyer): Promise<CheckoutResult> {
  if (!paddleConfig) return 'failed'
  const { token, priceId, isSandbox } = paddleConfig
  try {
    starting ??= start(token, isSandbox).catch((error) => {
      starting = null
      throw error
    })
    const paddle = await starting
    const result = waitForResult()
    paddle.Checkout.open({
      items: [{ priceId, quantity: 1 }],
      customer: email ? { email } : undefined,
      customData: { userId },
      settings: {
        displayMode: 'overlay',
        variant: 'one-page',
        theme,
        locale: CHECKOUT_LOCALES[locale],
        showAddDiscounts: false
      }
    })
    return await result
  } catch (error) {
    console.error('Error opening the checkout:', error)
    return 'failed'
  }
}
