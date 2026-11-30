import { TARGET_ORDER, TARGETS, type MyRange, type TargetKind } from '../../engine'

interface Props {
  target: TargetKind
  onNextTarget: () => void
  range: MyRange
  showRange: boolean
  onToggleRange: () => void
}

/** 충돌 대상 선택과 최소~최대 버튼. 상대의 부상도는 보여 주지 않는다. */
export function TargetPanel({ target, onNextTarget, range, showRange, onToggleRange }: Props) {
  const t = TARGETS[target]
  return (
    <section className="target" aria-label="충돌 대상">
      <span className="target__label">충돌 대상</span>
      {showRange ? (
        <RangeDetails range={range} />
      ) : (
        <>
          <button
            type="button"
            className="target__select"
            onClick={onNextTarget}
            aria-label={`충돌 대상: ${t.name}. 눌러서 바꾸기`}
          >
            <span>{t.name}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
          <span className="gauge__sub">
            {t.kg >= 1000 ? `${t.kg / 1000}t` : `${t.kg}kg`} · {t.speedKmh}km/h
          </span>
        </>
      )}
      <button
        type="button"
        className="target__range"
        aria-pressed={showRange}
        aria-label="내 부상도의 최소와 최대 보기"
        onClick={onToggleRange}
      >
        최소~최대
      </button>
    </section>
  )
}

function RangeDetails({ range: { min, max, excluded } }: { range: MyRange }) {
  return (
    <>
      <strong>{TARGET_ORDER.length}종류 비교</strong>
      {min && max && (
        <dl className="target__points">
          <dt>최소</dt>
          <dd>{TARGETS[min.target].name}</dd>
          <dt>{excluded.length > 0 ? '계산된 최대' : '최대'}</dt>
          <dd>
            {TARGETS[max.target].name}
            <small>{max.result.recovery}</small>
          </dd>
        </dl>
      )}
      {excluded.length > 0 && (
        <span className="target__excluded">
          범위 밖이라 제외: {excluded.map((k) => TARGETS[k].name).join(', ')}
        </span>
      )}
    </>
  )
}
