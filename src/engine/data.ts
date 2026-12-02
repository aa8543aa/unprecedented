import type { BikeKind, TargetKind, Tone } from './types'

/*
 * 계산 상수. 과제 수준의 추정이며 의료 판단 근거가 아니다.
 * 근거와 한계: docs/decisions/2026-11-29-044-risk-curves.md
 * - 부상·사망 확률: Lubbe, Wu & Jeppsson 2022, 표 2~5 (https://doi.org/10.55329/vfma7555)
 *   승용차 앞면과 부딪힌 사고에서 접근 속력과 나이로 구한 로지스틱 회귀
 * - 질량 가중 Δv: https://arxiv.org/pdf/2108.02403
 */

/** 로지스틱 회귀계수: 확률 = 1 / (1 + exp(-(b0 + bSpeed × 접근 속력 + bAge × 나이))) */
export interface LogitCoef {
  b0: number
  bSpeed: number
  bAge: number
}

export interface RiskCurve {
  /** 논문 표본의 나이 중앙값 */
  age: number
  /** 중등도 이상 (MAIS2+F) */
  moderate: LogitCoef
  /** 중상 이상 (MAIS3+F) */
  serious: LogitCoef
  fatal: LogitCoef
}

export type RoadUser = 'pedestrian' | 'cyclist' | 'motorcyclist' | 'driver'

export const RISK_CURVES: Record<RoadUser, RiskCurve> = {
  pedestrian: {
    age: 46,
    moderate: { b0: -3.041, bSpeed: 0.062, bAge: 0.027 },
    serious: { b0: -6.19, bSpeed: 0.078, bAge: 0.038 },
    fatal: { b0: -10.204, bSpeed: 0.099, bAge: 0.053 },
  },
  cyclist: {
    age: 39,
    moderate: { b0: -3.231, bSpeed: 0.052, bAge: 0.019 },
    serious: { b0: -7.467, bSpeed: 0.079, bAge: 0.047 },
    fatal: { b0: -10.674, bSpeed: 0.1, bAge: 0.053 },
  },
  motorcyclist: {
    age: 37,
    moderate: { b0: -2.965, bSpeed: 0.047, bAge: 0.01 },
    serious: { b0: -4.555, bSpeed: 0.04, bAge: 0.011 },
    fatal: { b0: -7.494, bSpeed: 0.047, bAge: 0.014 },
  },
  driver: {
    age: 39,
    moderate: { b0: -4.255, bSpeed: 0.03, bAge: 0.01 },
    serious: { b0: -7.654, bSpeed: 0.041, bAge: 0.021 },
    fatal: { b0: -9.645, bSpeed: 0.044, bAge: 0.021 },
  },
}

/**
 * 계산할 수 있는 나이. 논문은 14세 이하를 제외했으므로 15세 미만은 계산하지 않는다.
 * 위쪽 한계는 입력을 확인하기 위한 앱의 기준이며, 논문 표본의 최고 나이가 아니다.
 */
export const MIN_AGE = 15
export const MAX_AGE = 100

/** 계산할 수 있는 나이인지 (정수, MIN_AGE~MAX_AGE) */
export function isValidAge(age: number): boolean {
  return Number.isInteger(age) && age >= MIN_AGE && age <= MAX_AGE
}

/**
 * 사고 위험 배수의 기준 속력 (km/h)과 지수.
 * Nilsson 2004 멱함수 모델: 부상 사고 건수는 속력 비의 2제곱에 비례
 * (https://lup.lub.lu.se/search/files/4394446/1693353.pdf).
 * 자동차 도로의 평균 속력에 대한 모델이라 자전거 한 대에 쓰는 것은 앱 가정이다.
 * 한계: docs/decisions/2026-11-29-045-fatality-and-crash-risk.md
 * 앱에서 쓰지 않는다 (#90, 결정 088). 근거 자료가 생기면 다시 쓸 수 있도록 저장소에 남긴다.
 */
export const CRASH_BASE_KMH = 25
export const CRASH_EXPONENT = 2

/**
 * 선형보간에 쓸 이산값의 간격과 범위 (km/h). 값은 위의 회귀식으로 만든다.
 * 사고를 속도별로 직접 센 값이 아니며, KNOT_MAX_KMH는 논문 표본의 최고 속력이 아니다.
 * 근거: docs/decisions/2026-11-30-062-interpolation-and-mvp.md
 */
export const KNOT_STEP_KMH = 2
export const KNOT_MAX_KMH = 100

/** 곡선의 기준이 되는 충돌 상대(승용차)의 질량 (kg) */
export const REFERENCE_CAR_KG = 1500

/**
 * 환산 속력이 이 값(km/h)보다 느리면 확률을 0까지 비례해서 줄인다 (앱 가정).
 * 회귀식은 속력이 0이어도 확률이 0이 되지 않기 때문이다.
 */
export const LOW_SPEED_KMH = 10

/**
 * 헬멧을 쓰면 환산 속력에 곱하는 값 (앱 가정, 처음 버전의 기준값 52/60을 유지).
 * 논문 표본의 자전거 이용자는 헬멧 착용이 확인된 비율이 8%뿐이라 원래 곡선을 미착용으로 본다.
 * 앱에서 쓰지 않는다 (#90, 결정 088). 근거 자료가 생기면 다시 쓸 수 있도록 저장소에 남긴다.
 */
export const HELMET_SPEED_FACTOR = 52 / 60

export interface TargetPreset {
  name: string
  kg: number
  /** 가정한 상대 속력 (km/h) */
  speedKmh: number
  /** 어떤 도로 이용자의 곡선을 쓸지 */
  user: RoadUser
}

export const TARGETS: Record<TargetKind, TargetPreset> = {
  pedestrian: { name: '보행자', kg: 70, speedKmh: 5, user: 'pedestrian' },
  bicycle: { name: '자전거', kg: 85, speedKmh: 18, user: 'cyclist' },
  motorcycle: { name: '오토바이', kg: 250, speedKmh: 40, user: 'motorcyclist' },
  car: { name: '승용차', kg: 1500, speedKmh: 30, user: 'driver' },
  truck: { name: '트럭', kg: 12000, speedKmh: 30, user: 'driver' },
}

export const TARGET_ORDER: TargetKind[] = ['pedestrian', 'bicycle', 'motorcycle', 'car', 'truck']

export interface BikePreset {
  name: string
  kg: number
}

export const BIKES: Record<BikeKind, BikePreset> = {
  road: { name: '로드', kg: 9 },
  mtb: { name: 'MTB', kg: 13 },
  ebike: { name: '전기자전거', kg: 22 },
  shared: { name: '공유자전거', kg: 18 },
}

export const BIKE_ORDER: BikeKind[] = ['road', 'mtb', 'ebike', 'shared']

/** 부상도 → 단계, 전치 표시 (앱 자체 기준, 공개 기준표 없음) */
export const LEVELS: { maxPct: number; level: string; recovery: string; tone: Tone }[] = [
  { maxPct: 2, level: '부상 거의 없음', recovery: '전치 1주 이하', tone: 'low' },
  { maxPct: 14, level: '경상', recovery: '전치 2~3주', tone: 'low' },
  { maxPct: 34, level: '중등도 부상', recovery: '전치 4~6주', tone: 'mid' },
  { maxPct: 59, level: '중상', recovery: '전치 8~12주', tone: 'high' },
  { maxPct: 89, level: '심각한 중상', recovery: '전치 12주 이상', tone: 'severe' },
  { maxPct: 100, level: '생명 위험', recovery: '사망 가능성 높음', tone: 'severe' },
]
