import { Capacitor, registerPlugin } from '@capacitor/core'
import type { BikeKind, TargetKind } from '../engine'

export interface OverlayStartOptions {
  speedKmh: number
  riderKg: number
  riderAge: number
  bike: BikeKind
  target: TargetKind
}

interface OverlayPlugin {
  canDrawOverlays(): Promise<{ granted: boolean }>
  isOverlayRunning(): Promise<{ running: boolean }>
  requestOverlayPermission(): Promise<void>
  startOverlay(options: OverlayStartOptions): Promise<void>
  stopOverlay(): Promise<void>
}

const Overlay = registerPlugin<OverlayPlugin>('Overlay')

/** 네이티브 Android 앱(Capacitor)에서만 타 앱 위 플로팅 오버레이를 지원한다 */
export function isOverlaySupported(): boolean {
  return Capacitor.isNativePlatform()
}

export async function isFloatingOverlayRunning(): Promise<boolean> {
  if (!isOverlaySupported()) return false
  try {
    const { running } = await Overlay.isOverlayRunning()
    return Boolean(running)
  } catch {
    return false
  }
}

export type OverlayStartResult =
  'started' | 'permission' | 'location-permission' | 'unsupported' | 'error'

export async function startFloatingOverlay(
  options: OverlayStartOptions,
): Promise<OverlayStartResult> {
  if (!isOverlaySupported()) return 'unsupported'
  try {
    const { granted } = await Overlay.canDrawOverlays()
    if (!granted) {
      await Overlay.requestOverlayPermission()
      return 'permission'
    }
    await Overlay.startOverlay(options)
    return 'started'
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    if (msg.includes('location_permission_denied')) return 'location-permission'
    if (msg.includes('overlay_permission_denied')) return 'permission'
    return 'error'
  }
}

export async function stopFloatingOverlay(): Promise<void> {
  if (!isOverlaySupported()) return
  try {
    await Overlay.stopOverlay()
  } catch {
    // 이미 중지된 경우 등에서는 무시한다.
  }
}
