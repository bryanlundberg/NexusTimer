import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { postJSON } from '@/features/authentication/model/api-client'
import { toAuthFailure } from '@/features/authentication/model/auth-failure'
import { signInWithCredentials } from '@/features/authentication/model/sign-in-credentials'
import { readReturnPath, rememberReturnPath } from '@/shared/lib/returnPath'

const mocks = vi.hoisted(() => ({ email: vi.fn() }))

vi.mock('@/shared/config/auth/auth-client', () => ({ authClient: { signIn: { email: mocks.email } } }))

afterEach(() => vi.unstubAllGlobals())

describe('toAuthFailure', () => {
  it('trusts a known code over the status', () => {
    expect(toAuthFailure(429, 'too-many-attempts')).toBe('too-many-attempts')
  })

  it('falls back to the status when the API sends no known code', () => {
    expect(toAuthFailure(409)).toBe('email-in-use')
    expect(toAuthFailure(429, 'other')).toBe('rate-limited')
    expect(toAuthFailure(400, undefined, 'invalid-or-expired-code')).toBe('invalid-or-expired-code')
    expect(toAuthFailure(500)).toBe('unknown')
  })
})

describe('auth requests', () => {
  it('reports a lost connection as a network failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    expect(await postJSON('/x', {})).toEqual({ ok: false, error: 'network' })

    mocks.email.mockRejectedValue(new TypeError('Failed to fetch'))
    expect(await signInWithCredentials('a@b.co', 'x')).toEqual({ ok: false, error: 'network' })
  })

  it('blames the credentials only when the server rejects them', async () => {
    mocks.email.mockResolvedValueOnce({ error: { status: 401 } })
    expect(await signInWithCredentials('a@b.co', 'x')).toEqual({ ok: false, error: 'invalid-credentials' })

    mocks.email.mockResolvedValueOnce({ error: { status: 500 } })
    expect(await signInWithCredentials('a@b.co', 'x')).toEqual({ ok: false, error: 'unknown' })
  })
})

describe('return path', () => {
  beforeEach(() => sessionStorage.clear())

  it('goes to the timer when nothing was remembered', () => {
    expect(readReturnPath()).toBe('/app')
  })

  it('returns to the last page and skips the auth screens', () => {
    rememberReturnPath('/friends?tab=requests')
    rememberReturnPath('/sign-in')
    rememberReturnPath('/reset-password?oobCode=x')
    expect(readReturnPath()).toBe('/friends?tab=requests')
  })

  it('ignores anything that leaves the site', () => {
    rememberReturnPath('//evil.test')
    rememberReturnPath('https://evil.test')
    expect(readReturnPath()).toBe('/app')
  })
})
