import { describe, expect, it } from 'vitest'
import { evaluateInRange as evaluateRisk } from './testUtils'
import type { RiskInput } from './types'

// docs/presentation/presentation-plan.md의 데모 값. 값이 바뀌면 계획서도 함께 고친다.
const base: RiskInput = {
  speedKmh: 25,
  riderKg: 70,
  riderAge: 39,
  bike: 'road',
  helmet: true,
  target: 'car',
}

describe('상대의 계산 (화면과 발표에는 쓰지 않지만 나중에 되돌릴 수 있게 확인)', () => {
  it('25km/h에서 보행자가 나보다 두 배 이상 다친다', () => {
    const { me, other } = evaluateRisk({ ...base, target: 'pedestrian' })
    expect([me.severityPct, other.severityPct]).toEqual([5, 12])
    expect([me.seriousPct, other.seriousPct]).toEqual([1, 4.1])
    expect([me.fatalityPct, other.fatalityPct]).toEqual([0.1, 0.2])
    expect([me.level, other.level]).toEqual(['경상', '경상'])
  })
})

describe('발표 데모: 승용차', () => {
  it.each([
    [10, true, 13.1, 'low', 0.6],
    [25, true, 21.7, 'mid', 2.1],
    [45, true, 39.9, 'high', 10.9],
    [60, true, 58.8, 'high', 30.9],
    [60, false, 77, 'severe', 59.7],
  ])('%ikm/h, 헬멧 %s → 부상도 %f%% (%s)', (speedKmh, helmet, severity, tone, fatality) => {
    const { me } = evaluateRisk({ ...base, speedKmh, helmet })
    expect([me.severityPct, me.tone, me.fatalityPct]).toEqual([severity, tone, fatality])
  })

  it('멈춰 있어도 상대가 30km/h로 오면 부상도가 0이 아니다', () => {
    const r = evaluateRisk({ ...base, speedKmh: 0 })
    expect(r.closingSpeedKmh).toBe(30)
    expect(r.me.severityPct).toBe(9.1)
  })
})

describe('발표 설명: 25km/h 전후', () => {
  it('승용차 정면충돌 사망률이 20, 25, 30km/h에서 이어서 오른다', () => {
    const at = (speedKmh: number) => evaluateRisk({ ...base, speedKmh }).me.fatalityPct
    expect([20, 25, 30].map(at)).toEqual([1.4, 2.1, 3.2])
  })
})
