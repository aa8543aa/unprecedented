import type { BikeKind, Tone } from '../engine'

/** 기기에 저장하는 주행 1회 요약 기록 (위치 좌표는 저장하지 않음) */
export interface RideRecord {
  id: string
  /** 주행 시작 시각 (epoch ms) */
  startedAt: number
  /** 주행 종료 시각 (epoch ms) */
  endedAt: number
  /** 주행 시간 (초) */
  durationSec: number
  bike: BikeKind
  /** 최고 속력 (km/h, 소수 첫째 자리) */
  maxSpeedKmh: number
  /** 평균 속력 (km/h, 소수 첫째 자리) */
  avgSpeedKmh: number
  /** 주행 중 기록된 최대 부상도 % (자료 범위 안 값이 없으면 null) */
  maxSeverityPct: number | null
  /** 제도 기준 25km/h 이상으로 주행한 시간 (초) */
  over25Sec: number
  /** 중상 이상(high/severe) 위험 구간 시간 (초) */
  highRiskSec: number
}

/** 주행 중 1초마다 누적하는 상태 */
export interface RideAccumulator {
  startedAt: number
  bike: BikeKind
  maxSpeedKmh: number
  speedSumKmh: number
  sampleCount: number
  maxSeverityPct: number | null
  over25Sec: number
  highRiskSec: number
}

const KEY = 'bike-risk:history'
export const MAX_HISTORY_RECORDS = 20

const round1 = (n: number) => Math.round(n * 10) / 10

export function createAccumulator(bike: BikeKind, startedAt: number = Date.now()): RideAccumulator {
  return {
    startedAt,
    bike,
    maxSpeedKmh: 0,
    speedSumKmh: 0,
    sampleCount: 0,
    maxSeverityPct: null,
    over25Sec: 0,
    highRiskSec: 0,
  }
}

/** 1초 단위 샘플을 누적한다 */
export function recordSample(
  acc: RideAccumulator,
  sample: { speedKmh: number; severityPct: number | null; tone: Tone },
  elapsedSec = 1,
): RideAccumulator {
  const speed = Number.isFinite(sample.speedKmh) ? Math.max(0, sample.speedKmh) : 0
  const dt = Math.max(0, elapsedSec)
  const maxSeverityPct =
    sample.severityPct !== null && Number.isFinite(sample.severityPct)
      ? acc.maxSeverityPct === null
        ? sample.severityPct
        : Math.max(acc.maxSeverityPct, sample.severityPct)
      : acc.maxSeverityPct

  return {
    ...acc,
    maxSpeedKmh: Math.max(acc.maxSpeedKmh, speed),
    speedSumKmh: acc.speedSumKmh + speed,
    sampleCount: acc.sampleCount + 1,
    maxSeverityPct,
    over25Sec: acc.over25Sec + (speed >= 25 ? dt : 0),
    highRiskSec: acc.highRiskSec + (sample.tone === 'high' || sample.tone === 'severe' ? dt : 0),
  }
}

/** 누적 상태를 저장용 기록으로 변환한다. 속력이 한 번도 0보다 크지 않으면 저장하지 않는다. */
export function finalizeRecord(
  acc: RideAccumulator,
  endedAt: number = Date.now(),
): RideRecord | null {
  const durationSec = Math.max(0, Math.round((endedAt - acc.startedAt) / 1000))
  if (acc.sampleCount === 0 || (acc.maxSpeedKmh <= 0 && durationSec < 5)) {
    return null
  }
  const avgSpeedKmh = acc.sampleCount > 0 ? acc.speedSumKmh / acc.sampleCount : 0
  return {
    id: `${acc.startedAt}-${Math.round(acc.maxSpeedKmh * 10)}`,
    startedAt: acc.startedAt,
    endedAt: Math.max(acc.startedAt, endedAt),
    durationSec,
    bike: acc.bike,
    maxSpeedKmh: round1(acc.maxSpeedKmh),
    avgSpeedKmh: round1(avgSpeedKmh),
    maxSeverityPct: acc.maxSeverityPct === null ? null : round1(acc.maxSeverityPct),
    over25Sec: Math.round(acc.over25Sec),
    highRiskSec: Math.round(acc.highRiskSec),
  }
}

const VALID_BIKES: readonly BikeKind[] = ['road', 'mtb', 'ebike', 'shared']

function isRideRecord(value: unknown): value is RideRecord {
  if (!value || typeof value !== 'object') return false
  const r = value as Record<string, unknown>
  return (
    typeof r.id === 'string' &&
    typeof r.startedAt === 'number' &&
    Number.isFinite(r.startedAt) &&
    typeof r.endedAt === 'number' &&
    Number.isFinite(r.endedAt) &&
    typeof r.durationSec === 'number' &&
    Number.isFinite(r.durationSec) &&
    typeof r.bike === 'string' &&
    VALID_BIKES.includes(r.bike as BikeKind) &&
    typeof r.maxSpeedKmh === 'number' &&
    Number.isFinite(r.maxSpeedKmh) &&
    typeof r.avgSpeedKmh === 'number' &&
    Number.isFinite(r.avgSpeedKmh) &&
    (r.maxSeverityPct === null ||
      (typeof r.maxSeverityPct === 'number' && Number.isFinite(r.maxSeverityPct))) &&
    typeof r.over25Sec === 'number' &&
    Number.isFinite(r.over25Sec) &&
    typeof r.highRiskSec === 'number' &&
    Number.isFinite(r.highRiskSec)
  )
}

export function loadHistory(): RideRecord[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isRideRecord).slice(0, MAX_HISTORY_RECORDS)
  } catch {
    return []
  }
}

export function saveRideRecord(record: RideRecord): RideRecord[] {
  const next = [record, ...loadHistory().filter((r) => r.id !== record.id)].slice(
    0,
    MAX_HISTORY_RECORDS,
  )
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // 저장소를 못 써도 앱 동작은 유지한다.
  }
  return next
}

export function deleteRideRecord(id: string): RideRecord[] {
  const next = loadHistory().filter((r) => r.id !== id)
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // 무시
  }
  return next
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // 무시
  }
}

export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.round(seconds))
  const hours = Math.floor(total / 3600)
  const mins = Math.floor((total % 3600) / 60)
  const secs = total % 60
  if (hours > 0) return `${hours}시간 ${mins}분`
  if (mins > 0) return `${mins}분 ${secs}초`
  return `${secs}초`
}

export function formatRideDate(epochMs: number): string {
  const d = new Date(epochMs)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const hh = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return `${mm}.${dd} ${hh}:${min}`
}
