import { describe as group, expect, it } from 'vitest'
import { localEngine } from './index'
import { KNOT_MAX_KMH, RISK_CURVES, type RoadUser } from './data'
import { logistic } from './interpolate'
import {
  carEquivalentKmh,
  crashRiskRatio,
  deltaV,
  describe,
  evaluateRisk as evaluateAny,
  injuryRisk as injuryRiskOrNull,
  severityPct,
  type InjuryRisk,
} from './model'
import { estimate, evaluateInRange as evaluateRisk } from './testUtils'
import type { RiskInput } from './types'

/** 이 파일의 테스트는 자료 범위 안만 확인한다. 범위 밖은 interpolate.test.ts에서 확인한다. */
function injuryRisk(...args: Parameters<typeof injuryRiskOrNull>): InjuryRisk {
  const risk = injuryRiskOrNull(...args)
  if (risk === null) throw new Error('자료 범위 밖')
  return risk
}

const base: RiskInput = {
  speedKmh: 25,
  riderKg: 70,
  riderAge: 39,
  bike: 'road',
  helmet: true,
  target: 'car',
}

group('deltaV', () => {
  it('가벼운 쪽이 속도 변화를 더 크게 받는다', () => {
    expect(deltaV(60, 80, 1500)).toBeGreaterThan(deltaV(60, 1500, 80))
  })
  it('두 쪽의 Δv 합은 접근 속력과 같다', () => {
    expect(deltaV(50, 80, 70) + deltaV(50, 70, 80)).toBeCloseTo(50)
  })
})

group('Lubbe 2022 곡선', () => {
  // 논문 4.4절: 나이 중앙값에서 중상 이상 확률이 10%가 되는 접근 속력
  const published: [RoadUser, number][] = [
    ['pedestrian', 29],
    ['cyclist', 44],
    ['motorcyclist', 48],
    ['driver', 112],
  ]
  it.each(published)('%s: 논문의 중상 10%% 속력 %i km/h와 맞는다', (user, kmh) => {
    const { serious: c, age } = RISK_CURVES[user]
    const speedAt10 = (Math.log(0.1 / 0.9) - c.b0 - c.bAge * age) / c.bSpeed
    // 계수가 소수점 셋째 자리로 반올림되어 있어 1.5km/h까지 허용한다
    expect(Math.abs(speedAt10 - kmh)).toBeLessThan(1.5)
    expect(logistic(c, speedAt10, age)).toBeCloseTo(0.1)
  })

  it.each(Object.keys(RISK_CURVES) as RoadUser[])('%s: 확률의 순서와 범위를 지킨다', (user) => {
    let prev = -1
    for (let v = 0; v <= KNOT_MAX_KMH; v += 0.5) {
      const r = injuryRisk(user, v)
      expect(r.fatal).toBeGreaterThanOrEqual(0)
      expect(r.fatal).toBeLessThanOrEqual(r.serious)
      expect(r.serious).toBeLessThanOrEqual(r.moderate)
      expect(r.moderate).toBeLessThanOrEqual(1)
      expect(severityPct(r)).toBeGreaterThanOrEqual(prev)
      prev = severityPct(r)
    }
  })

  it('속력이 0이면 확률도 0', () => {
    expect(injuryRisk('pedestrian', 0)).toEqual({ moderate: 0, serious: 0, fatal: 0 })
  })
})

group('carEquivalentKmh', () => {
  it('상대가 기준 승용차면 접근 속력 그대로다', () => {
    expect(carEquivalentKmh(55, 79, 1500)).toBeCloseTo(55)
  })
  it('상대가 가벼우면 환산 속력이 낮아진다', () => {
    expect(carEquivalentKmh(30, 79, 70)).toBeLessThan(30)
  })
})

group('describe', () => {
  it('부상도에 맞는 단계와 전치를 고른다', () => {
    const at = (p: number) => estimate(describe({ moderate: p, serious: p, fatal: p }, 0))
    expect(at(0).level).toBe('부상 거의 없음')
    expect(at(0.4).recovery).toBe('전치 8~12주')
    expect(at(1).level).toBe('생명 위험')
    expect(at(1).severityPct).toBe(100)
  })
  it.each([
    [14.46, 14.5, 'low', '경상'],
    [14.54, 14.5, 'mid', '중등도 부상'],
    [34.46, 34.5, 'mid', '중등도 부상'],
    [34.54, 34.5, 'high', '중상'],
  ])('부상도 %f%%는 %f%%로 표시하고, 단계는 정수로 정한다 (%s)', (pct, shown, tone, level) => {
    const p = pct / 100
    const r = estimate(describe({ moderate: p, serious: p, fatal: p }, 0))
    expect([r.severityPct, r.tone, r.level]).toEqual([shown, tone, level])
  })
  it('부상도와 사망률은 다른 값이다', () => {
    const r = estimate(describe({ moderate: 0.6, serious: 0.24, fatal: 0.06 }, 0))
    expect(r.severityPct).toBe(30)
    expect(r.seriousPct).toBe(24)
    expect(r.fatalityPct).toBe(6)
  })
})

group('crashRiskRatio', () => {
  it('25km/h가 기준(1배)이고 속력의 제곱에 비례한다', () => {
    expect(crashRiskRatio(25)).toBe(1)
    expect(crashRiskRatio(50)).toBe(4)
    expect(crashRiskRatio(35)).toBeCloseTo(1.96)
  })
  it('멈추면 0, 음수 속력도 0', () => {
    expect(crashRiskRatio(0)).toBe(0)
    expect(crashRiskRatio(-5)).toBe(0)
  })
})

group('evaluateRisk', () => {
  it('승용차와 부딪히면 내가 더 다친다', () => {
    const r = evaluateRisk(base)
    expect(r.me.severityPct).toBeGreaterThan(r.other.severityPct)
  })
  it('보행자와 부딪히면 상대가 더 다친다', () => {
    const r = evaluateRisk({ ...base, target: 'pedestrian' })
    expect(r.other.severityPct).toBeGreaterThan(r.me.severityPct)
  })
  it('속력이 오르면 내 부상도가 오른다', () => {
    const slow = evaluateRisk({ ...base, speedKmh: 15 }).me.severityPct
    const fast = evaluateRisk({ ...base, speedKmh: 35 }).me.severityPct
    expect(fast).toBeGreaterThan(slow)
  })
  it('헬멧을 쓰면 내 부상도가 낮아진다', () => {
    const on = evaluateRisk({ ...base, speedKmh: 20 }).me.severityPct
    const off = evaluateRisk({ ...base, speedKmh: 20, helmet: false }).me.severityPct
    expect(on).toBeLessThan(off)
  })
  it('음수 속력은 0으로 본다', () => {
    expect(evaluateRisk({ ...base, speedKmh: -10 }).closingSpeedKmh).toBe(30)
  })
})

group('나이', () => {
  it('39세(논문 표본의 중앙값)는 나이를 넣기 전과 결과가 같다', () => {
    const kmh = carEquivalentKmh(55, 79, 1500)
    expect(injuryRisk('cyclist', kmh, 39)).toEqual(injuryRisk('cyclist', kmh))
  })
  it('논문의 계수로 구한 나이별 값과 맞는다 (접근 속력 50km/h)', () => {
    const fatalPct = (age: number) => injuryRisk('cyclist', 50, age).fatal * 100
    expect(fatalPct(20)).toBeCloseTo(1.0, 1)
    expect(fatalPct(39)).toBeCloseTo(2.6, 1)
    expect(fatalPct(65)).toBeCloseTo(9.7, 1)
  })
  it('나이가 많으면 내 위험만 커지고 상대의 결과는 그대로다', () => {
    const young = evaluateRisk({ ...base, riderAge: 20 })
    const old = evaluateRisk({ ...base, riderAge: 65 })
    expect(old.me.fatalityPct).toBeGreaterThan(young.me.fatalityPct)
    expect(old.me.severityPct).toBeGreaterThan(young.me.severityPct)
    expect(old.other).toEqual(young.other)
    expect(old.crashRiskRatio).toBe(young.crashRiskRatio)
  })
  it.each([15, 100])('%i세에서도 확률의 순서와 범위를 지킨다', (age) => {
    for (let v = 0; v <= KNOT_MAX_KMH; v += 0.5) {
      const r = injuryRisk('cyclist', v, age)
      expect(r.fatal).toBeGreaterThanOrEqual(0)
      expect(r.fatal).toBeLessThanOrEqual(r.serious)
      expect(r.serious).toBeLessThanOrEqual(r.moderate)
      expect(r.moderate).toBeLessThanOrEqual(1)
    }
  })
  it.each([14, 101, 39.5, NaN])('계산할 수 없는 나이(%s)는 바꾸지 않고 오류를 낸다', (riderAge) => {
    expect(() => evaluateRisk({ ...base, riderAge })).toThrow(RangeError)
  })
})

group('localEngine', () => {
  it('evaluateRisk와 같은 결과를 돌려준다', async () => {
    expect(await localEngine.evaluate(base)).toEqual(evaluateAny(base))
  })
})
