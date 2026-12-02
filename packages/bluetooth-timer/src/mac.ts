import { ConnectCancelledError } from './errors'
import type { MacProvider } from './types'
import type { CstimerGiikerUtil } from './vendor'

const MAC_PATTERN = /^([0-9a-f]{2}[:-]){5}[0-9a-f]{2}$/i

export function normalizeMac(mac: string | null | undefined): string | null {
  const trimmed = mac?.trim() ?? ''
  return MAC_PATTERN.test(trimmed) ? trimmed.toUpperCase().replace(/-/g, ':') : null
}

export function createMacResolver(requestMac: MacProvider): CstimerGiikerUtil['reqMacAddr'] {
  let lastDeviceName: string | null = null
  let lastMac: string | null = null

  return async (_forcePrompt, _isWrongKey, deviceMac, defaultMac, deviceName) => {
    const name = deviceName ?? ''
    const leftFromAnotherDevice = deviceMac === lastMac && name !== lastDeviceName
    const detected = leftFromAnotherDevice ? null : normalizeMac(deviceMac)
    const mac = detected ?? normalizeMac(await requestMac({ deviceName: name, suggestedMac: normalizeMac(defaultMac) }))
    if (!mac) throw new ConnectCancelledError('mac')
    lastDeviceName = name
    lastMac = mac
    return mac
  }
}
