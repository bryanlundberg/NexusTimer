'use client'

import { useCallback, useEffect, useState } from 'react'
import { requestAuth } from '@/features/authentication/model/api-client'

type State = { status: 'loading' } | { status: 'valid'; email: string } | { status: 'invalid' } | { status: 'failed' }

export function useValidateResetToken(oobCode: string | null) {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!oobCode) {
      setState({ status: 'invalid' })
      return
    }

    let cancelled = false
    setState({ status: 'loading' })

    void requestAuth<{ email?: string }>(
      `/api/v1/auth/reset-password?oobCode=${encodeURIComponent(oobCode)}`,
      undefined,
      'invalid-or-expired-token'
    ).then((result) => {
      if (cancelled) return
      if (result.ok) setState({ status: 'valid', email: result.data.email ?? '' })
      else setState({ status: result.error === 'invalid-or-expired-token' ? 'invalid' : 'failed' })
    })

    return () => {
      cancelled = true
    }
  }, [oobCode, attempt])

  const retry = useCallback(() => setAttempt((current) => current + 1), [])

  return { state, retry }
}
