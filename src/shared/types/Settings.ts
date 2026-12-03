import { Colors } from '@/shared/types/colors'

type Timer = {
  inspection: boolean
  holdToStart: boolean
  inspectionTime: number
  holdToStartTime: number
  decimals: number
  activationKey: string
}

type Features = {
  scrambleImage: boolean
  sessionStats: boolean
  quickActionButtons: boolean
  hideWhileSolving: boolean
  scrambleBackground: boolean
  scrambleSize: 'normal' | 'large'
  widgetScale: number
  timerFont:
    'default' | 'dseg7' | 'inter' | 'jetbrains-mono' | 'space-mono' | 'oxanium' | 'bebas-neue' | 'press-start-2p'
  timerSize: number
  haptics: boolean
  customAverages: number[]
  timerAverages: number[]
  railAverages: number[]
}

type Alerts = {
  bestTime: boolean
  bestAverage: boolean
  worstTime: boolean
  solveDelta: boolean
}

type Preferences = {
  colorTheme: Colors
  vivid: boolean
}

type Sounds = {
  newPersonalBest: boolean
  inspection: boolean
  newRound: boolean
  messageReceived: boolean
  messageSent: boolean
  newFriend: boolean
  cubeTurns: boolean
  voiceGender: 'male' | 'female'
}

type Sync = {
  totalSolves: number
}

export type Settings = {
  timer: Timer
  features: Features
  alerts: Alerts
  preferences: Preferences
  sounds: Sounds
  sync: Sync
}
