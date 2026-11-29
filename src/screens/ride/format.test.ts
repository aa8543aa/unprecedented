import { expect, it } from 'vitest'
import { formatCrashRisk, formatFatality } from './format'

it('아주 작은 사망률은 0.1% 미만으로 쓴다', () => {
  expect(formatFatality(0)).toBe('0.1% 미만')
  expect(formatFatality(0.1)).toBe('0.1%')
  expect(formatFatality(2.1)).toBe('2.1%')
})

it('사고 위험 배수를 소수 첫째 자리까지 쓴다', () => {
  expect(formatCrashRisk(1)).toBe('1.0배')
  expect(formatCrashRisk(1.96)).toBe('2.0배')
})
