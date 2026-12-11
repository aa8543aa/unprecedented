/**
 * 자전거 속력별 입원 비율 (결정 103, #105, #111 보강).
 *
 * NEISS(미국 응급실) 자전거·MTB·전동자전거 기록 중 설명을 읽어 탑승자 속력이 적힌 것으로 가린 1,534건에서
 * 속력 구간마다 실제로 센 입원 비율이다. 회귀식이 아니다.
 * "응급실에 온 사람 중 입원한 비율"이며, 사고가 날 확률이나 사망률이 아니다.
 *
 * 표: docs/research/data/model-hospitalization-knots.csv
 */

const MPH_TO_KMH = 1.609344

/** 속력 구간 하나. 대표 속력은 그 구간 기록의 중앙값이다. */
export interface HospitalizationBin {
  /** 구간 (mph, 양 끝 포함) */
  fromMph: number
  toMph: number
  records: number
  /** 대표 속력 (km/h) */
  medianKmh: number
  /** 입원 비율 % */
  ratePct: number
  /** 95% 신뢰구간 % */
  ciLowPct: number
  ciHighPct: number
}

export const HOSPITALIZATION_BINS: readonly HospitalizationBin[] = [
  {
    fromMph: 1,
    toMph: 10,
    records: 309,
    medianKmh: 16.1,
    ratePct: 12.0,
    ciLowPct: 8.8,
    ciHighPct: 16.1,
  },
  {
    fromMph: 11,
    toMph: 15,
    records: 249,
    medianKmh: 24.1,
    ratePct: 14.5,
    ciLowPct: 10.6,
    ciHighPct: 19.4,
  },
  {
    fromMph: 16,
    toMph: 20,
    records: 380,
    medianKmh: 32.2,
    ratePct: 17.9,
    ciLowPct: 14.4,
    ciHighPct: 22.1,
  },
  {
    fromMph: 21,
    toMph: 25,
    records: 203,
    medianKmh: 40.2,
    ratePct: 22.7,
    ciLowPct: 17.4,
    ciHighPct: 28.9,
  },
  {
    fromMph: 26,
    toMph: 30,
    records: 215,
    medianKmh: 48.3,
    ratePct: 24.2,
    ciLowPct: 18.9,
    ciHighPct: 30.3,
  },
  {
    fromMph: 31,
    toMph: 60,
    records: 178,
    medianKmh: 64.4,
    ratePct: 36.0,
    ciLowPct: 29.3,
    ciHighPct: 43.2,
  },
]

/** 모델에 쓴 기록 수 */
export const HOSPITALIZATION_RECORDS = HOSPITALIZATION_BINS.reduce((n, b) => n + b.records, 0)

/** 자료가 있는 속력의 범위 (km/h). 이 밖은 값을 만들지 않는다 (오너: "자료 범위 밖은 제거해") */
export const HOSPITALIZATION_MIN_KMH = HOSPITALIZATION_BINS[0].fromMph * MPH_TO_KMH
export const HOSPITALIZATION_MAX_KMH = HOSPITALIZATION_BINS.at(-1)!.toMph * MPH_TO_KMH

/**
 * 자전거 속력(km/h) → 입원 비율 %.
 * 대표 속력 사이는 선형보간하고, 첫 구간의 대표 속력보다 느리거나 마지막 구간의 대표 속력보다 빠르면
 * 그 구간의 실제 비율을 쓴다. 자료 범위(1~60mph) 밖이면 null.
 */
export function hospitalizationPct(speedKmh: number): number | null {
  if (!(speedKmh >= HOSPITALIZATION_MIN_KMH && speedKmh <= HOSPITALIZATION_MAX_KMH)) return null
  const bins = HOSPITALIZATION_BINS
  if (speedKmh <= bins[0].medianKmh) return bins[0].ratePct
  for (let i = 1; i < bins.length; i++) {
    const a = bins[i - 1]
    const b = bins[i]
    if (speedKmh <= b.medianKmh) {
      const t = (speedKmh - a.medianKmh) / (b.medianKmh - a.medianKmh)
      return a.ratePct + t * (b.ratePct - a.ratePct)
    }
  }
  return bins.at(-1)!.ratePct
}
