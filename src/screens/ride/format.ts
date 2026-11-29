/** 사망률 표시. 0이 아닌데 0.0%로 보이지 않게 한다. */
export function formatFatality(pct: number): string {
  return pct < 0.1 ? '0.1% 미만' : `${pct.toFixed(1)}%`
}

/** 사고 위험 배수 표시 (25km/h = 1배) */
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
