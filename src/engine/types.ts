/** 충돌 대상 종류 */
export type TargetKind = 'pedestrian' | 'bicycle' | 'motorcycle' | 'car' | 'truck'

/** 자전거 종류 */
export type BikeKind = 'road' | 'mtb' | 'ebike' | 'shared'

/** 계산에 필요한 입력 */
export interface RiskInput {
  /** 내 속력 (km/h) */
  speedKmh: number
  /** 내 몸무게 (kg) */
  riderKg: number
  /** 내 나이 (세). MIN_AGE~MAX_AGE만 계산한다 */
  riderAge: number
  bike: BikeKind
  target: TargetKind
}

/** 부상 단계 (색 구분용) */
export type Tone = 'low' | 'mid' | 'high' | 'severe'

/** 한쪽(나 또는 상대)을 계산한 결과 */
export interface PartyEstimate {
  inRange: true
  /**
   * 부상도 0~100 (소수 첫째 자리). 중등도 이상·중상 이상·사망 확률의 평균 (100 = 사망이 확실).
   * 단계와 색은 이 값이 아니라 정수로 반올림한 부상도로 정한다.
   */
  severityPct: number
  /** 중상 이상(MAIS3+F) 확률 % */
  seriousPct: number
  /** 사망 확률 % (충돌했을 때) */
  fatalityPct: number
  /** 부상 단계 글자 (예: 중상) */
  level: string
  /** 전치 표시 (예: 전치 8~12주) */
  recovery: string
  tone: Tone
  /** 이 쪽이 받는 속도 변화 (km/h) */
  deltaVKmh: number
}

/**
 * 환산 속력이 보간할 수 있는 범위를 넘어 계산하지 않은 결과.
 * 화면에서 실수로 쓰지 않도록 부상도와 확률을 넣지 않는다.
 */
export interface PartyOutOfRange {
  inRange: false
  level: string
  recovery: string
  /** 위험이 낮아 보이지 않도록 가장 높은 단계의 색을 쓴다 */
  tone: 'severe'
  /** 이 쪽이 받는 속도 변화 (km/h) */
  deltaVKmh: number
}

/** 한쪽(나 또는 상대)의 결과. inRange가 true일 때만 부상도와 확률이 있다. */
export type PartyResult = PartyEstimate | PartyOutOfRange

/** 최솟값 또는 최댓값과 그 값이 나온 충돌 대상 */
export interface RangePoint {
  target: TargetKind
  result: PartyEstimate
}

/**
 * 충돌 대상만 바꿔 구한 내 결과의 최소와 최대.
 * 대상마다 가정한 속력과 무게가 다르다. 실제 위험의 최소와 최대나 신뢰구간이 아니다.
 */
export interface MyRange {
  /** 계산할 수 있는 대상이 없으면 null */
  min: RangePoint | null
  max: RangePoint | null
  /** 자료 범위 밖이라 숫자에서 뺀 대상. 계산한 최대보다 더 위험할 수 있다 */
  excluded: TargetKind[]
}

export interface RiskResult {
  me: PartyResult
  /** 대상별 내 결과의 범위. 고른 대상과 관계없이 모든 대상을 비교한다 */
  myRange: MyRange
  /** 상대의 결과. 계산은 하지만 화면에는 보여 주지 않는다 (결정 065) */
  other: PartyResult
  /** 계산에 가정한 상대 속력 (km/h) */
  targetSpeedKmh: number
  /** 정면 충돌로 가정한 접근 속력 (km/h) */
  closingSpeedKmh: number
  /**
   * 내 속력에서 응급실에 온 자전거 이용자가 입원한 비율 % (NEISS 1,355건, 결정 103).
   * 충돌 대상과 관계없다. 자료 범위(1~60mph) 밖이면 null.
   */
  hospitalizationPct: number | null
}

/**
 * 계산 엔진 인터페이스.
 * 지금은 브라우저 안에서 계산하지만, 나중에 서버로 옮길 때 이 구현만 바꾸면 된다.
 */
export interface RiskEngine {
  evaluate(input: RiskInput): Promise<RiskResult>
}
