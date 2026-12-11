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
  requestOverlayPermission(): Promise<void>
  startOverlay(options: OverlayStartOptions): Promise<void>
  stopOverlay(): Promise<void>
}

const Overlay = registerPlugin<OverlayPlugin>('Overlay')

/** 네이티브 Android 앱(Capacitor)에서만 타 앱 위 플로팅 오버레이를 지원한다 */
export function isOverlaySupported(): boolean {
  return Capacitor.isNativePlatform()
}

export async function startFloatingOverlay(
  options: OverlayStartOptions,
): Promise<'started' | 'permission' | 'unsupported'> {
  if (!isOverlaySupported()) return 'unsupported'
  const { granted } = await Overlay.canDrawOverlays()
  if (!granted) {
    await Overlay.requestOverlayPermission()
    return 'permission'
  }
  await Overlay.startOverlay(options)
  return 'started'
}

export async function stopFloatingOverlay(): Promise<void> {
  if (!isOverlaySupported()) return
  await Overlay.stopOverlay()
}
