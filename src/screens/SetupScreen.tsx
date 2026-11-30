import { useRef, useState } from 'react'
import { BIKE_ORDER, BIKES, MAX_AGE, MIN_AGE } from '../engine'
import {
  MAX_KG,
  MIN_KG,
  parseAge,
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
]

export function SetupScreen({ initial, onStart }: Props) {
  const [s, setS] = useState(initial)
  const [kgText, setKgText] = useState(String(initial.riderKg))

  const [ageText, setAgeText] = useState(String(initial.riderAge))
  const [ageError, setAgeError] = useState(false)
  const ageRef = useRef<HTMLInputElement>(null)

  const start = () => {
    const riderAge = parseAge(ageText)
    if (riderAge === null) {
      setAgeError(true)
      ageRef.current?.focus()
      return
    }
    onStart(sanitize({ ...s, riderKg: Number(kgText), riderAge }))
  }

  return (
    <main className="setup">
      <header className="setup__head">
        <h1>주행 전 설정</h1>
        <p>충돌 시 부상도 계산에 쓰입니다. 기기에만 저장돼요.</p>
      </header>

      <div className="setup__field">
        <label htmlFor="weight">내 몸무게</label>
        <div className="setup__input">
          <input
            id="weight"
            type="number"
            inputMode="numeric"
            min={MIN_KG}
            max={MAX_KG}
            value={kgText}
            onChange={(e) => setKgText(e.target.value)}
          />
          <span>kg</span>
        </div>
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

      <div className="setup__row">
        <div>
          <strong>헬멧 착용</strong>
          <small>머리 부상 위험을 낮춰 계산해요</small>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={s.helmet}
          aria-label="헬멧 착용 여부"
          className="setup__switch"
          onClick={() => setS({ ...s, helmet: !s.helmet })}
        >
          <span />
        </button>
      </div>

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
    </main>
  )
}
