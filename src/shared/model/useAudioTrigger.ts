'use client'

import { useEffect, useRef } from 'react'

type UseAudioTriggerProps = {
  audioSrc: string
  trigger: boolean
  autoplay?: boolean
}

const VOLUME = 0.25

export const useAudioTrigger = ({ audioSrc, trigger, autoplay = true }: UseAudioTriggerProps) => {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const previousTrigger = useRef(trigger)

  useEffect(() => {
    return () => {
      audioRef.current?.pause()
      audioRef.current = null
    }
  }, [audioSrc])

  useEffect(() => {
    const isRisingEdge = trigger && !previousTrigger.current
    previousTrigger.current = trigger
    if (!isRisingEdge || !autoplay) return

    if (!audioRef.current) {
      audioRef.current = new Audio(audioSrc)
      audioRef.current.volume = VOLUME
    }

    const audio = audioRef.current
    audio.currentTime = 0
    audio.play().catch(() => {})
  }, [trigger, autoplay, audioSrc])
}
