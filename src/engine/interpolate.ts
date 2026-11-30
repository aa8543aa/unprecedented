import { KNOT_MAX_KMH, KNOT_STEP_KMH, RISK_CURVES, type LogitCoef, type RoadUser } from './data'

/** 로지스틱 회귀 확률 (0~1). 이산값을 만들 때 쓴다. */
export function logistic(c: LogitCoef, speedKmh: number, age: number): number {
  return 1 / (1 + Math.exp(-(c.b0 + c.bSpeed * speedKmh + c.bAge * age)))
}

/** 0km/h부터 KNOT_STEP_KMH 간격으로 놓인 확률 (0~1) */
export interface RiskTable {
  moderate: readonly number[]
  serious: readonly number[]
  fatal: readonly number[]
}

/** 회귀식으로 이산값을 만든다. 사고를 속도별로 직접 센 값이 아니다. */
export function buildTable(user: RoadUser, age: number): RiskTable {
  const speeds = Array.from(
    { length: KNOT_MAX_KMH / KNOT_STEP_KMH + 1 },
    (_, i) => i * KNOT_STEP_KMH,
  )
  const values = (c: LogitCoef) => speeds.map((v) => logistic(c, v, age))
  const { moderate, serious, fatal } = RISK_CURVES[user]
  return { moderate: values(moderate), serious: values(serious), fatal: values(fatal) }
}

const tables = new Map<string, RiskTable>()

/** 도로 이용자와 나이에 맞는 이산값. 한 번 만든 값은 다시 쓴다. */
export function riskTable(user: RoadUser, age: number): RiskTable {
  const key = `${user}:${age}`
  let table = tables.get(key)
  if (!table) {
    table = buildTable(user, age)
    tables.set(key, table)
  }
  return table
}

/** 0~KNOT_MAX_KMH에서만 선형보간한다. 범위 밖에서는 값을 추정하지 않고 오류를 낸다. */
export function interpolate(values: readonly number[], kmh: number): number {
  if (!(kmh >= 0 && kmh <= KNOT_MAX_KMH)) {
    throw new RangeError(`보간할 수 없는 속력: ${kmh}`)
  }
  const i = Math.min(Math.floor(kmh / KNOT_STEP_KMH), values.length - 2)
  const t = kmh / KNOT_STEP_KMH - i
  return values[i] + (values[i + 1] - values[i]) * t
}
