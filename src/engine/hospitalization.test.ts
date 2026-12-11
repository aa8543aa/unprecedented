import { describe, expect, it } from 'vitest'
import {
  HOSPITALIZATION_BINS,
  HOSPITALIZATION_MAX_KMH,
  HOSPITALIZATION_MIN_KMH,
  HOSPITALIZATION_RECORDS,
  hospitalizationPct,
} from './hospitalization'
import { evaluateRisk } from './model'

describe('입원 비율 모델 (결정 103, #111 보강)', () => {
  it('B로 가린 1,534건을 쓴다', () => {
    expect(HOSPITALIZATION_RECORDS).toBe(1534)
  })

  it('자료 범위는 1~60mph', () => {
    expect(HOSPITALIZATION_MIN_KMH).toBeCloseTo(1.609, 3)
    expect(HOSPITALIZATION_MAX_KMH).toBeCloseTo(96.56, 2)
  })

  it('자료 범위 밖은 값을 만들지 않는다', () => {
    expect(hospitalizationPct(0)).toBeNull()
    expect(hospitalizationPct(1.5)).toBeNull()
    expect(hospitalizationPct(97)).toBeNull()
    expect(hospitalizationPct(Number.NaN)).toBeNull()
  })

  it('대표 속력에서는 구간의 실제 비율', () => {
    for (const b of HOSPITALIZATION_BINS)
      expect(hospitalizationPct(b.medianKmh)).toBeCloseTo(b.ratePct)
  })

  it('첫 대표 속력보다 느리면 첫 구간, 마지막보다 빠르면 마지막 구간의 비율', () => {
    expect(hospitalizationPct(2)).toBe(12.0)
    expect(hospitalizationPct(96)).toBe(36.0)
  })

  it('대표 속력 사이는 선형보간하고, 2km/h 표와 같다', () => {
    // docs/research/data/model-hospitalization-2kmh.csv
    const table: [number, number][] = [
      [18, 12.6],
      [20, 13.2],
      [30, 17.0],
      [34, 19.0],
      [40, 22.6],
      [50, 25.4],
      [60, 32.8],
      [64, 35.7],
    ]
    for (const [kmh, pct] of table) expect(hospitalizationPct(kmh)!.toFixed(1)).toBe(pct.toFixed(1))
  })

  it('속력이 빨라져도 비율이 줄지 않는다', () => {
    let prev = 0
    for (let v = 2; v <= 96; v += 0.5) {
      const p = hospitalizationPct(v)!
      expect(p).toBeGreaterThanOrEqual(prev)
      prev = p
    }
  })

  it('계산 결과에 들어가고, 충돌 대상과 관계없다', () => {
    const base = { speedKmh: 25, riderKg: 70, riderAge: 39, bike: 'road' as const }
    const car = evaluateRisk({ ...base, target: 'car' })
    const ped = evaluateRisk({ ...base, target: 'pedestrian' })
    expect(car.hospitalizationPct).toBe(ped.hospitalizationPct)
    expect(car.hospitalizationPct).toBeCloseTo(hospitalizationPct(25)!)
  })
})
