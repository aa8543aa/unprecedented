import { useRef, useState } from 'react'
import { BIKE_ORDER, BIKES, MAX_AGE, MIN_AGE } from '../engine'
import {
  clearHistory,
  deleteRideRecord,
  formatDuration,
  formatRideDate,
  loadHistory,
  type RideRecord,
} from '../history/history'
import {
  MAX_KG,
  MIN_KG,
  parseAge,
  parseWeight,
  sanitize,
  type CameraFacing,
  type Settings,
} from '../settings/settings'
import './SetupScreen.css'

interface Props {
  initial: Settings
  onStart: (s: Settings) => void
}

const CAMERAS: { value: CameraFacing; label: string }[] = [
  { value: 'front', label: '전면 카메라' },
  { value: 'back', label: '후면 카메라' },
  { value: 'off', label: '카메라 끄기' },
]

export function SetupScreen({ initial, onStart }: Props) {
  const [s, setS] = useState(initial)
  const [kgText, setKgText] = useState(String(initial.riderKg))
  const [kgError, setKgError] = useState(false)
  const kgRef = useRef<HTMLInputElement>(null)

  const [ageText, setAgeText] = useState(String(initial.riderAge))
  const [ageError, setAgeError] = useState(false)
  const ageRef = useRef<HTMLInputElement>(null)
  const [history, setHistory] = useState<RideRecord[]>(loadHistory)

  const start = () => {
    const riderKg = parseWeight(kgText)
    if (riderKg === null) {
      setKgError(true)
      kgRef.current?.focus()
      return
    }
    const riderAge = parseAge(ageText)
    if (riderAge === null) {
      setAgeError(true)
      ageRef.current?.focus()
      return
    }
    onStart(sanitize({ ...s, riderKg, riderAge }))
  }

  return (
    <main className="setup">
      <header className="setup__head">
        <h1>주행 전 설정</h1>
        <p>충돌 시 부상도 계산에 쓰입니다. 기기에만 저장돼요.</p>
      </header>

      <div className="setup__field">
        <label htmlFor="weight">내 몸무게</label>
        <div className={`setup__input ${kgError ? 'setup__input--error' : ''}`}>
          <input
            ref={kgRef}
            id="weight"
            type="number"
            inputMode="numeric"
            min={MIN_KG}
            max={MAX_KG}
            value={kgText}
            aria-invalid={kgError}
            aria-describedby={kgError ? 'weight-help' : undefined}
            onChange={(e) => {
              setKgText(e.target.value)
              setKgError(false)
            }}
          />
          <span>kg</span>
        </div>
        {kgError && (
          <small id="weight-help" className="setup__error" role="alert">
            {MIN_KG}~{MAX_KG}kg 사이로 입력해 주세요.
          </small>
        )}
      </div>

      <div className="setup__field">
        <label htmlFor="age">내 나이</label>
        <div className={`setup__input ${ageError ? 'setup__input--error' : ''}`}>
          <input
            ref={ageRef}
            id="age"
            type="number"
            inputMode="numeric"
            min={MIN_AGE}
            max={MAX_AGE}
            step={1}
            value={ageText}
            aria-invalid={ageError}
            aria-describedby="age-help"
            onChange={(e) => {
              setAgeText(e.target.value)
              setAgeError(false)
            }}
          />
          <span>세</span>
        </div>
        <small
          id="age-help"
          className={ageError ? 'setup__error' : undefined}
          role={ageError ? 'alert' : undefined}
        >
          {ageError
            ? `${MIN_AGE}~${MAX_AGE}세만 계산할 수 있어요. ${MIN_AGE}세 미만은 근거 자료가 없어요.`
            : `내 부상 확률에만 반영해요. ${MIN_AGE}세 미만은 자료가 없어 계산하지 않아요.`}
        </small>
      </div>

      <fieldset className="setup__field">
        <legend>자전거 종류</legend>
        <div className="setup__grid">
          {BIKE_ORDER.map((b) => (
            <button
              key={b}
              type="button"
              className="setup__choice"
              aria-pressed={s.bike === b}
              onClick={() => setS({ ...s, bike: b })}
            >
              <strong>{BIKES[b].name}</strong>
              <small>약 {BIKES[b].kg}kg</small>
            </button>
          ))}
        </div>
      </fieldset>

      {/* 헬멧 항목은 근거 자료가 없어 숨긴다 (#90). 설정 값은 저장소에 남긴다 */}

      <div className="setup__row">
        <div>
          <strong>비 또는 젖은 노면</strong>
          <small>주의만 표시하고 확률은 바꾸지 않아요</small>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={s.wet}
          aria-label="비 또는 젖은 노면"
          className="setup__switch"
          onClick={() => setS({ ...s, wet: !s.wet })}
        >
          <span />
        </button>
      </div>

      <fieldset className="setup__field">
        <legend>백미러 카메라</legend>
        <div className="setup__grid">
          {CAMERAS.map((c) => (
            <button
              key={c.value}
              type="button"
              className="setup__choice setup__choice--short"
              aria-pressed={s.camera === c.value}
              onClick={() => setS({ ...s, camera: c.value })}
            >
              <strong>{c.label}</strong>
            </button>
          ))}
        </div>
        <small className="setup__hint">폰을 다는 방향에 따라 뒤를 보는 카메라가 달라요.</small>
      </fieldset>

      <button type="button" className="setup__start" onClick={start}>
        주행 시작
      </button>

      {history.length > 0 && (
        <section className="history" aria-label="최근 주행 기록">
          <div className="history__head">
            <h2>최근 주행 기록 ({history.length})</h2>
            <button
              type="button"
              className="history__clear"
              onClick={() => {
                clearHistory()
                setHistory([])
              }}
            >
              전체 삭제
            </button>
          </div>
          <ul className="history__list">
            {history.map((item) => (
              <li key={item.id} className="history__item">
                <div className="history__top">
                  <strong>
                    {formatRideDate(item.startedAt)} · {BIKES[item.bike].name}
                  </strong>
                  <button
                    type="button"
                    className="history__del"
                    aria-label={`${formatRideDate(item.startedAt)} 기록 삭제`}
                    onClick={() => setHistory(deleteRideRecord(item.id))}
                  >
                    삭제
                  </button>
                </div>
                <div className="history__stats">
                  <span>최고 {item.maxSpeedKmh.toFixed(1)}km/h</span>
                  <span>평균 {item.avgSpeedKmh.toFixed(1)}km/h</span>
                  <span>시간 {formatDuration(item.durationSec)}</span>
                  <span>
                    최대 부상도{' '}
                    {item.maxSeverityPct === null ? '—' : `${item.maxSeverityPct.toFixed(1)}%`}
                  </span>
                  {item.over25Sec > 0 && <span>25km/h↑ {formatDuration(item.over25Sec)}</span>}
                  {item.highRiskSec > 0 && (
                    <span className="history__risk">
                      위험 구간 {formatDuration(item.highRiskSec)}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <small>위치 좌표 없이 요약 수치만 기기에 저장됩니다.</small>
        </section>
      )}
    </main>
  )
}
