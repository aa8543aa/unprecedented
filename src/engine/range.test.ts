import { describe, expect, it } from 'vitest'
import { TARGET_ORDER, type BikeKind, type RiskInput } from './index'
import { evaluateMyRange, evaluateRisk } from './model'
import { estimate, evaluateInRange } from './testUtils'

const base: RiskInput = {
  speedKmh: 25,
  riderKg: 70,
  riderAge: 39,
  bike: 'road',
  helmet: true,
  target: 'car',
}

describe('나의 최소~최대', () => {
  it('대상을 하나씩 골랐을 때의 내 결과와 최소, 최대가 같다', () => {
    for (const speedKmh of [0, 10, 25, 45, 60]) {
      for (const [riderKg, bike] of [
        [45, 'road'],
        [70, 'road'],
        [120, 'ebike'],
      ] as [number, BikeKind][]) {
        const input = { ...base, speedKmh, riderKg, bike }
        const { min, max, excluded } = evaluateMyRange(input)
        const each = TARGET_ORDER.map((target) => evaluateInRange({ ...input, target }).me)
        expect(excluded).toEqual([])
        expect(min!.result).toEqual(evaluateInRange({ ...input, target: min!.target }).me)
        expect(max!.result).toEqual(evaluateInRange({ ...input, target: max!.target }).me)
        for (const key of ['severityPct', 'seriousPct', 'fatalityPct'] as const) {
          expect(min!.result[key]).toBe(Math.min(...each.map((r) => r[key])))
          expect(max!.result[key]).toBe(Math.max(...each.map((r) => r[key])))
        }
      }
    }
  })

  it('지금 고른 대상은 범위에 영향을 주지 않는다', () => {
    const ranges = TARGET_ORDER.map((target) => evaluateRisk({ ...base, target }).myRange)
    for (const range of ranges) expect(range).toEqual(ranges[0])
  })

  it('나이, 헬멧, 속력이 범위에 반영된다', () => {
    const maxFatality = (input: Partial<RiskInput>) =>
      evaluateMyRange({ ...base, ...input }).max!.result.fatalityPct
    expect(maxFatality({ riderAge: 65 })).toBeGreaterThan(maxFatality({}))
    expect(maxFatality({ helmet: false })).toBeGreaterThan(maxFatality({}))
    expect(maxFatality({ speedKmh: 45 })).toBeGreaterThan(maxFatality({}))
  })

  it('일부만 범위를 벗어나면 숫자에서 빼고, 어떤 대상인지 알려 준다', () => {
    const input = { ...base, speedKmh: 75, helmet: false }
    const { min, max, excluded } = evaluateMyRange(input)
    expect(excluded.length).toBeGreaterThan(0)
    expect(excluded.length).toBeLessThan(TARGET_ORDER.length)
    for (const target of TARGET_ORDER) {
      const { me } = evaluateRisk({ ...input, target })
      expect(me.inRange).toBe(!excluded.includes(target))
      if (me.inRange) {
        expect(me.severityPct).toBeGreaterThanOrEqual(min!.result.severityPct)
        expect(me.severityPct).toBeLessThanOrEqual(max!.result.severityPct)
      }
    }
  })

  it('모든 대상이 범위를 벗어나면 숫자를 만들지 않는다', () => {
    expect(evaluateMyRange({ ...base, speedKmh: 1000 })).toEqual({
      min: null,
      max: null,
      excluded: TARGET_ORDER,
    })
  })

  it('계산할 수 없는 나이면 오류를 낸다', () => {
    expect(() => evaluateMyRange({ ...base, riderAge: 14 })).toThrow(RangeError)
  })
})

describe('발표 데모: 최소~최대 (25km/h)', () => {
  // docs/presentation/presentation-plan.md의 데모 값. 값이 바뀌면 계획서도 함께 고친다.
  it('최소와 최대가 나온 대상과 값', () => {
    const { min, max } = evaluateMyRange(base)
    const show = (p: typeof min) => {
      const r = estimate(p!.result)
      return [p!.target, r.severityPct, r.fatalityPct, r.recovery]
    }
    expect([show(min), show(max)]).toEqual([
      ['pedestrian', 5, 0.1, '전치 2~3주'],
      ['truck', 23.6, 2.6, '전치 4~6주'],
    ])
  })
})
