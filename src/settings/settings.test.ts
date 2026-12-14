import { describe, expect, it } from 'vitest'
import {
  DEFAULT_SETTINGS,
  MAX_KG,
  MIN_KG,
  parseAge,
  parseWeight,
  sanitize,
  type Settings,
} from './settings'

describe('sanitize', () => {
  it('몸무게를 허용 범위로 자른다', () => {
    expect(sanitize({ ...DEFAULT_SETTINGS, riderKg: 5 }).riderKg).toBe(MIN_KG)
    expect(sanitize({ ...DEFAULT_SETTINGS, riderKg: 999 }).riderKg).toBe(MAX_KG)
  })
  it('숫자가 아니면 기본 몸무게', () => {
    expect(sanitize({ ...DEFAULT_SETTINGS, riderKg: NaN }).riderKg).toBe(DEFAULT_SETTINGS.riderKg)
  })
  it('모르는 자전거 종류는 기본값', () => {
    // @ts-expect-error 잘못된 값 검증
    expect(sanitize({ ...DEFAULT_SETTINGS, bike: 'tank' }).bike).toBe('road')
  })
  it('나이와 비가 없는 예전 설정은 기본값을 쓴다', () => {
    const old = { riderKg: 82, bike: 'mtb', helmet: false, camera: 'back' }
    const s = sanitize({ ...DEFAULT_SETTINGS, ...old } as Settings)
    expect(s).toEqual({ ...old, riderAge: 39, wet: false })
  })
  it('저장된 나이나 비·카메라 값이 깨져 있으면 기본값을 쓴다', () => {
    expect(sanitize({ ...DEFAULT_SETTINGS, riderAge: 12 }).riderAge).toBe(39)
    // @ts-expect-error 잘못된 값 검증
    expect(sanitize({ ...DEFAULT_SETTINGS, wet: 'false' }).wet).toBe(false)
    expect(sanitize({ ...DEFAULT_SETTINGS, camera: 'off' }).camera).toBe('off')
    // @ts-expect-error 잘못된 값 검증
    expect(sanitize({ ...DEFAULT_SETTINGS, camera: 'side' }).camera).toBe('front')
  })
})

describe('parseAge', () => {
  it('15~100세의 정수만 읽는다', () => {
    expect(parseAge('15')).toBe(15)
    expect(parseAge(' 39 ')).toBe(39)
    expect(parseAge('100')).toBe(100)
  })
  it.each(['', '14', '101', '39.5', '-20', '3e1', '서른'])(
    '계산할 수 없는 입력(%s)은 다른 나이로 바꾸지 않는다',
    (text) => {
      expect(parseAge(text)).toBeNull()
    },
  )
})

describe('parseWeight', () => {
  it('20~200kg 범위의 숫자를 반올림해 읽는다', () => {
    expect(parseWeight('20')).toBe(20)
    expect(parseWeight(' 70.4 ')).toBe(70)
    expect(parseWeight('200')).toBe(200)
  })
  it.each(['', '   ', '0', '19', '201', '-50', '칠십'])(
    '비어 있거나 범위를 벗어난 입력(%s)은 null을 돌려준다',
    (text) => {
      expect(parseWeight(text)).toBeNull()
    },
  )
})
