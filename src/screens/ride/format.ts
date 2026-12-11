/** 부상도 표시 (소수 첫째 자리). 범위에서는 단위를 한 번만 쓴다. */
export function formatSeverity(min: number, max: number = min): string {
  return `${joinRange(min.toFixed(1), max.toFixed(1))}%`
}

/** 사망률 표시. 0이 아닌데 0.0%로 보이지 않게 한다. */
export function formatFatality(pct: number): string {
  return pct < 0.1 ? '0.1% 미만' : `${pct.toFixed(1)}%`
}

/** 입원 비율 표시. 자료 범위(1~60mph) 밖이면 숫자를 만들지 않는다. */
export function formatHospitalization(pct: number | null): string {
  return pct === null ? '— (자료 범위 밖)' : `${pct.toFixed(1)}%`
}

/** 최소와 최대의 글자가 같으면 하나만 쓴다 */
export function joinRange(min: string, max: string): string {
  return min === max ? min : `${min}~${max}`
}

/**
 * 사고 위험 배수 표시 (25km/h = 1배)
 * 앱에서 쓰지 않는다 (#90, 결정 088). 근거 자료가 생기면 다시 쓸 수 있도록 저장소에 남긴다.
 */
export function formatCrashRisk(ratio: number): string {
  // 멈춰 있어도 위험이 전혀 없는 것은 아니므로 0.0배로 쓰지 않는다
  return ratio < 0.1 ? '0.1배 미만' : `${ratio.toFixed(1)}배`
}

/** 충돌 전제 문구. 화면 속력이 0이면 상대가 와서 부딪히는 경우임을 알린다. */
export function collisionNote(speedKmh: number, targetKmh: number): string {
  return Math.round(speedKmh) === 0
    ? `정지 중: 상대가 ${targetKmh}km/h로 와서 정면 충돌하면`
    : `이 속도로 정면 충돌하면 (상대 ${targetKmh}km/h 가정)`
}

/** 최소~최대의 충돌 전제 문구 */
export function rangeNote(speedKmh: number, targetSpeeds: readonly number[]): string {
  const speeds = `${Math.min(...targetSpeeds)}~${Math.max(...targetSpeeds)}km/h`
  return Math.round(speedKmh) === 0
    ? `정지 중: 대상이 각각 와서 정면 충돌하면 (${speeds})`
    : `대상마다 정면 충돌하면 (상대 ${speeds} 가정)`
}
