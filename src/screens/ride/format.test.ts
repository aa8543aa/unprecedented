import { expect, it } from 'vitest'
import {
  collisionNote,
  formatCrashRisk,
  formatFatality,
  formatSeverity,
  joinRange,
  rangeNote,
} from './format'

it('부상도를 소수 첫째 자리까지 쓰고, 범위에서 같은 값은 한 번만 쓴다', () => {
  expect(formatSeverity(21.7)).toBe('21.7%')
  expect(formatSeverity(77)).toBe('77.0%')
  expect(formatSeverity(5, 23.6)).toBe('5.0~23.6%')
  expect(formatSeverity(5, 5)).toBe('5.0%')
})

it('아주 작은 사망률은 0.1% 미만으로 쓴다', () => {
  expect(formatFatality(0)).toBe('0.1% 미만')
  expect(formatFatality(0.1)).toBe('0.1%')
  expect(formatFatality(2.1)).toBe('2.1%')
})

it('사고 위험 배수를 소수 첫째 자리까지 쓴다', () => {
  expect(formatCrashRisk(0)).toBe('0.1배 미만')
  expect(formatCrashRisk(1)).toBe('1.0배')
  expect(formatCrashRisk(1.96)).toBe('2.0배')
})

it('화면 속력이 0이면 상대가 와서 부딪히는 경우라고 쓴다', () => {
  expect(collisionNote(0, 30)).toBe('정지 중: 상대가 30km/h로 와서 정면 충돌하면')
  expect(collisionNote(0.4, 30)).toContain('정지 중')
  expect(collisionNote(0.5, 30)).not.toContain('정지 중')
  expect(collisionNote(25, 30)).toBe('이 속도로 정면 충돌하면 (상대 30km/h 가정)')
})

it('최소와 최대가 같으면 한 번만 쓴다', () => {
  expect(joinRange('0.1% 미만', '2.1%')).toBe('0.1% 미만~2.1%')
  expect(joinRange('0.1% 미만', '0.1% 미만')).toBe('0.1% 미만')
})

it('최소~최대에서는 대상마다 가정한 속력의 범위를 쓴다', () => {
  expect(rangeNote(25, [5, 40, 30])).toBe('대상마다 정면 충돌하면 (상대 5~40km/h 가정)')
  expect(rangeNote(0, [5, 40, 30])).toContain('정지 중')
})
