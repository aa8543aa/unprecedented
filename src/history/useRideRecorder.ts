import { useCallback, useEffect, useRef } from 'react'
import type { BikeKind, Tone } from '../engine'
import {
  createAccumulator,
  finalizeRecord,
  recordSample,
  saveRideRecord,
  type RideAccumulator,
} from './history'

interface SampleInput {
  bike: BikeKind
  speedKmh: number
  severityPct: number | null
  tone: Tone
}

/**
 * 주행 화면이 열려 있는 동안 1초마다 속력·위험도를 누적해 기기에 저장한다.
 * finish() 또는 pagehide 시 한 번만 저장한다.
 */
export function useRideRecorder(input: SampleInput) {
  const accRef = useRef<RideAccumulator | null>(null)
  const savedRef = useRef(false)
  const latestRef = useRef(input)

  useEffect(() => {
    latestRef.current = input
  }, [input])

  const finish = useCallback(() => {
    if (savedRef.current || !accRef.current) return
    savedRef.current = true
    const record = finalizeRecord(accRef.current)
    if (record) saveRideRecord(record)
  }, [])

  useEffect(() => {
    accRef.current = createAccumulator(latestRef.current.bike)
    savedRef.current = false

    const tick = () => {
      if (!accRef.current || savedRef.current) return
      const cur = latestRef.current
      accRef.current = recordSample(accRef.current, {
        speedKmh: cur.speedKmh,
        severityPct: cur.severityPct,
        tone: cur.tone,
      })
    }

    // 시작 직후 1회 샘플링 후 1초마다 누적
    tick()
    const timer = window.setInterval(tick, 1000)
    const onPageHide = () => finish()
    window.addEventListener('pagehide', onPageHide)

    return () => {
      window.clearInterval(timer)
      window.removeEventListener('pagehide', onPageHide)
    }
  }, [finish])

  return { finish }
}
