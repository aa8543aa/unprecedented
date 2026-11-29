import { describe, expect, it } from 'vitest'
import { evaluateRisk } from './index'
import type { RiskInput } from './types'

// docs/presentation/presentation-plan.md의 데모 값. 값이 바뀌면 계획서도 함께 고친다.
const base: RiskInput = { speedKmh: 25, riderKg: 70, bike: 'road', helmet: true, target: 'car' }

describe('발표 데모: 보행자', () => {
  it('25km/h에서 보행자가 나보다 두 배 이상 다친다', () => {
    const { me, other } = evaluateRisk({ ...base, target: 'pedestrian' })
    expect([me.severityPct, other.severityPct]).toEqual([5, 12])
    expect([me.seriousPct, other.seriousPct]).toEqual([1, 4.1])
    expect([me.fatalityPct, other.fatalityPct]).toEqual([0.1, 0.2])
    expect([me.level, other.level]).toEqual(['경상', '경상'])
  })
})
