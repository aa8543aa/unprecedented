/** 사망률 표시. 0이 아닌데 0.0%로 보이지 않게 한다. */
export function formatFatality(pct: number): string {
  return pct < 0.1 ? '0.1% 미만' : `${pct.toFixed(1)}%`
}

/** 사고 위험 배수 표시 (25km/h = 1배) */
export function formatCrashRisk(ratio: number): string {
  return `${ratio.toFixed(1)}배`
}
