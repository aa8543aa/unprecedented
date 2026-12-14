import { isValidAge, RISK_CURVES, type BikeKind } from '../engine'

export type CameraFacing = 'front' | 'back' | 'off'

/** 주행 전 설정. 기기(localStorage)에만 저장한다. */
export interface Settings {
  riderKg: number
  riderAge: number
  bike: BikeKind
  helmet: boolean
  /** 비가 오거나 노면이 젖음. 주의만 표시하고 확률은 바꾸지 않는다 */
  wet: boolean
  camera: CameraFacing
}

export const DEFAULT_SETTINGS: Settings = {
  riderKg: 70,
  // 논문에 나온 자전거 이용자 표본의 중앙값. 화면에서 바꿀 수 있다.
  riderAge: RISK_CURVES.cyclist.age,
  bike: 'road',
  helmet: true,
  wet: false,
  camera: 'front',
}

const KEY = 'bike-risk:settings'

export const MIN_KG = 20
export const MAX_KG = 200

/** 저장된 값을 읽는다. 없거나 깨졌거나 저장소를 못 쓰면 기본값. */
export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return DEFAULT_SETTINGS
    return sanitize({ ...DEFAULT_SETTINGS, ...JSON.parse(raw) })
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function saveSettings(s: Settings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    // 저장소를 못 써도 이번 주행에는 쓸 수 있다.
  }
}

/** 입력한 몸무게를 읽는다. 비어 있거나 범위를 벗어나면 null을 돌려준다. */
export function parseWeight(text: string): number | null {
  const trimmed = text.trim()
  if (!trimmed) return null
  const kg = Number(trimmed)
  if (!Number.isFinite(kg)) return null
  const rounded = Math.round(kg)
  return rounded >= MIN_KG && rounded <= MAX_KG ? rounded : null
}

/** 입력한 나이를 읽는다. 계산할 수 없는 나이는 다른 값으로 바꾸지 않고 null을 돌려준다. */
export function parseAge(text: string): number | null {
  const trimmed = text.trim()
  if (!/^\d+$/.test(trimmed)) return null
  const age = Number(trimmed)
  return isValidAge(age) ? age : null
}

export function sanitize(s: Settings): Settings {
  const kg = Number(s.riderKg)
  return {
    riderKg: Number.isFinite(kg)
      ? Math.min(MAX_KG, Math.max(MIN_KG, Math.round(kg)))
      : DEFAULT_SETTINGS.riderKg,
    // 설정 화면에서 먼저 확인하므로, 여기서는 저장된 값이 깨진 경우만 기본값으로 바꾼다
    riderAge: isValidAge(s.riderAge) ? s.riderAge : DEFAULT_SETTINGS.riderAge,
    bike: ['road', 'mtb', 'ebike', 'shared'].includes(s.bike) ? s.bike : DEFAULT_SETTINGS.bike,
    helmet: Boolean(s.helmet),
    wet: s.wet === true,
    camera: s.camera === 'back' || s.camera === 'off' ? s.camera : 'front',
  }
}
