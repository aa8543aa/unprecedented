import { describe, expect, it } from 'vitest'
import {
  createAccumulator,
  finalizeRecord,
  formatDuration,
  MAX_HISTORY_RECORDS,
  recordSample,
} from './history'

describe('ride history accumulator', () => {
  it('주행 중 최고·평균 속력, 최대 부상도, 25km/h 이상 및 위험 구간 시간을 누적한다', () => {
    let acc = createAccumulator('road', 1_000_000)
    acc = recordSample(acc, { speedKmh: 18, severityPct: 21.5, tone: 'mid' }, 1)
    acc = recordSample(acc, { speedKmh: 28, severityPct: 31.8, tone: 'mid' }, 1)
    acc = recordSample(acc, { speedKmh: 42, severityPct: 49.6, tone: 'high' }, 1)
    acc = recordSample(acc, { speedKmh: 62, severityPct: null, tone: 'severe' }, 1)

    const rec = finalizeRecord(acc, 1_004_000)
    expect(rec).not.toBeNull()
    expect(rec!.durationSec).toBe(4)
    expect(rec!.bike).toBe('road')
    expect(rec!.maxSpeedKmh).toBe(62)
    expect(rec!.avgSpeedKmh).toBe(37.5)
    expect(rec!.maxSeverityPct).toBe(49.6)
    expect(rec!.over25Sec).toBe(3)
    expect(rec!.highRiskSec).toBe(2)
  })

  it('샘플이 없거나 정지 상태로 바로 종료한 주행은 저장하지 않는다', () => {
    const empty = createAccumulator('mtb', 1_000_000)
    expect(finalizeRecord(empty, 1_002_000)).toBeNull()

    const stopped = recordSample(empty, { speedKmh: 0, severityPct: 10.8, tone: 'low' }, 1)
    expect(finalizeRecord(stopped, 1_002_000)).toBeNull()
  })

  it('최대 저장 개수는 20건으로 제한된다', () => {
    expect(MAX_HISTORY_RECORDS).toBe(20)
  })
})

describe('formatDuration', () => {
  it('초·분·시간 단위로 사람이 읽기 쉽게 표시한다', () => {
    expect(formatDuration(45)).toBe('45초')
    expect(formatDuration(125)).toBe('2분 5초')
    expect(formatDuration(3665)).toBe('1시간 1분')
  })
})
