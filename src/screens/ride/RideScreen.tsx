import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  BIKES,
  HOSPITALIZATION_RECORDS,
  TARGET_ORDER,
  TARGETS,
  type TargetKind,
} from '../../engine'
import { useRisk } from '../../engine/useRisk'
import { useRideRecorder } from '../../history/useRideRecorder'
import {
  isFloatingOverlayRunning,
  isOverlaySupported,
  startFloatingOverlay,
  stopFloatingOverlay,
} from '../../sensors/overlay'
import type { Settings } from '../../settings/settings'
import { collisionNote, rangeNote } from './format'
import { MyGauge } from './MyGauge'
import { TargetPanel } from './TargetPanel'
import './RideScreen.css'

/** 최소~최대에서 비교하는 대상의 가정 속력 (km/h) */
const TARGET_SPEEDS = TARGET_ORDER.map((k) => TARGETS[k].speedKmh)

interface Props {
  settings: Settings
  speedKmh: number
  /** 속력 아래 표시할 상태 (예: GPS 수신 중) */
  speedStatus: { text: string; ok: boolean }
  /** 배경 (카메라 백미러). 없으면 어두운 단색 */
  background?: ReactNode
  /** 속력 직접 입력 같은 추가 조작부 */
  controls?: ReactNode
  onOpenSettings: () => void
}

export function RideScreen({
  settings,
  speedKmh,
  speedStatus,
  background,
  controls,
  onOpenSettings,
}: Props) {
  const [target, setTarget] = useState<TargetKind>('car')
  const [showRange, setShowRange] = useState(false)
  const [overlayOn, setOverlayOn] = useState(false)
  const [overlayHint, setOverlayHint] = useState<'none' | 'overlay' | 'location'>('none')
  const latestSpeedRef = useRef(speedKmh)
  useEffect(() => {
    latestSpeedRef.current = speedKmh
  }, [speedKmh])
  const risk = useRisk({
    speedKmh,
    riderKg: settings.riderKg,
    riderAge: settings.riderAge,
    bike: settings.bike,
    target,
  })
  const { finish: finishRide } = useRideRecorder({
    bike: settings.bike,
    speedKmh,
    severityPct: risk.me.inRange ? risk.me.severityPct : null,
    tone: risk.me.tone,
  })
  const nextTarget = () =>
    setTarget(TARGET_ORDER[(TARGET_ORDER.indexOf(target) + 1) % TARGET_ORDER.length])

  const handleOpenSettings = () => {
    finishRide()
    onOpenSettings()
  }

  useEffect(() => {
    if (!isOverlaySupported()) return
    const sync = () => {
      void isFloatingOverlayRunning().then((running) => {
        setOverlayOn(running)
      })
    }
    sync()
    const onVisibility = () => {
      if (document.visibilityState === 'visible') sync()
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  useEffect(() => {
    if (!overlayOn || !isOverlaySupported()) return
    void startFloatingOverlay({
      speedKmh: latestSpeedRef.current,
      riderKg: settings.riderKg,
      riderAge: settings.riderAge,
      bike: settings.bike,
      target,
    })
  }, [overlayOn, target, settings.riderKg, settings.riderAge, settings.bike])

  const toggleOverlay = async () => {
    if (overlayOn) {
      await stopFloatingOverlay()
      setOverlayOn(false)
      setOverlayHint('none')
      return
    }
    const res = await startFloatingOverlay({
      speedKmh,
      riderKg: settings.riderKg,
      riderAge: settings.riderAge,
      bike: settings.bike,
      target,
    })
    if (res === 'started') {
      setOverlayOn(true)
      setOverlayHint('none')
    } else if (res === 'permission') {
      setOverlayHint('overlay')
    } else if (res === 'location-permission') {
      setOverlayHint('location')
    }
  }

  return (
    <main
      className={`ride ${settings.wet ? 'ride--wet' : ''} ${isOverlaySupported() ? 'ride--native' : ''}`}
    >
      <div className="ride__bg">{background}</div>

      <div className="ride__speed panel">
        <div className="ride__speed-value">
          <span className="num">{Math.round(speedKmh)}</span>
          <span className="ride__unit">km/h</span>
        </div>
        <div className="ride__status">
          <span className={`dot ${speedStatus.ok ? 'dot--ok' : ''}`} aria-hidden="true" />
          <span>{speedStatus.text}</span>
        </div>
        <div
          className={`ride__baseline ${speedKmh >= 25 ? 'ride__baseline--over' : ''}`}
          title="전기자전거·PM 제도 기준 속력 (안전과 위험을 나누는 선이 아님)"
        >
          {speedKmh >= 25 ? '제도 기준 25km/h 이상' : '제도 기준 25km/h'}
        </div>
      </div>

      <MyGauge
        subtitle={`${BIKES[settings.bike].name} · ${settings.riderKg}kg · ${settings.riderAge}세`}
        result={risk.me}
        range={showRange ? risk.myRange : null}
        hospitalizationPct={risk.hospitalizationPct}
      />

      <TargetPanel
        target={target}
        onNextTarget={nextTarget}
        range={risk.myRange}
        showRange={showRange}
        onToggleRange={() => setShowRange(!showRange)}
      />

      <div className="ride__bottom">
        {controls}
        {isOverlaySupported() && (
          <button
            type="button"
            className={`ride__overlay panel ${overlayOn ? 'ride__overlay--on' : ''}`}
            onClick={toggleOverlay}
          >
            {overlayOn
              ? '다른 앱 위 오버레이 끄기'
              : overlayHint === 'overlay'
                ? '다른 앱 위 표시 권한 허용 후 다시 누르세요'
                : overlayHint === 'location'
                  ? '위치 권한 허용 후 다시 누르세요'
                  : '카카오맵 등 다른 앱 위에 띄우기'}
          </button>
        )}
        <div className="ride__footer">
          <div className="ride__note panel">
            {settings.wet && (
              <strong className="ride__wet">젖은 노면: 제동 주의 · 확률에는 미반영</strong>
            )}
            <span>
              {showRange
                ? rangeNote(speedKmh, TARGET_SPEEDS)
                : collisionNote(speedKmh, risk.targetSpeedKmh)}
            </span>
            <small>
              부상도·사망률: 회귀식 보간 추정(충돌했을 때) · 입원 비율: 미국 응급실 자전거 기록{' '}
              {HOSPITALIZATION_RECORDS.toLocaleString('ko-KR')}건 실측(내 속력 기준) · 참고용, 의료
              판단 아님
            </small>
          </div>
          <button
            type="button"
            className="ride__settings panel"
            onClick={handleOpenSettings}
            aria-label="주행 종료 및 설정 열기"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path
                d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </main>
  )
}
