import type { MyRange, PartyResult, Tone } from '../../engine'
import { formatFatality, formatHospitalization, formatSeverity, joinRange } from './format'

interface Props {
  subtitle: string
  /** 고른 대상과 충돌했을 때의 내 결과 */
  result: PartyResult
  /** 최소~최대를 켰을 때만 넘긴다 */
  range: MyRange | null
  /** 내 속력의 입원 비율 % (충돌 대상과 관계없음). 자료 범위 밖이면 null */
  hospitalizationPct: number | null
}

interface View {
  tone: Tone
  /** 막대에서 색을 채울 구간 (%) */
  from: number
  to: number
  severityLabel: string
  severity: string
  fatality: string
  recovery: string
  level: string
  /** 스크린 리더용 요약 */
  summary: string
}

function resultView(result: PartyResult): View {
  if (!result.inRange) {
    // 숫자 없이 막대를 채워 경고한다 (부상도 100%라는 뜻은 아니다)
    return {
      tone: result.tone,
      from: 0,
      to: 100,
      severityLabel: '부상도',
      severity: '—',
      fatality: '—',
      recovery: result.recovery,
      level: result.level,
      summary: `${result.level}, 부상도와 사망률을 ${result.recovery}`,
    }
  }
  const severity = formatSeverity(result.severityPct)
  const fatality = formatFatality(result.fatalityPct)
  return {
    tone: result.tone,
    from: 0,
    to: result.severityPct,
    severityLabel: '부상도',
    severity,
    fatality,
    recovery: result.recovery,
    level: result.level,
    summary: `부상도 ${severity}, 사망률 ${fatality}, ${result.level}, ${result.recovery}`,
  }
}

function rangeView({ min, max, excluded }: MyRange): View {
  if (!min || !max) {
    return {
      tone: 'severe',
      from: 0,
      to: 100,
      severityLabel: '부상도 범위',
      severity: '—',
      fatality: '—',
      recovery: '계산할 수 없음',
      level: '자료 범위 밖',
      summary: '모든 대상이 자료 범위 밖이라 부상도와 사망률의 범위를 계산할 수 없음',
    }
  }
  const [a, b] = [min.result, max.result]
  const partial = excluded.length > 0
  const severity = formatSeverity(a.severityPct, b.severityPct)
  const fatality = joinRange(formatFatality(a.fatalityPct), formatFatality(b.fatalityPct))
  const level = partial ? '일부 대상은 자료 범위 밖' : '대상별 가정에 따른 범위'
  return {
    // 빠진 대상은 계산한 최대보다 위험할 수 있으므로 가장 높은 경고로 표시한다
    tone: partial ? 'severe' : b.tone,
    from: partial ? 0 : a.severityPct,
    to: partial ? 100 : b.severityPct,
    severityLabel: partial ? '계산한 대상만' : '부상도 범위',
    severity,
    fatality,
    recovery: '',
    level,
    summary: `${partial ? '계산한 대상만의 ' : ''}부상도 범위 ${severity}, 사망률 범위 ${fatality}, ${level}`,
  }
}

/** 내 부상도. 최소~최대를 켜면 대상별 결과의 범위를 보여 준다. */
export function MyGauge({ subtitle, result, range, hospitalizationPct }: Props) {
  const v = range ? rangeView(range) : resultView(result)
  const hospitalization = formatHospitalization(hospitalizationPct)
  // 값이 아주 작거나 최소와 최대가 같아도 막대가 보이게 한다
  const height = Math.max(2, v.to - v.from)
  const bottom = Math.min(v.from, 100 - height)

  return (
    <section
      className={`gauge tone--${v.tone} ${range ? 'gauge--range' : ''}`}
      aria-label={`나 ${v.summary}, 입원 비율 ${hospitalization}`}
    >
      <strong className="gauge__title">나</strong>
      <span className="gauge__sub">{subtitle}</span>
      <div className="gauge__track" aria-hidden="true">
        <div className="gauge__fill" style={{ height: `${height}%`, bottom: `${bottom}%` }} />
      </div>
      <span className="gauge__pct" aria-hidden="true">
        <small>{v.severityLabel}</small>
        {v.severity}
      </span>
      <span className="gauge__fatality" aria-hidden="true">
        사망률 {v.fatality}
      </span>
      <span className="gauge__hospital" aria-hidden="true">
        입원 비율 {hospitalization}
      </span>
      {v.recovery && (
        <span className="gauge__recovery" aria-hidden="true">
          {v.recovery}
        </span>
      )}
      <span className="gauge__level" aria-hidden="true">
        {v.level}
      </span>
    </section>
  )
}
