import { toAuthFailure, type AuthFailure } from '@/features/authentication/model/auth-failure'

export type ApiResult<T = unknown> = { ok: true; data: T } | { ok: false; error: AuthFailure }

export async function requestAuth<T = unknown>(
  url: string,
  init?: RequestInit,
  badRequest?: AuthFailure
): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, init)
    const data = (await res.json().catch(() => ({}))) as { code?: string }

    if (!res.ok) return { ok: false, error: toAuthFailure(res.status, data?.code, badRequest) }
    return { ok: true, data: data as T }
  } catch {
    return { ok: false, error: 'network' }
  }
}

export const postJSON = <T = unknown>(url: string, body: unknown, badRequest?: AuthFailure) =>
  requestAuth<T>(
    url,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) },
    badRequest
  )
