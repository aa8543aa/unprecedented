import {
  BIKES,
  CRASH_BASE_KMH,
  CRASH_EXPONENT,
  HELMET_SPEED_FACTOR,
  LEVELS,
  LOW_SPEED_KMH,
  REFERENCE_CAR_KG,
  RISK_CURVES,
  TARGETS,
  isValidAge,
  type LogitCoef,
  type RoadUser,
} from './data'
import type { PartyResult, RiskInput, RiskResult } from './types'

/** 두 물체가 정면 충돌할 때 각자가 받는 속도 변화 (질량 가중) */
export function deltaV(closingKmh: number, selfKg: number, otherKg: number): number {
  return (closingKmh * otherKg) / (selfKg + otherKg)
}

/**
 * 같은 Δv를 주는 "승용차와의 접근 속력"으로 환산한다.
 * 상대가 기준 승용차와 같은 질량이면 접근 속력 그대로다.
 */
export function carEquivalentKmh(closingKmh: number, selfKg: number, otherKg: number): number {
  return deltaV(closingKmh, selfKg, otherKg) / deltaV(1, selfKg, REFERENCE_CAR_KG)
}

/** 로지스틱 회귀 확률 (0~1) */
export function logistic(c: LogitCoef, speedKmh: number, age: number): number {
  return 1 / (1 + Math.exp(-(c.b0 + c.bSpeed * speedKmh + c.bAge * age)))
}

/** 부상 확률 (0~1). 사망 ≤ 중상 이상 ≤ 중등도 이상 */
export interface InjuryRisk {
  moderate: number
  serious: number
  fatal: number
}

/** 승용차 환산 속력 → 부상 확률. 나이를 모르면 논문 표본의 중앙값을 쓴다. */
export function injuryRisk(
  user: RoadUser,
  equivalentKmh: number,
  age: number = RISK_CURVES[user].age,
): InjuryRisk {
  const v = Math.max(0, equivalentKmh)
  const curve = RISK_CURVES[user]
  const ramp = Math.min(1, v / LOW_SPEED_KMH)
  const moderate = ramp * logistic(curve.moderate, v, age)
  // 따로 구한 곡선이라 아주 빠른 속력에서는 순서가 뒤집힐 수 있어 막아 둔다
  const serious = Math.min(moderate, ramp * logistic(curve.serious, v, age))
  const fatal = Math.min(serious, ramp * logistic(curve.fatal, v, age))
  return { moderate, serious, fatal }
}

/** 부상 확률 → 부상도 % (세 확률의 평균) */
export function severityPct(risk: InjuryRisk): number {
  return Math.round((100 * (risk.moderate + risk.serious + risk.fatal)) / 3)
}

const round1 = (n: number) => Math.round(n * 10) / 10

/** 부상 확률 → 부상도, 단계, 전치 표시 */
export function describe(risk: InjuryRisk, deltaVKmh: number): PartyResult {
  const pct = severityPct(risk)
  const row = LEVELS.find((l) => pct <= l.maxPct) ?? LEVELS[LEVELS.length - 1]
  return {
    severityPct: pct,
    seriousPct: round1(risk.serious * 100),
    fatalityPct: round1(risk.fatal * 100),
    level: row.level,
    recovery: row.recovery,
    tone: row.tone,
    deltaVKmh: round1(deltaVKmh),
  }
}

/** 25km/h로 달릴 때와 비교한 사고 위험 배수. 실제 사고 확률이 아니다. */
export function crashRiskRatio(speedKmh: number): number {
  return Math.pow(Math.max(0, speedKmh) / CRASH_BASE_KMH, CRASH_EXPONENT)
}

/**
 * 입력 → 나와 상대의 결과 (순수 함수).
 * 나이는 내 결과에만 쓴다. 상대의 나이는 알 수 없어 논문 표본의 중앙값을 쓴다.
 * 계산할 수 없는 나이면 다른 나이로 바꾸지 않고 오류를 낸다.
 */
export function evaluateRisk(input: RiskInput): RiskResult {
  if (!isValidAge(input.riderAge)) {
    throw new RangeError(`계산할 수 없는 나이: ${input.riderAge}`)
  }
  const target = TARGETS[input.target]
  const myKg = input.riderKg + BIKES[input.bike].kg
  const speed = Math.max(0, input.speedKmh)
  const closing = speed + target.speedKmh

  const myKmh =
    carEquivalentKmh(closing, myKg, target.kg) * (input.helmet ? HELMET_SPEED_FACTOR : 1)
  const otherKmh = carEquivalentKmh(closing, target.kg, myKg)

  return {
    me: describe(injuryRisk('cyclist', myKmh, input.riderAge), deltaV(closing, myKg, target.kg)),
    other: describe(injuryRisk(target.user, otherKmh), deltaV(closing, target.kg, myKg)),
    targetSpeedKmh: target.speedKmh,
    closingSpeedKmh: closing,
    crashRiskRatio: crashRiskRatio(speed),
  }
}
