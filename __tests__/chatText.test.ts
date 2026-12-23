import { describe, expect, it } from 'vitest'
import { dayLabel, threadTime } from '@/entities/chat/lib/chat-dates'
import { copyText } from '@/entities/chat/lib/copy-text'

const now = new Date(2026, 11, 23, 9, 0)
const at = (day: number, hour = 22) => new Date(2026, 11, day, hour, 5).toISOString()

describe('chat dates', () => {
  it('names today and yesterday by calendar day', () => {
    expect(dayLabel(at(23, 1), 'es', now)).toBe('Hoy')
    expect(dayLabel(at(22), 'es', now)).toBe('Ayer')
    expect(dayLabel(at(10), 'en', now)).toBe('December 10, 2026')
  })

  it('shortens the inbox time as messages get older', () => {
    expect(threadTime(at(23, 8), 'en', now)).toBe('8:05 AM')
    expect(threadTime(at(22), 'en', now)).toBe('Yesterday')
    expect(threadTime(at(20), 'en', now)).toBe('Sunday')
    expect(threadTime(at(1), 'en', now)).toBe('Dec 1, 2026')
  })
})

describe('copyText', () => {
  it('keeps plain text and turns solve cards into readable text', () => {
    expect(copyText('hola **que** tal')).toBe('hola **que** tal')
    expect(copyText("mira [solve;puzzle:3x3;time:9043;scramble:R U R']")).toBe("mira 3x3 · 9.04\nR U R'")
    expect(copyText('[solve;puzzle:nope]')).toBe('[solve;puzzle:nope]')
  })
})
