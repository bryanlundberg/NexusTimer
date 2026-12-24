'use client'

import { postJSON, type ApiResult } from '@/features/authentication/model/api-client'
import type { VerifyCodeValues } from '@/features/authentication/model/schemas'
import { signInWithCredentials } from '@/features/authentication/model/sign-in-credentials'
import { useAsyncAction } from './use-async-action'

interface VerifyArgs {
  email: string
  password: string
  values: VerifyCodeValues
}

export function useVerifyCode() {
  const { run, isLoading } = useAsyncAction(
    async ({ email, password, values }: VerifyArgs): Promise<ApiResult<{ signedIn: boolean }>> => {
      const result = await postJSON('/api/v1/auth/verify-code', { email, code: values.code }, 'invalid-or-expired-code')
      if (!result.ok) return result

      const signIn = await signInWithCredentials(email, password)
      return { ok: true, data: { signedIn: signIn.ok } }
    }
  )

  return { verify: run, isLoading }
}
