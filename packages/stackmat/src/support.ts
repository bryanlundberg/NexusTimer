export class StackmatUnsupportedError extends Error {
  constructor() {
    super('Microphone audio input is not supported in this browser')
    this.name = 'StackmatUnsupportedError'
  }
}

export function isStackmatSupported(): boolean {
  const g = globalThis as { AudioContext?: unknown; webkitAudioContext?: unknown }
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.mediaDevices?.getUserMedia === 'function' &&
    !!(g.AudioContext ?? g.webkitAudioContext)
  )
}
