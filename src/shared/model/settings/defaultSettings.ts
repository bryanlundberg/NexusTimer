import { Settings } from '@/shared/types/Settings'

export const defaultSettings: Settings = {
  timer: {
    inspection: false,
    inspectionTime: 15000,
    holdToStart: false,
    holdToStartTime: 300,
    decimals: 2,
    activationKey: 'Space'
  },
  features: {
    scrambleImage: true,
    sessionStats: true,
    quickActionButtons: true,
    hideWhileSolving: false,
    scrambleBackground: false,
    scrambleSize: 'normal',
    widgetScale: 100,
    timerFont: 'default',
    timerSize: 150,
    haptics: true,
    customAverages: [],
    timerAverages: [],
    railAverages: []
  },
  alerts: {
    bestTime: true,
    bestAverage: true,
    worstTime: false,
    solveDelta: true
  },
  preferences: {
    colorTheme: 'blue',
    vivid: true
  },
  sounds: {
    newPersonalBest: true,
    inspection: true,
    newRound: true,
    messageReceived: true,
    messageSent: true,
    newFriend: true,
    cubeTurns: true,
    voiceGender: 'male'
  },
  sync: {
    totalSolves: 0
  }
}
