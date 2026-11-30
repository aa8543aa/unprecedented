import type { ReactNode } from 'react'
import type { PartyResult } from '../../engine'
import { formatFatality } from './format'

interface Props {
  side: 'left' | 'right'
  /** 위쪽 제목 (나, 또는 대상 선택 버튼) */
  title: ReactNode
  subtitle: string
  result: PartyResult
  /** 스크린 리더용 이름 */
  label: string
}

export function PartyGauge({ side, title, subtitle, result, label }: Props) {
  // 자료 범위 밖이면 숫자 없이 막대를 채워 경고한다 (부상도 100%라는 뜻은 아니다)
  const fill = result.inRange ? Math.max(2, result.severityPct) : 100
  const severity = result.inRange ? `${result.severityPct}%` : '—'
  const fatality = result.inRange ? formatFatality(result.fatalityPct) : '—'
  const summary = result.inRange
    ? `부상도 ${severity}, 사망률 ${fatality}, ${result.level}, ${result.recovery}`
    : `${result.level}, 부상도와 사망률을 ${result.recovery}`
  return (
    <section
      className={`gauge gauge--${side} tone--${result.tone}`}
      aria-label={`${label} ${summary}`}
    >
      <div className="gauge__title">{title}</div>
      <span className="gauge__sub">{subtitle}</span>
      <div className="gauge__track" aria-hidden="true">
        <div className="gauge__fill" style={{ height: `${fill}%` }} />
      </div>
      <span className="gauge__pct" aria-hidden="true">
        <small>부상도</small>
        {severity}
      </span>
      <span className="gauge__fatality" aria-hidden="true">
        사망률 {fatality}
      </span>
      <span className="gauge__recovery" aria-hidden="true">
        {result.recovery}
      </span>
      <span className="gauge__level" aria-hidden="true">
        {result.level}
      </span>
    </section>
  )
}
