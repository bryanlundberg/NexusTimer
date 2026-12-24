export const AUTH_FAILURES = [
  'invalid-credentials',
  'email-in-use',
  'invalid-or-expired-code',
  'code-expired',
  'too-many-attempts',
  'invalid-or-expired-token',
  'rate-limited',
  'network',
  'unknown'
] as const

export type AuthFailure = (typeof AUTH_FAILURES)[number]

const isAuthFailure = (code: unknown): code is AuthFailure => AUTH_FAILURES.includes(code as AuthFailure)

export function toAuthFailure(status: number, code?: unknown, badRequest: AuthFailure = 'unknown'): AuthFailure {
  if (isAuthFailure(code)) return code
  if (status === 400) return badRequest
  if (status === 409) return 'email-in-use'
  if (status === 429) return 'rate-limited'
  return 'unknown'
}
