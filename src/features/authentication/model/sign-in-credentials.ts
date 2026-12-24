'use client'

import { authClient } from '@/shared/config/auth/auth-client'
import type { AuthFailure } from '@/features/authentication/model/auth-failure'

export type SignInResult = { ok: true } | { ok: false; error: AuthFailure }

const toSignInFailure = (status: number): AuthFailure => {
  if (status === 429) return 'rate-limited'
  if (status >= 400 && status < 500) return 'invalid-credentials'
  return 'unknown'
}

export async function signInWithCredentials(email: string, password: string): Promise<SignInResult> {
  try {
    const { error } = await authClient.signIn.email({ email, password })
    if (error) return { ok: false, error: toSignInFailure(error.status) }
    return { ok: true }
  } catch {
    return { ok: false, error: 'network' }
  }
}
