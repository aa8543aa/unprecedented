import { describe, expect, it } from 'vitest'
import csv from '../../docs/research/data/lubbe-2022-model-knots-2kmh.csv?raw'
import { KNOT_MAX_KMH, KNOT_STEP_KMH, MAX_AGE, MIN_AGE, RISK_CURVES, type RoadUser } from './data'
import { buildTable, interpolate, logistic, riskTable } from './interpolate'
import { evaluateRisk, injuryRisk } from './model'
import type { RiskInput } from './types'

const USERS = Object.keys(RISK_CURVES) as RoadUser[]
const OUTCOMES = ['moderate', 'serious', 'fatal'] as const
const base: RiskInput = {
  speedKmh: 25,
  riderKg: 70,
  riderAge: 39,
  bike: 'road',
  helmet: false,
  target: 'car',
}

describe('이산값', () => {
  it('0~100km/h에 2km/h 간격으로 51개가 있다', () => {
    expect([KNOT_STEP_KMH, KNOT_MAX_KMH]).toEqual([2, 100])
    expect(buildTable('cyclist', 39).fatal).toHaveLength(51)
  })

  it('저장소에 기록한 CSV와 값이 같다', () => {
    const rows = csv
      .trim()
      .split(/\r?\n/)
      .slice(1)
      .map((line) => line.split(','))
    expect(rows).toHaveLength(USERS.length * 51)
    for (const [user, age, speed, ...values] of rows) {
      const table = riskTable(user as RoadUser, Number(age))
      const i = Number(speed) / KNOT_STEP_KMH
      expect(Number(age)).toBe(RISK_CURVES[user as RoadUser].age)
      expect(values).toEqual([...OUTCOMES.map((k) => (table[k][i] * 100).toFixed(4)), 'model'])
    }
  })

  it('나이가 다르면 다른 값을 쓴다', () => {
    expect(riskTable('cyclist', 65).fatal[25]).toBeGreaterThan(riskTable('cyclist', 39).fatal[25])
    expect(riskTable('cyclist', 39)).toBe(riskTable('cyclist', 39))
  })
})

describe('interpolate', () => {
  it('이산값에서는 그 값을, 가운데에서는 두 값의 평균을 쓴다', () => {
    const values = buildTable('cyclist', 39).fatal
    expect(interpolate(values, 0)).toBe(values[0])
    expect(interpolate(values, 50)).toBe(values[25])
    expect(interpolate(values, 51)).toBeCloseTo((values[25] + values[26]) / 2, 12)
    expect(interpolate(values, 100)).toBeCloseTo(values[50], 12)
  })

  it.each([-0.1, 100.1, Infinity, NaN])('범위 밖의 속력(%s)은 추정하지 않는다', (kmh) => {
    expect(() => interpolate(buildTable('cyclist', 39).fatal, kmh)).toThrow(RangeError)
  })

  it('회귀식과의 차이가 0.05%p보다 작다 (자전거 이용자는 15~100세 모두 확인)', () => {
    let max = 0
    for (const user of USERS) {
      const ages =
        user === 'cyclist'
          ? Array.from({ length: MAX_AGE - MIN_AGE + 1 }, (_, i) => MIN_AGE + i)
          : [RISK_CURVES[user].age]
      for (const age of ages) {
        const table = riskTable(user, age)
        for (const k of OUTCOMES) {
          for (let i = 0; i <= KNOT_MAX_KMH * 10; i++) {
            const v = i / 10
            const exact = logistic(RISK_CURVES[user][k], v, age)
            max = Math.max(max, Math.abs(interpolate(table[k], v) - exact) * 100)
          }
        }
      }
    }
    expect(max).toBeGreaterThan(0)
    expect(max).toBeLessThan(0.05)
  })
})

describe('자료 범위 밖 (환산 속력 100km/h 초과)', () => {
  it('100km/h까지는 계산하고, 넘으면 확률을 만들지 않는다', () => {
    expect(injuryRisk('cyclist', 100)).not.toBeNull()
    expect(injuryRisk('cyclist', 100 + 1e-12)).not.toBeNull() // 부동소수점 오차
    expect(injuryRisk('cyclist', 100.01)).toBeNull()
  })

  it('속력이 올바른 값이 아니면 0으로 바꾸지 않고 오류를 낸다', () => {
    expect(() => injuryRisk('cyclist', NaN)).toThrow(RangeError)
  })

  it('나만 범위를 벗어나면 내 숫자는 없애고 상대의 결과는 유지한다', () => {
    // 승용차(30km/h)와 정면충돌: 70km/h는 접근 속력 100km/h, 71km/h는 101km/h
    expect(evaluateRisk({ ...base, speedKmh: 70 }).me.inRange).toBe(true)
    const r = evaluateRisk({ ...base, speedKmh: 71 })
    expect(r.me).toEqual({
      inRange: false,
      level: '자료 범위 밖',
      recovery: '계산할 수 없음',
      tone: 'severe',
      deltaVKmh: expect.any(Number),
    })
    expect(r.other.inRange).toBe(true)
  })
})
