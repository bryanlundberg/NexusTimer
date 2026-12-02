export class BluetoothUnavailableError extends Error {
  constructor() {
    super('Bluetooth is not available')
    this.name = 'BluetoothUnavailableError'
  }
}

export class ConnectCancelledError extends Error {
  constructor(readonly reason: 'picker' | 'mac') {
    super(reason === 'picker' ? 'Device picker dismissed' : 'MAC address request cancelled')
    this.name = 'ConnectCancelledError'
  }
}

export function isPickerDismissed(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'NotFoundError' && /cancel/i.test(error.message)
}
